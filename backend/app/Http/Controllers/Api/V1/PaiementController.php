<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Role;
use App\Enums\StatutMission;
use App\Enums\StatutPaiement;
use App\Enums\TypeEcriture;
use App\Http\Controllers\Controller;
use App\Http\Requests\Paiement\InitiatePaiementRequest;
use App\Modules\Missions\Models\Mission;
use App\Modules\Payments\Models\Paiement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PaiementController extends Controller
{
    public function initiate(InitiatePaiementRequest $request, Mission $mission): JsonResponse
    {
        [$payment, $created] = DB::transaction(function () use ($mission): array {
            $mission = Mission::query()
                ->with(['demande', 'offre'])
                ->whereKey($mission->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            Gate::authorize('initiate', [Paiement::class, $mission]);

            if ($mission->statut_mission !== StatutMission::Attribuee->value) {
                abort(409, 'Le paiement ne peut être initié que pour une mission attribuée.');
            }

            $payment = Paiement::query()
                ->where('mission_id', $mission->getKey())
                ->lockForUpdate()
                ->first();
            $created = $payment === null;

            if ($payment && $payment->statut_paiement !== StatutPaiement::Echec) {
                return [$payment, false];
            }

            if (! $payment) {
                $payment = Paiement::create([
                    'mission_id' => $mission->getKey(),
                    'montant' => $mission->offre->prix_propose,
                    'statut_paiement' => StatutPaiement::Initie->value,
                ]);
            }

            $current = $payment->statut_paiement;
            if (! $current->canTransitionTo(StatutPaiement::AttenteFonds)) {
                abort(409, 'Cette transition de paiement n’est pas autorisée.');
            }

            $payment->update([
                'statut_paiement' => StatutPaiement::AttenteFonds->value,
                'reference_externe' => 'SIM-FUND-'.Str::upper(Str::uuid()->toString()),
                'reference_versement' => null,
                'code_confirmation_hash' => null,
                'code_confirmation_encrypted' => null,
                'confirmation_client_at' => null,
                'confirmation_intervenant_at' => null,
            ]);

            return [$payment->refresh(), $created];
        });

        return response()->json([
            'data' => [
                'id' => $payment->getKey(),
                'montant' => $payment->montant,
                'devise' => 'XOF',
                'statut_paiement' => $payment->statut_paiement->value,
                'reference_simulateur' => $payment->reference_externe,
            ],
            'idempotent' => ! $created,
        ], $created ? 201 : 200);
    }

    public function webhook(Request $request): JsonResponse
    {
        $payload = $this->validatedWebhookPayload($request);
        $payloadHash = hash('sha256', $request->getContent());

        $result = DB::transaction(function () use ($payload, $payloadHash): array {
            $existingEvent = DB::table('psp_webhook_events')
                ->where('event_id', $payload['event_id'])
                ->first();

            if ($existingEvent) {
                if (! hash_equals($existingEvent->payload_hash, $payloadHash)) {
                    abort(409, 'Cette référence d’événement a déjà été utilisée avec un autre contenu.');
                }

                return ['duplicate' => true, 'status' => null];
            }

            $payment = Paiement::query()
                ->whereKey($payload['payment_id'])
                ->lockForUpdate()
                ->firstOrFail();

            DB::table('psp_webhook_events')->insert([
                'event_id' => $payload['event_id'],
                'paiement_id' => $payment->getKey(),
                'type' => $payload['status'],
                'payload_hash' => $payloadHash,
                'processed_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($payment->statut_paiement !== StatutPaiement::AttenteFonds
                || ! hash_equals((string) $payment->reference_externe, $payload['reference'])) {
                return ['duplicate' => false, 'status' => $payment->statut_paiement->value];
            }

            $next = $payload['status'] === 'success'
                ? StatutPaiement::Sequestre
                : StatutPaiement::Echec;

            if (! $payment->statut_paiement->canTransitionTo($next)) {
                abort(409, 'Cette transition de paiement n’est pas autorisée.');
            }

            $payment->update(['statut_paiement' => $next->value]);

            if ($next === StatutPaiement::Sequestre) {
                $payment->ecritures()->create([
                    'type_ecriture' => TypeEcriture::Sequestre->value,
                    'montant' => $payment->montant,
                ]);
            }

            return ['duplicate' => false, 'status' => $next->value];
        });

        return response()->json([
            'data' => [
                'duplicate' => $result['duplicate'],
                'statut_paiement' => $result['status'],
            ],
        ]);
    }

    public function confirm(Request $request, Paiement $paiement): JsonResponse
    {
        Gate::authorize('confirm', $paiement);
        $user = $request->user();

        if ($user->role === Role::Client) {
            $data = $request->validate([
                'code_remise' => ['required', 'string', 'size:8', 'regex:/^[A-Z0-9]{8}$/'],
            ]);

            return $this->confirmDeliveryAndRequestPayout($paiement, $user->getKey(), $data['code_remise']);
        }

        if ($user->role === Role::Intervenant) {
            $data = $request->validate([
                'code_confirmation' => ['required', 'digits:6'],
            ]);

            return $this->confirmReceipt($paiement, $user->getKey(), $data['code_confirmation']);
        }

        abort(403);
    }

    private function confirmDeliveryAndRequestPayout(Paiement $paiement, int|string $userId, string $code): JsonResponse
    {
        [$payment, $confirmationCode, $idempotent] = DB::transaction(function () use ($paiement, $userId, $code): array {
            $payment = Paiement::query()
                ->whereKey($paiement->getKey())
                ->lockForUpdate()
                ->firstOrFail();
            $mission = $payment->mission()->lockForUpdate()->firstOrFail();
            $mission->load('demande');

            abort_unless($mission->demande->client_id === $userId, 403);

            if ($payment->statut_paiement === StatutPaiement::AttenteConfirmation
                && $payment->code_confirmation_encrypted) {
                return [$payment, Crypt::decryptString($payment->code_confirmation_encrypted), true];
            }

            if ($payment->statut_paiement === StatutPaiement::Cloture) {
                return [$payment, null, true];
            }

            if ($payment->statut_paiement !== StatutPaiement::Sequestre
                || $mission->statut_mission !== StatutMission::Confirmee->value
                || ! hash_equals($mission->code_remise, $code)) {
                throw ValidationException::withMessages([
                    'code_remise' => 'La remise doit être confirmée et le paiement séquestré avant le versement.',
                ]);
            }

            $confirmationCode = (string) random_int(100000, 999999);
            $reference = 'SIM-PAYOUT-'.Str::upper(Str::uuid()->toString());

            $this->transition($payment, StatutPaiement::VersementEnvoye);
            $payment->update([
                'reference_versement' => $reference,
                'code_confirmation_hash' => Hash::make($confirmationCode),
                'code_confirmation_encrypted' => Crypt::encryptString($confirmationCode),
                'confirmation_client_at' => now(),
            ]);
            $payment->ecritures()->create([
                'type_ecriture' => TypeEcriture::Debit->value,
                'montant' => $payment->montant,
            ]);
            $this->transition($payment, StatutPaiement::AttenteConfirmation);

            return [$payment->refresh(), $confirmationCode, false];
        });

        return response()->json([
            'data' => [
                'id' => $payment->getKey(),
                'statut_paiement' => $payment->statut_paiement->value,
                'reference_versement' => $payment->reference_versement,
                'code_confirmation' => $confirmationCode,
            ],
            'idempotent' => $idempotent,
        ]);
    }

    private function confirmReceipt(Paiement $paiement, int|string $userId, string $code): JsonResponse
    {
        [$payment, $idempotent] = DB::transaction(function () use ($paiement, $userId, $code): array {
            $payment = Paiement::query()
                ->whereKey($paiement->getKey())
                ->lockForUpdate()
                ->firstOrFail();
            $mission = $payment->mission()->lockForUpdate()->firstOrFail();

            abort_unless($mission->intervenant_id === $userId, 403);

            if ($payment->statut_paiement === StatutPaiement::Cloture) {
                return [$payment, true];
            }

            if ($payment->statut_paiement !== StatutPaiement::AttenteConfirmation
                || ! $payment->code_confirmation_hash
                || ! Hash::check($code, $payment->code_confirmation_hash)) {
                throw ValidationException::withMessages([
                    'code_confirmation' => 'Le code est invalide ou le versement n’est pas en attente de confirmation.',
                ]);
            }

            $this->transition($payment, StatutPaiement::Cloture);
            $payment->update([
                'confirmation_intervenant_at' => now(),
                'code_confirmation_hash' => null,
                'code_confirmation_encrypted' => null,
            ]);

            return [$payment->refresh(), false];
        });

        return response()->json([
            'data' => [
                'id' => $payment->getKey(),
                'statut_paiement' => $payment->statut_paiement->value,
                'confirmation_intervenant_at' => $payment->confirmation_intervenant_at,
            ],
            'idempotent' => $idempotent,
        ]);
    }

    private function validatedWebhookPayload(Request $request): array
    {
        $secret = (string) config('services.relais_psp.webhook_secret');

        if ($secret === '') {
            abort(503, 'Le secret du webhook de paiement n’est pas configuré.');
        }

        $timestamp = (string) $request->header('X-PSP-Timestamp', '');
        $signature = (string) $request->header('X-PSP-Signature', '');
        $tolerance = (int) config('services.relais_psp.timestamp_tolerance', 300);

        if (! ctype_digit($timestamp)
            || abs(now()->timestamp - (int) $timestamp) > $tolerance) {
            abort(401, 'Horodatage du webhook invalide ou expiré.');
        }

        $expected = 'sha256='.hash_hmac('sha256', $timestamp.'.'.$request->getContent(), $secret);

        if (! hash_equals($expected, $signature)) {
            abort(401, 'Signature du webhook invalide.');
        }

        $payload = json_decode($request->getContent(), true);

        if (! is_array($payload)) {
            abort(400, 'Le contenu du webhook est invalide.');
        }

        return Validator::make($payload, [
            'event_id' => ['required', 'string', 'max:100'],
            'payment_id' => ['required', 'integer', 'min:1'],
            'status' => ['required', Rule::in(['success', 'failure'])],
            'reference' => ['required', 'string', 'max:100'],
        ])->validate();
    }

    private function transition(Paiement $payment, StatutPaiement $next): void
    {
        $current = $payment->statut_paiement;

        if (! $current->canTransitionTo($next)) {
            abort(409, 'Cette transition de paiement n’est pas autorisée.');
        }

        $payment->update(['statut_paiement' => $next->value]);
    }
}
