<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\ShippingService;
use App\Services\PakasirPaymentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CheckoutController extends Controller
{
    protected $shippingService;
    protected $paymentService;

    public function __construct(ShippingService $shippingService, PakasirPaymentService $paymentService)
    {
        $this->shippingService = $shippingService;
        $this->paymentService = $paymentService;
    }

    public function getShippingRates(Request $request)
    {
        $request->validate([
            'city' => 'required|string',
            'postal_code' => 'required|string',
        ]);

        $rates = $this->shippingService->getRates($request->city, $request->postal_code);

        return response()->json($rates);
    }

    public function placeOrder(Request $request)
    {
        $request->validate([
            'shipping_name' => 'required|string|max:255',
            'shipping_address' => 'required|string',
            'shipping_city' => 'required|string|max:255',
            'shipping_postal_code' => 'required|string|max:20',
            'courier' => 'required|string',
            'items' => 'required|array',
            'items.*.id' => 'required|exists:products,id',
        ]);

        try {
            $checkoutResult = DB::transaction(function() use ($request) {
                $subtotal = 0;
                $productsToReserve = [];

                // 1. Validate all products are listed
                foreach ($request->items as $itemData) {
                    $product = Product::findOrFail($itemData['id']);
                    
                    if ($product->status !== 'listed') {
                        throw new \Exception("Product '{$product->name}' is no longer available.");
                    }

                    $subtotal += $product->base_price;
                    $productsToReserve[] = $product;
                }

                // 2. Fetch shipping cost
                $rates = $this->shippingService->getRates($request->shipping_city, $request->shipping_postal_code);
                $selectedCourier = collect($rates)->firstWhere('code', $request->courier);
                $shippingCost = $selectedCourier ? $selectedCourier['cost'] : 0;
                $total = $subtotal + $shippingCost;

                // 3. Create Order
                $order = Order::create([
                    'user_id' => $request->user()?->id, // nullable for guest checkouts
                    'status' => 'pending_payment',
                    'subtotal' => $subtotal,
                    'shipping_cost' => $shippingCost,
                    'total' => $total,
                    'courier' => $request->courier,
                    'shipping_name' => $request->shipping_name,
                    'shipping_address' => $request->shipping_address,
                    'shipping_city' => $request->shipping_city,
                    'shipping_postal_code' => $request->shipping_postal_code,
                ]);

                // 4. Create Order Items & Reserve Products
                foreach ($productsToReserve as $product) {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $product->id,
                        'price_at_purchase' => $product->base_price,
                    ]);

                    // Reserve product status
                    $product->update(['status' => 'reserved']);
                }

                // 5. Generate Pakasir payment url
                $paymentUrl = $this->paymentService->createTransaction($order);

                return [
                    'order' => $order,
                    'payment_url' => $paymentUrl,
                ];
            });

            return response()->json($checkoutResult, 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage()
            ], 422);
        }
    }
}
