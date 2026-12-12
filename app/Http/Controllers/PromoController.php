<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\Promo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PromoController extends Controller
{
    public function index(Request $request): Response
    {
        $categories = Category::where('status', 'aktif')->get();

        $vouchers = Promo::where('status', 'aktif')
            ->where(function ($q) {
                $q->whereNull('end_date')
                  ->orWhere('end_date', '>=', now());
            })
            ->orderByDesc('created_at')
            ->get();

        $usedPromoIds = [];
        if ($request->user()) {
            $usedPromoIds = Order::where('user_id', $request->user()->id)
                ->whereNotNull('promo_id')
                ->where('status', '!=', 'dibatalkan')
                ->pluck('promo_id')
                ->unique()
                ->values()
                ->toArray();
        }

        $discountedProducts = Product::with(['category', 'primaryImage'])
            ->withAvg(['reviews as avg_rating' => fn ($q) => $q->where('status', 'terverifikasi')], 'rating')
            ->withCount(['reviews as reviews_count' => fn ($q) => $q->where('status', 'terverifikasi')])
            ->where('status', 'aktif')
            ->whereNotNull('original_price')
            ->whereColumn('original_price', '>', 'price')
            ->latest()
            ->take(24)
            ->get();

        if ($discountedProducts->isEmpty()) {
            $discountedProducts = Product::with(['category', 'primaryImage'])
                ->withAvg(['reviews as avg_rating' => fn ($q) => $q->where('status', 'terverifikasi')], 'rating')
                ->withCount(['reviews as reviews_count' => fn ($q) => $q->where('status', 'terverifikasi')])
                ->where('status', 'aktif')
                ->latest()
                ->take(18)
                ->get();
        }

        $nearestEnd = Promo::where('status', 'aktif')
            ->whereNotNull('end_date')
            ->where('end_date', '>', now())
            ->orderBy('end_date')
            ->value('end_date');

        return Inertia::render('Promo', [
            'categories'    => $categories,
            'vouchers'      => $vouchers,
            'usedPromoIds'  => $usedPromoIds,
            'promoProducts' => $discountedProducts,
            'flashSaleEnd'  => $nearestEnd ? $nearestEnd->toIso8601String() : now()->addHours(15)->addMinutes(43)->toIso8601String(),
        ]);
    }
}