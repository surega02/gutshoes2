<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'status',
        'expires_at',
        'subtotal',
        'shipping_cost',
        'shipping_insurance_cost',
        'total',
        'courier',
        'courier_service',
        'tracking_number',
        'shipping_name',
        'shipping_address',
        'shipping_city',
        'shipping_postal_code',
        'province_id',
        'city_id',
        'district_id',
        'voucher_id',
        'discount_amount',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'subtotal' => 'float',
        'shipping_cost' => 'float',
        'shipping_insurance_cost' => 'float',
        'discount_amount' => 'float',
        'total' => 'float',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    public function voucher(): BelongsTo
    {
        return $this->belongsTo(Voucher::class);
    }

    public function whatsappLogs(): HasMany
    {
        return $this->hasMany(WhatsAppLog::class);
    }

    public function telegramLogs(): HasMany
    {
        return $this->hasMany(TelegramLog::class);
    }
}
