<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MissionStep extends Model
{
    protected $fillable = [
        'mission_id', 'status', 'comment', 'proof_path', 'proof_taken_at',
    ];

    protected function casts(): array
    {
        return ['proof_taken_at' => 'datetime'];
    }
}
