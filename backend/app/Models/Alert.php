<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Alert extends Model
{
    protected $fillable = [
        'user_id', 'mission_id', 'type', 'reason', 'status', 'decision',
    ];
}
