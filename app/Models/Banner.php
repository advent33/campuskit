<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Banner extends Model
{
    protected $fillable = [
        'badge_text',
        'title',
        'subtitle',
        'button_text',
        'image_path',
        'position',
        'link_url',
        'views_count',
        'sort_order',
        'status',
    ];
}