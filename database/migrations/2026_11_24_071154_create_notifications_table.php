<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete(); // Null jika target semua pelanggan
            $table->string('title');
            $table->text('message');
            $table->enum('type', ['promo', 'pesanan', 'pembayaran', 'stok', 'pengiriman', 'sistem', 'event', 'ulasan', 'voucher'])->default('sistem');
            $table->enum('target_type', ['semua_pelanggan', 'pelanggan_tertentu'])->default('pelanggan_tertentu');
            $table->string('action_url')->nullable();
            $table->boolean('is_read')->default(false);
            $table->enum('status', ['terkirim', 'gagal'])->default('terkirim');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};