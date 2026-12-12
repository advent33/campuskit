<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Newsletter;
use App\Models\Product;
use App\Models\WebsiteContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(Request $request): Response
    {
        $banners = Banner::where('status', 'aktif')
            ->where('position', 'homepage_slider')
            ->orderBy('sort_order')
            ->get();

        $categories = Category::where('status', 'aktif')->get();

        $search = trim((string) $request->input('search', ''));

        $baseProductQuery = Product::with(['category', 'primaryImage'])
            ->withAvg(['reviews as avg_rating' => fn ($q) => $q->where('status', 'terverifikasi')], 'rating')
            ->withCount(['reviews as reviews_count' => fn ($q) => $q->where('status', 'terverifikasi')])
            ->where('status', 'aktif');

        $latestQuery = clone $baseProductQuery;

        if ($search !== '') {
            $latestQuery->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhereHas('category', fn ($cat) => $cat->where('name', 'like', "%{$search}%"));
            });
        }

        // Ambil cukup banyak produk agar filter kategori di beranda tetap lengkap,
        // lalu tampilan dibatasi 12 produk (2 baris) di Home.jsx
        $latestProducts = $latestQuery
            ->latest()
            ->take(60)
            ->get();

        // 6 produk (1 baris) paling banyak dilihat berdasarkan views_count tertinggi
        $mostViewedProducts = (clone $baseProductQuery)
            ->orderByDesc('views_count')
            ->latest()
            ->take(6)
            ->get();

        $faqs = WebsiteContent::where('type', 'faq')
            ->where('status', 'aktif')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Home', [
            'banners' => $banners,
            'categories' => $categories,
            'latestProducts' => $latestProducts,
            'mostViewedProducts' => $mostViewedProducts,
            'faqs' => $faqs,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function subscribeNewsletter(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        Newsletter::updateOrCreate(
            ['email' => $validated['email']],
            ['is_active' => true]
        );

        return back()->with('success', 'Terima kasih! Email kamu berhasil terdaftar untuk info promo CampusKit.');
    }
}