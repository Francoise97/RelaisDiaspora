<?php

// app/Enums/Role.php

namespace App\Enums;

enum Role: string
{
    case Client = 'client';
    case Intervenant = 'intervenant';
    case Responsable = 'responsable';
    case Admin = 'admin';

    public function label(): string
    {
        return match ($this) {
            self::Client => 'Client',
            self::Intervenant => 'Intervenant',
            self::Responsable => 'Responsable',
            self::Admin => 'Administrateur',
        };
    }
}
