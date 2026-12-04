<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentEvent extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'payment_id', 'from_status', 'to_status', 'metadata', 'actor_id', 'created_at',
    ];

    protected function casts(): array
    {
        return ['metadata' => 'array'];
    }
}
