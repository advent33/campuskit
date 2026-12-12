<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebsiteContent extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'type',
        'category',
        'thumbnail',
        'excerpt',
        'content',
        'sort_order',
        'status',
    ];
}