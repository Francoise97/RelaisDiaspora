<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alerte extends Model
{
    protected $table = 'alerte';
    protected $primaryKey = 'id_alerte';

    public $timestamps = false;

    protected $fillable = [
        'id_utilisateur',
        'id_message',
        'id_mission',
        'type_alerte',
        'niveau',
        'statut',
        'traite_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'traite_at' => 'datetime',
    ];

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_utilisateur', 'id_utilisateur');
    }

    public function message(): BelongsTo
    {
        return $this->belongsTo(Message::class, 'id_message', 'id_message');
    }

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'id_mission', 'id_mission');
    }
}

