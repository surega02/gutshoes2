<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable(['product_id', 'consignor_id', 'agreed_amount', 'status', 'trigger_event', 'paid_at'])]
class ConsignmentPayout extends Model
{
    protected $table = 'consignment_payouts';

    protected function casts(): array
    {
        return [
            'paid_at' => 'datetime',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function consignor(): BelongsTo
    {
        return $this->belongsTo(Consignor::class);
    }
}
