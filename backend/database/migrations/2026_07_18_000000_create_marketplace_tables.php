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
        Schema::create('consignors', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('contact_info')->nullable();
            $table->text('bank_info')->nullable();
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('brand');
            $table->string('category')->nullable();
            $table->string('size');
            $table->decimal('base_price', 12, 2);
            $table->string('condition'); // e.g., 'Deadstock', 'New In Box', 'Lightly Used'
            $table->text('description')->nullable();
            $table->string('status')->default('pending_verification'); // pending_verification, listed, reserved, sold, archived
            $table->string('inventory_type'); // stock, consignment
            $table->foreignId('consignor_id')->nullable()->constrained('consignors')->onDelete('set null');
            $table->decimal('cost_basis', 12, 2)->nullable(); // for stock items
            $table->timestamps();
        });

        Schema::create('product_media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->string('type'); // image_360, photo, model_3d
            $table->integer('sequence_order')->default(0); // order for 360 images
            $table->text('file_url');
            $table->timestamps();
        });

        Schema::create('verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->json('checklist_json'); // checklist results stored as JSON
            $table->foreignId('verified_by')->constrained('users')->onDelete('cascade');
            $table->timestamp('verified_at');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null'); // nullable for guest checkout
            $table->string('status')->default('pending_payment'); // pending_payment, paid, processing, shipped, delivered, cancelled
            $table->decimal('subtotal', 12, 2);
            $table->decimal('shipping_cost', 12, 2);
            $table->decimal('total', 12, 2);
            $table->string('courier'); // JNE, J&T, SiCepat
            $table->string('tracking_number')->nullable();
            $table->string('shipping_name');
            $table->string('shipping_address');
            $table->string('shipping_city');
            $table->string('shipping_postal_code');
            $table->timestamps();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->onDelete('cascade');
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->decimal('price_at_purchase', 12, 2);
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->onDelete('cascade');
            $table->string('provider')->default('pakasir');
            $table->string('provider_reference')->nullable();
            $table->string('status')->default('pending'); // pending, success, failed
            $table->decimal('amount', 12, 2);
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });

        Schema::create('consignment_payouts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->foreignId('consignor_id')->constrained('consignors')->onDelete('cascade');
            $table->decimal('agreed_amount', 12, 2);
            $table->string('status')->default('pending'); // pending, paid
            $table->string('trigger_event')->default('delivery_confirmed');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('consignment_payouts');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('verifications');
        Schema::dropIfExists('product_media');
        Schema::dropIfExists('products');
        Schema::dropIfExists('consignors');
    }
};
