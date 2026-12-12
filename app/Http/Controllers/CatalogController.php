<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class CatalogController extends Controller
{
    public function index(Request $request)
    {
        $hasStatus = Schema::hasColumn('products', 'status');
        $hasAvgRatingCol = Schema::hasColumn('products', 'avg_rating');
        $hasRatingCol = Schema::hasColumn('products', 'rating');
        $hasReviewsTable = Schema::hasTable('reviews');
        $hasReviewStatus = $hasReviewsTable && Schema::hasColumn('reviews', 'status');

        $query = Product::with(['category', 'primaryImage'])
            ->when($hasStatus, function ($q) {
                $q->where('status', '!=', 'nonaktif');
            })
            ->when($hasReviewsTable, function ($q) use ($hasReviewStatus) {
                $q->withAvg(['reviews as real_rating' => function ($r) use ($hasReviewStatus) {
                    if ($hasReviewStatus) {
                        $r->where('status', '!=', 'disembunyikan');
                    }
                }], 'rating')
                ->withCount(['reviews as real_reviews_count' => function ($r) use ($hasReviewStatus) {
                    if ($hasReviewStatus) {
                        $r->where('status', '!=', 'disembunyikan');
                    }
                }]);
            });

        // Filter pencarian kata kunci
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%")
                  ->orWhere('short_description', 'like', "%{$search}%");
            });
        }

        // Filter kategori (bisa multi-slug dipisah koma)
        if ($request->filled('kategori')) {
            $slugs = explode(',', $request->input('kategori'));
            $query->whereHas('category', function ($q) use ($slugs) {
                $q->whereIn('slug', $slugs);
            });
        }

        // Filter kondisi (baru / preloved)
        if ($request->filled('kondisi')) {
            $conditions = explode(',', $request->input('kondisi'));
            $query->whereIn('condition', $conditions);
        }

        // Filter rentang harga
        if ($request->filled('min_harga')) {
            $query->where('price', '>=', (int) $request->input('min_harga'));
        }
        if ($request->filled('max_harga')) {
            $query->where('price', '<=', (int) $request->input('max_harga'));
        }

        // Filter minimum rating
        if ($request->filled('rating')) {
            $star = (int) $request->input('rating');
            $minRating = (float) $star;
            $maxRating = $star < 5 ? (float) ($star + 1) : 5.01;

            if ($hasAvgRatingCol) {
                $query->where('avg_rating', '>=', $minRating)
                      ->where('avg_rating', '<', $maxRating);
            } elseif ($hasRatingCol) {
                $query->where('rating', '>=', $minRating)
                      ->where('rating', '<', $maxRating);
            } elseif ($hasReviewsTable) {
                $statusCondition = $hasReviewStatus ? "AND reviews.status != 'disembunyikan'" : '';
                $subQuery = "(SELECT COALESCE(AVG(reviews.rating), 0) FROM reviews WHERE reviews.product_id = products.id {$statusCondition})";
                $query->whereRaw("{$subQuery} >= ? AND {$subQuery} < ?", [$minRating, $maxRating]);
            }
        }

        // Pengurutan produk
        $urutkan = $request->input('urutkan', 'terbaru');
        switch ($urutkan) {
            case 'paling_banyak_dilihat':
                $query->orderByDesc('views_count')->latest();
                break;
            case 'harga_terendah':
                $query->orderBy('price', 'asc');
                break;
            case 'harga_tertinggi':
                $query->orderBy('price', 'desc');
                break;
            case 'rating_tertinggi':
                if ($hasAvgRatingCol) {
                    $query->orderByDesc('avg_rating');
                } elseif ($hasRatingCol) {
                    $query->orderByDesc('rating');
                } elseif ($hasReviewsTable) {
                    $statusCondition = $hasReviewStatus ? "AND reviews.status != 'disembunyikan'" : '';
                    $query->orderByRaw(
                        "(SELECT COALESCE(AVG(reviews.rating), 0) FROM reviews WHERE reviews.product_id = products.id {$statusCondition}) DESC"
                    );
                } else {
                    $query->latest();
                }
                break;
            default:
                $query->latest();
                break;
        }

        // Grid (kotak) = 8 produk, List (memanjang ke samping) = 4 produk
        $tampilan = $request->input('tampilan') === 'list' ? 'list' : 'grid';
        $perPage = $tampilan === 'list' ? 4 : 8;

        $products = $query->paginate($perPage)->withQueryString();

        $categories = Category::withCount(['products' => function ($q) use ($hasStatus) {
            if ($hasStatus) {
                $q->where('status', '!=', 'nonaktif');
            }
        }])->get();

        $userWishlistIds = $request->user()
            ? Wishlist::where('user_id', $request->user()->id)->pluck('product_id')->toArray()
            : [];

        return Inertia::render('Catalog', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                ...$request->only([
                    'search',
                    'kategori',
                    'kondisi',
                    'min_harga',
                    'max_harga',
                    'rating',
                    'urutkan',
                ]),
                'tampilan' => $tampilan,
            ],
            'userWishlistIds' => $userWishlistIds,
        ]);
    }
}