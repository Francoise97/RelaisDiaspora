<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Role;
use App\Enums\TypeDemande;
use App\Http\Controllers\Controller;
use App\Http\Requests\Demande\StoreDemandeRequest;
use App\Modules\Moderation\Services\ContactAlertService;
use App\Modules\Moderation\Services\ContactDetector;
use App\Modules\Requests\Models\Demande;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DemandeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Demande::query()->with('client:id,pseudo');

        if (! in_array($user->role, [Role::Responsable, Role::Admin], true)) {
            $query->where(function ($query) use ($user): void {
                $query->where('statut_demande', 'publiee')
                    ->orWhere('client_id', $user->getKey());
            });
        }

        if ($request->filled('type_demande')) {
            $data = $request->validate([
                'type_demande' => ['string', Rule::enum(TypeDemande::class)],
            ]);
            $query->where('type_demande', $data['type_demande']);
        }

        $demandes = $query->latest()->paginate(15);

        return response()->json([
            'data' => $demandes->getCollection()
                ->map(fn (Demande $demande): array => $this->payload($demande))
                ->values(),
            'meta' => [
                'current_page' => $demandes->currentPage(),
                'last_page' => $demandes->lastPage(),
                'per_page' => $demandes->perPage(),
                'total' => $demandes->total(),
            ],
        ]);
    }

    public function store(
        StoreDemandeRequest $request,
        ContactDetector $detector,
        ContactAlertService $alerts,
    ): JsonResponse {
        $data = $request->validated();
        $text = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PARTIAL_OUTPUT_ON_ERROR);
        $detection = $detector->detect($text ?: '');

        if ($detection) {
            $alerte = $alerts->raise($request->user()->getKey(), $detection);

            return response()->json([
                'message' => 'La demande contient un contact interdit.',
                'alerte_id' => $alerte->getKey(),
            ], 422);
        }

        $demande = Demande::create([
            ...$data,
            'client_id' => $request->user()->getKey(),
            'statut_demande' => 'publiee',
        ]);

        return response()->json(['data' => $this->payload($demande->load('client:id,pseudo'))], 201);
    }

    public function show(Request $request, Demande $demande): JsonResponse
    {
        $this->authorize('view', $demande);
        $demande->load('client:id,pseudo');

        $canSeeOffers = $request->user()->getKey() === $demande->client_id
            || in_array($request->user()->role, [Role::Responsable, Role::Admin], true);
        $canSeeHouseDetails = $canSeeOffers
            || $demande->mission()->where('intervenant_id', $request->user()->getKey())->exists();

        if ($canSeeOffers) {
            $demande->load('offres.intervenant:id,pseudo');
        }

        return response()->json([
            'data' => $this->payload($demande, $canSeeOffers, $canSeeHouseDetails),
        ]);
    }

    private function payload(
        Demande $demande,
        bool $includeOffers = false,
        bool $revealHouseDetails = false,
    ): array {
        $data = [
            'id' => $demande->getKey(),
            'type_demande' => $demande->type_demande,
            'titre' => $demande->titre,
            'description' => $demande->description,
            'budget_plafond' => $demande->budget_plafond,
            'lieu' => $demande->type_demande !== TypeDemande::Maison->value || $revealHouseDetails
                ? $demande->lieu
                : null,
            'delai_souhaite' => $demande->delai_souhaite,
            'statut_demande' => $demande->statut_demande,
            'donnees_specifiques' => $demande->type_demande !== TypeDemande::Maison->value || $revealHouseDetails
                ? $demande->donnees_specifiques
                : null,
            'client' => $demande->client ? [
                'id' => $demande->client->getKey(),
                'pseudo' => $demande->client->pseudo,
            ] : null,
            'created_at' => $demande->created_at,
        ];

        if ($includeOffers && $demande->relationLoaded('offres')) {
            $data['offres'] = $demande->offres->map(fn ($offre): array => [
                'id' => $offre->getKey(),
                'prix_propose' => $offre->prix_propose,
                'delai_propose' => $offre->delai_propose,
                'message' => $offre->message,
                'statut_offre' => $offre->statut_offre,
                'intervenant' => [
                    'id' => $offre->intervenant->getKey(),
                    'pseudo' => $offre->intervenant->pseudo,
                ],
            ])->values();
        }

        return $data;
    }
}
