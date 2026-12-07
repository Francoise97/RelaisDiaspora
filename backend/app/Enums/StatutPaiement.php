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
    case Echec = 'echec';
    case Rembourse = 'rembourse';

    public function label(): string
    {
        return match ($this) {
            self::Initie => 'Initié',
            self::AttenteFonds => 'Attente fonds',
            self::Sequestre => 'Séquestré',
            self::VersementEnvoye => 'Versement envoyé',
            self::AttenteConfirmation => 'Attente confirmation',
            self::Cloture => 'Clôturé',
            self::Litige => 'Litige',
            self::Echec => 'Échec',
            self::Rembourse => 'Remboursé',
        };
    }

    public function canTransitionTo(self $next): bool
    {
        return match ($this) {
            self::Initie => in_array($next, [self::AttenteFonds]),
            self::AttenteFonds => in_array($next, [self::Sequestre, self::Echec, self::Litige]),
            self::Echec => in_array($next, [self::AttenteFonds]),
            self::Sequestre => in_array($next, [self::VersementEnvoye, self::Litige]),
            self::VersementEnvoye => in_array($next, [self::AttenteConfirmation]),
            self::AttenteConfirmation => in_array($next, [self::Cloture, self::Litige]),
            self::Litige => in_array($next, [self::Cloture, self::Rembourse]),
            self::Cloture, self::Rembourse => false,
        };
    }
}
