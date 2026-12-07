<?php

namespace App\Policies;

use App\Enums\Role;
use App\Modules\Identity\Models\User;
use App\Modules\Moderation\Models\Alerte;

class AlertePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, [Role::Responsable, Role::Admin], true);
    }

    public function update(User $user, Alerte $alerte): bool
    {
        return in_array($user->role, [Role::Responsable, Role::Admin], true)
            && $alerte->statut === 'ouverte';
    }
}
