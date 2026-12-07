<?php

// app/Enums/TypeDemande.php

namespace App\Enums;

enum TypeDemande: string
{
    case Course = 'course';
    case Service = 'service';
    case Maison = 'maison';
    case Construction = 'construction';

    public function label(): string
    {
        return match ($this) {
            self::Course => 'Course',
            self::Service => 'Service',
            self::Maison => 'Maison vide',
            self::Construction => 'Construction',
        };
    }
}
