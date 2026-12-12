<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('transaction_number', 35)->unique(); // Contoh: TRX20250818001
            $table->string('payment_method', 50); // Transfer Bank, QRIS, E-Wallet, Kartu Kredit, COD
            $table->string('payment_channel', 50)->nullable(); // BCA, BRI, GoPay, OVO, Dana, ShopeePay, QRIS
            $table->string('virtual_account_number', 50)->nullable();
            $table->decimal('amount', 15, 2);
            $table->string('proof_image')->nullable(); // Bukti bayar
            $table->enum('status', ['menunggu_verifikasi', 'terverifikasi', 'ditolak', 'kedaluwarsa', 'refund'])->default('menunggu_verifikasi');
            $table->text('admin_note')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};