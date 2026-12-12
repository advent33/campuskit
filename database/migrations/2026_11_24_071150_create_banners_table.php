<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('banners', function (Blueprint $table) {
            $table->id();
            $table->string('badge_text', 100)->nullable(); // Contoh: Selamat Datang di CampusKit, Promo Spesial
            $table->string('title');
            $table->text('subtitle')->nullable();
            $table->string('button_text', 50)->default('Belanja Sekarang');
            $table->string('image_path');
            $table->string('position', 50)->default('homepage_slider'); // homepage_slider, promo_card, kategori_slider
            $table->string('link_url')->default('/katalog');
            $table->integer('views_count')->default(0);
            $table->integer('sort_order')->default(0);
            $table->enum('status', ['aktif', 'nonaktif'])->default('aktif');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('banners');
    }
};