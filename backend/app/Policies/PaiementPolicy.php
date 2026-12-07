<?php

// app/Policies/PaiementPolicy.php

namespace App\Policies;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;
use App\Modules\Payments\Models\Paiement;

class PaiementPolicy
{
    public function initiate(User $user, Mission $mission): bool
    {
        return $user->getKey() === $mission->demande->client_id
            && $user->role === Role::Client
            && $user->statut_compte === StatutCompte::Valide;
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
