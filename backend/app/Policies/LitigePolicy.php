<?php

namespace App\Policies;

use App\Enums\Role;
use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;
use App\Modules\Moderation\Models\Litige;

class LitigePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, [Role::Responsable, Role::Admin], true);
    }

    public function view(User $user, Litige $litige): bool
    {
        return $this->viewAny($user) || $litige->mission->isParticipant($user);
    }

    public function create(User $user, Mission $mission): bool
    {
        return $mission->isParticipant($user)
            && in_array($mission->statut_mission, [
                'attribuee',
                'en_cours',
                'preuve_deposee',
                'en_route',
                'livree',
                'confirmee',
            ], true);
    }

    public function resolve(User $user, Litige $litige): bool
    {
        return $this->viewAny($user) && $litige->resolu_at === null;
    }
}
