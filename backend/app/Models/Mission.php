<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mission extends Model
{
    protected $fillable = [
        'request_id', 'client_id', 'intervenant_id', 'status', 'delivery_code_hash',
    ];
}
