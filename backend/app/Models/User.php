<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'utilisateur';

    protected $primaryKey = 'id_utilisateur';

    protected $fillable = [
        'email',
        'mot_de_passe',
        'pseudo',
        'role',
        'statut_compte',
        'telephone',
        'piece_identite_id',
    ];

    protected $hidden = [
        'mot_de_passe',
        'telephone',          // Jamais exposé
        'remember_token',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relations
    public function demandes(): HasMany
    {
        return $this->hasMany(Demande::class, 'id_client', 'id_utilisateur');
    }

    public function offres(): HasMany
    {
        return $this->hasMany(Offre::class, 'id_intervenant', 'id_utilisateur');
    }

    public function missions(): HasMany
    {
        return $this->hasMany(Mission::class, 'id_intervenant', 'id_utilisateur');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'id_expediteur', 'id_utilisateur');
    }

    public function pieceIdentite(): BelongsTo
    {
        return $this->belongsTo(Fichier::class, 'piece_identite_id', 'id_fichier');
    }

    // Helpers
    public function isClient(): bool
    {
        return $this->role === 'client';
    }

    public function isIntervenant(): bool
    {
        return $this->role === 'intervenant';
    }

    public function isResponsable(): bool
    {
        return $this->role === 'responsable';
    }
}
