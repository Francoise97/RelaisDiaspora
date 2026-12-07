<?php

// app/Modules/Moderation/Models/Litige.php

namespace App\Modules\Moderation\Models;

use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;
use App\Modules\Payments\Models\Paiement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Litige extends Model
{
    protected $table = 'litiges';

    protected $fillable = [
        'mission_id',
        'paiement_id',
        'motif',
        'decision',
        'responsable_id',
        'commentaire',
        'resolu_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'resolu_at' => 'datetime',
    ];

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'mission_id');
    }

    public function paiement(): BelongsTo
    {
        return $this->belongsTo(Paiement::class, 'paiement_id');
    }

    public function responsable(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responsable_id');
    }
}
