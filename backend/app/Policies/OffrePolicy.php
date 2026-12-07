<?php

// app/Policies/OffrePolicy.php

namespace App\Policies;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Modules\Identity\Models\User;
use App\Modules\Requests\Models\Offre;

class OffrePolicy
{
    public function create(User $user): bool
    {
        return $user->role === Role::Intervenant
            && $user->statut_compte === StatutCompte::Valide;
    }

    public function view(User $user, Offre $offre): bool
    {
        return $user->getKey() === $offre->intervenant_id
            || $user->getKey() === $offre->demande->client_id
            || in_array($user->role, [Role::Responsable, Role::Admin]);
    }

    public function accept(User $user, Offre $offre): bool
    {
        // Seul le client propriétaire de la demande peut accepter
        return $user->getKey() === $offre->demande->client_id
            && $offre->statut_offre === 'proposee';
    }
}
