<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Review;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;
        $status = $request->query('status', 'semua');

        $totalAllOrders = Order::where('user_id', $userId)->count();

        $query = Order::with(['items.product.primaryImage'])
            ->where('user_id', $userId)
            ->latest();

        if ($status !== 'semua') {
            if (in_array($status, ['belum_dibayar', 'menunggu_pembayaran'])) {
                $query->whereIn('status', ['belum_dibayar', 'menunggu_pembayaran']);
            } else {
                $query->where('status', $status);
            }
        }

        $orders = $query->paginate(5)->withQueryString();

        $userReviews = Review::where('user_id', $userId)
            ->get()
            ->keyBy('product_id');

        $reviewedProductIds = $userReviews->keys()->map(fn ($id) => (int) $id)->toArray();

        $wishlistCount = Wishlist::where('user_id', $userId)->count();
        $unreadNotificationsCount = Notification::where('user_id', $userId)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Orders', [
            'orders' => $orders,
            'totalAllOrders' => $totalAllOrders,
            'activeStatus' => $status,
            'reviewedProductIds' => $reviewedProductIds,
            'userReviews' => $userReviews,
            'wishlistCount' => $wishlistCount,
            'unreadNotificationsCount' => $unreadNotificationsCount,
        ]);
    }

    public function track(Request $request, string $orderNumber)
    {
        $userId = $request->user()->id;

        $order = Order::with(['items.product.primaryImage', 'payment', 'trackings'])
            ->where('user_id', $userId)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $userReviews = Review::where('user_id', $userId)
            ->get()
            ->keyBy('product_id');

        $reviewedProductIds = $userReviews->keys()->map(fn ($id) => (int) $id)->toArray();

        return Inertia::render('OrderTracking', [
            'order' => $order,
            'reviewedProductIds' => $reviewedProductIds,
            'userReviews' => $userReviews,
        ]);
    }

    public function cancel(Request $request, $orderNumber)
    {
        $order = Order::with('items.product')
            ->where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if (!in_array($order->status, ['belum_dibayar', 'menunggu_pembayaran', 'diproses'])) {
            return back()->with('error', 'Pesanan yang sudah dikirim tidak dapat dibatalkan.');
        }

        foreach ($order->items as $item) {
            if ($item->product) {
                $item->product->increment('stock', $item->quantity);
            }
        }

        $order->update(['status' => 'dibatalkan']);

        return back()->with('success', "Pesanan {$order->order_number} berhasil dibatalkan.");
    }

    public function complete(Request $request, $orderNumber)
    {
        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $order->update(['status' => 'selesai']);

        Notification::create([
            'user_id' => $request->user()->id,
            'title' => 'Pesanan Selesai',
            'message' => "Terima kasih! Pesanan {$order->order_number} telah selesai. Yuk berikan ulasanmu.",
            'type' => 'pesanan',
            'is_read' => false,
        ]);

        return back()->with('success', "Pesanan {$order->order_number} telah ditandai selesai. Sekarang kamu bisa memberi ulasan!");
    }

    public function storeReview(Request $request)
    {
        $validated = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'order_id' => ['required', 'exists:orders,id'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['required', 'string', 'min:3', 'max:1000'],
        ]);

        $userId = $request->user()->id;

        // Pastikan pesanan milik user dan statusnya sudah selesai
        $order = Order::where('id', $validated['order_id'])
            ->where('user_id', $userId)
            ->where('status', 'selesai')
            ->first();

        if (!$order) {
            return back()->with('error', 'Ulasan hanya dapat diberikan untuk pesanan yang sudah selesai.');
        }

        $orderItem = OrderItem::where('order_id', $order->id)
            ->where('product_id', $validated['product_id'])
            ->first();

        if (!$orderItem) {
            return back()->with('error', 'Produk tidak ditemukan di dalam pesanan tersebut.');
        }

        Review::updateOrCreate(
            [
                'user_id' => $userId,
                'product_id' => $validated['product_id'],
            ],
            [
                'order_id' => $order->id,
                'rating' => $validated['rating'],
                'variant' => $orderItem->variant ?? null,
                'comment' => trim($validated['comment']),
                'status' => 'terverifikasi',
            ]
        );

        // Hitung ulang rata-rata rating & jumlah ulasan produk
        $product = Product::find($validated['product_id']);
        if ($product) {
            $visibleReviews = Review::where('product_id', $product->id)
                ->where('status', '!=', 'disembunyikan');

            $avg = round((float) $visibleReviews->avg('rating'), 1);
            $count = $visibleReviews->count();

            $updateData = [];
            if (Schema::hasColumn('products', 'avg_rating')) {
                $updateData['avg_rating'] = $avg;
            } elseif (Schema::hasColumn('products', 'rating')) {
                $updateData['rating'] = $avg;
            }

            if (Schema::hasColumn('products', 'reviews_count')) {
                $updateData['reviews_count'] = $count;
            } elseif (Schema::hasColumn('products', 'total_reviews')) {
                $updateData['total_reviews'] = $count;
            }

            if (!empty($updateData)) {
                $product->forceFill($updateData)->save();
            }
        }

        return back()->with('success', 'Terima kasih! Ulasan produk kamu berhasil disimpan.');
    }
}