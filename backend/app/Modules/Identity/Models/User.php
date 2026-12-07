<?php

// app/Modules/Identity/Models/User.php

namespace App\Modules\Identity\Models;

use App\Enums\Role;
use App\Enums\StatutCompte;
use App\Modules\Missions\Models\Mission;
use App\Modules\Requests\Models\Demande;
use App\Modules\Requests\Models\Offre;
use App\Modules\Shared\Models\Fichier;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;
    use HasFactory;

    protected static function newFactory(): Factory
    {
        return UserFactory::new();
    }

    protected $table = 'utilisateur';

    protected $fillable = [
        'email',
        'password',
        'pseudo',
        'role',
        'statut_compte',
        'telephone',
        'piece_identite_id',
    ];

    protected $hidden = [
        'password',
        'email',
        'telephone',           // Jamais exposé
        'remember_token',
    ];

    protected $casts = [
        'role' => Role::class,
        'statut_compte' => StatutCompte::class,
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relations
    public function pieceIdentite(): BelongsTo
    {
        return $this->belongsTo(Fichier::class, 'piece_identite_id');
    }

    public function demandes(): HasMany
    {
        return $this->hasMany(Demande::class, 'client_id');
    }

    public function offres(): HasMany
    {
        return $this->hasMany(Offre::class, 'intervenant_id');
    }

    public function missions(): HasMany
    {
        return $this->hasMany(Mission::class, 'intervenant_id');
    }

    // Helpers métier
    public function isClient(): bool
    {
        return $this->role === Role::Client;
    }

    public function isIntervenant(): bool
    {
        return $this->role === Role::Intervenant;
    }

    public function isResponsable(): bool
    {
        return $this->role === Role::Responsable;
    }
}
