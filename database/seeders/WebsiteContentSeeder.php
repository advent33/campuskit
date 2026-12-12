<?php

namespace Database\Seeders;

use App\Models\WebsiteContent;
use Illuminate\Database\Seeder;

class WebsiteContentSeeder extends Seeder
{
    public function run(): void
    {
        $contents = [
            [
                'title'      => 'Tentang Kami',
                'slug'       => 'tentang-kami',
                'type'       => 'halaman_statis',
                'category'   => 'Tentang Kami',
                'excerpt'    => 'CampusKit adalah platform e-commerce terkurasi yang menyediakan kebutuhan kuliah baru dan preloved berkualitas untuk mahasiswa.',
                'content'    => "CampusKit adalah platform e-commerce yang dirancang khusus untuk membantu mahasiswa memenuhi berbagai kebutuhan perkuliahan—mulai dari buku referensi, alat tulis, tas, hingga perangkat elektronik baru maupun preloved terkurasi.\n\nSetiap produk preloved melalui proses pengecekan kualitas agar mahasiswa mendapatkan barang layak pakai dengan harga yang jauh lebih bersahabat.",
                'sort_order' => 1,
                'status'     => 'aktif',
            ],
            [
                'title'      => 'FAQ',
                'slug'       => 'faq-pusat-bantuan',
                'type'       => 'halaman_statis',
                'category'   => 'Bantuan',
                'excerpt'    => 'Temukan jawaban dari pertanyaan yang sering diajukan seputar pemesanan, kurasi preloved, dan pengiriman.',
                'content'    => "Halaman pusat bantuan dan kumpulan pertanyaan yang paling sering diajukan oleh pengguna CampusKit terkait cara transaksi, metode pembayaran, serta garansi kurasi produk preloved.",
                'sort_order' => 2,
                'status'     => 'aktif',
            ],
            [
                'title'      => 'Syarat & Ketentuan',
                'slug'       => 'syarat-dan-ketentuan',
                'type'       => 'halaman_statis',
                'category'   => 'Informasi',
                'excerpt'    => 'Ketentuan dan peraturan yang berlaku dalam penggunaan layanan serta transaksi di platform CampusKit.',
                'content'    => "Dengan menggunakan layanan CampusKit, pengguna setuju untuk mematuhi seluruh aturan transaksi, ketentuan pengembalian barang, dan kebijakan verifikasi akun yang berlaku di dalam platform.",
                'sort_order' => 3,
                'status'     => 'aktif',
            ],
            [
                'title'      => 'Kebijakan Privasi',
                'slug'       => 'kebijakan-privasi',
                'type'       => 'halaman_statis',
                'category'   => 'Informasi',
                'excerpt'    => 'Kami menghargai privasi Anda. Berikut adalah penjelasan mengenai cara kami melindungi data pribadi pelanggan.',
                'content'    => "CampusKit berkomitmen menjaga kerahasiaan data pribadi pengguna seperti nama, alamat pengiriman, nomor telepon, dan riwayat transaksi. Data hanya digunakan untuk kelancaran pemrosesan pesanan dan peningkatan layanan.",
                'sort_order' => 4,
                'status'     => 'aktif',
            ],
            [
                'title'      => 'Tips Memilih Laptop untuk Kuliah',
                'slug'       => 'tips-memilih-laptop-untuk-kuliah',
                'type'       => 'artikel',
                'category'   => 'Tips & Edukasi',
                'excerpt'    => 'Panduan lengkap memilih laptop yang cocok untuk kebutuhan perkuliahan sesuai jurusan dan anggaran mahasiswa.',
                'content'    => "Memilih laptop untuk kuliah perlu disesuaikan dengan beban kerja jurusanmu. Untuk jurusan teknik, desain, dan pemrograman, disarankan minimal menggunakan prosesor generasi terbaru, RAM 16GB, serta penyimpanan SSD NVMe agar multitasking berjalan lancar.",
                'sort_order' => 5,
                'status'     => 'aktif',
            ],
            [
                'title'      => 'Persiapan Alat Tulis untuk Sekolah',
                'slug'       => 'persiapan-alat-tulis-untuk-sekolah',
                'type'       => 'artikel',
                'category'   => 'Tips & Edukasi',
                'excerpt'    => 'Daftar alat tulis dan perlengkapan catatan yang wajib dimiliki untuk mendukung produktivitas belajar sehari-hari.',
                'content'    => "Menyiapkan perlengkapan catatan yang rapi seperti binder, pulpen gel, sticky notes, dan highlighter terbukti membantu mahasiswa lebih mudah merangkum materi perkuliahan dan mempersiapkan ujian.",
                'sort_order' => 6,
                'status'     => 'aktif',
            ],
            [
                'title'      => 'Promo Spesial Akhir Tahun',
                'slug'       => 'promo-spesial-akhir-tahun',
                'type'       => 'artikel',
                'category'   => 'Promo',
                'excerpt'    => 'Dapatkan diskon hingga 50% untuk berbagai kategori perlengkapan kampus pilihan selama periode promo berlangsung.',
                'content'    => "Nikmati potongan harga spesial hingga 50% untuk pembelian tas ransel, aksesoris gadget, dan buku referensi kuliah di CampusKit. Gunakan kode voucher di halaman checkout sebelum kuota habis.",
                'sort_order' => 7,
                'status'     => 'aktif',
            ],
            [
                'title'      => 'CampusKit Hadir di Lebih Banyak Kota',
                'slug'       => 'campuskit-hadir-di-lebih-banyak-kota',
                'type'       => 'artikel',
                'category'   => 'Berita',
                'excerpt'    => 'Kini CampusKit tersedia di lebih banyak kota pelajar untuk menjangkau mahasiswa di seluruh Indonesia.',
                'content'    => "CampusKit resmi memperluas jangkauan pengiriman cepat ke berbagai kota pendidikan besar di Indonesia agar mahasiswa di mana pun dapat mengakses perlengkapan kuliah berkualitas dengan ongkos kirim terjangkau.",
                'sort_order' => 8,
                'status'     => 'aktif',
            ],
            [
                'title'      => 'Program Merchandise CampusKit',
                'slug'       => 'program-merchandise-campuskit',
                'type'       => 'artikel',
                'category'   => 'Promo',
                'excerpt'    => 'Dapatkan merchandise eksklusif CampusKit dengan mengumpulkan poin dari setiap transaksi belanja.',
                'content'    => "Setiap transaksi yang selesai di CampusKit akan memberikan poin loyalitas yang dapat ditukarkan dengan totebag, tumbler, dan stiker eksklusif edisi terbatas.",
                'sort_order' => 9,
                'status'     => 'draft',
            ],
            [
                'title'      => 'Hubungi Kami',
                'slug'       => 'hubungi-kami',
                'type'       => 'halaman_statis',
                'category'   => 'Kontak',
                'excerpt'    => 'Jika ada pertanyaan atau kendala, silakan hubungi tim Customer Support CampusKit melalui kanal resmi kami.',
                'content'    => "Tim Customer Support CampusKit siap membantu kendala pesanan, pembayaran, maupun informasi produk setiap hari pukul 08.00 - 22.00 WIB melalui email support@campuskit.id atau layanan WhatsApp resmi.",
                'sort_order' => 10,
                'status'     => 'aktif',
            ],
        ];

        foreach ($contents as $item) {
            WebsiteContent::updateOrCreate(
                ['slug' => $item['slug']],
                $item
            );
        }
    }
}