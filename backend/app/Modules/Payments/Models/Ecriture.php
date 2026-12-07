<?php

// app/Modules/Payments/Models/Ecriture.php

namespace App\Modules\Payments\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ecriture extends Model
{
    protected $table = 'ecritures';

    // Journal immuable → on empêche la modification
    public $timestamps = false;

    protected $fillable = [
        'paiement_id',
        'type_ecriture',
        'montant',
        'solde_apres',
        'created_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function paiement(): BelongsTo
    {
        return $this->belongsTo(Paiement::class, 'paiement_id');
    }

    // Empêcher toute modification
    public static function boot()
    {
        parent::boot();

        static::updating(function () {
            throw new \Exception('Le journal des écritures est immuable.');
        });

        static::deleting(function () {
            throw new \Exception('Le journal des écritures est immuable.');
        });
    }
}
