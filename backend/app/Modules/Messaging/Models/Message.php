<?php

// app/Modules/Messaging/Models/Message.php

namespace App\Modules\Messaging\Models;

use App\Modules\Identity\Models\User;
use App\Modules\Missions\Models\Mission;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    protected $table = 'messages';

    protected $fillable = [
        'mission_id',
        'expediteur_id',
        'contenu',
        'contenu_filtre',
        'score_detection',
        'est_bloque',
    ];

    protected $casts = [
        'est_bloque' => 'boolean',
        'score_detection' => 'float',
        'created_at' => 'datetime',
    ];

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'mission_id');
    }

    public function expediteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'expediteur_id');
    }
}
