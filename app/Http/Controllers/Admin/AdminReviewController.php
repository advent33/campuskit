<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminReviewController extends Controller
{
    public function index(Request $request)
    {
        $totalReviews = Review::count();
        $fiveStarCount = Review::where('rating', 5)->count();
        $fourStarCount = Review::where('rating', 4)->count();
        $threeStarCount = Review::where('rating', 3)->count();
        $lowStarCount = Review::whereIn('rating', [1, 2])->count();

        $query = Review::with([
            'user',
            'product.primaryImage',
            'order',
        ]);

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('comment', 'like', "%{$search}%")
                  ->orWhere('variant', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  })
                  ->orWhereHas('product', function ($pq) use ($search) {
                      $pq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('product_id')) {
            $query->where('product_id', $request->input('product_id'));
        }

        if ($request->filled('rating')) {
            $rating = $request->input('rating');
            if ($rating === '1-2') {
                $query->whereIn('rating', [1, 2]);
            } else {
                $query->where('rating', (int) $rating);
            }
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $reviews = $query->latest()->paginate(10)->withQueryString();
        $products = Product::select('id', 'name')->orderBy('name')->get();

        return Inertia::render('Admin/Reviews/Index', [
            'reviews' => $reviews,
            'products' => $products,
            'stats' => [
                'total'     => $totalReviews,
                'fiveStar'  => $fiveStarCount,
                'fourStar'  => $fourStarCount,
                'threeStar' => $threeStarCount,
                'lowStar'   => $lowStarCount,
            ],
            'filters' => [
                'search'     => (string) $request->input('search', ''),
                'product_id' => (string) $request->input('product_id', ''),
                'rating'     => (string) $request->input('rating', ''),
                'status'     => (string) $request->input('status', ''),
            ],
        ]);
    }

    public function show($id)
    {
        $review = Review::with([
            'user',
            'product.primaryImage',
            'order',
        ])->findOrFail($id);

        return Inertia::render('Admin/Reviews/Show', [
            'review' => $review,
        ]);
    }

    public function update(Request $request, $id)
    {
        $review = Review::findOrFail($id);

        $validated = $request->validate([
            'status' => ['required', 'in:menunggu_verifikasi,terverifikasi,disembunyikan'],
        ]);

        $review->update([
            'status' => $validated['status'],
        ]);

        return back()->with('success', 'Status ulasan produk berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $review = Review::findOrFail($id);
        $review->delete();

        return redirect()->route('admin.reviews.index')
            ->with('success', 'Ulasan produk berhasil dihapus.');
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:reviews,id'],
        ]);

        Review::whereIn('id', $validated['ids'])->delete();

        return redirect()->route('admin.reviews.index')
            ->with('success', count($validated['ids']) . ' ulasan terpilih berhasil dihapus.');
    }

    public function export()
    {
        $reviews = Review::with(['user', 'product', 'order'])
            ->latest()
            ->get();

        $filename = 'laporan-ulasan-produk-campuskit-' . now()->format('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($reviews) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, [
                'Pelanggan',
                'Email',
                'Produk',
                'Varian',
                'Rating',
                'Ulasan',
                'Status',
                'Tanggal',
            ]);

            foreach ($reviews as $review) {
                fputcsv($handle, [
                    $review->user?->name ?? '-',
                    $review->user?->email ?? '-',
                    $review->product?->name ?? '-',
                    $review->variant ?? '-',
                    $review->rating . ' / 5',
                    $review->comment,
                    $review->status,
                    $review->created_at?->format('Y-m-d H:i'),
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}