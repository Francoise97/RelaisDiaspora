<?php

// app/Modules/Requests/Models/Demande.php

namespace App\Modules\Requests\Models;

use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Demande extends Model
{
    protected $table = 'demandes';

    protected $fillable = [
        'client_id',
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
        return $this->belongsTo(User::class, 'client_id');
    }

    public function offres(): HasMany
    {
        return $this->hasMany(Offre::class, 'demande_id');
    }

    public function mission(): HasOne
    {
        return $this->hasOne(Mission::class, 'demande_id');
    }
}
