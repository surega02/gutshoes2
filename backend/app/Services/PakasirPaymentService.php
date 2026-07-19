<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Support\Str;

class PakasirPaymentService
{
    public function createTransaction(Order $order)
    {
        $reference = 'PAK-' . strtoupper(Str::random(10));

        // Create or update payment record
        Payment::updateOrCreate(
            ['order_id' => $order->id],
            [
                'provider' => 'pakasir',
                'provider_reference' => $reference,
                'status' => 'pending',
                'amount' => $order->total,
            ]
        );

        // This returns a URL to our backend mock checkout simulator page
        return route('pakasir.mock', ['order_id' => $order->id]);
    }
}
