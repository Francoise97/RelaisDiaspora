<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Demande extends Model
{
    protected $table = 'demande';

    protected $primaryKey = 'id_demande';

    protected $fillable = [
        'id_client',
        'type_demande',
        'titre',
        'description',
        'budget_plafond',
        'lieu',
        'delai_souhaite',
        'statut_demande',
        'donnees_specifiques',
    ];

    protected $casts = [
        'donnees_specifiques' => 'array',
        'delai_souhaite' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_client', 'id_utilisateur');
    }

    public function offres(): HasMany
    {
        return $this->hasMany(Offre::class, 'id_demande', 'id_demande');
    }

    public function mission(): HasOne
    {
        return $this->hasOne(Mission::class, 'id_demande', 'id_demande');
    }
}
