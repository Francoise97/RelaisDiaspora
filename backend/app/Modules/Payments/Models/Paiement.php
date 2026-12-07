<?php

// app/Modules/Payments/Models/Paiement.php

namespace App\Modules\Payments\Models;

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
    ];

    protected $casts = [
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
