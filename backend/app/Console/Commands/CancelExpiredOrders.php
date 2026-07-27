<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Order;

class CancelExpiredOrders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'orders:cancel-expired';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Cancel unpaid orders that passed their 15-minute inventory hold window and release product status back to listed';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $expiredOrders = Order::where('status', 'pending_payment')
            ->where('expires_at', '<', now())
            ->get();

        $count = 0;
        foreach ($expiredOrders as $order) {
            $order->update(['status' => 'cancelled']);

            foreach ($order->items as $item) {
                if ($item->product && $item->product->status === 'reserved') {
                    $item->product->update(['status' => 'listed']);
                }
            }
            $count++;
        }

        $this->info("Successfully cancelled {$count} expired orders and released inventory.");
        return 0;
    }
}
