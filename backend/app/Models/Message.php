<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $fillable = [
        'mission_id', 'sender_id', 'body', 'display_body', 'blocked',
    ];

    protected $casts = ['blocked' => 'boolean'];
}
