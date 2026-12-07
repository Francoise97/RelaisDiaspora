<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fichier extends Model
{
    protected $table = 'fichier';

    protected $primaryKey = 'id_fichier';

    public $timestamps = false;

    protected $fillable = [
        'nom_original',
        'chemin',
        'type_mime',
        'taille',
        'hash_sha256',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];
}
