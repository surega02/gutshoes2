<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable = [
        'order_id',
        'provider',
        'provider_reference',
        'channel',
        'status',
        'amount',
        'paid_at',
        'payload_json',
    ];

    protected $casts = [
        'paid_at' => 'datetime',
        'payload_json' => 'array',
        'amount' => 'float',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
