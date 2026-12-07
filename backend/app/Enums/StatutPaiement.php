<?php
// app/Enums/StatutPaiement.php

namespace App\Enums;

enum StatutPaiement: string
{
    case Initie = 'initie';
    case AttenteFonds = 'attente_fonds';
    case Sequestre = 'sequestre';
    case VersementEnvoye = 'versement_envoye';
    case AttenteConfirmation = 'attente_confirmation';
    case Cloture = 'cloture';
    case Litige = 'litige';

    public function label(): string
    {
        return match($this) {
            self::Initie => 'Initié',
            self::AttenteFonds => 'Attente fonds',
            self::Sequestre => 'Séquestré',
            self::VersementEnvoye => 'Versement envoyé',
            self::AttenteConfirmation => 'Attente confirmation',
            self::Cloture => 'Clôturé',
            self::Litige => 'Litige',
        };
    }

    public function canTransitionTo(self $next): bool
    {
        return match($this) {
            self::Initie => in_array($next, [self::AttenteFonds]),
            self::AttenteFonds => in_array($next, [self::Sequestre, self::Litige]),
            self::Sequestre => in_array($next, [self::VersementEnvoye, self::Litige]),
            self::VersementEnvoye => in_array($next, [self::AttenteConfirmation]),
            self::AttenteConfirmation => in_array($next, [self::Cloture, self::Litige]),
            self::Cloture, self::Litige => false,
        };
    }
}