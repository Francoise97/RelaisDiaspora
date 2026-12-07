<?php

// app/Modules/Payments/Models/Paiement.php

namespace App\Modules\Payments\Models;

use App\Enums\StatutPaiement;
use App\Modules\Missions\Models\Mission;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Paiement extends Model
{
    protected $table = 'paiements';

    protected $fillable = [
        'mission_id',
        'montant',
        'statut_paiement',
        'reference_externe',
        'reference_versement',
        'code_confirmation_hash',
        'code_confirmation_encrypted',
        'confirmation_client_at',
        'confirmation_intervenant_at',
    ];

    protected $casts = [
        'statut_paiement' => StatutPaiement::class,
        'confirmation_client_at' => 'datetime',
        'confirmation_intervenant_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'mission_id');
    }

    public function ecritures(): HasMany
    {
        return $this->hasMany(Ecriture::class, 'paiement_id');
    }
}
