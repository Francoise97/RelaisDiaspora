<?php

// app/Policies/MessagePolicy.php

namespace App\Policies;

use App\Enums\StatutCompte;
use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;

class MessagePolicy
{
    public function viewAny(User $user, Mission $mission): bool
    {
        return $mission->isParticipant($user);
    }

    public function create(User $user, Mission $mission): bool
    {
        return $mission->isParticipant($user)
            && ! in_array($user->statut_compte, [StatutCompte::Restreint, StatutCompte::Bloque], true);
    }
}
