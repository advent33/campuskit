<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Notification;
use App\Models\Product;
use App\Models\Promo;
use App\Models\Setting;
use App\Models\User;
use App\Models\UserAddress;
use App\Models\WebsiteContent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Akun Admin & User Default
        $admin = User::create([
            'name' => 'Administrator CampusKit',
            'email' => 'admin@gmail.com',
            'phone' => '081234567890',
            'password' => Hash::make('123123'),
            'role' => 'admin',
            'institution' => 'Politeknik Negeri Medan',
            'status' => 'aktif',
        ]);

        $user = User::create([
            'name' => 'Andi Pratama',
            'email' => 'user@gmail.com',
            'phone' => '081298765432',
            'password' => Hash::make('123123'),
            'role' => 'customer',
            'institution' => 'Politeknik Negeri Medan',
            'status' => 'aktif',
        ]);

        UserAddress::create([
            'user_id' => $user->id,
            'label' => 'Rumah',
            'recipient_name' => 'Andi Pratama',
            'phone' => '081298765432',
            'address' => 'Jl. Melati No. 12, Kec. Medan Baru',
            'city' => 'Kota Medan',
            'province' => 'Sumatera Utara',
            'postal_code' => '20152',
            'is_primary' => true,
        ]);

        // 2. Kategori Produk (8 Kategori Terkurasi Mahasiswa)
        $categories = [
            ['name' => 'Pakaian & Jaket', 'slug' => 'pakaian-jaket', 'icon' => 'Shirt', 'description' => 'Kemeja kuliah, kaos, hoodie, jaket, celana, dan pakaian harian.', 'status' => 'aktif'],
            ['name' => 'Tas & Sepatu', 'slug' => 'tas-sepatu', 'icon' => 'Backpack', 'description' => 'Tas ransel laptop, totebag kuliah, dan sepatu sneakers.', 'status' => 'aktif'],
            ['name' => 'Buku & Alat Tulis', 'slug' => 'buku-alat-tulis', 'icon' => 'BookOpen', 'description' => 'Buku kuliah, diktat, binder, pulpen, dan perlengkapan belajar.', 'status' => 'aktif'],
            ['name' => 'Elektronik & Gadget', 'slug' => 'elektronik-gadget', 'icon' => 'Laptop', 'description' => 'Laptop, mouse, keyboard, headphone, dan perangkat elektronik.', 'status' => 'aktif'],
            ['name' => 'Perlengkapan Kampus', 'slug' => 'perlengkapan-kampus', 'icon' => 'GraduationCap', 'description' => 'Jas laboratorium, lanyard ID card, tumbler, dan kebutuhan aktivitas kampus.', 'status' => 'aktif'],
            ['name' => 'Kebutuhan Kos', 'slug' => 'kebutuhan-kos', 'icon' => 'LampDesk', 'description' => 'Lampu meja belajar, rak buku mini, teko listrik, dan organizer meja.', 'status' => 'aktif'],
            ['name' => 'Olahraga & Hobi', 'slug' => 'olahraga-hobi', 'icon' => 'Dumbbell', 'description' => 'Peralatan olahraga, alat musik, dan perlengkapan kegiatan UKM.', 'status' => 'aktif'],
            ['name' => 'Kesehatan & Perawatan Diri', 'slug' => 'kesehatan-perawatan-diri', 'icon' => 'HeartPulse', 'description' => 'Skincare harian, parfum, kotak P3K kecil, dan vitamin mahasiswa.', 'status' => 'aktif'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        // 3. Produk Contoh (Baru & Preloved)
        $products = [
            [
                'category_id' => 4,
                'sku' => '#CKP001',
                'name' => 'Laptop Asus ROG Strix G15 (Preloved)',
                'slug' => 'laptop-asus-rog-strix-g15-preloved',
                'condition' => 'preloved',
                'condition_note' => 'Bekas (Fungsi 100% normal, mulus pemakaian 6 bulan)',
                'warranty' => '3 Bulan Garansi Toko',
                'price' => 14500000,
                'original_price' => 18000000,
                'stock' => 5,
                'short_description' => 'Laptop gaming dan desain performa tinggi cocok untuk mahasiswa teknik dan multimedia.',
                'description' => 'Laptop ASUS ROG Strix G15 ditenagai prosesor AMD Ryzen 7, RAM 16GB DDR4, dan NVIDIA GeForce RTX 3050. Sudah melewati uji kelayakan fisik dan fungsi oleh tim CampusKit.',
                'specifications' => [
                    'Processor' => 'AMD Ryzen 7 4800H',
                    'RAM' => '16 GB DDR4',
                    'Storage' => '512 GB NVMe SSD',
                    'VGA' => 'NVIDIA GeForce RTX 3050',
                    'Layar' => '15.6" FHD 144Hz',
                ],
                'variants' => ['Ryzen 7 / 16GB / 512GB'],
                'is_featured' => true,
                'status' => 'aktif',
            ],
            [
                'category_id' => 2,
                'sku' => '#CKP002',
                'name' => 'Tas Ransel Campus Minimalis',
                'slug' => 'tas-ransel-campus-minimalis',
                'condition' => 'baru',
                'condition_note' => 'Baru (Original & Tahan Air)',
                'warranty' => '1 Tahun Garansi Jahitan',
                'price' => 150000,
                'original_price' => 185000,
                'stock' => 28,
                'short_description' => 'Tas ransel anti air dengan kompartemen khusus laptop hingga 15.6 inch.',
                'description' => 'Tas Ransel Campus dirancang khusus untuk mobilitas mahasiswa dengan bahan polyester water-repellent dan bantalan punggung ergonomis.',
                'specifications' => [
                    'Material' => 'Polyester Water-Repellent',
                    'Kapasitas Laptop' => 'Hingga 15.6 Inch',
                    'Dimensi' => '45 x 30 x 15 cm',
                ],
                'variants' => ['Hitam', 'Navy Blue', 'Abu-abu'],
                'is_featured' => true,
                'status' => 'aktif',
            ],
            [
                'category_id' => 2,
                'sku' => '#CKP003',
                'name' => 'Sepatu Sneakers Casual (Preloved)',
                'slug' => 'sepatu-sneakers-casual-preloved',
                'condition' => 'preloved',
                'condition_note' => 'Bekas Layak Pakai (Sudah laundry & steril)',
                'warranty' => '7 Hari Garansi Retur',
                'price' => 200000,
                'original_price' => 250000,
                'stock' => 4,
                'short_description' => 'Sneakers ringan dan nyaman dipakai kuliah seharian.',
                'description' => 'Sepatu sneakers preloved pilihan dengan kondisi sol masih 90% tebal, sudah dibersihkan profesional dan siap pakai.',
                'specifications' => [
                    'Bahan' => 'Mesh & Synthetic Leather',
                    'Sol' => 'Phylon Ringan',
                ],
                'variants' => ['Abu-abu / 41', 'Abu-abu / 42', 'Putih / 40'],
                'is_featured' => true,
                'status' => 'aktif',
            ],
            [
                'category_id' => 3,
                'sku' => '#CKP004',
                'name' => 'Buku Catatan Campus Grid A5',
                'slug' => 'buku-catatan-campus-grid-a5',
                'condition' => 'baru',
                'condition_note' => 'Baru (Segel Plastik)',
                'warranty' => '-',
                'price' => 45000,
                'original_price' => null,
                'stock' => 50,
                'short_description' => 'Buku catatan hardcover tebal 120 halaman kertas 100gsm anti tembus tinta.',
                'description' => 'Cocok untuk catatan kuliah, sketsa algoritma, maupun jurnal harian mahasiswa.',
                'specifications' => [
                    'Ukuran' => 'A5 (14.8 x 21 cm)',
                    'Isi' => '120 Halaman Grid / Dotted',
                    'Ketebalan Kertas' => '100 gsm',
                ],
                'variants' => ['Merah', 'Navy'],
                'is_featured' => true,
                'status' => 'aktif',
            ],
        ];

        foreach ($products as $prod) {
            Product::create($prod);
        }

        // 4. Promo & Voucher
        Promo::create([
            'name' => 'Voucher Mahasiswa Baru Rp 50.000',
            'code' => 'VK50K',
            'description' => 'Gunakan voucher untuk belanja minimal Rp 300.000.',
            'type' => 'voucher',
            'discount_type' => 'nominal',
            'discount_value' => 50000,
            'min_purchase' => 300000,
            'start_date' => now()->subDays(5),
            'end_date' => now()->addMonths(2),
            'quota' => 100,
            'used_count' => 12,
            'status' => 'aktif',
        ]);

        Promo::create([
            'name' => 'Diskon Back to Campus 15%',
            'code' => 'CAMPUS15',
            'description' => 'Diskon 15% hingga Rp 100.000 untuk semua perlengkapan kuliah.',
            'type' => 'promo',
            'discount_type' => 'persen',
            'discount_value' => 15,
            'max_discount' => 100000,
            'min_purchase' => 100000,
            'start_date' => now()->subDays(2),
            'end_date' => now()->addMonths(1),
            'quota' => 200,
            'used_count' => 24,
            'status' => 'aktif',
        ]);

        // 5. Banner Utama
        Banner::create([
            'badge_text' => 'Selamat Datang di CampusKit',
            'title' => 'Temukan Semua Kebutuhan Kampusmu di Satu Tempat',
            'subtitle' => 'Produk baru & preloved dengan harga terbaik, kualitas terjamin, dan pengiriman cepat.',
            'button_text' => 'Belanja Sekarang',
            'image_path' => '/images/banners/hero-main.png',
            'position' => 'homepage_slider',
            'link_url' => '/katalog',
            'views_count' => 1248,
            'sort_order' => 1,
            'status' => 'aktif',
        ]);

        // 6. Konten Website (FAQ & Statis)
        WebsiteContent::create([
            'title' => 'Bagaimana cara melakukan pemesanan di CampusKit?',
            'slug' => 'faq-cara-pemesanan',
            'type' => 'faq',
            'category' => 'Bantuan',
            'content' => 'Untuk melakukan pemesanan, kamu bisa mencari produk yang diinginkan melalui katalog, lalu klik tombol "Keranjang" atau "Beli Sekarang". Setelah itu, lengkapi data pengiriman, pilih metode pembayaran, dan konfirmasi pesanan.',
            'sort_order' => 1,
            'status' => 'aktif',
        ]);

        WebsiteContent::create([
            'title' => 'Apakah produk preloved di CampusKit terjamin kualitasnya?',
            'slug' => 'faq-kualitas-preloved',
            'type' => 'faq',
            'category' => 'Bantuan',
            'content' => 'Ya! Setiap produk preloved yang masuk ke CampusKit wajib melewati proses kurasi fisik, pengecekan fungsi 100%, serta pembersihan/sterilisasi sebelum ditampilkan di katalog.',
            'sort_order' => 2,
            'status' => 'aktif',
        ]);

        // 7. Notifikasi Contoh
        Notification::create([
            'user_id' => $user->id,
            'title' => 'Selamat Datang di CampusKit!',
            'message' => 'Gunakan kode voucher VK50K untuk mendapatkan potongan Rp 50.000 pada pembelian pertamamu.',
            'type' => 'promo',
            'target_type' => 'pelanggan_tertentu',
            'action_url' => '/promo',
            'is_read' => false,
            'status' => 'terkirim',
        ]);

        // 8. Pengaturan Dasar Toko
        $settings = [
            ['key' => 'store_name', 'value' => 'CampusKit', 'group' => 'website'],
            ['key' => 'store_tagline', 'value' => 'Belajar • Berkarya • Lebih Mudah', 'group' => 'website'],
            ['key' => 'store_email', 'value' => 'support@campuskit.id', 'group' => 'website'],
            ['key' => 'store_phone', 'value' => '0812 3456 7890', 'group' => 'website'],
            ['key' => 'store_address', 'value' => 'Jl. Almamater No. 1, Kampus Politeknik Negeri Medan, Kota Medan, Sumatera Utara', 'group' => 'website'],
            ['key' => 'free_shipping_min', 'value' => '250000', 'group' => 'ecommerce'],
            ['key' => 'regular_shipping_cost', 'value' => '15000', 'group' => 'ecommerce'],
            ['key' => 'express_shipping_cost', 'value' => '35000', 'group' => 'ecommerce'],
        ];

        foreach ($settings as $setting) {
            Setting::create($setting);
        }
    }
}