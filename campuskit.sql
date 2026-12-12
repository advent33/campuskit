-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 12, 2026 at 10:36 AM
-- Server version: 8.0.30
-- PHP Version: 8.5.5

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `campuskit`
--

-- --------------------------------------------------------

--
-- Table structure for table `banners`
--

CREATE TABLE `banners` (
  `id` bigint UNSIGNED NOT NULL,
  `badge_text` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subtitle` text COLLATE utf8mb4_unicode_ci,
  `button_text` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Belanja Sekarang',
  `image_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `position` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'homepage_slider',
  `link_url` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '/katalog',
  `views_count` int NOT NULL DEFAULT '0',
  `sort_order` int NOT NULL DEFAULT '0',
  `status` enum('aktif','nonaktif') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `banners`
--

INSERT INTO `banners` (`id`, `badge_text`, `title`, `subtitle`, `button_text`, `image_path`, `position`, `link_url`, `views_count`, `sort_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Selamat Datang di CampusKit', 'Temukan Semua Kebutuhan Kampusmu di Satu Tempat', 'Produk baru & preloved dengan harga terbaik, kualitas terjamin, dan pengiriman cepat.', 'Belanja Sekarang', '/storage/banners/c5lDMiD2GuJ164IwuJ1H17AybzpEPWdNsZAlNWZd.png', 'homepage_slider', '/katalog', 1248, 1, 'aktif', '2026-11-24 00:25:46', '2026-12-04 09:09:29'),
(3, 'Promo Spesial', 'Diskon Hingga 50% Untuk Produk Elektronik', 'Lengkapi Kebutuhanmu dengan  perangkat\r\nterbaik.', 'Lihat Promo', '/storage/banners/tTv1BBYqaAMYtLwI9S6QlwNLXtmMzrefBdJ9eJHY.png', 'homepage_slider', '/promo', 0, 2, 'aktif', '2026-12-06 22:21:14', '2026-12-06 22:21:27'),
(4, 'Promo Fashion', 'Tampil Keren Dengan Diskon Spesial Fashion', 'Outfit,tas,dan aksesoris pilihan untuk gaya\r\nterbaikmu di kampus!', 'Lihat Promo', '/storage/banners/6KJhKu29JrPNn070TWayTj3Q6ivvTuHQSb4wSbJl.png', 'homepage_slider', '/promo', 0, 3, 'aktif', '2026-12-06 22:22:25', '2026-12-06 22:22:25'),
(5, 'Voucher Spesial', 'Dapatkan Voucher Belanja Untukmu!', 'Gunakan kode voucher dan nikmati potongan harga\r\nkhusus untuk mahasiswa.', 'Lihat Voucher', '/storage/banners/38O5wSbkMy8iB7RFR1OvjvFFBggFiastnmpvDh1u.png', 'homepage_slider', '/promo', 0, 4, 'aktif', '2026-12-06 22:23:55', '2026-12-06 22:23:55');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('laravel-cache-advent@gmail.com|127.0.0.1', 'i:1;', 1796692374),
('laravel-cache-advent@gmail.com|127.0.0.1:timer', 'i:1796692374;', 1796692374);

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `carts`
--

CREATE TABLE `carts` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED NOT NULL,
  `variant` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `is_selected` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `carts`
--

INSERT INTO `carts` (`id`, `user_id`, `product_id`, `variant`, `quantity`, `is_selected`, `created_at`, `updated_at`) VALUES
(25, 2, 28, NULL, 1, 0, '2026-12-11 09:38:09', '2026-12-11 10:01:12'),
(26, 2, 27, NULL, 1, 0, '2026-12-11 09:38:12', '2026-12-11 10:01:12'),
(27, 2, 26, NULL, 1, 0, '2026-12-11 09:38:17', '2026-12-11 10:01:12');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `status` enum('aktif','nonaktif') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `icon`, `description`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Pakaian & Jaket', 'pakaian-jaket', 'Shirt', 'Kemeja kuliah, kaos, hoodie, jaket, celana, dan pakaian harian.', 'aktif', '2026-11-24 00:25:46', '2026-12-06 22:26:46'),
(2, 'Tas & Sepatu', 'tas-sepatu', 'Backpack', 'Tas ransel laptop, totebag kuliah, dan sepatu sneakers.', 'aktif', '2026-11-24 00:25:46', '2026-12-06 22:26:46'),
(3, 'Buku & Alat Tulis', 'buku-alat-tulis', 'BookOpen', 'Buku kuliah, diktat, binder, pulpen, dan perlengkapan belajar.', 'aktif', '2026-11-24 00:25:46', '2026-12-06 22:26:46'),
(4, 'Elektronik & Gadget', 'elektronik-gadget', 'Laptop', 'Laptop, mouse, keyboard, headphone, dan perangkat elektronik.', 'aktif', '2026-11-24 00:25:46', '2026-12-06 22:26:46'),
(5, 'Perlengkapan Kampus', 'perlengkapan-kampus', 'GraduationCap', 'Jas laboratorium, lanyard ID card, tumbler, dan kebutuhan aktivitas kampus.', 'aktif', '2026-11-24 00:25:46', '2026-12-06 22:26:46'),
(6, 'Kebutuhan Kos', 'kebutuhan-kos', 'LampDesk', 'Lampu meja belajar, rak buku mini, teko listrik, dan organizer meja.', 'aktif', '2026-11-24 00:25:46', '2026-12-06 22:26:46'),
(7, 'Olahraga & Hobi', 'olahraga-hobi', 'Dumbbell', 'Peralatan olahraga, alat musik, dan perlengkapan kegiatan UKM.', 'aktif', '2026-11-24 00:25:46', '2026-12-06 22:26:46'),
(8, 'Kesehatan & Perawatan Diri', 'kesehatan-perawatan-diri', 'HeartPulse', 'Skincare harian, parfum, kotak P3K kecil, dan vitamin mahasiswa.', 'aktif', '2026-11-24 00:25:46', '2026-12-06 22:26:46');

-- --------------------------------------------------------

--
-- Table structure for table `contact_messages`
--

CREATE TABLE `contact_messages` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `admin_reply` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `conversations`
--

CREATE TABLE `conversations` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `last_message_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `conversations`
--

INSERT INTO `conversations` (`id`, `user_id`, `last_message_at`, `created_at`, `updated_at`) VALUES
(1, 2, '2026-12-11 01:53:38', '2026-12-11 01:16:50', '2026-12-11 01:53:38'),
(5, 4, '2026-12-12 02:37:55', '2026-12-12 02:37:43', '2026-12-12 02:37:55');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint UNSIGNED NOT NULL,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint UNSIGNED NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint UNSIGNED NOT NULL,
  `reserved_at` int UNSIGNED DEFAULT NULL,
  `available_at` int UNSIGNED NOT NULL,
  `created_at` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` bigint UNSIGNED NOT NULL,
  `conversation_id` bigint UNSIGNED NOT NULL,
  `sender_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED DEFAULT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `conversation_id`, `sender_id`, `product_id`, `message`, `is_read`, `created_at`, `updated_at`) VALUES
(1, 1, 2, 33, 'Halo Admin, apakah stok produk ini masih tersedia?', 1, '2026-12-11 01:26:17', '2026-12-11 01:26:27'),
(2, 1, 1, NULL, 'sudah habis bg', 1, '2026-12-11 01:34:16', '2026-12-11 01:38:02'),
(3, 1, 2, 30, 'Kak, produk ini bisa dikirim hari ini?', 1, '2026-12-11 01:53:24', '2026-12-11 01:53:27'),
(4, 1, 1, NULL, 'bisa kak', 0, '2026-12-11 01:53:38', '2026-12-11 01:53:38'),
(21, 5, 4, 28, 'Kak, produk ini bisa dikirim hari ini?', 0, '2026-12-12 02:37:55', '2026-12-12 02:37:55');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int UNSIGNED NOT NULL,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_11_24_071038_create_user_addresses_table', 1),
(5, '2026_11_24_071053_create_categories_table', 1),
(6, '2026_11_24_071057_create_products_table', 1),
(7, '2026_11_24_071101_create_product_images_table', 1),
(8, '2026_11_24_071105_create_carts_table', 1),
(9, '2026_11_24_071109_create_wishlists_table', 1),
(10, '2026_11_24_071113_create_promos_table', 1),
(11, '2026_11_24_071116_create_orders_table', 1),
(12, '2026_11_24_071120_create_order_items_table', 1),
(13, '2026_11_24_071124_create_payments_table', 1),
(14, '2026_11_24_071127_create_order_trackings_table', 1),
(15, '2026_11_24_071131_create_reviews_table', 1),
(16, '2026_11_24_071145_create_preloved_submissions_table', 1),
(17, '2026_11_24_071150_create_banners_table', 1),
(18, '2026_11_24_071154_create_notifications_table', 1),
(19, '2026_11_24_071158_create_website_contents_table', 1),
(20, '2026_11_24_071202_create_contact_messages_table', 1),
(21, '2026_11_24_071206_create_newsletters_table', 1),
(22, '2026_11_24_071209_create_visitor_logs_table', 1),
(23, '2026_11_24_071213_create_settings_table', 1),
(24, '2026_12_07_180352_add_midtrans_columns_to_payments_table', 2),
(25, '2026_12_07_181611_alter_status_column_on_payments_table', 3),
(26, '2026_12_08_012927_alter_type_column_in_notifications_table', 4),
(27, '2026_12_11_081417_create_chat_tables', 5);

-- --------------------------------------------------------

--
-- Table structure for table `newsletters`
--

CREATE TABLE `newsletters` (
  `id` bigint UNSIGNED NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'info',
  `target_type` enum('semua_pelanggan','pelanggan_tertentu') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pelanggan_tertentu',
  `action_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `status` enum('terkirim','gagal') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'terkirim',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `target_type`, `action_url`, `is_read`, `status`, `created_at`, `updated_at`) VALUES
(2, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261124-XTJZR menunggu pembayaran sebesar Rp 14.500.000', 'pembayaran', 'pelanggan_tertentu', NULL, 1, 'terkirim', '2026-11-24 10:14:13', '2026-11-25 07:19:46'),
(3, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261124-AO9HZ menunggu pembayaran sebesar Rp 14.500.000', 'pesanan', 'pelanggan_tertentu', NULL, 1, 'terkirim', '2026-11-24 10:15:03', '2026-11-25 20:53:56'),
(4, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261204-WRDD5 menunggu pembayaran sebesar Rp 215.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-04 10:23:41', '2026-12-04 10:23:41'),
(5, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261205-ZVTC2 menunggu pembayaran sebesar Rp 115.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-04 18:54:56', '2026-12-04 18:54:56'),
(6, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261205-K07FF menunggu pembayaran sebesar Rp 115.000', 'pesanan', 'pelanggan_tertentu', NULL, 1, 'terkirim', '2026-12-04 19:00:42', '2026-12-04 21:56:23'),
(7, 2, 'Pembayaran Dikonfirmasi', 'Pembayaran untuk pesanan CK-20261205-K07FF telah diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 1, 'terkirim', '2026-12-04 19:01:49', '2026-12-04 21:55:18'),
(8, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261205-XWJ9Q menunggu pembayaran sebesar Rp 215.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-05 02:16:23', '2026-12-05 02:16:23'),
(9, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261205-TTX52 menunggu pembayaran sebesar Rp 350.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-05 02:17:07', '2026-12-05 02:17:07'),
(10, 2, 'Pembayaran Dikonfirmasi', 'Pembayaran untuk pesanan CK-20261205-TTX52 telah diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-05 02:18:03', '2026-12-05 02:18:03'),
(11, 2, 'Pembayaran Dikonfirmasi', 'Pembayaran untuk pesanan CK-20261205-XWJ9Q telah diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-05 05:13:11', '2026-12-05 05:13:11'),
(14, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261207-NW0FJ menunggu pembayaran sebesar Rp 14.500.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 08:08:58', '2026-12-07 08:08:58'),
(15, 2, 'Pembayaran Dikonfirmasi', 'Pembayaran untuk pesanan CK-20261207-NW0FJ telah diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 08:09:10', '2026-12-07 08:09:10'),
(16, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261207-8XT0O menunggu pembayaran sebesar Rp 145.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 11:17:10', '2026-12-07 11:17:10'),
(17, 2, 'Pembayaran Berhasil', 'Pembayaran pesanan CK-20261207-8XT0O via BCA berhasil diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 11:22:11', '2026-12-07 11:22:11'),
(18, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261207-WKDQX menunggu pembayaran sebesar Rp 40.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 11:23:17', '2026-12-07 11:23:17'),
(19, 2, 'Pembayaran Berhasil', 'Pembayaran pesanan CK-20261207-WKDQX via BCA berhasil diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 11:25:11', '2026-12-07 11:25:11'),
(20, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261207-WGDEI menunggu pembayaran sebesar Rp 80.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 11:50:08', '2026-12-07 11:50:08'),
(21, 2, 'Pembayaran Berhasil', 'Pembayaran pesanan CK-20261207-WGDEI via BCA berhasil diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 11:50:37', '2026-12-07 11:50:37'),
(22, 2, 'Pembayaran Berhasil', 'Pembayaran pesanan CK-20261205-ZVTC2 via BCA berhasil diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 16:38:47', '2026-12-07 16:38:47'),
(23, 2, 'Pesan Kontak: Pembayaran & Voucher', 'Dari: Adventsen Panjaitan (advent961@gmail.com / 082267080526)\n\nczxczxc', 'system', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 18:31:24', '2026-12-07 18:31:24'),
(24, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261208-MHTLV menunggu pembayaran sebesar Rp 138.250', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-07 21:05:52', '2026-12-07 21:05:52'),
(25, 2, 'Pembayaran Berhasil', 'Pembayaran pesanan CK-20261208-MHTLV via MIDTRANS berhasil diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 1, 'terkirim', '2026-12-07 21:07:38', '2026-12-07 21:11:38'),
(26, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261211-EYM7U menunggu pembayaran sebesar Rp 80.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-10 23:49:53', '2026-12-10 23:49:53'),
(27, 2, 'Pembayaran Berhasil', 'Pembayaran pesanan CK-20261211-EYM7U via MIDTRANS berhasil diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 1, 'terkirim', '2026-12-11 00:01:19', '2026-12-11 08:30:26'),
(28, 2, 'Promo Spesial Baru: asdasdad', 'Gunakan kode SDA untuk menikmati potongan Rp 23 di CampusKit.', 'promo', 'semua_pelanggan', '/promo', 1, 'terkirim', '2026-12-11 08:41:08', '2026-12-11 08:42:01'),
(29, 4, 'Promo Spesial Baru: asdasdad', 'Gunakan kode SDA untuk menikmati potongan Rp 23 di CampusKit.', 'promo', 'semua_pelanggan', '/promo', 0, 'terkirim', '2026-12-11 08:41:08', '2026-12-11 08:41:08'),
(30, 2, 'Pesanan Berhasil Dibuat', 'Pesanan CK-20261211-4YDE1 menunggu pembayaran sebesar Rp 60.000', 'pesanan', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-11 10:01:25', '2026-12-11 10:01:25'),
(31, 2, 'Pembayaran Berhasil', 'Pembayaran pesanan CK-20261211-4YDE1 via BCA berhasil diterima dan sedang diproses.', 'pembayaran', 'pelanggan_tertentu', NULL, 0, 'terkirim', '2026-12-11 10:01:51', '2026-12-11 10:01:51');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` bigint UNSIGNED NOT NULL,
  `order_number` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `promo_id` bigint UNSIGNED DEFAULT NULL,
  `recipient_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `recipient_email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `recipient_phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shipping_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `discount_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `shipping_cost` decimal(15,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(15,2) NOT NULL,
  `shipping_method` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Reguler',
  `courier` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tracking_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estimated_delivery` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('belum_dibayar','diproses','dikirim','selesai','dibatalkan') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'belum_dibayar',
  `payment_deadline` timestamp NULL DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_number`, `user_id`, `promo_id`, `recipient_name`, `recipient_email`, `recipient_phone`, `shipping_address`, `subtotal`, `discount_amount`, `shipping_cost`, `total_amount`, `shipping_method`, `courier`, `tracking_number`, `estimated_delivery`, `status`, `payment_deadline`, `notes`, `created_at`, `updated_at`) VALUES
(4, 'CK-20261124-XTJZR', 2, NULL, 'Adventsen', 'user@gmail.com', '231123141241', 'Adventsen (231123141241) — Gang Stela 4 NO 31, , Medan 20135', 14500000.00, 0.00, 0.00, 14500000.00, 'reguler', NULL, NULL, NULL, 'belum_dibayar', NULL, NULL, '2026-11-24 10:14:13', '2026-11-24 10:14:13'),
(5, 'CK-20261124-AO9HZ', 2, NULL, 'Adventsen', 'user@gmail.com', '231123141241', 'Adventsen (231123141241) — Gang Stela 4 NO 31, , Medan 20135', 14500000.00, 0.00, 0.00, 14500000.00, 'reguler', NULL, NULL, NULL, 'selesai', NULL, NULL, '2026-11-24 10:15:03', '2026-11-26 00:36:34'),
(6, 'CK-20261204-WRDD5', 2, NULL, 'Adventsen', 'user@gmail.com', '231123141241', 'Adventsen (231123141241) — Gang Stela 4 NO 31, , Medan 20135', 200000.00, 0.00, 15000.00, 215000.00, 'reguler', NULL, NULL, NULL, 'belum_dibayar', NULL, NULL, '2026-12-04 10:23:41', '2026-12-04 10:23:41'),
(7, 'CK-20261205-ZVTC2', 2, NULL, 'Adventsen', 'user@gmail.com', '231123141241', 'Adventsen (231123141241) — Gang Stela 4 NO 31, , Medan 20135', 100000.00, 0.00, 15000.00, 115000.00, 'reguler', NULL, NULL, NULL, 'diproses', NULL, NULL, '2026-12-04 18:54:56', '2026-12-07 16:38:47'),
(8, 'CK-20261205-K07FF', 2, NULL, 'Adventsen', 'user@gmail.com', '231123141241', 'Adventsen (231123141241) — Gang Stela 4 NO 31, , Medan 20135', 100000.00, 0.00, 15000.00, 115000.00, 'reguler', NULL, NULL, NULL, 'selesai', NULL, NULL, '2026-12-04 19:00:42', '2026-12-04 19:10:24'),
(9, 'CK-20261205-XWJ9Q', 2, NULL, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 200000.00, 0.00, 15000.00, 215000.00, 'reguler', NULL, NULL, NULL, 'diproses', NULL, NULL, '2026-12-05 02:16:23', '2026-12-05 05:13:11'),
(10, 'CK-20261205-TTX52', 2, 1, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 400000.00, 50000.00, 0.00, 350000.00, 'reguler', NULL, NULL, NULL, 'selesai', NULL, NULL, '2026-12-05 02:17:07', '2026-12-05 05:13:35'),
(11, 'CK-20261205-TUXZ4', 2, NULL, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 100000.00, 0.00, 15000.00, 115000.00, 'reguler', NULL, NULL, NULL, 'diproses', NULL, NULL, '2026-12-05 05:14:01', '2026-12-05 05:14:03'),
(12, 'CK-20261207-NW0FJ', 2, NULL, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 14500000.00, 0.00, 0.00, 14500000.00, 'reguler', NULL, NULL, NULL, 'selesai', NULL, NULL, '2026-12-07 08:08:58', '2026-12-07 08:09:58'),
(15, 'CK-20261207-8XT0O', 2, NULL, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 130000.00, 0.00, 15000.00, 145000.00, 'reguler', NULL, NULL, NULL, 'diproses', NULL, NULL, '2026-12-07 11:17:10', '2026-12-07 11:22:11'),
(16, 'CK-20261207-WKDQX', 2, NULL, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 25000.00, 0.00, 15000.00, 40000.00, 'reguler', NULL, NULL, NULL, 'diproses', NULL, NULL, '2026-12-07 11:23:17', '2026-12-07 11:25:11'),
(17, 'CK-20261207-WGDEI', 2, NULL, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 65000.00, 0.00, 15000.00, 80000.00, 'reguler', NULL, NULL, NULL, 'selesai', NULL, NULL, '2026-12-07 11:50:08', '2026-12-07 11:56:37'),
(18, 'CK-20261208-MHTLV', 2, 2, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 145000.00, 21750.00, 15000.00, 138250.00, 'reguler', NULL, NULL, NULL, 'selesai', NULL, NULL, '2026-12-07 21:05:52', '2026-12-07 21:08:53'),
(19, 'CK-20261211-EYM7U', 2, NULL, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 65000.00, 0.00, 15000.00, 80000.00, 'reguler', NULL, NULL, NULL, 'diproses', NULL, NULL, '2026-12-10 23:49:53', '2026-12-11 00:01:19'),
(20, 'CK-20261211-4YDE1', 2, NULL, 'Andi Pratama', 'user@gmail.com', '081298765432', 'Andi Pratama (081298765432) — Jl. Melati No. 12, Kec. Medan Baru, , Kota Medan 20152', 45000.00, 0.00, 15000.00, 60000.00, 'reguler', NULL, NULL, NULL, 'selesai', NULL, NULL, '2026-12-11 10:01:25', '2026-12-11 10:02:31');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` bigint UNSIGNED NOT NULL,
  `order_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED DEFAULT NULL,
  `product_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_condition` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `variant` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` decimal(15,2) NOT NULL,
  `quantity` int NOT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_condition`, `variant`, `price`, `quantity`, `subtotal`, `created_at`, `updated_at`) VALUES
(3, 4, NULL, 'Laptop Asus ROG Strix G15 (Preloved)', 'preloved', 'Ryzen 7 / 16GB / 512GB', 14500000.00, 1, 14500000.00, '2026-11-24 10:14:13', '2026-11-24 10:14:13'),
(4, 5, NULL, 'Laptop Asus ROG Strix G15 (Preloved)', 'preloved', 'Ryzen 7 / 16GB / 512GB', 14500000.00, 1, 14500000.00, '2026-11-24 10:15:03', '2026-11-24 10:15:03'),
(5, 6, NULL, 'asdadads', 'baru', NULL, 100000.00, 2, 200000.00, '2026-12-04 10:23:41', '2026-12-04 10:23:41'),
(6, 7, NULL, 'asdadads', 'baru', NULL, 100000.00, 1, 100000.00, '2026-12-04 18:54:56', '2026-12-04 18:54:56'),
(7, 8, NULL, 'asdadads', 'baru', NULL, 100000.00, 1, 100000.00, '2026-12-04 19:00:42', '2026-12-04 19:00:42'),
(8, 9, NULL, 'asdadads', 'baru', NULL, 100000.00, 2, 200000.00, '2026-12-05 02:16:23', '2026-12-05 02:16:23'),
(9, 10, NULL, 'Sepatu Sneakers Casual (Preloved)', 'preloved', 'Abu-abu / 41', 200000.00, 2, 400000.00, '2026-12-05 02:17:07', '2026-12-05 02:17:07'),
(10, 11, NULL, 'asdadads', 'baru', NULL, 100000.00, 1, 100000.00, '2026-12-05 05:14:01', '2026-12-05 05:14:01'),
(11, 12, 13, 'Laptop Asus ROG Strix G15', 'preloved', NULL, 14500000.00, 1, 14500000.00, '2026-12-07 08:08:58', '2026-12-07 08:08:58'),
(12, 15, 32, 'Tas Bahu Cream', 'preloved', NULL, 130000.00, 1, 130000.00, '2026-12-07 11:17:10', '2026-12-07 11:17:10'),
(13, 16, 31, 'Earphone Kabel Putih', 'preloved', NULL, 25000.00, 1, 25000.00, '2026-12-07 11:23:17', '2026-12-07 11:23:17'),
(14, 17, 30, 'Sandal Slide Buckle', 'preloved', NULL, 65000.00, 1, 65000.00, '2026-12-07 11:50:08', '2026-12-07 11:50:08'),
(15, 18, 29, 'Ketel Listrik Stainless', 'preloved', NULL, 145000.00, 1, 145000.00, '2026-12-07 21:05:52', '2026-12-07 21:05:52'),
(16, 19, 33, 'Knit Striped Half-Zip Sweater (Sweater Rajut Garis Half-Zip)', 'preloved', NULL, 65000.00, 1, 65000.00, '2026-12-10 23:49:53', '2026-12-10 23:49:53'),
(17, 20, 16, 'Buku Campus', 'baru', NULL, 45000.00, 1, 45000.00, '2026-12-11 10:01:25', '2026-12-11 10:01:25');

-- --------------------------------------------------------

--
-- Table structure for table `order_trackings`
--

CREATE TABLE `order_trackings` (
  `id` bigint UNSIGNED NOT NULL,
  `order_id` bigint UNSIGNED NOT NULL,
  `stage` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `location` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tracked_at` timestamp NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_trackings`
--

INSERT INTO `order_trackings` (`id`, `order_id`, `stage`, `title`, `description`, `location`, `tracked_at`, `created_at`, `updated_at`) VALUES
(1, 5, 'diproses', 'Pesanan Sedang Diproses', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-11-24 22:41:25', '2026-11-24 22:41:25', '2026-11-24 22:41:25'),
(2, 5, 'selesai', 'Pesanan Selesai Diterima', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-11-26 00:36:34', '2026-11-26 00:36:34', '2026-11-26 00:36:34'),
(3, 8, 'dikirim', 'Pesanan Dalam Pengiriman', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-12-04 19:09:57', '2026-12-04 19:09:57', '2026-12-04 19:09:57'),
(4, 8, 'selesai', 'Pesanan Selesai Diterima', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-12-04 19:10:24', '2026-12-04 19:10:24', '2026-12-04 19:10:24'),
(5, 10, 'selesai', 'Pesanan Selesai Diterima', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-12-05 05:13:35', '2026-12-05 05:13:35', '2026-12-05 05:13:35'),
(6, 12, 'selesai', 'Pesanan Selesai Diterima', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-12-07 08:09:58', '2026-12-07 08:09:58', '2026-12-07 08:09:58'),
(7, 17, 'selesai', 'Pesanan Selesai Diterima', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-12-07 11:56:37', '2026-12-07 11:56:37', '2026-12-07 11:56:37'),
(8, 18, 'selesai', 'Pesanan Selesai Diterima', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-12-07 21:08:53', '2026-12-07 21:08:53', '2026-12-07 21:08:53'),
(9, 20, 'selesai', 'Pesanan Selesai Diterima', 'Status pesanan diperbarui oleh administrator.', NULL, '2026-12-11 10:02:31', '2026-12-11 10:02:31', '2026-12-11 10:02:31');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` bigint UNSIGNED NOT NULL,
  `order_id` bigint UNSIGNED NOT NULL,
  `transaction_number` varchar(35) COLLATE utf8mb4_unicode_ci NOT NULL,
  `midtrans_order_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `snap_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_method` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'midtrans',
  `payment_channel` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `virtual_account_number` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(15,2) NOT NULL,
  `proof_image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'menunggu_pembayaran',
  `admin_note` text COLLATE utf8mb4_unicode_ci,
  `paid_at` timestamp NULL DEFAULT NULL,
  `verified_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`id`, `order_id`, `transaction_number`, `midtrans_order_id`, `snap_token`, `payment_method`, `payment_channel`, `payment_type`, `virtual_account_number`, `amount`, `proof_image`, `status`, `admin_note`, `paid_at`, `verified_at`, `created_at`, `updated_at`) VALUES
(1, 15, 'TRX-20261207181710-XAH6', 'CK-20261207-8XT0O-X4VI', '79055d74-23fe-4e45-9d8f-8bfbf25af0bd', 'transfer_bank', 'BCA', 'bank_transfer', '57184332933707567455282', 145000.00, NULL, 'terverifikasi', NULL, '2026-12-07 11:22:11', '2026-12-07 11:22:11', '2026-12-07 11:17:10', '2026-12-07 11:22:11'),
(2, 16, 'TRX-20261207182317-WAHT', 'CK-20261207-WKDQX-XPCK', 'f45faff6-a0bf-4bb2-b9d8-f2d1ac716cff', 'transfer_bank', 'BCA', 'bank_transfer', '57184763474960980988189', 40000.00, NULL, 'terverifikasi', NULL, '2026-12-07 11:25:11', '2026-12-07 11:25:11', '2026-12-07 11:23:17', '2026-12-07 11:25:11'),
(3, 17, 'TRX-20261207185008-MSPO', 'CK-20261207-WGDEI-5GFN', '5b91fad9-632e-4a5f-bc80-6dc4c0464136', 'transfer_bank', 'BCA', 'bank_transfer', '57184602601610595415815', 80000.00, NULL, 'terverifikasi', NULL, '2026-12-07 11:50:37', '2026-12-07 11:56:37', '2026-12-07 11:50:08', '2026-12-07 11:56:37'),
(4, 7, 'TRX-20261207233738-LF8M', 'CK-20261205-ZVTC2-HUDJ', 'ceacac15-5a42-4386-9d33-deb5d244b5a6', 'midtrans', 'BCA', 'bank_transfer', '57184567497648068219491', 115000.00, NULL, 'terverifikasi', NULL, '2026-12-07 16:38:47', '2026-12-07 16:38:47', '2026-12-07 16:37:38', '2026-12-07 16:38:47'),
(5, 6, 'TRX-20261207234948-CABG', 'CK-20261204-WRDD5-TF6O', 'c296d77f-5daf-456c-b786-054c32fcf915', 'midtrans', 'Midtrans Snap', NULL, NULL, 215000.00, NULL, 'pending', NULL, NULL, NULL, '2026-12-07 16:49:48', '2026-12-07 16:49:49'),
(6, 18, 'TRX-20261208040552-AUQW', 'CK-20261208-MHTLV-4VQB', 'dd996f8d-d598-4659-9a41-7573f24e1c86', 'transfer_bank', 'MIDTRANS', 'midtrans', NULL, 138250.00, NULL, 'terverifikasi', NULL, '2026-12-07 21:07:38', '2026-12-07 21:08:53', '2026-12-07 21:05:52', '2026-12-07 21:08:53'),
(7, 19, 'TRX-20261211064953-KQG1', 'CK-20261211-EYM7U-ZLX9', '9578f598-0ea4-49a8-bd3e-ce646d180769', 'transfer_bank', 'MIDTRANS', 'midtrans', NULL, 80000.00, NULL, 'terverifikasi', NULL, '2026-12-11 00:01:19', '2026-12-11 00:01:19', '2026-12-10 23:49:53', '2026-12-11 00:01:19'),
(8, 20, 'TRX-20261211170125-S6BB', 'CK-20261211-4YDE1-4PBE', '56f1945c-114c-4de4-a367-a2b30e73d73c', 'transfer_bank', 'BCA', 'bank_transfer', '57184948580881384720591', 60000.00, NULL, 'terverifikasi', NULL, '2026-12-11 10:01:51', '2026-12-11 10:02:31', '2026-12-11 10:01:25', '2026-12-11 10:02:31');

-- --------------------------------------------------------

--
-- Table structure for table `preloved_submissions`
--

CREATE TABLE `preloved_submissions` (
  `id` bigint UNSIGNED NOT NULL,
  `submission_code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `category_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED DEFAULT NULL,
  `item_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `usage_duration` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `condition_description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `grade` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `offered_price` decimal(15,2) NOT NULL,
  `approved_buy_price` decimal(15,2) DEFAULT NULL,
  `resale_price` decimal(15,2) DEFAULT NULL,
  `images` json DEFAULT NULL,
  `status` enum('menunggu_kurasi','dijadwalkan_cek','disetujui','ditolak') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'menunggu_kurasi',
  `admin_notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` bigint UNSIGNED NOT NULL,
  `category_id` bigint UNSIGNED NOT NULL,
  `sku` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `condition` enum('baru','preloved') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'baru',
  `condition_note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `warranty` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` decimal(15,2) NOT NULL,
  `original_price` decimal(15,2) DEFAULT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `short_description` text COLLATE utf8mb4_unicode_ci,
  `description` longtext COLLATE utf8mb4_unicode_ci,
  `specifications` json DEFAULT NULL,
  `variants` json DEFAULT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `views_count` bigint UNSIGNED NOT NULL DEFAULT '0',
  `status` enum('aktif','nonaktif') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `category_id`, `sku`, `name`, `slug`, `condition`, `condition_note`, `warranty`, `price`, `original_price`, `stock`, `short_description`, `description`, `specifications`, `variants`, `is_featured`, `views_count`, `status`, `created_at`, `updated_at`) VALUES
(9, 2, 'CKP001', 'Tas Ransel Minimalis', 'tas-ransel-minimalis', 'baru', NULL, NULL, 150000.00, NULL, 2, NULL, '', NULL, NULL, 0, 0, 'aktif', '2026-12-06 22:03:59', '2026-12-06 22:28:36'),
(10, 2, 'CKP010', 'Sepatu Sneakers', 'sepatu-sneakers', 'baru', NULL, NULL, 200000.00, NULL, 3, NULL, '', NULL, NULL, 0, 0, 'aktif', '2026-12-06 22:04:36', '2026-12-06 22:28:29'),
(11, 6, 'CKP011', 'Wajan Anti Lengket', 'wajan-anti-lengket', 'preloved', NULL, NULL, 85000.00, 110000.00, 1, NULL, '', NULL, NULL, 0, 0, 'aktif', '2026-12-06 22:05:07', '2026-12-06 22:28:10'),
(12, 1, 'CKP012', 'Hoodie Pink Casual', 'hoodie-pink-casual', 'preloved', NULL, NULL, 135000.00, 200000.00, 1, NULL, '', NULL, NULL, 0, 0, 'aktif', '2026-12-06 22:05:51', '2026-12-06 22:27:57'),
(13, 4, 'CKP013', 'Laptop Asus ROG Strix G15', 'laptop-asus-rog-strix-g15', 'preloved', 'Desain gaming yang tangguh dan modern\r\nPerforma cepat dan stabil untuk multitasking\r\nLayar 15.6\" Full HD dengan refresh rate 144Hz\r\nCocok untuk gaming, desain, dan kebutuhan kampus', 'Garansi Toko', 14500000.00, 18000000.00, 0, 'Laptop gaming Asus ROG Strix G15 dengan performa tinggi, cocok untuk \r\nkebutuhan kuliah, desain, maupun gaming. Kondisi mulus, 100% normal,\r\nbaru pemakaian ±6 bulan.', 'Laptop ASUS ROG Strix G15 adalah pilihan tepat untuk kamu yang membutuhkan performa tinggi\r\ndengan harga yang lebih terjangkau. Dibekali dengan prosesor AMD Ryzen 7, RAM 16GB, dan kartu\r\ngrafis NVIDIA GeForce RTX 3050, laptop ini mampu menangani berbagai kebutuhan, mulai dari gaming,\r\nediting, hingga tugas kuliah dengan lancar.', '[{\"key\": \"Processor\", \"value\": \"AMD Ryzen 7 4800H\", \"featured\": true}, {\"key\": \"Ram\", \"value\": \"16 GB DDR4\", \"featured\": true}, {\"key\": \"Storage\", \"value\": \"512 GB SSD\", \"featured\": true}, {\"key\": \"VGA\", \"value\": \"NVIDIA GeForce RTX 3050\", \"featured\": true}, {\"key\": \"Layar\", \"value\": \"15.6* FHD 144Hz\", \"featured\": true}]', NULL, 0, 21, 'aktif', '2026-12-06 22:07:11', '2026-12-11 08:46:18'),
(14, 1, 'CKP014', 'Jaket Hoodie Abu-abu', 'jaket-hoodie-abu-abu', 'baru', NULL, NULL, 180000.00, 200000.00, 3, NULL, '', NULL, NULL, 0, 2, 'aktif', '2026-12-06 22:08:50', '2026-12-07 07:47:02'),
(15, 2, 'CKP015', 'Sepatu High Hitam Putih', 'sepatu-high-hitam-putih', 'preloved', NULL, NULL, 220000.00, NULL, 1, NULL, '', NULL, NULL, 0, 0, 'aktif', '2026-12-07 07:18:48', '2026-12-07 07:18:48'),
(16, 3, 'CKP016', 'Buku Campus', 'buku-campus', 'baru', NULL, NULL, 45000.00, 50000.00, 9, NULL, '', NULL, NULL, 0, 2, 'aktif', '2026-12-07 07:20:28', '2026-12-11 10:01:25'),
(17, 2, 'CKP017', 'Sandal Clog Hias', 'sandal-clog-hias', 'preloved', NULL, NULL, 95000.00, NULL, 1, NULL, '', NULL, NULL, 0, 0, 'aktif', '2026-12-07 07:20:58', '2026-12-07 07:20:58'),
(18, 6, 'CKP018', 'Tumbler Pink  Gantungan', 'tumbler-pink-gantungan', 'preloved', NULL, NULL, 110000.00, NULL, 1, NULL, '', NULL, NULL, 0, 1, 'aktif', '2026-12-07 07:21:54', '2026-12-07 07:45:30'),
(19, 3, 'CKP019', 'Paket Pulpen Warna', 'paket-pulpen-warna', 'baru', NULL, NULL, 20000.00, 25000.00, 25, NULL, '', NULL, NULL, 0, 0, 'aktif', '2026-12-07 07:23:21', '2026-12-07 07:23:21'),
(20, 2, 'CKP020', 'Tas Selempang Mini Cream', 'tas-selempang-mini-cream', 'preloved', NULL, NULL, 145000.00, NULL, 1, NULL, '', NULL, NULL, 0, 3, 'aktif', '2026-12-07 07:23:49', '2026-12-11 08:24:09'),
(21, 1, 'CKP021', 'Cardigan Pink Pita', 'cardigan-pink-pita', 'preloved', NULL, NULL, 160000.00, NULL, 1, NULL, '', NULL, NULL, 0, 3, 'aktif', '2026-12-07 07:24:20', '2026-12-12 01:57:02'),
(22, 6, 'CKP022', 'Tumbler Stainless Hijau', 'tumbler-stainless-hijau', 'preloved', NULL, NULL, 135000.00, NULL, 1, NULL, '', NULL, NULL, 0, 0, 'aktif', '2026-12-07 07:24:47', '2026-12-07 07:24:47'),
(23, 4, 'CKP023', 'Arduino Uno R3', 'arduino-uno-r3', 'preloved', NULL, NULL, 125000.00, 200000.00, 1, NULL, '', NULL, NULL, 0, 2, 'aktif', '2026-12-07 07:25:14', '2026-12-11 08:23:51'),
(24, 6, 'CKP024', 'Mug Tumbler Ungu', 'mug-tumbler-ungu', 'preloved', NULL, NULL, 145000.00, NULL, 1, NULL, '', NULL, NULL, 0, 1, 'aktif', '2026-12-07 07:25:36', '2026-12-07 11:49:10'),
(25, 4, 'CKP025', 'Headphone Bluetooth', 'headphone-bluetooth', 'preloved', NULL, NULL, 175000.00, 300000.00, 1, NULL, '', NULL, NULL, 0, 4, 'aktif', '2026-12-07 07:26:09', '2026-12-11 09:56:16'),
(26, 4, 'CKP026', 'Stop Kontak dengan Kabel', 'stop-kontak-dengan-kabel', 'preloved', NULL, NULL, 55000.00, NULL, 1, NULL, '', NULL, NULL, 0, 3, 'aktif', '2026-12-07 07:26:27', '2026-12-11 09:56:00'),
(27, 3, 'CKP027', 'Kipas Angin Meja', 'kipas-angin-meja', 'baru', NULL, NULL, 95000.00, NULL, 5, NULL, '', NULL, NULL, 0, 2, 'aktif', '2026-12-07 07:26:49', '2026-12-11 10:01:03'),
(28, 4, 'CKP028', 'Setrika Listrik', 'setrika-listrik', 'preloved', NULL, NULL, 120000.00, NULL, 1, NULL, '', NULL, NULL, 0, 1, 'aktif', '2026-12-07 07:27:22', '2026-12-12 02:37:49'),
(29, 4, 'CKP029', 'Ketel Listrik Stainless', 'ketel-listrik-stainless', 'preloved', NULL, NULL, 145000.00, NULL, 0, NULL, '', NULL, NULL, 0, 6, 'aktif', '2026-12-07 07:27:43', '2026-12-11 08:46:01'),
(30, 2, 'CKP030', 'Sandal Slide Buckle', 'sandal-slide-buckle', 'preloved', NULL, NULL, 65000.00, NULL, 0, NULL, '', NULL, NULL, 0, 8, 'aktif', '2026-12-07 07:28:31', '2026-12-11 09:38:00'),
(31, 4, 'CKP031', 'Earphone Kabel Putih', 'earphone-kabel-putih', 'preloved', NULL, NULL, 25000.00, NULL, 0, NULL, '', NULL, NULL, 0, 3, 'aktif', '2026-12-07 07:28:52', '2026-12-11 09:38:04'),
(32, 2, 'CKP032', 'Tas Bahu Cream', 'tas-bahu-cream', 'preloved', NULL, NULL, 130000.00, 200000.00, 0, NULL, '', NULL, NULL, 0, 15, 'aktif', '2026-12-07 07:29:17', '2026-12-11 09:48:19'),
(33, 1, 'CKP033', 'Knit Striped Half-Zip Sweater (Sweater Rajut Garis Half-Zip)', 'knit-striped-half-zip-sweater-sweater-rajut-garis-half-zip', 'preloved', '', 'Garansi Toko', 65000.00, 100000.00, 0, 'Kondisi masih baru, baru dipakai 1 bulan. Sweater rajut warna putih/cream dengan pola garis horizontal hitam, kerah fold-over, dan resleting setengah (half-zip) di depan.', 'Kondisi masih baru, baru dipakai 1 bulan. Sweater rajut warna putih/cream dengan pola garis horizontal hitam, kerah fold-over, dan resleting setengah (half-zip) di depan.', '[]', NULL, 0, 27, 'aktif', '2026-12-08 05:24:02', '2026-12-12 01:41:31');

-- --------------------------------------------------------

--
-- Table structure for table `product_images`
--

CREATE TABLE `product_images` (
  `id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED NOT NULL,
  `image_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_images`
--

INSERT INTO `product_images` (`id`, `product_id`, `image_path`, `is_primary`, `sort_order`, `created_at`, `updated_at`) VALUES
(6, 9, '/storage/products/aP2pr46rSuTXMEKBwu6iaXgjBXO07XLvvTAR31ha.png', 1, 0, '2026-12-06 22:03:59', '2026-12-06 22:03:59'),
(7, 10, '/storage/products/zWOvzr2xiHNPdYhyctS6CUOyFDzIOxMn9Sw6lBZW.png', 1, 0, '2026-12-06 22:04:36', '2026-12-06 22:04:36'),
(9, 13, '/storage/products/D3vO1da7sp90XrwEBATuSas0Y5kdijMlJyvlQf03.png', 1, 0, '2026-12-06 22:07:12', '2026-12-06 22:07:12'),
(10, 11, '/storage/products/NBFwYTPkxLF93a0bRm1IceZ4BxZWi7SP5E2dvdC7.png', 1, 0, '2026-12-06 22:07:33', '2026-12-06 22:07:33'),
(14, 16, '/storage/products/nmkZYmii5fjLrUMjvv0tFRdmF8I4MLKl0RkGu885.png', 1, 0, '2026-12-07 07:20:28', '2026-12-07 07:20:28'),
(15, 17, '/storage/products/jeZRPdG1gP1MSqELBniYsyJ8f1mYwoF9HJbOJqRo.png', 1, 0, '2026-12-07 07:20:58', '2026-12-07 07:20:58'),
(16, 18, '/storage/products/USrcdihvgrpH9w9Tw5XXMmVmi3090egPN5UfPx1F.png', 1, 0, '2026-12-07 07:21:54', '2026-12-07 07:21:54'),
(17, 12, '/storage/products/ZJfz2UpGA0XlRkTEJXEfwghQWNPSDR8VR5powpxn.png', 1, 0, '2026-12-07 07:22:11', '2026-12-07 07:22:11'),
(18, 15, '/storage/products/LDVbkpTsTH077F9Iyxdrpljjuj5tPfFUjkYpiNn7.png', 1, 0, '2026-12-07 07:22:22', '2026-12-07 07:22:22'),
(19, 19, '/storage/products/ffTsuF0QjlUlZ8eQi3e1nYmt6efuxCqxnlOecLVy.png', 1, 0, '2026-12-07 07:23:21', '2026-12-07 07:23:21'),
(20, 20, '/storage/products/IBZ8pxmiQ7xB9tiD57VohP1rCtg0gJKwP7rBfZDv.png', 1, 0, '2026-12-07 07:23:49', '2026-12-07 07:23:49'),
(21, 21, '/storage/products/IZHP9Lzy26syScXskqXDcsA62QdWP1lVTIvrkobe.png', 1, 0, '2026-12-07 07:24:20', '2026-12-07 07:24:20'),
(22, 22, '/storage/products/0tKz6UMCpC2fb2iFogr2qvCzpeQr5I7psZI6Sd9u.png', 1, 0, '2026-12-07 07:24:47', '2026-12-07 07:24:47'),
(23, 23, '/storage/products/S1i2QQ3VZKtK5zZBXA9JrsdgJUnPRrNUPCFvIf5j.png', 1, 0, '2026-12-07 07:25:14', '2026-12-07 07:25:14'),
(24, 24, '/storage/products/QmZiLCoAJpWkKxot82UxDGqHXlaopUqL8A5qlQTt.png', 1, 0, '2026-12-07 07:25:36', '2026-12-07 07:25:36'),
(25, 25, '/storage/products/LsbQPhcN09MUOEjUygN7UyMdoE9VeZACPafBosj9.png', 1, 0, '2026-12-07 07:26:09', '2026-12-07 07:26:09'),
(26, 26, '/storage/products/coHpIaY6vZO77npKxRva863E5Hc6XFPg3pm0ENJL.png', 1, 0, '2026-12-07 07:26:27', '2026-12-07 07:26:27'),
(27, 27, '/storage/products/hzAL2TAtmkPiwxiwP99dlNmvIeTuDrR6rUrLS56f.png', 1, 0, '2026-12-07 07:26:49', '2026-12-07 07:26:49'),
(28, 28, '/storage/products/1Ps7MaJvszqFPYHd9l5WCEkE0aRfRSvF0O3fDtC2.png', 1, 0, '2026-12-07 07:27:22', '2026-12-07 07:27:22'),
(32, 32, '/storage/products/PyU7juDvi142WWDxuoTmSEJiINz1aTBZnMGxj5NX.png', 1, 0, '2026-12-07 07:29:17', '2026-12-07 07:29:17'),
(33, 31, '/storage/products/hncdM8SqhLZutbsdTGUYkqGrhQZ3vBjiqxSSF0Ry.png', 1, 0, '2026-12-07 07:30:17', '2026-12-07 07:30:17'),
(35, 29, '/storage/products/27yrBsHIBMdQQNR1A9V5pVb1gh6y78Ua81A2gEXZ.png', 1, 0, '2026-12-07 07:31:04', '2026-12-07 07:31:04'),
(37, 30, '/storage/products/p8EKqALKRd0nATfUds0uE5ORwB1kFd345AvMIjfg.png', 1, 0, '2026-12-07 07:39:03', '2026-12-07 07:39:03'),
(38, 14, '/storage/products/zjIGkc0VP67zVWQrZQmZbbogKsECfDOsnWNqvqrs.png', 1, 0, '2026-12-07 07:47:00', '2026-12-07 07:47:00'),
(39, 13, '/storage/products/fPFJbBYMgDI0kaMT2JRxgi6lSmi7QpRtBWMG7Uq4.png', 0, 0, '2026-12-07 07:49:46', '2026-12-07 07:49:46'),
(40, 33, '/storage/products/M4LBMRqFZltDn7SanIDU1TGk9px6c2JrcSB2iDnr.png', 1, 0, '2026-12-08 05:24:02', '2026-12-08 05:24:02');

-- --------------------------------------------------------

--
-- Table structure for table `promos`
--

CREATE TABLE `promos` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `type` enum('promo','voucher','flash_sale') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'voucher',
  `discount_type` enum('persen','nominal','gratis_ongkir') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'nominal',
  `discount_value` decimal(15,2) NOT NULL DEFAULT '0.00',
  `max_discount` decimal(15,2) DEFAULT NULL,
  `min_purchase` decimal(15,2) NOT NULL DEFAULT '0.00',
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `quota` int DEFAULT NULL,
  `used_count` int NOT NULL DEFAULT '0',
  `status` enum('aktif','nonaktif') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `promos`
--

INSERT INTO `promos` (`id`, `name`, `code`, `description`, `type`, `discount_type`, `discount_value`, `max_discount`, `min_purchase`, `start_date`, `end_date`, `quota`, `used_count`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Voucher Mahasiswa Baru Rp 50.000', 'VK50K', 'Gunakan voucher untuk belanja minimal Rp 300.000.', 'voucher', 'nominal', 50000.00, NULL, 300000.00, '2026-11-19 21:25:00', '2027-01-24 21:25:00', 100, 13, 'aktif', '2026-11-24 00:25:46', '2026-12-05 02:17:07'),
(2, 'Diskon Back to Campus 15%', 'CAMPUS15', 'Diskon 15% hingga Rp 100.000 untuk semua perlengkapan kuliah.', 'promo', 'persen', 15.00, 100000.00, 100000.00, '2026-11-22 07:25:46', '2026-12-24 07:25:46', 200, 25, 'aktif', '2026-11-24 00:25:46', '2026-12-07 21:05:52'),
(4, 'JumatBerkah', 'JM100K', 'Promo Jumat Berkah', 'voucher', 'persen', 30.00, NULL, 10000.00, '2026-12-11 22:06:00', '2027-01-28 22:06:00', NULL, 0, 'aktif', '2026-12-11 08:06:26', '2026-12-11 08:06:26'),
(5, 'Sobat CampusKit', 'SCK30', NULL, 'promo', 'persen', 15.00, NULL, 0.00, '2026-12-14 22:25:00', '2027-01-28 22:25:00', NULL, 0, 'aktif', '2026-12-11 08:26:01', '2026-12-11 08:26:01');

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED NOT NULL,
  `order_id` bigint UNSIGNED DEFAULT NULL,
  `rating` tinyint UNSIGNED NOT NULL,
  `variant` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `images` json DEFAULT NULL,
  `helpful_count` int NOT NULL DEFAULT '0',
  `status` enum('menunggu_verifikasi','terverifikasi','disembunyikan') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'terverifikasi',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reviews`
--

INSERT INTO `reviews` (`id`, `user_id`, `product_id`, `order_id`, `rating`, `variant`, `comment`, `images`, `helpful_count`, `status`, `created_at`, `updated_at`) VALUES
(3, 2, 13, 12, 5, NULL, 'Produk sangat memuaskan! Kualitas barang sesuai deskripsi, pengemasan rapi, dan pengiriman cepat. Sangat direkomendasikan.', NULL, 0, 'terverifikasi', '2026-12-07 08:13:15', '2026-12-07 08:13:15'),
(4, 2, 30, 17, 5, NULL, 'Produk sangat bagus, kualitas sesuai deskripsi, pengemasan rapi, dan pengiriman cepat!', NULL, 0, 'terverifikasi', '2026-12-07 11:59:13', '2026-12-07 19:04:26'),
(5, 2, 29, 18, 5, NULL, 'Produk sangat bagus, kualitas sesuai deskripsi, pengemasan rapi, dan pengiriman cepat!', NULL, 0, 'terverifikasi', '2026-12-07 21:09:16', '2026-12-07 21:09:16');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('DBrvovWGf1lOunSGh1JteLUuynR3lAVD1rfMtUtX', 4, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJzRWk1UlJYSU13ZTF4SGhzN0IxVGt3Q1N4NGNpNEpEbWdKRmVoVER4IiwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119LCJ1cmwiOltdLCJsb2dpbl93ZWJfNTliYTM2YWRkYzJiMmY5NDAxNTgwZjAxNGM3ZjU4ZWE0ZTMwOTg5ZCI6NCwicGFzc3dvcmRfaGFzaF93ZWIiOiJkNTQ5YjZlNzkyMmM4ZTEyNDgyMWU3OTkwOTY1NDFiNDkxNWQwODBkZDFiNjFiYzFhNGFkNDIwYTk2NWQxM2QxIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL2xvY2FsaG9zdDo4MDAwXC9wZXNhbi1iYW50dWFuXC9tZXNzYWdlcyIsInJvdXRlIjoiY2hhdC5pbmRleCJ9fQ==', 1797068327),
('p6cVMDGxXScnYiY2uCZHKghybeX428IRbO84Fiiq', 1, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJiWWEwSG0zY0RlTjZtUzNLVTd1dDdZaWY5NDRBQnpqNFN3YjhlZ1g0IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL2xvY2FsaG9zdDo4MDAwXC9hZG1pblwvcGVzYW4tYmFudHVhblwvY29udmVyc2F0aW9ucyIsInJvdXRlIjoiYWRtaW4uY2hhdHMuY29udmVyc2F0aW9ucyJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX0sImxvZ2luX3dlYl81OWJhMzZhZGRjMmIyZjk0MDE1ODBmMDE0YzdmNThlYTRlMzA5ODlkIjoxLCJwYXNzd29yZF9oYXNoX3dlYiI6Ijc2N2NmNGJkYWQxNTZiMmU3ZDA3ZWRhNjVkZGVhYjAxOGM0ZGRiZTg4ZGZkM2EwYTcwYTRjNTNiODc0N2QyZTMifQ==', 1797068326),
('sTKkMX5vnKTLtJFjWpc7HE3L9KWXOeDRTqLL7oK2', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJPbHEzRXM4VGNXS1I3aFZGYUdTQnZ3OVZkeXVYcGZZajJwWmN1N0FBIiwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1797062798);

-- --------------------------------------------------------

--
-- Table structure for table `settings`
--

CREATE TABLE `settings` (
  `id` bigint UNSIGNED NOT NULL,
  `key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text COLLATE utf8mb4_unicode_ci,
  `group` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'website',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `settings`
--

INSERT INTO `settings` (`id`, `key`, `value`, `group`, `created_at`, `updated_at`) VALUES
(1, 'store_name', 'CampusKit', 'website', '2026-11-24 00:25:46', '2026-11-24 00:25:46'),
(2, 'store_tagline', 'Belajar • Berkarya • Lebih Mudah', 'website', '2026-11-24 00:25:46', '2026-11-24 00:25:46'),
(3, 'store_email', 'support@campuskit.id', 'website', '2026-11-24 00:25:46', '2026-11-24 00:25:46'),
(4, 'store_phone', '0812 3456 7890', 'website', '2026-11-24 00:25:46', '2026-11-24 00:25:46'),
(5, 'store_address', 'Jl. Almamater No. 1, Kampus Politeknik Negeri Medan, Kota Medan, Sumatera Utara', 'website', '2026-11-24 00:25:46', '2026-11-24 00:25:46'),
(6, 'free_shipping_min', '250000', 'ecommerce', '2026-11-24 00:25:46', '2026-11-24 00:25:46'),
(7, 'regular_shipping_cost', '15000', 'ecommerce', '2026-11-24 00:25:46', '2026-11-24 00:25:46'),
(8, 'express_shipping_cost', '35000', 'ecommerce', '2026-11-24 00:25:46', '2026-11-24 00:25:46'),
(9, 'notify_email', '1', 'notification', '2026-11-25 08:41:04', '2026-11-25 09:31:26'),
(10, 'notify_whatsapp', '1', 'notification', '2026-11-25 09:24:49', '2026-11-25 09:24:51'),
(11, 'two_factor_enabled', '0', 'security', '2026-11-25 09:27:05', '2026-12-03 19:07:57'),
(12, 'ip_whitelist_enabled', '0', 'security', '2026-11-25 09:27:56', '2026-11-25 09:31:12'),
(13, 'store_logo', '/storage/settings/4HZlyDwr9QE1UTuZ5t1cGtoKrVSxWizhST6FTtsJ.png', 'website', '2026-11-25 19:48:08', '2026-11-25 19:48:08'),
(14, 'store_description', 'Toko perlengkapan kampus dengan produk berkualitas untuk mendukung aktivitas belajar kamu.', 'website', '2026-11-25 19:48:08', '2026-11-25 19:48:08'),
(15, 'website_url', 'https://campuskit.id', 'website', '2026-11-25 19:48:08', '2026-11-25 19:48:08'),
(16, 'contact_email', 'info@campuskit.id', 'website', '2026-11-25 19:48:08', '2026-11-25 19:48:08'),
(17, 'contact_phone', '0812 3456 7890', 'website', '2026-11-25 19:48:08', '2026-11-25 19:48:08'),
(18, 'company_address', 'Jl. Almamater No. 1, Kampus USU, Kota Medan, Sumatera Utara', 'website', '2026-11-25 19:48:08', '2026-12-07 20:32:06');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `google_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('admin','customer') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'customer',
  `institution` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT 'Politeknik Negeri Medan',
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('aktif','pending','nonaktif') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'aktif',
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `email_verified_at`, `password`, `google_id`, `role`, `institution`, `avatar`, `status`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Administrator CampusKit', 'admin@gmail.com', '081234567890', NULL, '$2y$12$jYxGg5w.ccOdA7BLEKE4d.QYygKkNOgjof6WVjZpyZvJlKIkJ6GHe', NULL, 'admin', 'Politeknik Negeri Medan', NULL, 'aktif', 'hUHkPJ6uqBoQcnYEPTnVNalkqgGeremobxoeorfkivnxIvPWqiAqfVIL9O5x', '2026-11-24 00:25:46', '2026-11-24 10:44:19'),
(2, 'Andi Pratama', 'user@gmail.com', '081298765432', NULL, '$2y$12$tGTuFI7gq0HEaqBE3PWFNeKoHLpO.rWjMBDGcUs1hiItQuqSOobLq', NULL, 'customer', 'Politeknik Negeri Medan', 'avatars/Q01JMduGJ7BSaSQal219R472sIQF2KTcKoouJRa5.png', 'aktif', '7ns6CASCtjx5IfWHBXU3EMn3ktcYof5YR6DCxE28AeDRHKCauovvjE5nbO6S', '2026-11-24 00:25:46', '2026-12-11 09:08:24'),
(4, 'Adventsen', 'user1@gmail.com', '082267080526', NULL, '$2y$12$KWwmqipjLSKG8wT2VG9iyO0qvHsbABsj6PbPU8AlYE3z0Q/Xz/02e', NULL, 'customer', 'Politeknik Negeri Medan', NULL, 'aktif', NULL, '2026-12-11 07:43:01', '2026-12-11 07:43:01');

-- --------------------------------------------------------

--
-- Table structure for table `user_addresses`
--

CREATE TABLE `user_addresses` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `label` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Rumah',
  `recipient_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `province` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `postal_code` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_addresses`
--

INSERT INTO `user_addresses` (`id`, `user_id`, `label`, `recipient_name`, `phone`, `address`, `city`, `province`, `postal_code`, `is_primary`, `created_at`, `updated_at`) VALUES
(1, 2, 'Rumah', 'Andi Pratama', '081298765432', 'Jl. Melati No. 12, Kec. Medan Baru', 'Kota Medan', 'Sumatera Utara', '20152', 1, '2026-11-24 00:25:46', '2026-12-04 23:50:54'),
(2, 2, 'Kos', 'Adventsen', '231123141241', 'Gang Stela 4 NO 31', 'Medan', 'Sumatera Utara', '20135', 0, '2026-11-24 09:57:32', '2026-12-04 23:50:54');

-- --------------------------------------------------------

--
-- Table structure for table `visitor_logs`
--

CREATE TABLE `visitor_logs` (
  `id` bigint UNSIGNED NOT NULL,
  `visit_date` date NOT NULL,
  `views_count` int UNSIGNED NOT NULL DEFAULT '0',
  `unique_visitors` int UNSIGNED NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `website_contents`
--

CREATE TABLE `website_contents` (
  `id` bigint UNSIGNED NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('halaman_statis','artikel','faq') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'halaman_statis',
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thumbnail` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `excerpt` text COLLATE utf8mb4_unicode_ci,
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `status` enum('aktif','draft') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `website_contents`
--

INSERT INTO `website_contents` (`id`, `title`, `slug`, `type`, `category`, `thumbnail`, `excerpt`, `content`, `sort_order`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Bagaimana cara melakukan pembayaran?', 'faq-cara-pemesanan', 'faq', 'Bantuan', NULL, 'Kamu dapat melakukan pembayaran menggunakan metode pembayaran yang tersedia pada halaman checkout. Setelah memilih metode pembayaran, ikuti...', 'Kamu dapat melakukan pembayaran menggunakan metode pembayaran yang tersedia pada halaman checkout. Setelah memilih metode pembayaran, ikuti instruksi pembayaran yang diberikan dan pastikan pembayaran dilakukan sesuai nominal yang tertera pada pesanan.', 1, 'aktif', '2026-11-24 00:25:46', '2026-12-05 01:52:14'),
(2, 'Berapa lama pesanan sampai?', 'faq-kualitas-preloved', 'faq', 'Bantuan', NULL, 'Pesanan biasanya sampai dalam waktu sekitar 2–5 hari kerja, tergantung lokasi tujuan dan jasa pengiriman yang dipilih. Estimasi pengiriman j...', 'Pesanan biasanya sampai dalam waktu sekitar 2–5 hari kerja, tergantung lokasi tujuan dan jasa pengiriman yang dipilih. Estimasi pengiriman juga dapat dilihat pada detail pesanan.', 2, 'aktif', '2026-11-24 00:25:46', '2026-12-05 01:53:07'),
(3, 'Tentang Kami', 'tentang-kami', 'halaman_statis', 'Tentang Kami', '/storage/website-contents/QTbQMXPi0DSOTuCzgDcUcq7LUxskONXCllQgtVKC.png', 'CampusKit adalah platform e-commerce terkurasi yang menyediakan kebutuhan kuliah baru dan preloved berkualitas untuk mahasiswa.', 'CampusKit adalah platform e-commerce yang dirancang khusus untuk membantu mahasiswa memenuhi berbagai kebutuhan perkuliahan—mulai dari buku referensi, alat tulis, tas, hingga perangkat elektronik baru maupun preloved terkurasi.\r\n\r\nSetiap produk preloved melalui proses pengecekan kualitas agar mahasiswa mendapatkan barang layak pakai dengan harga yang jauh lebih bersahabat.', 1, 'aktif', '2026-11-25 08:30:11', '2026-12-07 19:03:11'),
(4, 'FAQ', 'faq-pusat-bantuan', 'halaman_statis', 'Bantuan', NULL, 'Temukan jawaban dari pertanyaan yang sering diajukan seputar pemesanan, kurasi preloved, dan pengiriman.', 'Halaman pusat bantuan dan kumpulan pertanyaan yang paling sering diajukan oleh pengguna CampusKit terkait cara transaksi, metode pembayaran, serta garansi kurasi produk preloved.', 2, 'aktif', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(5, 'Syarat & Ketentuan', 'syarat-dan-ketentuan', 'halaman_statis', 'Informasi', NULL, 'Ketentuan dan peraturan yang berlaku dalam penggunaan layanan serta transaksi di platform CampusKit.', 'Dengan menggunakan layanan CampusKit, pengguna setuju untuk mematuhi seluruh aturan transaksi, ketentuan pengembalian barang, dan kebijakan verifikasi akun yang berlaku di dalam platform.', 3, 'aktif', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(6, 'Kebijakan Privasi', 'kebijakan-privasi', 'halaman_statis', 'Informasi', NULL, 'Kami menghargai privasi Anda. Berikut adalah penjelasan mengenai cara kami melindungi data pribadi pelanggan.', 'CampusKit berkomitmen menjaga kerahasiaan data pribadi pengguna seperti nama, alamat pengiriman, nomor telepon, dan riwayat transaksi. Data hanya digunakan untuk kelancaran pemrosesan pesanan dan peningkatan layanan.', 4, 'aktif', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(7, 'Tips Memilih Laptop untuk Kuliah', 'tips-memilih-laptop-untuk-kuliah', 'artikel', 'Tips & Edukasi', NULL, 'Panduan lengkap memilih laptop yang cocok untuk kebutuhan perkuliahan sesuai jurusan dan anggaran mahasiswa.', 'Memilih laptop untuk kuliah perlu disesuaikan dengan beban kerja jurusanmu. Untuk jurusan teknik, desain, dan pemrograman, disarankan minimal menggunakan prosesor generasi terbaru, RAM 16GB, serta penyimpanan SSD NVMe agar multitasking berjalan lancar.', 5, 'aktif', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(8, 'Persiapan Alat Tulis untuk Sekolah', 'persiapan-alat-tulis-untuk-sekolah', 'artikel', 'Tips & Edukasi', NULL, 'Daftar alat tulis dan perlengkapan catatan yang wajib dimiliki untuk mendukung produktivitas belajar sehari-hari.', 'Menyiapkan perlengkapan catatan yang rapi seperti binder, pulpen gel, sticky notes, dan highlighter terbukti membantu mahasiswa lebih mudah merangkum materi perkuliahan dan mempersiapkan ujian.', 6, 'aktif', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(9, 'Promo Spesial Akhir Tahun', 'promo-spesial-akhir-tahun', 'artikel', 'Promo', NULL, 'Dapatkan diskon hingga 50% untuk berbagai kategori perlengkapan kampus pilihan selama periode promo berlangsung.', 'Nikmati potongan harga spesial hingga 50% untuk pembelian tas ransel, aksesoris gadget, dan buku referensi kuliah di CampusKit. Gunakan kode voucher di halaman checkout sebelum kuota habis.', 7, 'aktif', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(10, 'CampusKit Hadir di Lebih Banyak Kota', 'campuskit-hadir-di-lebih-banyak-kota', 'artikel', 'Berita', NULL, 'Kini CampusKit tersedia di lebih banyak kota pelajar untuk menjangkau mahasiswa di seluruh Indonesia.', 'CampusKit resmi memperluas jangkauan pengiriman cepat ke berbagai kota pendidikan besar di Indonesia agar mahasiswa di mana pun dapat mengakses perlengkapan kuliah berkualitas dengan ongkos kirim terjangkau.', 8, 'aktif', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(11, 'Program Merchandise CampusKit', 'program-merchandise-campuskit', 'artikel', 'Promo', NULL, 'Dapatkan merchandise eksklusif CampusKit dengan mengumpulkan poin dari setiap transaksi belanja.', 'Setiap transaksi yang selesai di CampusKit akan memberikan poin loyalitas yang dapat ditukarkan dengan totebag, tumbler, dan stiker eksklusif edisi terbatas.', 9, 'draft', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(12, 'Hubungi Kami', 'hubungi-kami', 'halaman_statis', 'Kontak', NULL, 'Jika ada pertanyaan atau kendala, silakan hubungi tim Customer Support CampusKit melalui kanal resmi kami.', 'Tim Customer Support CampusKit siap membantu kendala pesanan, pembayaran, maupun informasi produk setiap hari pukul 08.00 - 22.00 WIB melalui email support@campuskit.id atau layanan WhatsApp resmi.', 10, 'aktif', '2026-11-25 08:30:11', '2026-11-25 08:30:11'),
(13, 'Bagaimana cara melakukan pemesanan di CampusKit?', 'bagaimana-cara-melakukan-pemesanan-di-campuskit', 'faq', 'Informasi', NULL, 'Untuk melakukan pemesanan, kamu bisa mencari produk yang diinginkan melalui katalog, lalu klik tombol “Keranjang” atau “Beli Sekarang”. Sete...', 'Untuk melakukan pemesanan, kamu bisa mencari produk yang diinginkan melalui katalog, lalu klik tombol “Keranjang” atau “Beli Sekarang”. Setelah itu, lengkapi data pengiriman, pilih metode pembayaran, dan konfirmasi pesanan. Kamu akan menerima notifikasi pesanan melalui email dan WhatsApp.', 0, 'aktif', '2026-11-25 19:05:18', '2026-12-05 01:51:39'),
(14, 'Bagaimana cara melacak pesanan saya?', 'bagaimana-cara-melacak-pesanan-saya', 'faq', 'Informasi', NULL, 'Kamu dapat melacak pesanan melalui menu “Pesanan Saya”, kemudian pilih pesanan yang ingin dilacak. Pada halaman detail pesanan, kamu dapat m...', 'Kamu dapat melacak pesanan melalui menu “Pesanan Saya”, kemudian pilih pesanan yang ingin dilacak. Pada halaman detail pesanan, kamu dapat melihat status pengiriman dan nomor resi untuk memantau perjalanan paket.', 0, 'aktif', '2026-12-05 01:53:23', '2026-12-05 01:53:23'),
(15, 'Apakah produk CampusKit original?', 'apakah-produk-campuskit-original', 'faq', 'Informasi', NULL, 'Ya. CampusKit menyediakan produk original dan berkualitas. Informasi mengenai kondisi produk, termasuk produk baru maupun pre-loved, akan di...', 'Ya. CampusKit menyediakan produk original dan berkualitas. Informasi mengenai kondisi produk, termasuk produk baru maupun pre-loved, akan dicantumkan pada detail produk.', 0, 'aktif', '2026-12-05 01:53:50', '2026-12-05 01:53:50'),
(16, 'Bagaimana jika produk yang diterima bermasalah?', 'bagaimana-jika-produk-yang-diterima-bermasalah', 'faq', 'Informasi', NULL, 'Jika produk yang diterima mengalami masalah atau tidak sesuai dengan pesanan, segera hubungi Customer Support CampusKit dengan menyertakan i...', 'Jika produk yang diterima mengalami masalah atau tidak sesuai dengan pesanan, segera hubungi Customer Support CampusKit dengan menyertakan informasi pesanan dan bukti yang diperlukan. Tim Customer Support akan membantu menangani permasalahan tersebut.', 0, 'aktif', '2026-12-05 01:54:01', '2026-12-05 01:54:01');

-- --------------------------------------------------------

--
-- Table structure for table `wishlists`
--

CREATE TABLE `wishlists` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `product_id` bigint UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wishlists`
--

INSERT INTO `wishlists` (`id`, `user_id`, `product_id`, `created_at`, `updated_at`) VALUES
(25, 2, 13, '2026-12-07 08:08:19', '2026-12-07 08:08:19'),
(26, 2, 31, '2026-12-07 21:04:34', '2026-12-07 21:04:34'),
(27, 2, 30, '2026-12-07 21:04:37', '2026-12-07 21:04:37'),
(28, 2, 29, '2026-12-07 21:04:38', '2026-12-07 21:04:38'),
(30, 2, 32, '2026-12-11 08:49:54', '2026-12-11 08:49:54'),
(31, 2, 28, '2026-12-11 08:49:56', '2026-12-11 08:49:56'),
(32, 2, 27, '2026-12-11 08:49:57', '2026-12-11 08:49:57'),
(33, 2, 26, '2026-12-11 08:49:58', '2026-12-11 08:49:58'),
(34, 2, 25, '2026-12-11 08:49:59', '2026-12-11 08:49:59'),
(35, 2, 24, '2026-12-11 08:49:59', '2026-12-11 08:49:59'),
(36, 2, 23, '2026-12-11 08:50:00', '2026-12-11 08:50:00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `banners`
--
ALTER TABLE `banners`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `carts`
--
ALTER TABLE `carts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `carts_user_id_foreign` (`user_id`),
  ADD KEY `carts_product_id_foreign` (`product_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `categories_slug_unique` (`slug`);

--
-- Indexes for table `contact_messages`
--
ALTER TABLE `contact_messages`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `conversations`
--
ALTER TABLE `conversations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `conversations_user_id_unique` (`user_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  ADD KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `messages_sender_id_foreign` (`sender_id`),
  ADD KEY `messages_product_id_foreign` (`product_id`),
  ADD KEY `messages_conversation_id_is_read_index` (`conversation_id`,`is_read`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `newsletters`
--
ALTER TABLE `newsletters`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `newsletters_email_unique` (`email`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_user_id_foreign` (`user_id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `orders_order_number_unique` (`order_number`),
  ADD KEY `orders_user_id_foreign` (`user_id`),
  ADD KEY `orders_promo_id_foreign` (`promo_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_items_order_id_foreign` (`order_id`),
  ADD KEY `order_items_product_id_foreign` (`product_id`);

--
-- Indexes for table `order_trackings`
--
ALTER TABLE `order_trackings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_trackings_order_id_foreign` (`order_id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `payments_transaction_number_unique` (`transaction_number`),
  ADD KEY `payments_order_id_foreign` (`order_id`);

--
-- Indexes for table `preloved_submissions`
--
ALTER TABLE `preloved_submissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `preloved_submissions_submission_code_unique` (`submission_code`),
  ADD KEY `preloved_submissions_user_id_foreign` (`user_id`),
  ADD KEY `preloved_submissions_category_id_foreign` (`category_id`),
  ADD KEY `preloved_submissions_product_id_foreign` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `products_sku_unique` (`sku`),
  ADD UNIQUE KEY `products_slug_unique` (`slug`),
  ADD KEY `products_category_id_foreign` (`category_id`);

--
-- Indexes for table `product_images`
--
ALTER TABLE `product_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_images_product_id_foreign` (`product_id`);

--
-- Indexes for table `promos`
--
ALTER TABLE `promos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `promos_code_unique` (`code`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reviews_user_id_foreign` (`user_id`),
  ADD KEY `reviews_product_id_foreign` (`product_id`),
  ADD KEY `reviews_order_id_foreign` (`order_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `settings_key_unique` (`key`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD UNIQUE KEY `users_phone_unique` (`phone`);

--
-- Indexes for table `user_addresses`
--
ALTER TABLE `user_addresses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_addresses_user_id_foreign` (`user_id`);

--
-- Indexes for table `visitor_logs`
--
ALTER TABLE `visitor_logs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `visitor_logs_visit_date_unique` (`visit_date`);

--
-- Indexes for table `website_contents`
--
ALTER TABLE `website_contents`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `website_contents_slug_unique` (`slug`);

--
-- Indexes for table `wishlists`
--
ALTER TABLE `wishlists`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `wishlists_user_id_product_id_unique` (`user_id`,`product_id`),
  ADD KEY `wishlists_product_id_foreign` (`product_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `banners`
--
ALTER TABLE `banners`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `carts`
--
ALTER TABLE `carts`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `contact_messages`
--
ALTER TABLE `contact_messages`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `conversations`
--
ALTER TABLE `conversations`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `newsletters`
--
ALTER TABLE `newsletters`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `order_trackings`
--
ALTER TABLE `order_trackings`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `preloved_submissions`
--
ALTER TABLE `preloved_submissions`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `product_images`
--
ALTER TABLE `product_images`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT for table `promos`
--
ALTER TABLE `promos`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `settings`
--
ALTER TABLE `settings`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `user_addresses`
--
ALTER TABLE `user_addresses`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `visitor_logs`
--
ALTER TABLE `visitor_logs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `website_contents`
--
ALTER TABLE `website_contents`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `wishlists`
--
ALTER TABLE `wishlists`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `carts`
--
ALTER TABLE `carts`
  ADD CONSTRAINT `carts_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `carts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `conversations`
--
ALTER TABLE `conversations`
  ADD CONSTRAINT `conversations_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `messages_sender_id_foreign` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_promo_id_foreign` FOREIGN KEY (`promo_id`) REFERENCES `promos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `orders_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `order_trackings`
--
ALTER TABLE `order_trackings`
  ADD CONSTRAINT `order_trackings_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `preloved_submissions`
--
ALTER TABLE `preloved_submissions`
  ADD CONSTRAINT `preloved_submissions_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `preloved_submissions_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `preloved_submissions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `product_images`
--
ALTER TABLE `product_images`
  ADD CONSTRAINT `product_images_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `reviews_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_addresses`
--
ALTER TABLE `user_addresses`
  ADD CONSTRAINT `user_addresses_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `wishlists`
--
ALTER TABLE `wishlists`
  ADD CONSTRAINT `wishlists_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `wishlists_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
