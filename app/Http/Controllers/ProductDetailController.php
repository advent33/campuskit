<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class ProductDetailController extends Controller
{
    public function show(Request $request, $slug)
    {
        $hasStatus = Schema::hasColumn('products', 'status');

        $product = Product::with([
            'category',
            'images',
            'reviews' => function ($q) {
                $q->where('status', '!=', 'disembunyikan')
                    ->with('user')
                    ->latest();
            },
        ])
            ->where('slug', $slug)
            ->when($hasStatus, function ($q) {
                $q->where('status', '!=', 'nonaktif');
            })
            ->firstOrFail();

        // Tambah jumlah dilihat setiap kali halaman detail produk dibuka
        if (Schema::hasColumn('products', 'views_count')) {
            $product->increment('views_count');
            $product->views_count = (int) ($product->views_count ?? 0);
        }

        $relatedProducts = Product::with(['primaryImage'])
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->when($hasStatus, function ($q) {
                $q->where('status', '!=', 'nonaktif');
            })
            ->latest()
            ->take(6)
            ->get();

        $userId = $request->user()?->id;

        $isWishlisted = $userId
            ? Wishlist::where('user_id', $userId)
                ->where('product_id', $product->id)
                ->exists()
            : false;

        $ratingBreakdown = [];
        for ($star = 5; $star >= 1; $star--) {
            $ratingBreakdown[$star] = Review::where('product_id', $product->id)
                ->where('status', '!=', 'disembunyikan')
                ->where('rating', $star)
                ->count();
        }

        // Cek apakah user memiliki pesanan 'selesai' untuk produk ini
        $completedOrder = $userId
            ? Order::where('user_id', $userId)
                ->where('status', 'selesai')
                ->whereHas('items', function ($q) use ($product) {
                    $q->where('product_id', $product->id);
                })
                ->latest()
                ->first()
            : null;

        $userReview = $userId
            ? Review::where('user_id', $userId)
                ->where('product_id', $product->id)
                ->first()
            : null;

        return Inertia::render('ProductDetail', [
            'product' => $product,
            'relatedProducts' => $relatedProducts,
            'isWishlisted' => $isWishlisted,
            'ratingBreakdown' => $ratingBreakdown,
            'eligibleOrderId' => $completedOrder?->id,
            'userReview' => $userReview,
        ]);
    }
}