<?php

// app/Modules/Moderation/Models/Alerte.php

namespace App\Modules\Moderation\Models;

use App\Modules\Identity\Models\User;
use App\Modules\Messaging\Models\Message;
use App\Modules\Missions\Models\Mission;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alerte extends Model
{
    protected $table = 'alertes';

    protected $fillable = [
        'utilisateur_id',
        'message_id',
        'mission_id',
        'type_alerte',
        'niveau',
        'statut',
        'traite_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'traite_at' => 'datetime',
    ];

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function message(): BelongsTo
    {
        return $this->belongsTo(Message::class, 'message_id');
    }

    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class, 'mission_id');
    }
}
