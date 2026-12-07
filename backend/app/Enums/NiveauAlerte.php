<?php

// app/Enums/NiveauAlerte.php

namespace App\Enums;

enum NiveauAlerte: string
{
    case Info = 'info';
    case Warning = 'warning';
    case Critique = 'critique';
}
