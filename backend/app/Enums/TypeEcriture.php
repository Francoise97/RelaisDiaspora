<?php

// app/Enums/TypeEcriture.php

namespace App\Enums;

enum TypeEcriture: string
{
    case Debit = 'debit';
    case Credit = 'credit';
    case Sequestre = 'sequestre';
    case Remboursement = 'remboursement';
    case Commission = 'commission';
}
