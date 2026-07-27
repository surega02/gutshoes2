<?php

namespace App\Services;

use App\Models\Order;
use App\Models\WhatsAppLog;
use Illuminate\Support\Facades\Log;

class WhatsAppNotificationService
{
    public function sendOrderCreatedNotification(Order $order)
    {
        $phone = $order->shipping_address ?? '081234567890';
        $paymentUrl = route('pakasir.mock', ['order_id' => $order->id]);
        $expiresAt = $order->expires_at ? $order->expires_at->format('H:i') : '15 menit';

        $message = "Halo {$order->shipping_name}! 👟 Pesanan GutShoes #{$order->id} telah berhasil dibuat.\n\n" .
            "Total: Rp " . number_format($order->total, 0, ',', '.') . "\n" .
            "Batas Waktu Pembayaran: {$expiresAt} WIB (15 menit)\n\n" .
            "Silakan lakukan pembayaran melalui link berikut:\n{$paymentUrl}\n\n" .
            "Terima kasih telah berbelanja di GutShoes!";

        return $this->logAndSimulate($order, $phone, 'order_created', $message);
    }

    public function sendPaymentSuccessNotification(Order $order)
    {
        $phone = $order->shipping_address ?? '081234567890';

        $message = "Hore! 🎉 Pembayaran untuk pesanan GutShoes #{$order->id} sebesar Rp " . number_format($order->total, 0, ',', '.') . " TELAH DITERIMA.\n\n" .
            "Sepatu Anda sedang disiapkan dan diverifikasi ulang sebelum dikirim via {$order->courier} {$order->courier_service}.\n\n" .
            "GutShoes — Verified Authentic Sneakers.";

        return $this->logAndSimulate($order, $phone, 'payment_success', $message);
    }

    public function sendOrderShippedNotification(Order $order)
    {
        $phone = $order->shipping_address ?? '081234567890';
        $trackingNumber = $order->tracking_number ?? 'RESI-PENDING';

        $message = "Pesanan GutShoes #{$order->id} Anda TELAH DIKIRIM! 🚚\n\n" .
            "Kurir: {$order->courier} {$order->courier_service}\n" .
            "Nomor Resi: {$trackingNumber}\n\n" .
            "Anda dapat memantau status pengiriman melalui website kurir bersangkutan. Terima kasih!";

        return $this->logAndSimulate($order, $phone, 'order_shipped', $message);
    }

    protected function logAndSimulate(Order $order, string $phone, string $type, string $message)
    {
        Log::info("WhatsApp API Notification [{$type}] sent to {$phone}:\n{$message}");

        return WhatsAppLog::create([
            'order_id' => $order->id,
            'phone' => $phone,
            'message_type' => $type,
            'status' => 'sent',
            'response_json' => [
                'simulated' => true,
                'gateway' => 'Fonnte/Wablas Gateway',
                'message_preview' => substr($message, 0, 100) . '...'
            ],
            'sent_at' => now(),
        ]);
    }
}
