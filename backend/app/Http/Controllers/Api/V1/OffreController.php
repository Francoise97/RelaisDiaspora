<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Offre\StoreOffreRequest;
use App\Modules\Missions\Models\Mission;
use App\Modules\Moderation\Services\ContactAlertService;
use App\Modules\Moderation\Services\ContactDetector;
use App\Modules\Requests\Models\Demande;
use App\Modules\Requests\Models\Offre;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OffreController extends Controller
{
    public function store(
        StoreOffreRequest $request,
        Demande $demande,
        ContactDetector $detector,
        ContactAlertService $alerts,
    ): JsonResponse {
        $data = $request->validated();
        $detection = isset($data['message']) ? $detector->detect($data['message']) : null;

        if ($detection) {
            $alerte = $alerts->raise($request->user()->getKey(), $detection);

            return response()->json([
                'message' => 'La proposition contient un contact interdit.',
                'alerte_id' => $alerte->getKey(),
            ], 422);
        }

        if ($demande->budget_plafond !== null && $data['prix_propose'] > $demande->budget_plafond) {
            throw ValidationException::withMessages([
                'prix_propose' => 'Le prix proposé dépasse le budget plafond.',
            ]);
        }

        $offre = Offre::create([
            ...$data,
            'demande_id' => $demande->getKey(),
            'intervenant_id' => $request->user()->getKey(),
            'statut_offre' => 'proposee',
        ]);

        return response()->json([
            'data' => [
                'id' => $offre->getKey(),
                'demande_id' => $offre->demande_id,
                'prix_propose' => $offre->prix_propose,
                'delai_propose' => $offre->delai_propose,
                'message' => $offre->message,
                'statut_offre' => $offre->statut_offre,
            ],
        ], 201);
    }

    public function accept(Offre $offre): JsonResponse
    {
        Gate::authorize('accept', $offre);

        [$mission, $acceptedOffer] = DB::transaction(function () use ($offre): array {
            $offre = Offre::query()->whereKey($offre->getKey())->lockForUpdate()->firstOrFail();
            $demande = Demande::query()->whereKey($offre->demande_id)->lockForUpdate()->firstOrFail();

            if (! in_array($demande->statut_demande, ['publiee', 'en_attente_offres'], true)
                || $offre->statut_offre !== 'proposee') {
                abort(409, 'Cette demande ou cette offre a déjà été traitée.');
            }

            $offre->update(['statut_offre' => 'acceptee']);
            $demande->offres()
                ->whereKeyNot($offre->getKey())
                ->where('statut_offre', 'proposee')
                ->update(['statut_offre' => 'refusee']);
            $demande->update(['statut_demande' => 'attribuee']);

            $mission = Mission::create([
                'demande_id' => $demande->getKey(),
                'offre_id' => $offre->getKey(),
                'intervenant_id' => $offre->intervenant_id,
                'statut_mission' => 'attribuee',
                'code_remise' => Str::upper(Str::random(8)),
            ]);

            return [$mission, $offre];
        });

        return response()->json([
            'data' => [
                'offre_id' => $acceptedOffer->getKey(),
                'mission_id' => $mission->getKey(),
                'statut_mission' => $mission->statut_mission,
                'code_remise' => $mission->code_remise,
            ],
        ]);
    }
}
