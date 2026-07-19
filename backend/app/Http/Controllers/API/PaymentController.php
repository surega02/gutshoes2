<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ConsignmentPayout;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function mockCheckout($order_id)
    {
        $order = Order::with('items.product')->findOrFail($order_id);
        $payment = Payment::where('order_id', $order_id)->first();

        // Render a simulated checkout portal page (Blade view)
        return view('pakasir_mock', [
            'order' => $order,
            'payment' => $payment
        ]);
    }

    public function processSuccess($order_id)
    {
        $order = Order::with('items.product')->findOrFail($order_id);
        $payment = Payment::where('order_id', $order_id)->first();

        DB::transaction(function() use ($order, $payment) {
            // Update payment status
            $payment->update([
                'status' => 'success',
                'paid_at' => now(),
            ]);

            // Update order status
            $order->update([
                'status' => 'paid',
            ]);

            // Update product statuses to sold and handle consignment payouts
            foreach ($order->items as $item) {
                $product = $item->product;
                $product->update(['status' => 'sold']);

                // If consignment, create a payout entry
                if ($product->inventory_type === 'consignment' && $product->consignor_id) {
                    // Let's assume the consignor gets 85% of the base_price, and GutShoes keeps 15% markup
                    $payoutAmount = $product->base_price * 0.85;

                    ConsignmentPayout::create([
                        'product_id' => $product->id,
                        'consignor_id' => $product->consignor_id,
                        'agreed_amount' => $payoutAmount,
                        'status' => 'pending',
                        'trigger_event' => 'delivery_confirmed',
                    ]);
                }
            }
        });

        // Redirect to React SPA frontend success page
        return redirect('http://localhost:5173/checkout/success?order_id=' . $order_id);
    }

    public function processCancel($order_id)
    {
        $order = Order::with('items.product')->findOrFail($order_id);
        $payment = Payment::where('order_id', $order_id)->first();

        DB::transaction(function() use ($order, $payment) {
            $payment->update(['status' => 'failed']);
            $order->update(['status' => 'cancelled']);

            // Revert products back to listed
            foreach ($order->items as $item) {
                $item->product->update(['status' => 'listed']);
            }
        });

        // Redirect to React SPA frontend cancel page
        return redirect('http://localhost:5173/checkout/cancel?order_id=' . $order_id);
    }
}
