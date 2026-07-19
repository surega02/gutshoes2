<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\ProductController;
use App\Http\Controllers\API\CheckoutController;
use App\Http\Controllers\API\AdminController;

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

// Authenticated Routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth profile & logout
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Checkout & Order Placement
    Route::post('/checkout/rates', [CheckoutController::class, 'getShippingRates']);
    Route::post('/checkout/place', [CheckoutController::class, 'placeOrder']);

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
