<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\Review;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WishlistController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $wishlists = Wishlist::with(['product.primaryImage'])
            ->where('user_id', $userId)
            ->latest()
            ->paginate(8)
            ->withQueryString();

        $productIds = $wishlists->getCollection()
            ->pluck('product_id')
            ->filter()
            ->unique()
            ->values();

        $reviewStats = Review::whereIn('product_id', $productIds)
            ->where('status', '!=', 'disembunyikan')
            ->selectRaw('product_id, ROUND(AVG(rating), 1) as avg_rating, COUNT(*) as reviews_count')
            ->groupBy('product_id')
            ->get()
            ->keyBy('product_id');

        $wishlists->getCollection()->transform(function ($item) use ($reviewStats) {
            if ($item->product) {
                $stat = $reviewStats->get($item->product->id);
                $computedAvg = $stat
                    ? (float) $stat->avg_rating
                    : (float) ($item->product->avg_rating ?? $item->product->rating ?? 0);
                $computedCount = $stat
                    ? (int) $stat->reviews_count
                    : (int) ($item->product->reviews_count ?? $item->product->total_reviews ?? 0);

                $item->product->avg_rating = $computedAvg;
                $item->product->rating = $computedAvg;
                $item->product->reviews_count = $computedCount;
            }
            return $item;
        });

        $unreadNotificationsCount = Notification::where('user_id', $userId)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Wishlist', [
            'wishlists' => $wishlists,
            'unreadNotificationsCount' => $unreadNotificationsCount,
        ]);
    }

    public function toggle(Request $request)
    {
        $request->validate([
            'product_id' => ['required', 'exists:products,id'],
        ]);

        $userId = $request->user()->id;
        $productId = $request->input('product_id');

        $existing = Wishlist::where('user_id', $userId)
            ->where('product_id', $productId)
            ->first();

        if ($existing) {
            $existing->delete();
            return back()->with('success', 'Produk dihapus dari wishlist.');
        }

        Wishlist::create([
            'user_id' => $userId,
            'product_id' => $productId,
        ]);

        return back()->with('success', 'Produk ditambahkan ke wishlist!');
    }
}