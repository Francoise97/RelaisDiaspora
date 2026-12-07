<?php

// app/Modules/Missions/Models/Mission.php

namespace App\Modules\Missions\Models;

use App\Modules\Identity\Models\User;
use App\Modules\Messaging\Models\Message;
use App\Modules\Moderation\Models\Litige;
use App\Modules\Payments\Models\Paiement;
use App\Modules\Requests\Models\Demande;
use App\Modules\Requests\Models\Offre;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Mission extends Model
{
    protected $table = 'missions';

    protected $fillable = [
        'demande_id',
        'offre_id',
        'intervenant_id',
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
        return $this->belongsTo(Demande::class, 'demande_id');
    }

    public function offre(): BelongsTo
    {
        return $this->belongsTo(Offre::class, 'offre_id');
    }

    public function intervenant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'intervenant_id');
    }

    public function etapes(): HasMany
    {
        return $this->hasMany(Etape::class, 'mission_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'mission_id');
    }

    public function paiement(): HasOne
    {
        return $this->hasOne(Paiement::class, 'mission_id');
    }

    public function litige(): HasOne
    {
        return $this->hasOne(Litige::class, 'mission_id');
    }

    // Règle métier importante
    public function isParticipant(User $user): bool
    {
        return $this->intervenant_id === $user->getKey()
            || $this->demande?->client_id === $user->getKey();
    }
}
