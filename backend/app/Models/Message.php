<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    protected $table = 'message';

    protected $primaryKey = 'id_message';

    public $timestamps = false;

    protected $fillable = [
        'id_mission',
        'id_expediteur',
        'contenu',
        'contenu_filtre',
        'score_detection',
        'est_bloque',
    ];

    protected $casts = [
        'est_bloque' => 'boolean',
        'score_detection' => 'float',
        'created_at' => 'datetime',
    ];

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'id_mission', 'id_mission');
    }

    public function expediteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_expediteur', 'id_utilisateur');
    }
}
