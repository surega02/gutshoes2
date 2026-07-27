<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Create Vouchers table
        Schema::create('vouchers', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('discount_type'); // 'fixed' or 'percentage'
            $table->decimal('discount_value', 12, 2);
            $table->decimal('min_spend', 12, 2)->default(0);
            $table->integer('max_uses')->default(100);
            $table->integer('used_count')->default(0);
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });

        // 2. Add V1 fields to Orders table
        Schema::table('orders', function (Blueprint $table) {
            $table->timestamp('expires_at')->nullable()->after('status');
            $table->decimal('shipping_insurance_cost', 12, 2)->default(0)->after('shipping_cost');
            $table->string('courier_service')->nullable()->after('courier');
            $table->string('province_id')->nullable()->after('shipping_postal_code');
            $table->string('city_id')->nullable()->after('province_id');
            $table->string('district_id')->nullable()->after('city_id');
            $table->foreignId('voucher_id')->nullable()->constrained('vouchers')->onDelete('set null')->after('total');
            $table->decimal('discount_amount', 12, 2)->default(0)->after('voucher_id');
        });

        // 3. Add V1 fields to Payments table
        Schema::table('payments', function (Blueprint $table) {
            $table->string('channel')->nullable()->after('provider_reference'); // qris, va_bca, va_mandiri, ewallet
            $table->json('payload_json')->nullable()->after('paid_at');
        });

        // 4. Create WhatsApp Logs table
        Schema::create('whatsapp_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->nullable()->constrained('orders')->onDelete('set null');
            $table->string('phone');
            $table->string('message_type'); // order_created, payment_success, order_shipped
            $table->string('status')->default('sent'); // sent, failed
            $table->json('response_json')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('whatsapp_logs');

        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn(['channel', 'payload_json']);
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['voucher_id']);
            $table->dropColumn([
                'expires_at',
                'shipping_insurance_cost',
                'courier_service',
                'province_id',
                'city_id',
                'district_id',
                'voucher_id',
                'discount_amount'
            ]);
        });

        Schema::dropIfExists('vouchers');
    }
};
