<?php

// app/Modules/Shared/Models/Fichier.php

namespace App\Modules\Shared\Models;

use Illuminate\Database\Eloquent\Model;

class Fichier extends Model
{
    protected $table = 'fichiers';

    protected $fillable = [
        'nom_original',
        'chemin',
        'type_mime',
        'taille',
        'hash_sha256',
    ];

    protected $casts = ['created_at' => 'datetime', 'updated_at' => 'datetime'];
}
