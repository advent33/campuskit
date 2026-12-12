<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('preloved_submissions', function (Blueprint $table) {
            $table->id();
            $table->string('submission_code', 30)->unique(); // Contoh: #PRL001
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete(); // Terisi jika sudah lolos kurasi & masuk katalog
            $table->string('item_name');
            $table->string('usage_duration', 100)->nullable(); // Contoh: Pemakaian 6 bulan
            $table->text('condition_description');
            $table->string('grade', 20)->nullable(); // Grade A, Grade B, Grade C
            $table->decimal('offered_price', 15, 2); // Harga penawaran dari mahasiswa
            $table->decimal('approved_buy_price', 15, 2)->nullable(); // Harga beli disetujui CampusKit
            $table->decimal('resale_price', 15, 2)->nullable(); // Harga jual kembali di katalog
            $table->json('images')->nullable();
            $table->enum('status', ['menunggu_kurasi', 'dijadwalkan_cek', 'disetujui', 'ditolak'])->default('menunggu_kurasi');
            $table->text('admin_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('preloved_submissions');
    }
};