<?php

// app/Enums/StatutOffre.php

namespace App\Enums;

enum StatutOffre: string
{
    case Proposee = 'proposee';
    case Acceptee = 'acceptee';
    case Refusee = 'refusee';
    case Expiree = 'expiree';
}
