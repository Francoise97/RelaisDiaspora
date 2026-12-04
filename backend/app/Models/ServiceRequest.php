<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceRequest extends Model
{
    protected $table = 'requests';

    protected $fillable = [
        'client_id', 'type', 'title', 'description', 'budget_cap',
        'details', 'location', 'deadline', 'status',
    ];

    protected function casts(): array
    {
        return ['details' => 'array', 'deadline' => 'datetime'];
    }
}
