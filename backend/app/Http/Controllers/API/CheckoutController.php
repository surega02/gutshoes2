<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Voucher;
use App\Services\ShippingService;
use App\Services\PakasirPaymentService;
use App\Services\TelegramNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CheckoutController extends Controller
{
    protected $shippingService;
    protected $paymentService;
    protected $telegramService;

    public function __construct(
        ShippingService $shippingService,
        PakasirPaymentService $paymentService,
        TelegramNotificationService $telegramService
    ) {
        $this->shippingService = $shippingService;
        $this->paymentService = $paymentService;
        $this->telegramService = $telegramService;
    }

    public function getShippingRates(Request $request)
    {
        $request->validate([
            'city_id' => 'nullable|string',
            'weight_grams' => 'nullable|integer',
            'subtotal' => 'nullable|numeric',
            'include_insurance' => 'nullable|boolean',
        ]);

        $cityId = $request->get('city_id', '3171'); // Jakarta Selatan default
        $weightGrams = $request->get('weight_grams', 1500);
        $subtotal = $request->get('subtotal', 1000000);
        $includeInsurance = $request->boolean('include_insurance', true);
        $courier = $request->get('courier', 'JNE');

        $ratesData = $this->shippingService->getRates($cityId, $weightGrams, $subtotal, $includeInsurance);
        
        // Filter by courier if requested
        $filteredRates = collect($ratesData['rates'])->filter(function($r) use ($courier) {
            return strtoupper($r['courier']) === strtoupper($courier);
        })->values()->all();

        return response()->json([
            'rates' => count($filteredRates) > 0 ? $filteredRates : $ratesData['rates'],
            'insurance_cost' => $ratesData['insurance_cost'],
            'weight_grams' => $weightGrams,
        ]);
    }

    public function validateVoucher(Request $request)
    {
        $request->validate([
            'code' => 'required|string',
            'subtotal' => 'required|numeric',
        ]);

        $voucher = Voucher::where('code', strtoupper($request->code))->first();

        if (!$voucher) {
            return response()->json(['valid' => false, 'message' => 'Kode voucher tidak ditemukan.'], 404);
        }

        if ($voucher->expires_at && $voucher->expires_at->isPast()) {
            return response()->json(['valid' => false, 'message' => 'Kode voucher sudah kadaluarsa.'], 422);
        }

        if ($voucher->max_uses > 0 && $voucher->used_count >= $voucher->max_uses) {
            return response()->json(['valid' => false, 'message' => 'Kuota voucher telah habis.'], 422);
        }

        if ($request->subtotal < $voucher->min_spend) {
            return response()->json([
                'valid' => false, 
                'message' => 'Minimum belanja untuk voucher ini adalah Rp ' . number_format($voucher->min_spend, 0, ',', '.')
            ], 422);
        }

        $discount = 0;
        if ($voucher->discount_type === 'percentage') {
            $discount = ($request->subtotal * $voucher->discount_value) / 100;
        } else {
            $discount = $voucher->discount_value;
        }

        return response()->json([
            'valid' => true,
            'voucher_id' => $voucher->id,
            'code' => $voucher->code,
            'discount_amount' => $discount,
            'message' => 'Voucher berhasil dipasang!'
        ]);
    }

    public function placeOrder(Request $request)
    {
        // Flexible fallback inputs
        $name = $request->input('shipping_name') ?: $request->input('name', 'Buyer GutShoes');
        $address = $request->input('shipping_address') ?: $request->input('address', 'Alamat Lengkap');
        $city = $request->input('shipping_city') ?: $request->input('city_id', '3171');
        $postalCode = $request->input('shipping_postal_code') ?: $request->input('postal_code', '12110');

        $request->validate([
            'courier' => 'required|string',
            'items' => 'required|array|min:1',
        ]);

        try {
            $checkoutResult = DB::transaction(function() use ($request, $name, $address, $city, $postalCode) {
                $subtotal = 0;
                $productsToReserve = [];

                // 1. Validate all products are listed
                foreach ($request->items as $itemData) {
                    $productId = $itemData['id'] ?? ($itemData['product_id'] ?? null);
                    if (!$productId) {
                        throw new \Exception("ID produk wajib diisi.");
                    }

                    $product = Product::findOrFail($productId);
                    
                    if ($product->status !== 'listed') {
                        throw new \Exception("Produk '{$product->name}' sudah tidak tersedia atau sedang dipesan pembeli lain.");
                    }

                    $subtotal += $product->base_price;
                    $productsToReserve[] = $product;
                }

                // 2. Fetch shipping cost
                $cityId = $request->get('city_id', $city);
                $weightGrams = count($productsToReserve) * 1500; // 1.5kg per shoe
                $includeInsurance = $request->boolean('include_insurance', true) || $request->boolean('shipping_insurance', true);

                $shippingRatesData = $this->shippingService->getRates($cityId, $weightGrams, $subtotal, $includeInsurance);
                
                $selectedCourierCode = strtoupper($request->courier);
                $selectedService = $request->get('courier_service', 'REG');

                $selectedRate = collect($shippingRatesData['rates'])->first(function($rate) use ($selectedCourierCode, $selectedService) {
                    return strtoupper($rate['courier']) === $selectedCourierCode && strtoupper($rate['service']) === strtoupper($selectedService);
                }) ?? $shippingRatesData['rates'][0];

                $shippingCost = $request->filled('shipping_cost') ? (float)$request->shipping_cost : $selectedRate['cost'];
                $insuranceCost = $shippingRatesData['insurance_cost'];

                // 3. Voucher discount calculation
                $discountAmount = 0;
                $voucherId = null;
                if ($request->filled('voucher_code')) {
                    $voucher = Voucher::where('code', strtoupper($request->voucher_code))->first();
                    if ($voucher && (!$voucher->expires_at || $voucher->expires_at->isFuture()) && ($voucher->max_uses == 0 || $voucher->used_count < $voucher->max_uses)) {
                        $voucherId = $voucher->id;
                        if ($voucher->discount_type === 'percentage') {
                            $discountAmount = ($subtotal * $voucher->discount_value) / 100;
                        } else {
                            $discountAmount = $voucher->discount_value;
                        }
                        $voucher->increment('used_count');
                    }
                }

                $total = max(0, ($subtotal + $shippingCost + $insuranceCost) - $discountAmount);

                // 4. Create Order with 15-minute expiration hold
                $order = Order::create([
                    'user_id' => $request->user()?->id,
                    'status' => 'pending_payment',
                    'expires_at' => now()->addMinutes(15), // 15-min inventory lock
                    'subtotal' => $subtotal,
                    'shipping_cost' => $shippingCost,
                    'shipping_insurance_cost' => $insuranceCost,
                    'discount_amount' => $discountAmount,
                    'total' => $total,
                    'courier' => $selectedRate['courier'],
                    'courier_service' => $selectedRate['service'],
                    'shipping_name' => $name,
                    'shipping_address' => $address,
                    'shipping_city' => $city,
                    'shipping_postal_code' => $postalCode,
                    'province_id' => $request->province_id ?? '31',
                    'city_id' => $city,
                    'district_id' => $request->district_id ?? '3171010',
                    'voucher_id' => $voucherId,
                ]);

                // 5. Create Order Items & Lock Products
                foreach ($productsToReserve as $product) {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $product->id,
                        'price_at_purchase' => $product->base_price,
                    ]);

                    $product->update(['status' => 'reserved']);
                }

                // 6. Generate Pakasir Payment Transaction
                $channel = $request->get('payment_channel', 'qris');
                $paymentData = $this->paymentService->createTransaction($order, $channel);

                // 7. Trigger Telegram Order Created Notification
                $this->telegramService->sendOrderCreatedNotification($order);

                return [
                    'order' => $order->load(['items.product', 'payment']),
                    'payment' => $paymentData,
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
