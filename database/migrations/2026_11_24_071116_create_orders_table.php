<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 30)->unique(); // Contoh: CK20250818001
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('promo_id')->nullable()->constrained('promos')->nullOnDelete();
            $table->string('recipient_name');
            $table->string('recipient_email');
            $table->string('recipient_phone', 20);
            $table->text('shipping_address');
            $table->decimal('subtotal', 15, 2);
            $table->decimal('discount_amount', 15, 2)->default(0);
            $table->decimal('shipping_cost', 15, 2)->default(0);
            $table->decimal('total_amount', 15, 2);
            $table->string('shipping_method', 50)->default('Reguler'); // Reguler / Express
            $table->string('courier', 50)->nullable(); // JNE, J&T Express, SiCepat, AnterAja, TIKI
            $table->string('tracking_number', 100)->nullable(); // No. Resi
            $table->string('estimated_delivery', 50)->nullable(); // Contoh: 2 - 5 hari
            $table->enum('status', ['belum_dibayar', 'diproses', 'dikirim', 'selesai', 'dibatalkan'])->default('belum_dibayar');
            $table->timestamp('payment_deadline')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};