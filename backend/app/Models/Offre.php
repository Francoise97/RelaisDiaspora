<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Offre extends Model
{
    protected $table = 'offre';

    protected $primaryKey = 'id_offre';

    protected $fillable = [
        'id_demande',
        'id_intervenant',
        'prix_propose',
        'delai_propose',
        'message',
        'statut_offre',
    ];

    protected $casts = [
        'delai_propose' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function demande(): BelongsTo
    {
        return $this->belongsTo(Demande::class, 'id_demande', 'id_demande');
    }

    public function intervenant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_intervenant', 'id_utilisateur');
    }

    public function mission(): HasOne
    {
        return $this->hasOne(Mission::class, 'id_offre', 'id_offre');
    }
}
