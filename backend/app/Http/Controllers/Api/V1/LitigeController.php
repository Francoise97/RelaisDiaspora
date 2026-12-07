<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\NiveauAlerte;
use App\Enums\StatutAlerte;
use App\Enums\StatutMission;
use App\Enums\StatutPaiement;
use App\Enums\TypeAlerte;
use App\Enums\TypeEcriture;
use App\Http\Controllers\Controller;
use App\Http\Requests\Moderation\ResolveLitigeRequest;
use App\Http\Requests\Moderation\StoreLitigeRequest;
use App\Modules\Missions\Models\Mission;
use App\Modules\Moderation\Models\Alerte;
use App\Modules\Moderation\Models\Litige;
use App\Modules\Moderation\Services\ContactAlertService;
use App\Modules\Moderation\Services\ContactDetector;
use App\Modules\Payments\Models\Paiement;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class LitigeController extends Controller
{
    public function store(
        StoreLitigeRequest $request,
        Mission $mission,
        ContactDetector $detector,
        ContactAlertService $alerts,
    ): JsonResponse {
        $data = $request->validated();
        $detection = $detector->detect($data['motif']);

        if ($detection) {
            $alerte = $alerts->raise($request->user()->getKey(), $detection, $mission->getKey());

            return response()->json([
                'message' => 'Le texte contient un contact interdit et n’a pas été enregistré.',
                'alerte_id' => $alerte->getKey(),
            ], 422);
        }

        $litige = DB::transaction(function () use ($data, $mission, $request): Litige {
            $mission = Mission::query()
                ->whereKey($mission->getKey())
                ->lockForUpdate()
                ->firstOrFail();
            Gate::authorize('create', [Litige::class, $mission]);

            $payment = Paiement::query()
                ->where('mission_id', $mission->getKey())
                ->lockForUpdate()
                ->first();

            if (! $payment
                || ! in_array($payment->statut_paiement, [StatutPaiement::Sequestre, StatutPaiement::AttenteConfirmation], true)) {
                abort(409, 'Un litige ne peut être ouvert que pendant le séquestre ou l’attente de confirmation.');
            }

            if (Litige::query()->where('mission_id', $mission->getKey())->whereNull('resolu_at')->exists()) {
                abort(409, 'Un litige est déjà ouvert pour cette mission.');
            }

            $litige = Litige::create([
                'mission_id' => $mission->getKey(),
                'paiement_id' => $payment->getKey(),
                'motif' => $data['motif'],
            ]);
            $payment->update(['statut_paiement' => StatutPaiement::Litige->value]);
            Alerte::create([
                'utilisateur_id' => $request->user()->getKey(),
                'mission_id' => $mission->getKey(),
                'type_alerte' => TypeAlerte::Litige->value,
                'niveau' => NiveauAlerte::Critique->value,
                'statut' => StatutAlerte::Ouverte->value,
            ]);

            return $litige;
        });

        return response()->json([
            'data' => [
                'id' => $litige->getKey(),
                'mission_id' => $litige->mission_id,
                'resolu_at' => $litige->resolu_at,
            ],
        ], 201);
    }

    public function index(): JsonResponse
    {
        Gate::authorize('viewAny', Litige::class);

        $litiges = Litige::query()
            ->with(['mission.demande.client:id,pseudo', 'mission.intervenant:id,pseudo'])
            ->latest()
            ->paginate(25);

        return response()->json([
            'data' => $litiges->getCollection()->map(fn (Litige $litige): array => [
                'id' => $litige->getKey(),
                'mission_id' => $litige->mission_id,
                'paiement_id' => $litige->paiement_id,
                'motif' => $litige->motif,
                'decision' => $litige->decision,
                'commentaire' => $litige->commentaire,
                'responsable' => $litige->responsable_id,
                'resolu_at' => $litige->resolu_at,
                'created_at' => $litige->created_at,
            ])->values(),
            'meta' => [
                'current_page' => $litiges->currentPage(),
                'last_page' => $litiges->lastPage(),
                'total' => $litiges->total(),
            ],
        ]);
    }

    public function resolve(
        ResolveLitigeRequest $request,
        Litige $litige,
        ContactDetector $detector,
        ContactAlertService $alerts,
    ): JsonResponse {
        $data = $request->validated();

        $detection = ! empty($data['commentaire'])
            ? $detector->detect($data['commentaire'])
            : null;

        if ($detection) {
            $alerte = $alerts->raise(
                $request->user()->getKey(),
                $detection,
                $litige->mission_id,
            );

            return response()->json([
                'message' => 'Le commentaire contient un contact interdit et n’a pas été enregistré.',
                'alerte_id' => $alerte->getKey(),
            ], 422);
        }

        $litige = DB::transaction(function () use ($data, $litige, $request): Litige {
            $litige = Litige::query()->whereKey($litige->getKey())->lockForUpdate()->firstOrFail();
            Gate::authorize('resolve', $litige);

            $payment = Paiement::query()
                ->whereKey($litige->paiement_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($payment->statut_paiement !== StatutPaiement::Litige) {
                abort(409, 'Le paiement de ce litige n’est plus contesté.');
            }

            $decision = $data['decision'];
            $nextStatus = $decision === 'versement'
                ? StatutPaiement::Cloture
                : StatutPaiement::Rembourse;

            if (! $payment->statut_paiement->canTransitionTo($nextStatus)) {
                abort(409, 'Cette décision ne correspond pas à une transition autorisée.');
            }

            if ($decision === 'remboursement') {
                $payment->ecritures()->create([
                    'type_ecriture' => TypeEcriture::Remboursement->value,
                    'montant' => $payment->montant,
                ]);
            } elseif ($payment->reference_versement === null) {
                $payment->ecritures()->create([
                    'type_ecriture' => TypeEcriture::Debit->value,
                    'montant' => $payment->montant,
                ]);
            }

            $payment->update([
                'statut_paiement' => $nextStatus->value,
                'code_confirmation_hash' => null,
                'code_confirmation_encrypted' => null,
            ]);

            $mission = $litige->mission()->lockForUpdate()->firstOrFail();
            $missionStatus = $decision === 'versement'
                ? StatutMission::Confirmee
                : StatutMission::Annulee;
            $mission->update([
                'statut_mission' => $missionStatus->value,
                'date_cloture' => $mission->date_cloture ?? now(),
            ]);
            $mission->demande()->update([
                'statut_demande' => $decision === 'versement' ? 'terminee' : 'annulee',
            ]);

            $litige->update([
                'decision' => $decision,
                'responsable_id' => $request->user()->getKey(),
                'commentaire' => $data['commentaire'] ?? null,
                'resolu_at' => now(),
            ]);

            Alerte::query()
                ->where('mission_id', $mission->getKey())
                ->where('type_alerte', TypeAlerte::Litige->value)
                ->where('statut', StatutAlerte::Ouverte->value)
                ->update([
                    'statut' => StatutAlerte::Traitee->value,
                    'traite_at' => now(),
                    'updated_at' => now(),
                ]);

            return $litige->refresh();
        });

        return response()->json([
            'data' => [
                'id' => $litige->getKey(),
                'decision' => $litige->decision,
                'responsable_id' => $litige->responsable_id,
                'resolu_at' => $litige->resolu_at,
            ],
        ]);
    }
}
