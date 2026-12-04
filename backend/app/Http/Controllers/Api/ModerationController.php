<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use App\Models\User;
use Illuminate\Http\Request;

class ModerationController extends Controller
{
    public function alerts(Request $request)
    {
        abort_unless(in_array($request->user()->role, ['responsable', 'administrateur'], true), 403);
        return response()->json(['data' => Alert::latest()->paginate(30)]);
    }

    public function decide(Request $request, Alert $alert)
    {
        abort_unless(in_array($request->user()->role, ['responsable', 'administrateur'], true), 403);
        $data = $request->validate([
            'decision' => ['required', 'string', 'max:2000'],
            'status' => ['required', 'in:resolved,rejected'],
        ]);
        $alert->update([
            'decision' => $data['decision'],
            'status' => $data['status'],
        ]);
        return response()->json(['data' => $alert]);
    }

    public function validateIntervenant(Request $request, User $user)
    {
        abort_unless(in_array($request->user()->role, ['responsable', 'administrateur'], true), 403);
        abort_unless($user->role === 'intervenant', 422);
        $user->update(['status' => 'active']);
        return response()->json(['data' => $this->publicUser($user)]);
    }

    private function publicUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'pseudonym' => $user->pseudonym,
            'role' => $user->role,
            'status' => $user->status,
        ];
    }
}
