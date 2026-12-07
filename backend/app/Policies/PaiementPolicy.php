<?php

// app/Policies/PaiementPolicy.php

namespace App\Policies;

use App\Enums\Role;
use App\Modules\Identity\Models\User;
use App\Modules\Payments\Models\Paiement;

class PaiementPolicy
{
    public function initiate(User $user, $mission): bool
    {
        return $user->getKey() === $mission->demande->client_id;
    }

    public function confirm(User $user, Paiement $paiement): bool
    {
        return $user->getKey() === $paiement->mission->demande->client_id
            || $user->getKey() === $paiement->mission->intervenant_id;
    }

    public function manageLitige(User $user): bool
    {
        return in_array($user->role, [Role::Responsable, Role::Admin]);
    }
}
