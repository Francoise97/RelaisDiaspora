<?php
// app/Enums/StatutMission.php

namespace App\Enums;

enum StatutMission: string
{
    case Attribuee = 'attribuee';
    case EnCours = 'en_cours';
    case PreuveDeposee = 'preuve_deposee';
    case EnRoute = 'en_route';
    case Livree = 'livree';
    case Confirmee = 'confirmee';
    case Annulee = 'annulee';

    protected $casts = [
    'statut_mission' => StatutMission::class,
    'date_debut' => 'datetime',
    'date_cloture' => 'datetime',
   ];

    public function label(): string
    {
        return match($this) {
            self::Attribuee => 'Attribuée',
            self::EnCours => 'En cours',
            self::PreuveDeposee => 'Preuve déposée',
            self::EnRoute => 'En route',
            self::Livree => 'Livrée',
            self::Confirmee => 'Confirmée',
            self::Annulee => 'Annulée',
        };
    }

    /**
     * Transitions autorisées (machine à états)
     */
    public function canTransitionTo(self $next): bool
    {
        return match($this) {
            self::Attribuee => in_array($next, [self::EnCours, self::Annulee]),
            self::EnCours => in_array($next, [self::PreuveDeposee, self::Annulee]),
            self::PreuveDeposee => in_array($next, [self::EnRoute, self::Annulee]),
            self::EnRoute => in_array($next, [self::Livree, self::Annulee]),
            self::Livree => in_array($next, [self::Confirmee, self::Annulee]),
            self::Confirmee, self::Annulee => false,
        };
    }
}