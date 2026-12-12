<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrelovedSubmission extends Model
{
    protected $fillable = [
        'submission_code',
        'user_id',
        'category_id',
        'product_id',
        'item_name',
        'usage_duration',
        'condition_description',
        'grade',
        'offered_price',
        'approved_buy_price',
        'resale_price',
        'images',
        'status',
        'admin_notes',
    ];

    protected function casts(): array
    {
        return [
            'offered_price' => 'decimal:2',
            'approved_buy_price' => 'decimal:2',
            'resale_price' => 'decimal:2',
            'images' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}