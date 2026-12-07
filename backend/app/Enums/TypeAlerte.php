<?php

// app/Enums/TypeAlerte.php

namespace App\Enums;

enum TypeAlerte: string
{
    case ContactDetecte = 'contact_detecte';
    case Recidive = 'recidive';
    case Contournement = 'contournement';
    case Litige = 'litige';
    case Autre = 'autre';
}
