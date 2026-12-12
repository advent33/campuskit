<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->string('sku', 30)->unique(); // Contoh: #CKP001
            $table->string('name');
            $table->string('slug')->unique();
            $table->enum('condition', ['baru', 'preloved'])->default('baru');
            $table->string('condition_note')->nullable(); // Contoh: Bekas (Fungsi normal), Baru (Original)
            $table->string('warranty', 100)->nullable(); // Contoh: 3 Bulan, Garansi Resmi 1 Tahun
            $table->decimal('price', 15, 2);
            $table->decimal('original_price', 15, 2)->nullable(); // Harga coret sebelum diskon
            $table->integer('stock')->default(0);
            $table->text('short_description')->nullable();
            $table->longText('description')->nullable();
            $table->json('specifications')->nullable(); // Array key-value spesifikasi
            $table->json('variants')->nullable(); // Array pilihan varian/ukuran/warna
            $table->boolean('is_featured')->default(false);
            $table->enum('status', ['aktif', 'nonaktif'])->default('aktif');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};