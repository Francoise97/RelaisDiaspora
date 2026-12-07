<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Etape extends Model
{
    protected $table = 'etape';

    protected $primaryKey = 'id_etape';

    public $timestamps = false; // on utilise created_at seulement

    protected $fillable = [
        'id_mission',
        'type_etape',
        'description',
        'id_photo',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'id_mission', 'id_mission');
    }

    public function photo(): BelongsTo
    {
        return $this->belongsTo(Fichier::class, 'id_photo', 'id_fichier');
    }
}
