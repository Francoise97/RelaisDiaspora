<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ecriture extends Model
{
    protected $table = 'ecriture';

    protected $primaryKey = 'id_ecriture';

    public $timestamps = false;

    // On empêche la modification
    protected $fillable = [
        'id_paiement',
        'type_ecriture',
        'montant',
        'solde_apres',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function paiement(): BelongsTo
    {
        return $this->belongsTo(Paiement::class, 'id_paiement', 'id_paiement');
    }

    // Empêcher update et delete
    public static function boot()
    {
        parent::boot();

        static::updating(function () {
            return false;
        });

        static::deleting(function () {
            return false;
        });
    }
}
