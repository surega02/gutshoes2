<?php

namespace App\Services;

use App\Models\Order;
use App\Models\TelegramLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TelegramNotificationService
{
    protected string $botToken;
    protected string $defaultChatId;

    public function __construct()
    {
        $this->botToken = env('TELEGRAM_BOT_TOKEN', 'MOCK_BOT_TOKEN');
        $this->defaultChatId = env('TELEGRAM_CHAT_ID', '@gutshoes_notifications');
    }

    public function sendOrderCreatedNotification(Order $order)
    {
        $chatId = $this->defaultChatId;
        $paymentUrl = route('pakasir.mock', ['order_id' => $order->id]);
        $expiresAt = $order->expires_at ? $order->expires_at->format('H:i') : '15 menit';

        $message = "<b>GutShoes Notification</b> 👟\n\n" .
            "Pesanan <b>#{$order->id}</b> telah berhasil dibuat!\n" .
            "Nama Pembeli: {$order->shipping_name}\n" .
            "Total Pembayaran: <b>Rp " . number_format($order->total, 0, ',', '.') . "</b>\n" .
            "Batas Waktu Bayar: <b>{$expiresAt} WIB (15 Menit)</b>\n\n" .
            "📲 Silakan bayar melalui link berikut:\n" .
            "{$paymentUrl}\n\n" .
            "<i>GutShoes — Never Fake. Only Grails.</i>";

        return $this->sendTelegramMessage($order, $chatId, 'order_created', $message);
    }

    public function sendPaymentSuccessNotification(Order $order)
    {
        $chatId = $this->defaultChatId;

        $message = "<b>Pembayaran Diterima!</b> 🎉\n\n" .
            "Pesanan <b>#{$order->id}</b> sebesar <b>Rp " . number_format($order->total, 0, ',', '.') . "</b> TELAH LUNAS.\n" .
            "Kurir Pengiriman: <b>{$order->courier} {$order->courier_service}</b>\n\n" .
            "Sepatu Anda sedang diverifikasi fisik ulang & disiapkan untuk dikirim dalam 1x24 jam.\n\n" .
            "<i>GutShoes — Verified Authentic Sneakers.</i>";

        return $this->sendTelegramMessage($order, $chatId, 'payment_success', $message);
    }

    public function sendOrderShippedNotification(Order $order)
    {
        $chatId = $this->defaultChatId;
        $trackingNumber = $order->tracking_number ?? 'RESI-PENDING';

        $message = "<b>Pesanan Dalam Pengiriman!</b> 🚚\n\n" .
            "Pesanan <b>#{$order->id}</b> TELAH DIKIRIM.\n" .
            "Ekspedisi: <b>{$order->courier} {$order->courier_service}</b>\n" .
            "Nomor Resi: <code>{$trackingNumber}</code>\n\n" .
            "Gunakan nomor resi di atas untuk melacak posisi paket Anda.\n" .
            "Terima kasih telah berbelanja di GutShoes!";

        return $this->sendTelegramMessage($order, $chatId, 'order_shipped', $message);
    }

    protected function sendTelegramMessage(Order $order, string $chatId, string $type, string $message)
    {
        $response = null;
        $status = 'sent';

        // If real bot token is provided, attempt HTTP call to Telegram Bot API
        if ($this->botToken !== 'MOCK_BOT_TOKEN') {
            try {
                $res = Http::post("https://api.telegram.org/bot{$this->botToken}/sendMessage", [
                    'chat_id' => $chatId,
                    'text' => $message,
                    'parse_mode' => 'HTML',
                ]);
                $response = $res->json();
            } catch (\Exception $e) {
                Log::error("Telegram API Exception: " . $e->getMessage());
                $response = ['error' => $e->getMessage()];
                $status = 'failed';
            }
        } else {
            // Simulated Telegram Bot log for development/testing
            Log::info("Telegram Bot API [{$type}] sent to {$chatId}:\n{$message}");
            $response = [
                'simulated' => true,
                'gateway' => 'Telegram Bot API (sendMessage)',
                'chat_id' => $chatId,
                'preview' => strip_tags(substr($message, 0, 120)) . '...'
            ];
        }

        return TelegramLog::create([
            'order_id' => $order->id,
            'chat_id' => $chatId,
            'message_type' => $type,
            'message' => $message,
            'status' => $status,
            'response_json' => $response,
            'sent_at' => now(),
        ]);
    }
}
