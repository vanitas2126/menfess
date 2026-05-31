<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Menfess extends Model
{
    use HasFactory;

    protected $fillable = [
        'from',
        'to',
        'message',
        'status',
        'image_paths',
    ];

    protected $casts = [
        'image_paths' => 'array',
    ];
}
