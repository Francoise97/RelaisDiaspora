<?php

// app/Policies/MissionPolicy.php

namespace App\Policies;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;

class MissionPolicy
{
    public function view(User $user, Mission $mission): bool
    {
        return $mission->isParticipant($user)
            || in_array($user->role, [Role::Responsable, Role::Admin]);
    }

    public function updateStatus(User $user, Mission $mission): bool
    {
        return $user->role === Role::Intervenant
            && $user->statut_compte === StatutCompte::Valide
            && $user->getKey() === $mission->intervenant_id;
    }

    public function confirmDelivery(User $user, Mission $mission): bool
    {
        // Seul le client peut confirmer la réception
        return $user->role === Role::Client
            && $user->getKey() === $mission->demande->client_id;
    }

    public function call(User $user, Mission $mission): bool
    {
        // Seuls les participants peuvent démarrer un appel
        return $mission->isParticipant($user);
    }
}
