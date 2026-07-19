<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'name', 'brand', 'category', 'size', 'base_price', 'condition', 
    'description', 'status', 'inventory_type', 'consignor_id', 'cost_basis'
])]
class Product extends Model
{
    public function consignor(): BelongsTo
    {
        return $this->belongsTo(Consignor::class);
    }

    public function media(): HasMany
    {
        return $this->hasMany(ProductMedia::class);
    }

    public function verification(): HasOne
    {
        return $this->hasOne(Verification::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function payout(): HasOne
    {
        return $this->hasOne(ConsignmentPayout::class);
    }
}
