<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Paiement extends Model
{
    protected $table = 'paiement';

    protected $primaryKey = 'id_paiement';

    protected $fillable = [
        'id_mission',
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
        return $this->belongsTo(Mission::class, 'id_mission', 'id_mission');
    }

    public function ecritures(): HasMany
    {
        return $this->hasMany(Ecriture::class, 'id_paiement', 'id_paiement');
    }
}
