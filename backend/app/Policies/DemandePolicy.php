<?php

// app/Policies/DemandePolicy.php

namespace App\Policies;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Modules\Identity\Models\User;
use App\Modules\Requests\Models\Demande;

class DemandePolicy
{
    public function viewAny(User $user): bool
    {
        return true; // Liste filtrée selon le rôle dans le controller
    }

    public function view(User $user, Demande $demande): bool
    {
        return $demande->statut_demande === 'publiee'
            || $user->getKey() === $demande->client_id
            || $user->role === Role::Responsable
            || $user->role === Role::Admin
            || $demande->mission()->where('intervenant_id', $user->getKey())->exists();
    }

    public function create(User $user): bool
    {
        return $user->role === Role::Client
            && ! in_array($user->statut_compte, [StatutCompte::Restreint, StatutCompte::Bloque], true);
    }

    public function createOffer(User $user, Demande $demande): bool
    {
        return $user->role === Role::Intervenant
            && $user->statut_compte === StatutCompte::Valide
            && $user->getKey() !== $demande->client_id
            && in_array($demande->statut_demande, ['publiee', 'en_attente_offres'], true)
            && ! $demande->offres()->where('intervenant_id', $user->getKey())->exists();
    }

    public function update(User $user, Demande $demande): bool
    {
        return $user->getKey() === $demande->client_id
            && in_array($demande->statut_demande, ['publiee', 'en_attente_offres']);
    }

    public function delete(User $user, Demande $demande): bool
    {
        return $user->getKey() === $demande->client_id
            && in_array($demande->statut_demande, ['publiee', 'en_attente_offres']);
    }
}
