<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Offer extends Model
{
    protected $fillable = [
        'request_id', 'intervenant_id', 'price', 'delay_hours', 'message', 'status',
    ];
}
