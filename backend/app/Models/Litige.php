<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Litige extends Model
{
    protected $table = 'litige';

    protected $primaryKey = 'id_litige';

    public $timestamps = false;

    protected $fillable = [
        'id_mission',
        'id_paiement',
        'motif',
        'decision',
        'id_responsable',
        'commentaire',
        'resolu_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'resolu_at' => 'datetime',
    ];

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'id_mission', 'id_mission');
    }

    public function paiement(): BelongsTo
    {
        return $this->belongsTo(Paiement::class, 'id_paiement', 'id_paiement');
    }

    public function responsable(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_responsable', 'id_utilisateur');
    }
}
