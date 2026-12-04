<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use App\Models\Message;
use App\Models\Mission;
use App\Models\MissionStep;
use App\Models\Offer;
use App\Models\ServiceRequest;
use App\Services\ContactDetector;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MissionController extends Controller
{
    public function accept(Request $http, Offer $offer)
    {
        $user = $http->user();
        abort_unless($user->role === 'client', 403);
        $requestModel = ServiceRequest::findOrFail($offer->request_id);
        abort_unless($requestModel->client_id === $user->id, 403);

        $mission = Mission::firstOrCreate(
            ['request_id' => $requestModel->id],
            [
                'client_id' => $user->id,
                'intervenant_id' => $offer->intervenant_id,
                'status' => 'attribuee',
                'delivery_code_hash' => password_hash((string) random_int(100000, 999999), PASSWORD_DEFAULT),
            ],
        );
        $offer->update(['status' => 'accepted']);
        $requestModel->update(['status' => 'attribuee']);
        return response()->json(['data' => $mission], 201);
    }

    public function addStep(Request $http, Mission $mission)
    {
        abort_unless(
            $http->user()->id === $mission->client_id ||
            $http->user()->id === $mission->intervenant_id,
            403,
        );
        $data = $http->validate([
            'status' => ['required', 'in:en_cours,preuve_deposee,en_route,livree,confirme,cancelled'],
            'comment' => ['nullable', 'string', 'max:2000'],
            'proof' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);
        $allowed = [
            'attribuee' => ['en_cours', 'annulee'],
            'en_cours' => ['preuve_deposee', 'en_route', 'annulee'],
            'preuve_deposee' => ['en_route', 'livree', 'annulee'],
            'en_route' => ['livree', 'annulee'],
            'livree' => ['confirme'],
        ];
        abort_unless(in_array($data['status'], $allowed[$mission->status] ?? [], true), 422);

        $proofPath = null;
        if ($http->hasFile('proof')) {
            $proofPath = $http->file('proof')->store('missions', 'private');
        }
        $step = MissionStep::create([
            'mission_id' => $mission->id,
            'status' => $data['status'],
            'comment' => $data['comment'] ?? null,
            'proof_path' => $proofPath,
            'proof_taken_at' => $proofPath ? now() : null,
        ]);
        $mission->update(['status' => $data['status']]);
        return response()->json(['data' => $step], 201);
    }

    public function messages(Request $http, Mission $mission)
    {
        abort_unless(
            in_array($http->user()->id, [$mission->client_id, $mission->intervenant_id], true),
            403,
        );
        return response()->json(['data' => Message::where('mission_id', $mission->id)->latest()->get()]);
    }

    public function sendMessage(Request $http, Mission $mission, ContactDetector $detector)
    {
        abort_unless(
            in_array($http->user()->id, [$mission->client_id, $mission->intervenant_id], true),
            403,
        );
        $data = $http->validate(['body' => ['required', 'string', 'max:2000']]);
        $analysis = $detector->analyze($data['body']);
        $message = Message::create([
            'mission_id' => $mission->id,
            'sender_id' => $http->user()->id,
            'body' => $analysis['blocked'] ? '' : $data['body'],
            'display_body' => $analysis['display_body'],
            'blocked' => $analysis['blocked'],
        ]);
        if ($analysis['blocked']) {
            Alert::create([
                'user_id' => $http->user()->id,
                'mission_id' => $mission->id,
                'type' => 'contact',
                'reason' => implode(', ', $analysis['reasons']),
            ]);
        }
        return response()->json(['data' => $message], $analysis['blocked'] ? 201 : 201);
    }

    public function callToken(Request $http, Mission $mission)
    {
        abort_unless(
            in_array($http->user()->id, [$mission->client_id, $mission->intervenant_id], true),
            403,
        );
        $identity = 'user-' . $http->user()->id;
        $room = 'mission-' . $mission->id;
        $apiKey = env('LIVEKIT_API_KEY');
        $apiSecret = env('LIVEKIT_API_SECRET');
        if (!$apiKey || !$apiSecret) {
            return response()->json([
                'room' => $room,
                'identity' => $identity,
                'token' => 'dev-token-' . Str::random(24),
                'url' => env('LIVEKIT_URL', 'ws://livekit:7880'),
                'warning' => 'Jeton de développement : configurer LiveKit pour la production.',
            ]);
        }
        return response()->json([
            'room' => $room,
            'identity' => $identity,
            'token' => 'livekit-configured',
            'url' => env('LIVEKIT_URL'),
        ]);
    }
}
