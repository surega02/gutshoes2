<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\CheckoutController;
use App\Http\Controllers\API\AdminController;
use App\Http\Controllers\API\ReviewController;
use App\Services\PakasirPaymentService;
use Illuminate\Http\Request;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public Auth routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Public Product routes
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/brands', [ProductController::class, 'brands']);
Route::get('/products/sizes', [ProductController::class, 'sizes']);
Route::get('/products/{id}', [ProductController::class, 'show'])->where('id', '[0-9]+');

// Public Shipping & Voucher routes
Route::post('/checkout/rates', [CheckoutController::class, 'getShippingRates']);
Route::post('/vouchers/validate', [CheckoutController::class, 'validateVoucher']);

// Public Reviews & Feedback routes
Route::get('/reviews', [ReviewController::class, 'index']);
Route::post('/reviews', [ReviewController::class, 'store']);

// Pakasir Payment Webhook Callback
Route::post('/payments/pakasir/webhook', function(Request $request, PakasirPaymentService $paymentService) {
    $success = $paymentService->handleWebhook($request->all());
    return response()->json(['success' => $success]);
})->name('pakasir.webhook');

// Mock Pakasir Checkout Simulator View
Route::get('/payments/pakasir/mock/{order_id}', function($order_id) {
    $order = \App\Models\Order::with('payment')->findOrFail($order_id);
    return response()->json([
        'message' => 'Pakasir Payment Gateway Simulator',
        'order_id' => $order->id,
        'amount' => $order->total,
        'status' => $order->status,
        'payment' => $order->payment,
    ]);
})->name('pakasir.mock');

// Public Place Order
Route::post('/checkout/place', [CheckoutController::class, 'placeOrder']);

// Authenticated Routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth profile & logout
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Admin-Only Routes
    Route::middleware('admin')->group(function () {
        Route::get('/admin/stats', [AdminController::class, 'dashboardStats']);
        Route::get('/admin/products', [AdminController::class, 'indexProducts']);
        Route::post('/admin/products', [AdminController::class, 'storeProduct']);
        Route::post('/admin/products/{id}/verify', [AdminController::class, 'verifyProduct']);
        Route::get('/admin/orders', [AdminController::class, 'indexOrders']);
        Route::put('/admin/orders/{id}/shipping', [AdminController::class, 'updateShipping']);
        Route::get('/admin/consignors', [AdminController::class, 'indexConsignors']);
        Route::post('/admin/consignors', [AdminController::class, 'storeConsignor']);
        Route::get('/admin/payouts', [AdminController::class, 'indexPayouts']);
        Route::post('/admin/payouts/{id}/pay', [AdminController::class, 'payConsignor']);
    });
});
