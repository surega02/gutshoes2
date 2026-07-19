<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable(['product_id', 'type', 'sequence_order', 'file_url'])]
class ProductMedia extends Model
{
    protected $table = 'product_media';

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
