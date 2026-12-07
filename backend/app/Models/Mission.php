<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Mission extends Model
{
    protected $table = 'mission';

    protected $primaryKey = 'id_mission';

    protected $fillable = [
        'id_demande',
        'id_offre',
        'id_intervenant',
        'statut_mission',
        'code_remise',
        'date_debut',
        'date_cloture',
    ];

    protected $casts = [
        'date_debut' => 'datetime',
        'date_cloture' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function demande(): BelongsTo
    {
        return $this->belongsTo(Demande::class, 'id_demande', 'id_demande');
    }

    public function offre(): BelongsTo
    {
        return $this->belongsTo(Offre::class, 'id_offre', 'id_offre');
    }

    public function intervenant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_intervenant', 'id_utilisateur');
    }

    public function etapes(): HasMany
    {
        return $this->hasMany(Etape::class, 'id_mission', 'id_mission');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'id_mission', 'id_mission');
    }

    public function paiement(): HasOne
    {
        return $this->hasOne(Paiement::class, 'id_mission', 'id_mission');
    }

    public function litige(): HasOne
    {
        return $this->hasOne(Litige::class, 'id_mission', 'id_mission');
    }

    // Vérifie si un utilisateur est participant
    public function isParticipant(User $user): bool
    {
        return $this->id_intervenant === $user->id_utilisateur
            || $this->demande->id_client === $user->id_utilisateur;
    }
}
