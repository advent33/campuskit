<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VisitorLog extends Model
{
    protected $fillable = [
        'visit_date',
        'views_count',
        'unique_visitors',
    ];

    protected function casts(): array
    {
        return [
            'visit_date' => 'date',
        ];
    }
}