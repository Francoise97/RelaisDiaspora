<?php

// app/Enums/DecisionLitige.php

namespace App\Enums;

enum DecisionLitige: string
{
    case Remboursement = 'remboursement';
    case Versement = 'versement';
    case Autre = 'autre';
}
