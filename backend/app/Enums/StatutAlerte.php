<?php

// app/Enums/StatutAlerte.php

namespace App\Enums;

enum StatutAlerte: string
{
    case Ouverte = 'ouverte';
    case Traitee = 'traitee';
    case Ignoree = 'ignoree';
}
