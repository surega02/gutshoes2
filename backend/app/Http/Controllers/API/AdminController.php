<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductMedia;
use App\Models\Verification;
use App\Models\Order;
use App\Models\Consignor;
use App\Models\ConsignmentPayout;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    // Dashboard Stats
    public function dashboardStats()
    {
        $totalSales = Order::where('status', 'paid')
            ->orWhere('status', 'processing')
            ->orWhere('status', 'shipped')
            ->orWhere('status', 'delivered')
            ->sum('total');

        return response()->json([
            'total_sales' => (float)$totalSales,
            'pending_verifications_count' => Product::where('status', 'pending_verification')->count(),
            'listed_count' => Product::where('status', 'listed')->count(),
            'sold_count' => Product::where('status', 'sold')->count(),
            'consignments_count' => Product::where('inventory_type', 'consignment')->count(),
            'orders_count' => Order::count(),
        ]);
    }

    // List all products for admin
    public function indexProducts()
    {
        $products = Product::with(['media', 'verification', 'consignor'])
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($products);
    }

    // Create a new product listing
    public function storeProduct(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'brand' => 'required|string|max:255',
            'category' => 'nullable|string|max:255',
            'size' => 'required|string|max:10',
            'base_price' => 'required|numeric|min:0',
            'condition' => 'required|string|max:50',
            'description' => 'nullable|string',
            'inventory_type' => 'required|in:stock,consignment',
            'consignor_id' => 'nullable|required_if:inventory_type,consignment|exists:consignors,id',
            'cost_basis' => 'nullable|required_if:inventory_type,stock|numeric|min:0',
            'images' => 'nullable|array', // base64 or urls for simulation
            'images.*' => 'string',
        ]);

        $product = DB::transaction(function() use ($request) {
            $product = Product::create([
                'name' => $request->name,
                'brand' => $request->brand,
                'category' => $request->category,
                'size' => $request->size,
                'base_price' => $request->base_price,
                'condition' => $request->condition,
                'description' => $request->description,
                'inventory_type' => $request->inventory_type,
                'consignor_id' => $request->consignor_id,
                'cost_basis' => $request->cost_basis,
                'status' => 'pending_verification', // starts unlisted
            ]);

            // Add mock media if provided
            if ($request->has('images') && !empty($request->images)) {
                foreach ($request->images as $idx => $url) {
                    ProductMedia::create([
                        'product_id' => $product->id,
                        'type' => count($request->images) > 1 ? 'image_360' : 'photo',
                        'sequence_order' => $idx,
                        'file_url' => $url,
                    ]);
                }
            } else {
                // Fallback default shoe image
                ProductMedia::create([
                    'product_id' => $product->id,
                    'type' => 'photo',
                    'sequence_order' => 0,
                    'file_url' => 'https://lh3.googleusercontent.com/aida-public/AB6AXuDo85Na7Vs-fEEMwcgPOtQ9kRIkPa3dPKUPO_Die2-kQE9mx6UXtYXa7-wo4BSL3XxmTsNnnIi6SIx3Uo5xzZHYBKzArtUMrDsXtub_rW8rJz5_oFjtR3j02Bj4aueQ6C8FbOS579L3TVR5mFPLCgiAXm0XPDQ-Yhh-Jw-HsTzM13kbJyM1AkaIL6NsmxswcfZlxxdC5UfSNtq6mIvm-HOC_VIjh_6SR6L80oU09FKnaeeSkHAIMvBFrYyROhFF9GHDAqLXR4KHvao',
                ]);
            }

            return $product;
        });

        return response()->json($product->load('media'), 201);
    }

    // Verify a product listing
    public function verifyProduct(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'checklist' => 'required|array',
            'checklist.stitching' => 'required|boolean',
            'checklist.glue' => 'required|boolean',
            'checklist.sole' => 'required|boolean',
            'checklist.logo' => 'required|boolean',
            'checklist.tag' => 'required|boolean',
            'checklist.smell' => 'required|boolean',
            'notes' => 'nullable|string',
        ]);

        // Check if all elements in the checklist are true
        $passed = collect($request->checklist)->every(fn($val) => $val === true);

        if (!$passed) {
            return response()->json([
                'message' => 'Verification failed. All authenticity checklist criteria must be met.'
            ], 422);
        }

        DB::transaction(function() use ($product, $request) {
            Verification::updateOrCreate(
                ['product_id' => $product->id],
                [
                    'checklist_json' => $request->checklist,
                    'verified_by' => $request->user()->id,
                    'verified_at' => now(),
                    'notes' => $request->notes,
                ]
            );

            $product->update(['status' => 'listed']);
        });

        return response()->json([
            'message' => 'Product verified successfully and listed on the marketplace.',
            'product' => $product->load('verification')
        ]);
    }

    // List all orders for admin
    public function indexOrders()
    {
        $orders = Order::with('items.product')->orderBy('created_at', 'desc')->get();
        return response()->json($orders);
    }

    // Update order status/shipping tracking
    public function updateShipping(Request $request, $id)
    {
        $order = Order::with('items.product')->findOrFail($id);

        $request->validate([
            'status' => 'required|in:processing,shipped,delivered,cancelled',
            'tracking_number' => 'nullable|string',
        ]);

        DB::transaction(function() use ($order, $request) {
            $order->update([
                'status' => $request->status,
                'tracking_number' => $request->tracking_number ?? $order->tracking_number,
            ]);

            // If status changed to shipped, trigger Telegram tracking notification
            if ($request->status === 'shipped' && $request->tracking_number) {
                app(\App\Services\TelegramNotificationService::class)->sendOrderShippedNotification($order);
            }

            // If shipping delivered, trigger consignment payouts
            if ($request->status === 'delivered') {
                foreach ($order->items as $item) {
                    $product = $item->product;
                    
                    if ($product->inventory_type === 'consignment') {
                        $payout = ConsignmentPayout::where('product_id', $product->id)->first();
                        if ($payout) {
                            $payout->update([
                                'paid_at' => now(),
                                'status' => 'paid'
                            ]);
                        }
                    }
                }
            }
        });

        return response()->json($order);
    }

    // List Consignors
    public function indexConsignors()
    {
        $consignors = Consignor::with('products')->get();
        return response()->json($consignors);
    }

    // Add Consignor
    public function storeConsignor(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'contact_info' => 'nullable|string',
            'bank_info' => 'nullable|string',
        ]);

        $consignor = Consignor::create($request->all());

        return response()->json($consignor, 201);
    }

    // Consignment Payouts
    public function indexPayouts()
    {
        $payouts = ConsignmentPayout::with(['product', 'consignor'])->get();
        return response()->json($payouts);
    }

    public function payConsignor($id)
    {
        $payout = ConsignmentPayout::findOrFail($id);
        $payout->update([
            'status' => 'paid',
            'paid_at' => now()
        ]);

        return response()->json($payout);
    }
}
