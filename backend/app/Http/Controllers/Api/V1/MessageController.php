<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\StatutCompte;
use App\Enums\TypeAlerte;
use App\Events\MessageSent;
use App\Http\Controllers\Controller;
use App\Http\Requests\Message\StoreMessageRequest;
use App\Modules\Identity\Models\User;
use App\Modules\Messaging\Models\Message;
use App\Modules\Missions\Models\Mission;
use App\Modules\Moderation\Services\ContactAlertService;
use App\Modules\Moderation\Services\ContactDetector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class MessageController extends Controller
{
    public function index(Request $request, Mission $mission): JsonResponse
    {
        Gate::authorize('viewAny', [Message::class, $mission]);

        $messages = Message::query()
            ->where('mission_id', $mission->getKey())
            ->where('est_bloque', false)
            ->with('expediteur:id,pseudo')
            ->oldest()
            ->paginate(50);

        return response()->json([
            'data' => $messages->getCollection()->map(fn (Message $message): array => [
                'id' => $message->getKey(),
                'contenu' => $message->contenu_filtre,
                'created_at' => $message->created_at,
                'expediteur' => [
                    'id' => $message->expediteur->getKey(),
                    'pseudo' => $message->expediteur->pseudo,
                ],
            ])->values(),
            'meta' => [
                'current_page' => $messages->currentPage(),
                'last_page' => $messages->lastPage(),
                'total' => $messages->total(),
            ],
        ]);
    }

    public function store(
        StoreMessageRequest $request,
        Mission $mission,
        ContactDetector $detector,
        ContactAlertService $alerts,
    ): JsonResponse {
        $content = $request->validated('contenu');

        [$message, $alert, $restricted] = DB::transaction(function () use ($content, $mission, $request, $detector, $alerts): array {
            $mission = Mission::query()
                ->whereKey($mission->getKey())
                ->lockForUpdate()
                ->firstOrFail();
            $sender = User::query()->whereKey($request->user()->getKey())->lockForUpdate()->firstOrFail();

            Gate::authorize('create', [Message::class, $mission]);

            $previousContent = Message::query()
                ->where('mission_id', $mission->getKey())
                ->where('expediteur_id', $sender->getKey())
                ->where('created_at', '>=', now()->subDays(7))
                ->latest('id')
                ->limit(10)
                ->pluck('contenu')
                ->reverse()
                ->all();
            $detection = $detector->detect(implode(' ', [...$previousContent, $content]));
            $blocked = $detection !== null;

            $message = Message::create([
                'mission_id' => $mission->getKey(),
                'expediteur_id' => $sender->getKey(),
                'contenu' => $content,
                'contenu_filtre' => $blocked ? '[Message masqué par la politique de contact]' : $content,
                'score_detection' => $detection['score'] ?? null,
                'est_bloque' => $blocked,
            ]);

            if (! $blocked) {
                return [$message->load('expediteur:id,pseudo'), null, false];
            }

            $alert = $alerts->raise($sender->getKey(), $detection, $mission->getKey(), $message->getKey());

            $blockedCount = Message::query()
                ->where('expediteur_id', $sender->getKey())
                ->where('est_bloque', true)
                ->where('created_at', '>=', now()->subDays(7))
                ->count();

            $restricted = $blockedCount >= 3;

            if ($restricted) {
                $sender->update(['statut_compte' => StatutCompte::Restreint]);
                $alerts->raise($sender->getKey(), [
                    'type' => TypeAlerte::Recidive,
                    'score' => 1.0,
                ], $mission->getKey());
            }

            return [$message, $alert, $restricted];
        });

        if ($alert) {
            return response()->json([
                'message' => $restricted
                    ? 'Message bloqué. Le compte est restreint après plusieurs tentatives.'
                    : 'Message bloqué : aucun contact personnel ne peut être échangé.',
                'alerte_id' => $alert->getKey(),
                'compte_restreint' => $restricted,
            ], 422);
        }

        broadcast(new MessageSent($message))->toOthers();

        return response()->json([
            'data' => [
                'id' => $message->getKey(),
                'contenu' => $message->contenu_filtre,
                'created_at' => $message->created_at,
                'expediteur' => [
                    'id' => $message->expediteur->getKey(),
                    'pseudo' => $message->expediteur->pseudo,
                ],
            ],
        ], 201);
    }
}
