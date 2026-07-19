<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\PaymentController;

Route::get('/', function () {
    return view('welcome');
});

// Pakasir Payment Simulator Routes
Route::get('/payments/pay-mock/{order_id}', [PaymentController::class, 'mockCheckout'])->name('pakasir.mock');
Route::post('/payments/pay-mock/{order_id}/success', [PaymentController::class, 'processSuccess'])->name('pakasir.success');
Route::post('/payments/pay-mock/{order_id}/cancel', [PaymentController::class, 'processCancel'])->name('pakasir.cancel');
