<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\StatutMission;
use App\Enums\StatutPaiement;
use App\Http\Controllers\Controller;
use App\Http\Requests\Mission\ConfirmDeliveryRequest;
use App\Http\Requests\Mission\UpdateEtapeRequest;
use App\Modules\Missions\Models\Etape;
use App\Modules\Missions\Models\Mission;
use App\Modules\Shared\Models\Fichier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class MissionController extends Controller
{
    public function show(Request $request, Mission $mission): JsonResponse
    {
        $this->authorize('view', $mission);
        $mission->load([
            'demande.client:id,pseudo',
            'offre.intervenant:id,pseudo',
            'etapes.photo',
        ]);

        $isClient = $request->user()->getKey() === $mission->demande->client_id;

        return response()->json([
            'data' => [
                'id' => $mission->getKey(),
                'statut_mission' => $mission->statut_mission,
                'date_debut' => $mission->date_debut,
                'date_cloture' => $mission->date_cloture,
                'code_remise' => $isClient && $mission->statut_mission !== StatutMission::Confirmee->value
                    ? $mission->code_remise
                    : null,
                'demande' => [
                    'id' => $mission->demande->getKey(),
                    'type_demande' => $mission->demande->type_demande,
                    'titre' => $mission->demande->titre,
                    'lieu' => $mission->demande->lieu,
                ],
                'client' => [
                    'id' => $mission->demande->client->getKey(),
                    'pseudo' => $mission->demande->client->pseudo,
                ],
                'intervenant' => [
                    'id' => $mission->intervenant_id,
                    'pseudo' => $mission->offre->intervenant->pseudo,
                ],
                'etapes' => $mission->etapes->map(fn (Etape $etape): array => [
                    'id' => $etape->getKey(),
                    'type_etape' => $etape->type_etape,
                    'description' => $etape->description,
                    'photo_id' => $etape->photo_id,
                    'created_at' => $etape->created_at,
                ])->values(),
            ],
        ]);
    }

    public function storeStep(UpdateEtapeRequest $request, Mission $mission): JsonResponse
    {
        $data = $request->validated();
        $storedPhoto = $request->hasFile('photo')
            ? $this->sanitizeAndStorePhoto($request->file('photo'), $mission)
            : null;

        try {
            $etape = DB::transaction(function () use ($data, $mission, $storedPhoto): Etape {
                $mission = Mission::query()
                    ->whereKey($mission->getKey())
                    ->lockForUpdate()
                    ->firstOrFail();

                Gate::authorize('updateStatus', $mission);
                $payment = $mission->paiement;

                if (! $payment || $payment->statut_paiement !== StatutPaiement::Sequestre) {
                    abort(409, 'La mission ne peut avancer qu’après le séquestre du paiement.');
                }

                $current = StatutMission::tryFrom($mission->statut_mission);
                $next = StatutMission::from($data['type_etape']);

                if (! $current || ! $current->canTransitionTo($next)) {
                    throw ValidationException::withMessages([
                        'type_etape' => 'Cette transition de mission n’est pas autorisée.',
                    ]);
                }

                $photo = $storedPhoto ? Fichier::create($storedPhoto) : null;
                $etape = $mission->etapes()->create([
                    'type_etape' => $next->value,
                    'description' => $data['description'] ?? null,
                    'photo_id' => $photo?->getKey(),
                ]);

                $mission->update([
                    'statut_mission' => $next->value,
                    'date_debut' => $mission->date_debut ?? now(),
                ]);

                return $etape->load('photo');
            });
        } catch (Throwable $exception) {
            if ($storedPhoto) {
                Storage::disk('local')->delete($storedPhoto['chemin']);
            }

            throw $exception;
        }

        return response()->json([
            'data' => [
                'id' => $etape->getKey(),
                'type_etape' => $etape->type_etape,
                'description' => $etape->description,
                'photo_id' => $etape->photo_id,
                'created_at' => $etape->created_at,
            ],
        ], 201);
    }

    public function showPhoto(Request $request, Mission $mission, Etape $etape): BinaryFileResponse
    {
        $this->authorize('view', $mission);

        abort_unless($etape->mission_id === $mission->getKey() && $etape->photo, 404);

        $path = Storage::disk('local')->path($etape->photo->chemin);
        abort_unless(is_file($path), 404);

        return response()->file($path, [
            'Content-Type' => $etape->photo->type_mime,
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function confirmDelivery(ConfirmDeliveryRequest $request, Mission $mission): JsonResponse
    {
        $mission = DB::transaction(function () use ($request, $mission): Mission {
            $mission = Mission::query()
                ->whereKey($mission->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            Gate::authorize('confirmDelivery', $mission);

            if ($mission->statut_mission === StatutMission::Confirmee->value) {
                return $mission;
            }

            $payment = $mission->paiement;

            if ($mission->statut_mission !== StatutMission::Livree->value
                || ! $payment
                || $payment->statut_paiement !== StatutPaiement::Sequestre) {
                abort(409, 'La remise ne peut être confirmée dans cet état.');
            }

            if (! hash_equals($mission->code_remise, $request->validated('code_remise'))) {
                throw ValidationException::withMessages([
                    'code_remise' => 'Le code de remise est incorrect.',
                ]);
            }

            $mission->update([
                'statut_mission' => StatutMission::Confirmee->value,
                'date_cloture' => now(),
            ]);
            $mission->demande()->update(['statut_demande' => 'terminee']);

            return $mission->refresh();
        });

        return response()->json([
            'data' => [
                'mission_id' => $mission->getKey(),
                'statut_mission' => $mission->statut_mission,
                'date_cloture' => $mission->date_cloture,
            ],
        ]);
    }

    private function sanitizeAndStorePhoto(UploadedFile $photo, Mission $mission): array
    {
        $bytes = file_get_contents($photo->getRealPath());

        if ($bytes === false) {
            throw new RuntimeException('La photo reçue ne peut pas être lue.');
        }

        $image = imagecreatefromstring($bytes);

        if ($image === false) {
            throw new RuntimeException('La photo reçue ne peut pas être décodée.');
        }

        ob_start();
        $encoded = match ($photo->getMimeType()) {
            'image/jpeg' => imagejpeg($image, null, 85),
            'image/png' => imagepng($image),
            default => false,
        };
        $sanitized = ob_get_clean();
        imagedestroy($image);

        if (! $encoded || ! is_string($sanitized)) {
            throw new RuntimeException('La photo n’a pas pu être assainie.');
        }

        $extension = $photo->getMimeType() === 'image/png' ? 'png' : 'jpg';
        $path = 'mission-proofs/'.$mission->getKey().'/'.Str::uuid().'.'.$extension;

        if (! Storage::disk('local')->put($path, $sanitized)) {
            throw new RuntimeException('La photo assainie n’a pas pu être enregistrée.');
        }

        return [
            'chemin' => $path,
            'type_mime' => $photo->getMimeType(),
            'taille' => strlen($sanitized),
            'hash_sha256' => hash('sha256', $sanitized),
        ];
    }
}
