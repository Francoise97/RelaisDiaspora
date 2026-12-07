<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Moderation\UpdateAlerteRequest;
use App\Modules\Moderation\Models\Alerte;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class AlerteController extends Controller
{
    public function index(): JsonResponse
    {
        Gate::authorize('viewAny', Alerte::class);

        $alertes = Alerte::query()
            ->with('utilisateur:id,pseudo')
            ->latest()
            ->paginate(25);

        return response()->json([
            'data' => $alertes->getCollection()->map(fn (Alerte $alerte): array => [
                'id' => $alerte->getKey(),
                'utilisateur' => $alerte->utilisateur ? [
                    'id' => $alerte->utilisateur->getKey(),
                    'pseudo' => $alerte->utilisateur->pseudo,
                ] : null,
                'message_id' => $alerte->message_id,
                'mission_id' => $alerte->mission_id,
                'type_alerte' => $alerte->type_alerte,
                'niveau' => $alerte->niveau,
                'statut' => $alerte->statut,
                'created_at' => $alerte->created_at,
                'traite_at' => $alerte->traite_at,
            ])->values(),
            'meta' => [
                'current_page' => $alertes->currentPage(),
                'last_page' => $alertes->lastPage(),
                'total' => $alertes->total(),
            ],
        ]);
    }

    public function update(UpdateAlerteRequest $request, Alerte $alerte): JsonResponse
    {
        $alerte->update([
            'statut' => $request->validated('statut'),
            'traite_at' => now(),
        ]);

        return response()->json([
            'data' => [
                'id' => $alerte->getKey(),
                'statut' => $alerte->statut,
                'traite_at' => $alerte->traite_at,
            ],
        ]);
    }
}
