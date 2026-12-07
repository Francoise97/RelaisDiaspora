<?php

// app/Modules/Requests/Models/Offre.php

namespace App\Modules\Requests\Models;

use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Offre extends Model
{
    protected $table = 'offres';

    protected $fillable = [
        'demande_id',
        'intervenant_id',
        'prix_propose',
        'delai_propose',
        'message',
        'statut_offre',
    ];

    protected $casts = [
        'delai_propose' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function demande(): BelongsTo
    {
        return $this->belongsTo(Demande::class, 'demande_id');
    }

    public function intervenant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'intervenant_id');
    }

    public function mission(): HasOne
    {
        return $this->hasOne(Mission::class, 'offre_id');
    }
}
