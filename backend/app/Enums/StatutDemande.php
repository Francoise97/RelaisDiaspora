<?php

// app/Enums/StatutDemande.php

namespace App\Enums;

enum StatutDemande: string
{
    case Publiee = 'publiee';
    case EnAttenteOffres = 'en_attente_offres';
    case Attribuee = 'attribuee';
    case EnCours = 'en_cours';
    case Terminee = 'terminee';
    case Annulee = 'annulee';
}
