<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Modules\Identity\Models\User;
use App\Modules\Moderation\Services\ContactAlertService;
use App\Modules\Moderation\Services\ContactDetector;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(
        RegisterRequest $request,
        ContactDetector $detector,
        ContactAlertService $alerts,
    ): JsonResponse {
        $data = $request->validated();
        $detection = $detector->detect($data['pseudo']);

        if ($detection) {
            $alerte = $alerts->raise(null, $detection);

            return response()->json([
                'message' => 'Le pseudo contient un contact interdit.',
                'alerte_id' => $alerte->getKey(),
            ], 422);
        }

        $role = Role::from($data['role']);

        $user = User::create([
            'email' => $data['email'],
            'password' => Hash::make($data['mot_de_passe']),
            'pseudo' => $data['pseudo'],
            'role' => $role,
            'statut_compte' => $role === Role::Client ? StatutCompte::Valide : StatutCompte::EnAttente,
            'telephone' => $data['telephone'] ?? null,
        ]);

        return response()->json([
            'data' => $this->userPayload($user, true),
            'token' => $user->createToken('api')->plainTextToken,
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();
        $user = User::query()->where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['mot_de_passe'], $user->password)) {
            return response()->json(['message' => 'Identifiants invalides.'], 401);
        }

        if ($user->statut_compte === StatutCompte::Bloque) {
            return response()->json(['message' => 'Ce compte est bloqué.'], 403);
        }

        return response()->json([
            'data' => $this->userPayload($user, true),
            'token' => $user->createToken('api')->plainTextToken,
        ]);
    }

    public function logout(): JsonResponse
    {
        request()->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    public function me(): JsonResponse
    {
        return response()->json(['data' => $this->userPayload(request()->user(), true)]);
    }

    private function userPayload(User $user, bool $includeEmail): array
    {
        return [
            'id' => $user->getKey(),
            'pseudo' => $user->pseudo,
            'role' => $user->role->value,
            'statut_compte' => $user->statut_compte->value,
            ...($includeEmail ? ['email' => $user->email] : []),
        ];
    }
}
