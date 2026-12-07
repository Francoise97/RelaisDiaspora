<?php

// app/Enums/StatutCompte.php

namespace App\Enums;

enum StatutCompte: string
{
    case EnAttente = 'en_attente';
    case Valide = 'valide';
    case Restreint = 'restreint';
    case Bloque = 'bloque';
}
