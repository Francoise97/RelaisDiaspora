<?php

// app/Modules/Missions/Models/Etape.php

namespace App\Modules\Missions\Models;

use App\Modules\Shared\Models\Fichier;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Etape extends Model
{
    protected $table = 'etapes';

    protected $fillable = [
        'mission_id',
        'type_etape',
        'description',
        'photo_id',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'mission_id');
    }

    public function photo(): BelongsTo
    {
        return $this->belongsTo(Fichier::class, 'photo_id');
    }
}
