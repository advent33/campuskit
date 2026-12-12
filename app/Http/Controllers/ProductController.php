<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Product::with(['category', 'primaryImage'])
            ->withAvg(['reviews as avg_rating' => fn ($q) =>$q->where('status', 'terverifikasi')], 'rating')
            ->withCount(['reviews as reviews_count' => fn ($q) =>$q->where('status', 'terverifikasi')])
            ->where('status', 'aktif');

        // Filter Pencarian
        if ($request->filled('search')) {$search = $request->input('search');$query->where(function ($q) use ($search) {
                $q->where('name', 'like', "\%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        // Filter Kategori (bisa multiple slug dipisah koma atau tunggal)
        if ($request->filled('kategori')) {
            $slugs = explode(',',$request->input('kategori'));
            $query->whereHas('category', fn ($q) => $q->whereIn('slug',$slugs));
        }

        // Filter Kondisi (baru / preloved)
        if ($request->filled('kondisi')) {
            $conditions = explode(',',$request->input('kondisi'));
            $query->whereIn('condition',$conditions);
        }

        // Filter Rentang Harga
        if ($request->filled('min_harga')) {
            $query->where('price', '>=', (float)$request->input('min_harga'));
        }
        if ($request->filled('max_harga')) {
            $query->where('price', '<=', (float)$request->input('max_harga'));
        }

        // Pengurutan
        $sort =$request->input('urutkan', 'terbaru');
        match ($sort) {
            'harga_terendah' => $query->orderBy('price', 'asc'),
            'harga_tertinggi' => $query->orderBy('price', 'desc'),
            'rating_tertinggi' => $query->orderByDesc('avg_rating'),
            default => $query->latest(),
        };

        $products =$query->paginate(12)->withQueryString();

        $categories = Category::where('status', 'aktif')
            ->withCount(['products' => fn ($q) =>$q->where('status', 'aktif')])
            ->get();

        $userWishlistIds =$request->user()
            ? $request->user()->wishlists()->pluck('product_id')->toArray()
            : [];

        return Inertia::render('Catalog', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'search' => $request->input('search', ''),
                'kategori' => $request->input('kategori', ''),
                'kondisi' => $request->input('kondisi', ''),
                'min_harga' => $request->input('min_harga', ''),
                'max_harga' => $request->input('max_harga', ''),
                'urutkan' => $sort,
            ],
            'userWishlistIds' => $userWishlistIds,
        ]);
    }

    public function show(Request $request, string$slug): Response
    {
        $product = Product::with([
            'category',
            'images',
            'reviews' => fn ($q) =>$q->with('user')->where('status', 'terverifikasi')->latest(),
        ])
            ->withAvg(['reviews as avg_rating' => fn ($q) =>$q->where('status', 'terverifikasi')], 'rating')
            ->withCount(['reviews as reviews_count' => fn ($q) =>$q->where('status', 'terverifikasi')])
            ->where('slug', $slug)
            ->where('status', 'aktif')
            ->firstOrFail();

        $relatedProducts = Product::with(['category', 'primaryImage'])
            ->withAvg(['reviews as avg_rating' => fn ($q) =>$q->where('status', 'terverifikasi')], 'rating')
            ->withCount(['reviews as reviews_count' => fn ($q) =>$q->where('status', 'terverifikasi')])
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('status', 'aktif')
            ->take(6)
            ->get();

        $isWishlisted =$request->user()
            ? $request->user()->wishlists()->where('product_id',$product->id)->exists()
            : false;

        // Hitung distribusi rating bintang 1-5
        $ratingBreakdown = [ 5 =>$product->reviews->where('rating', 5)->count(),
            4 => $product->reviews->where('rating', 4)->count(), 3 =>$product->reviews->where('rating', 3)->count(),
            2 => $product->reviews->where('rating', 2)->count(), 1 =>$product->reviews->where('rating', 1)->count(),
        ];

        return Inertia::render('ProductDetail', [
            'product' => $product,
            'relatedProducts' => $relatedProducts,
            'isWishlisted' => $isWishlisted,
            'ratingBreakdown' => $ratingBreakdown,
        ]);
    }
}