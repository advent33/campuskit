<?php

use App\Http\Controllers\CartController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductDetailController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\WishlistController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminCategoryController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminOrderController;
use App\Http\Controllers\Admin\AdminPaymentController;
use App\Http\Controllers\Admin\AdminShipmentController;
use App\Http\Controllers\Admin\AdminCustomerController;
use App\Http\Controllers\Admin\AdminReviewController;
use App\Http\Controllers\Admin\AdminPromoController;
use App\Http\Controllers\Admin\AdminBannerController;
use App\Http\Controllers\Admin\AdminNotificationController;
use App\Http\Controllers\Admin\AdminReportController;
use App\Http\Controllers\Admin\AdminWebsiteContentController;
use App\Http\Controllers\Admin\AdminSettingController;
use App\Http\Controllers\Admin\AdminChatController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PromoController;

// Public Storefront (Bebas diakses tanpa login seperti Shopee)
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/katalog', [CatalogController::class, 'index'])->name('catalog');
Route::get('/produk/{slug}', [ProductDetailController::class, 'show'])->name('product.detail');
Route::get('/tentang-kami', [PageController::class, 'about'])->name('about');
Route::get('/kontak', [PageController::class, 'contact'])->name('contact');
Route::post('/kontak', [PageController::class, 'sendContact'])->name('contact.send');
Route::get('/artikel', [PageController::class, 'articles'])->name('articles.index');
Route::get('/artikel/{slug}', [PageController::class, 'articleDetail'])->name('articles.show');
Route::get('/halaman/{slug}', [PageController::class, 'staticPage'])->name('page.show');
Route::get('/promo', [PromoController::class, 'index'])->name('promo.index');

Route::post('/newsletter', [HomeController::class, 'subscribeNewsletter'])->name('newsletter.subscribe');
Route::post('/midtrans/callback', [CheckoutController::class, 'handleMidtransWebhook'])->name('midtrans.webhook');

// Authenticated Customer Routes (Wajib login saat transaksi / akses akun)
Route::middleware('auth')->group(function () {

    Route::post('/pembayaran/{orderNumber}/midtrans-sync', [CheckoutController::class, 'syncMidtransStatus'])->name('payment.midtrans.sync');

    // Live Chat Pelanggan -> Admin
    Route::get('/pesan-bantuan/messages', [ChatController::class, 'index'])->name('chat.index');
    Route::post('/pesan-bantuan/messages', [ChatController::class, 'store'])->name('chat.store');
    Route::get('/pesan-bantuan/unread-count', [ChatController::class, 'unreadCount'])->name('chat.unreadCount');

    // Keranjang (rute statis wajib di atas /{id})
    Route::get('/keranjang', [CartController::class, 'index'])->name('cart.index');
    Route::post('/keranjang', [CartController::class, 'store'])->name('cart.store');
    Route::patch('/keranjang/toggle-all', [CartController::class, 'toggleAll'])->name('cart.toggleAll');
    Route::post('/keranjang/promo', [CartController::class, 'applyPromo'])->name('cart.promo');
    Route::delete('/keranjang/promo', [CartController::class, 'removePromo'])->name('cart.promo.remove');
    Route::patch('/keranjang/{id}', [CartController::class, 'update'])->whereNumber('id')->name('cart.update');
    Route::delete('/keranjang/{id}', [CartController::class, 'destroy'])->whereNumber('id')->name('cart.destroy');

    // Wishlist
    Route::get('/wishlist', [WishlistController::class, 'index'])->name('wishlist.index');
    Route::post('/wishlist/toggle', [WishlistController::class, 'toggle'])->name('wishlist.toggle');

    // Checkout & Pembayaran
    Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
    Route::get('/pembayaran/{orderNumber}', [CheckoutController::class, 'payment'])->name('payment.show');
    Route::post('/pembayaran/{orderNumber}/konfirmasi', [CheckoutController::class, 'confirmPayment'])->name('payment.confirm');

    // Pesanan Saya & Ulasan
    Route::get('/pesanan-saya', [OrderController::class, 'index'])->name('orders.index');
    Route::get('/pesanan-saya/{orderNumber}/lacak', [OrderController::class, 'track'])->name('orders.track');
    Route::post('/pesanan-saya/{orderNumber}/batal', [OrderController::class, 'cancel'])->name('orders.cancel');
    Route::post('/pesanan-saya/{orderNumber}/selesai', [OrderController::class, 'complete'])->name('orders.complete');
    Route::post('/ulasan', [OrderController::class, 'storeReview'])->name('reviews.store');

    // Profil, Alamat & Notifikasi
    Route::get('/profil', [ProfileController::class, 'index'])->name('profile.index');
    Route::patch('/profil', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profil/avatar', [ProfileController::class, 'destroyAvatar'])->name('profile.avatar.destroy');
    Route::patch('/profil/password', [ProfileController::class, 'updatePassword'])->name('profile.password');
    Route::post('/profil/alamat', [ProfileController::class, 'storeAddress'])->name('profile.address.store');
    Route::patch('/profil/alamat/{id}/utama', [ProfileController::class, 'setDefaultAddress'])->name('profile.address.default');
    Route::delete('/profil/alamat/{id}', [ProfileController::class, 'destroyAddress'])->name('profile.address.destroy');

    Route::get('/notifikasi', [ProfileController::class, 'notifications'])->name('notifications.index');
    Route::post('/notifikasi/baca-semua', [ProfileController::class, 'markAllNotificationsRead'])->name('notifications.readAll');
    Route::post('/notifikasi/{id}/buka', [ProfileController::class, 'openNotification'])->whereNumber('id')->name('notifications.open');
    Route::delete('/notifikasi/{id}', [ProfileController::class, 'destroyNotification'])->whereNumber('id')->name('notifications.destroy');
});

Route::get('/admin', function () {
    return auth()->check() && auth()->user()->isAdmin()
        ? redirect()->route('admin.dashboard')
        : redirect()->route('admin.login');
})->name('admin.index');

// Admin Workspace
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

    // Chat Pelanggan
    Route::get('/pesan-bantuan', [AdminChatController::class, 'index'])->name('chats.index');
    Route::get('/pesan-bantuan/conversations', [AdminChatController::class, 'conversations'])->name('chats.conversations');
    Route::get('/pesan-bantuan/{conversation}/messages', [AdminChatController::class, 'messages'])->whereNumber('conversation')->name('chats.messages');
    Route::post('/pesan-bantuan/{conversation}/reply', [AdminChatController::class, 'reply'])->whereNumber('conversation')->name('chats.reply');
    Route::delete('/pesan-bantuan/{conversation}', [AdminChatController::class, 'destroy'])->whereNumber('conversation')->name('chats.destroy');

    Route::get('/kategori', [AdminCategoryController::class, 'index'])->name('categories.index');
    Route::get('/kategori/tambah', [AdminCategoryController::class, 'create'])->name('categories.create');
    Route::post('/kategori', [AdminCategoryController::class, 'store'])->name('categories.store');
    Route::post('/kategori/hapus-massal', [AdminCategoryController::class, 'bulkDestroy'])->name('categories.bulkDestroy');
    Route::get('/kategori/{id}/edit', [AdminCategoryController::class, 'edit'])->name('categories.edit');
    Route::put('/kategori/{id}', [AdminCategoryController::class, 'update'])->name('categories.update');
    Route::delete('/kategori/{id}', [AdminCategoryController::class, 'destroy'])->name('categories.destroy');

    Route::get('/produk', [AdminProductController::class, 'index'])->name('products.index');
    Route::get('/produk/tambah', [AdminProductController::class, 'create'])->name('products.create');
    Route::post('/produk', [AdminProductController::class, 'store'])->name('products.store');
    Route::post('/produk/hapus-massal', [AdminProductController::class, 'bulkDestroy'])->name('products.bulkDestroy');
    Route::get('/produk/{id}/edit', [AdminProductController::class, 'edit'])->name('products.edit');
    Route::put('/produk/{id}', [AdminProductController::class, 'update'])->name('products.update');
    Route::delete('/produk/{id}', [AdminProductController::class, 'destroy'])->name('products.destroy');

    Route::get('/pesanan', [AdminOrderController::class, 'index'])->name('orders.index');
    Route::get('/pesanan/ekspor', [AdminOrderController::class, 'export'])->name('orders.export');
    Route::post('/pesanan/hapus-massal', [AdminOrderController::class, 'bulkDestroy'])->name('orders.bulk-destroy');
    Route::get('/pesanan/{id}', [AdminOrderController::class, 'show'])->name('orders.show');
    Route::put('/pesanan/{id}', [AdminOrderController::class, 'update'])->name('orders.update');

    Route::get('/pembayaran', [AdminPaymentController::class, 'index'])->name('payments.index');
    Route::get('/pembayaran/ekspor', [AdminPaymentController::class, 'export'])->name('payments.export');
    Route::post('/pembayaran/hapus-massal', [AdminPaymentController::class, 'bulkDestroy'])->name('payments.bulk-destroy');
    Route::get('/pembayaran/{id}', [AdminPaymentController::class, 'show'])->name('payments.show');
    Route::put('/pembayaran/{id}', [AdminPaymentController::class, 'update'])->name('payments.update');

    Route::get('/pengiriman', [AdminShipmentController::class, 'index'])->name('shipments.index');
    Route::get('/pengiriman/ekspor', [AdminShipmentController::class, 'export'])->name('shipments.export');
    Route::post('/pengiriman/hapus-massal', [AdminShipmentController::class, 'bulkDestroy'])->name('shipments.bulk-destroy');

    Route::get('/pelanggan', [AdminCustomerController::class, 'index'])->name('customers.index');
    Route::get('/pelanggan/ekspor', [AdminCustomerController::class, 'export'])->name('customers.export');
    Route::post('/pelanggan/hapus-massal', [AdminCustomerController::class, 'bulkDestroy'])->name('customers.bulk-destroy');
    Route::get('/pelanggan/{id}/edit', [AdminCustomerController::class, 'edit'])->name('customers.edit');
    Route::put('/pelanggan/{id}', [AdminCustomerController::class, 'update'])->name('customers.update');
    Route::delete('/pelanggan/{id}', [AdminCustomerController::class, 'destroy'])->name('customers.destroy');

    Route::get('/ulasan', [AdminReviewController::class, 'index'])->name('reviews.index');
    Route::get('/ulasan/ekspor', [AdminReviewController::class, 'export'])->name('reviews.export');
    Route::post('/ulasan/hapus-massal', [AdminReviewController::class, 'bulkDestroy'])->name('reviews.bulk-destroy');
    Route::get('/ulasan/{id}', [AdminReviewController::class, 'show'])->name('reviews.show');
    Route::put('/ulasan/{id}', [AdminReviewController::class, 'update'])->name('reviews.update');
    Route::delete('/ulasan/{id}', [AdminReviewController::class, 'destroy'])->name('reviews.destroy');

    Route::get('/promo', [AdminPromoController::class, 'index'])->name('promos.index');
    Route::get('/promo/tambah', [AdminPromoController::class, 'create'])->name('promos.create');
    Route::post('/promo', [AdminPromoController::class, 'store'])->name('promos.store');
    Route::post('/promo/hapus-massal', [AdminPromoController::class, 'bulkDestroy'])->name('promos.bulk-destroy');
    Route::get('/promo/{id}/edit', [AdminPromoController::class, 'edit'])->name('promos.edit');
    Route::put('/promo/{id}', [AdminPromoController::class, 'update'])->name('promos.update');
    Route::delete('/promo/{id}', [AdminPromoController::class, 'destroy'])->name('promos.destroy');

    Route::get('/banner', [AdminBannerController::class, 'index'])->name('banners.index');
    Route::get('/banner/tambah', [AdminBannerController::class, 'create'])->name('banners.create');
    Route::post('/banner', [AdminBannerController::class, 'store'])->name('banners.store');
    Route::post('/banner/hapus-massal', [AdminBannerController::class, 'bulkDestroy'])->name('banners.bulk-destroy');
    Route::get('/banner/{id}/edit', [AdminBannerController::class, 'edit'])->name('banners.edit');
    Route::put('/banner/{id}', [AdminBannerController::class, 'update'])->name('banners.update');
    Route::delete('/banner/{id}', [AdminBannerController::class, 'destroy'])->name('banners.destroy');

    Route::get('/notifikasi', [AdminNotificationController::class, 'index'])->name('notifications.index');
    Route::get('/notifikasi/ekspor', [AdminNotificationController::class, 'exportCsv'])->name('notifications.export');
    Route::get('/notifikasi/tambah', [AdminNotificationController::class, 'create'])->name('notifications.create');
    Route::post('/notifikasi', [AdminNotificationController::class, 'store'])->name('notifications.store');
    Route::post('/notifikasi/hapus-massal', [AdminNotificationController::class, 'bulkDestroy'])->name('notifications.bulk-destroy');
    Route::get('/notifikasi/{id}', [AdminNotificationController::class, 'show'])->name('notifications.show');
    Route::get('/notifikasi/{id}/edit', [AdminNotificationController::class, 'edit'])->name('notifications.edit');
    Route::put('/notifikasi/{id}', [AdminNotificationController::class, 'update'])->name('notifications.update');
    Route::delete('/notifikasi/{id}', [AdminNotificationController::class, 'destroy'])->name('notifications.destroy');

    Route::get('/laporan', [AdminReportController::class, 'index'])->name('reports.index');
    Route::get('/laporan/unduh', [AdminReportController::class, 'exportCsv'])->name('reports.export');

    Route::get('/konten-website', [AdminWebsiteContentController::class, 'index'])->name('website-contents.index');
    Route::get('/konten-website/tambah', [AdminWebsiteContentController::class, 'create'])->name('website-contents.create');
    Route::post('/konten-website', [AdminWebsiteContentController::class, 'store'])->name('website-contents.store');
    Route::post('/konten-website/hapus-massal', [AdminWebsiteContentController::class, 'bulkDestroy'])->name('website-contents.bulk-destroy');
    Route::get('/konten-website/{id}', [AdminWebsiteContentController::class, 'show'])->name('website-contents.show');
    Route::get('/konten-website/{id}/edit', [AdminWebsiteContentController::class, 'edit'])->name('website-contents.edit');
    Route::put('/konten-website/{id}', [AdminWebsiteContentController::class, 'update'])->name('website-contents.update');
    Route::delete('/konten-website/{id}', [AdminWebsiteContentController::class, 'destroy'])->name('website-contents.destroy');

    Route::get('/pengaturan', [AdminSettingController::class, 'index'])->name('settings.index');
    Route::post('/pengaturan/website', [AdminSettingController::class, 'updateWebsite'])->name('settings.website');
    Route::post('/pengaturan/grup', [AdminSettingController::class, 'updateGroup'])->name('settings.group');
    Route::put('/pengaturan/password', [AdminSettingController::class, 'updatePassword'])->name('settings.password');
});

require __DIR__.'/auth.php';