<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Support\Str;

class PakasirPaymentService
{
    public function createTransaction(Order $order, string $channel = 'qris')
    {
        $reference = 'PAK-' . strtoupper(Str::random(10));

        $payment = Payment::updateOrCreate(
            ['order_id' => $order->id],
            [
                'provider' => 'pakasir',
                'provider_reference' => $reference,
                'channel' => $channel,
                'status' => 'pending',
                'amount' => $order->total,
                'payload_json' => [
                    'checkout_url' => route('pakasir.mock', ['order_id' => $order->id]),
                    'qr_string' => '00020101021226670016ID.CO.PAKASIR.WWW01189360091430000000010215PAK' . $order->id . '5204599953033605802ID5910GutShoes6007JAKARTA61051219062070703A0163044F8A',
                    'va_number' => '8808' . str_pad($order->id, 8, '0', STR_PAD_LEFT),
                    'channel' => $channel,
                ]
            ]
        );

        return [
            'reference' => $reference,
            'channel' => $channel,
            'amount' => $order->total,
            'payment_url' => route('pakasir.mock', ['order_id' => $order->id]),
            'qr_code' => $payment->payload_json['qr_string'],
            'va_number' => $payment->payload_json['va_number'],
            'expires_at' => $order->expires_at ? $order->expires_at->toIso8601String() : null,
        ];
    }

    public function handleWebhook(array $payload, string $signatureHeader = null): bool
    {
        $orderId = $payload['order_id'] ?? null;
        $status = $payload['status'] ?? null;

        if (!$orderId) {
            return false;
        }

        $order = Order::find($orderId);
        if (!$order) {
            return false;
        }

        $payment = $order->payment;
        if (!$payment) {
            return false;
        }

        if ($status === 'success' || $status === 'PAID') {
            $payment->update([
                'status' => 'success',
                'paid_at' => now(),
                'payload_json' => array_merge($payment->payload_json ?? [], ['webhook_received_at' => now()->toDateTimeString()]),
            ]);

            $order->update(['status' => 'paid']);

            // Update item statuses to sold
            foreach ($order->items as $item) {
                if ($item->product) {
                    $item->product->update(['status' => 'sold']);
                }
            }

            // Trigger Telegram Notification
            app(TelegramNotificationService::class)->sendPaymentSuccessNotification($order);

            return true;
        }

        return false;
    }
}
