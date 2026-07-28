<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TelegramLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'chat_id',
        'message_type',
        'message',
        'status',
        'response_json',
        'sent_at',
    ];

    protected $casts = [
        'response_json' => 'array',
        'sent_at' => 'datetime',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
