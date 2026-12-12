<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminProductController extends Controller
{
    public function index(Request $request)
    {
        $hasStatus = Schema::hasColumn('products', 'status');

        $totalProducts = Product::count();
        $activeProducts = $hasStatus
            ? Product::where('status', 'aktif')->count()
            : $totalProducts;
        $inactiveProducts = $hasStatus
            ? Product::where('status', 'nonaktif')->count()
            : 0;
        $lowStockProducts = Product::where('stock', '<=', 5)->count();

        $query = Product::with(['category', 'primaryImage', 'images']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhereHas('category', fn ($cq) => $cq->where('name', 'like', "%{$search}%"));

                if (Schema::hasColumn('products', 'sku')) {
                    $q->orWhere('sku', 'like', "%{$search}%");
                }
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->input('category_id'));
        }

        if ($request->filled('status')) {
            $statusFilter = $request->input('status');
            if ($statusFilter === 'stok_menipis') {
                $query->where('stock', '<=', 5);
            } elseif ($hasStatus) {
                $query->where('status', $statusFilter);
            }
        }

        $products = $query->latest()->paginate(10)->withQueryString();
        $categories = Category::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'stats' => [
                'total' => $totalProducts,
                'active' => $activeProducts,
                'inactive' => $inactiveProducts,
                'lowStock' => $lowStockProducts,
            ],
            'filters' => $request->only(['search', 'category_id', 'status']),
        ]);
    }

    public function create()
    {
        $categories = Category::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Admin/Products/Create', [
            'categories' => $categories,
        ]);
    }

    private function sanitizeSpecifications($rawSpecs): array
    {
        if (!is_array($rawSpecs)) {
            return [];
        }

        return collect($rawSpecs)
            ->filter(fn ($row) => is_array($row) && !empty(trim($row['key'] ?? '')) && !empty(trim($row['value'] ?? '')))
            ->map(fn ($row) => [
                'key' => trim($row['key']),
                'value' => trim($row['value']),
                'featured' => filter_var($row['featured'] ?? false, FILTER_VALIDATE_BOOLEAN),
            ])
            ->values()
            ->all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category_id' => ['required', 'exists:categories,id'],
            'sku' => ['nullable', 'string', 'max:50'],
            'condition' => ['required', 'in:baru,preloved'],
            'warranty' => ['nullable', 'string', 'max:100'],
            'price' => ['required', 'numeric', 'min:0'],
            'original_price' => ['nullable', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'status' => ['required', 'in:aktif,nonaktif'],
            'short_description' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'condition_note' => ['nullable', 'string'],
            'specifications' => ['nullable', 'array'],
            'images' => ['nullable', 'array'],
            'images.*' => ['image', 'max:3072'],
        ]);

        DB::transaction(function () use ($request, $validated) {
            $slug = Str::slug($validated['name']);
            if (Product::where('slug', $slug)->exists()) {
                $slug .= '-' . Str::lower(Str::random(4));
            }

            $sku = $validated['sku']
                ? ltrim($validated['sku'], '#')
                : 'CKP' . str_pad((Product::max('id') ?? 0) + 1, 3, '0', STR_PAD_LEFT);

            $originalPrice = isset($validated['original_price']) && (float) $validated['original_price'] > (float) $validated['price']
                ? (float) $validated['original_price']
                : null;

            $payload = [
                'category_id' => $validated['category_id'],
                'name' => $validated['name'],
                'slug' => $slug,
                'price' => $validated['price'],
                'stock' => $validated['stock'],
            ];

            if (Schema::hasColumn('products', 'original_price')) {
                $payload['original_price'] = $originalPrice;
            }
            if (Schema::hasColumn('products', 'sku')) {
                $payload['sku'] = $sku;
            }
            if (Schema::hasColumn('products', 'condition')) {
                $payload['condition'] = $validated['condition'];
            }
            if (Schema::hasColumn('products', 'warranty')) {
                $payload['warranty'] = $validated['warranty'] ?? 'Garansi Toko';
            }
            if (Schema::hasColumn('products', 'status')) {
                $payload['status'] = $validated['status'];
            }
            if (Schema::hasColumn('products', 'short_description')) {
                $payload['short_description'] = $validated['short_description'] ?? '';
            }
            if (Schema::hasColumn('products', 'description')) {
                $payload['description'] = $validated['description'] ?? '';
            }
            if (Schema::hasColumn('products', 'condition_note')) {
                $payload['condition_note'] = $validated['condition_note'] ?? '';
            }
            if (Schema::hasColumn('products', 'specifications')) {
                $payload['specifications'] = $this->sanitizeSpecifications($validated['specifications'] ?? []);
            }

            $product = Product::create($payload);

            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $file) {
                    $path = $file->store('products', 'public');
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_path' => '/storage/' . $path,
                        'is_primary' => $index === 0,
                    ]);
                }
            }
        });

        return redirect()->route('admin.products.index')
            ->with('success', 'Produk baru berhasil ditambahkan.');
    }

    public function edit($id)
    {
        $product = Product::with(['category', 'primaryImage', 'images'])->findOrFail($id);
        $categories = Category::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Admin/Products/Edit', [
            'categories' => $categories,
            'product' => $product,
        ]);
    }

    public function update(Request $request, $id)
    {
        $product = Product::with('images')->findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category_id' => ['required', 'exists:categories,id'],
            'sku' => ['nullable', 'string', 'max:50'],
            'condition' => ['required', 'in:baru,preloved'],
            'warranty' => ['nullable', 'string', 'max:100'],
            'price' => ['required', 'numeric', 'min:0'],
            'original_price' => ['nullable', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'status' => ['required', 'in:aktif,nonaktif'],
            'short_description' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'condition_note' => ['nullable', 'string'],
            'specifications' => ['nullable', 'array'],
            'images' => ['nullable', 'array'],
            'images.*' => ['image', 'max:3072'],
            'deleted_image_ids' => ['nullable', 'array'],
            'deleted_image_ids.*' => ['integer'],
        ]);

        DB::transaction(function () use ($request, $product, $validated) {
            $slug = Str::slug($validated['name']);
            if (Product::where('slug', $slug)->where('id', '!=', $product->id)->exists()) {
                $slug .= '-' . Str::lower(Str::random(4));
            }

            $originalPrice = isset($validated['original_price']) && (float) $validated['original_price'] > (float) $validated['price']
                ? (float) $validated['original_price']
                : null;

            $payload = [
                'category_id' => $validated['category_id'],
                'name' => $validated['name'],
                'slug' => $slug,
                'price' => $validated['price'],
                'stock' => $validated['stock'],
            ];

            if (Schema::hasColumn('products', 'original_price')) {
                $payload['original_price'] = $originalPrice;
            }
            if (Schema::hasColumn('products', 'sku') && !empty($validated['sku'])) {
                $payload['sku'] = ltrim($validated['sku'], '#');
            }
            if (Schema::hasColumn('products', 'condition')) {
                $payload['condition'] = $validated['condition'];
            }
            if (Schema::hasColumn('products', 'warranty')) {
                $payload['warranty'] = $validated['warranty'] ?? 'Garansi Toko';
            }
            if (Schema::hasColumn('products', 'status')) {
                $payload['status'] = $validated['status'];
            }
            if (Schema::hasColumn('products', 'short_description')) {
                $payload['short_description'] = $validated['short_description'] ?? '';
            }
            if (Schema::hasColumn('products', 'description')) {
                $payload['description'] = $validated['description'] ?? '';
            }
            if (Schema::hasColumn('products', 'condition_note')) {
                $payload['condition_note'] = $validated['condition_note'] ?? '';
            }
            if (Schema::hasColumn('products', 'specifications')) {
                $payload['specifications'] = $this->sanitizeSpecifications($validated['specifications'] ?? []);
            }

            $product->update($payload);

            if (!empty($validated['deleted_image_ids'])) {
                $toDelete = ProductImage::where('product_id', $product->id)
                    ->whereIn('id', $validated['deleted_image_ids'])
                    ->get();

                foreach ($toDelete as $img) {
                    if ($img->image_path && str_starts_with($img->image_path, '/storage/')) {
                        $relative = str_replace('/storage/', '', $img->image_path);
                        Storage::disk('public')->delete($relative);
                    }
                    $img->delete();
                }
            }

            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $file) {
                    $path = $file->store('products', 'public');
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_path' => '/storage/' . $path,
                        'is_primary' => false,
                    ]);
                }
            }

            $remainingImages = ProductImage::where('product_id', $product->id)
                ->orderByDesc('is_primary')
                ->orderBy('id')
                ->get();

            if ($remainingImages->isNotEmpty() && !$remainingImages->contains('is_primary', true)) {
                $remainingImages->first()->update(['is_primary' => true]);
            }
        });

        return redirect()->route('admin.products.index')
            ->with('success', 'Data produk berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $product = Product::with('images')->findOrFail($id);

        foreach ($product->images as $img) {
            if ($img->image_path && str_starts_with($img->image_path, '/storage/')) {
                $relative = str_replace('/storage/', '', $img->image_path);
                Storage::disk('public')->delete($relative);
            }
        }

        $product->delete();

        return redirect()->route('admin.products.index')
            ->with('success', 'Produk berhasil dihapus.');
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:products,id'],
        ]);

        $products = Product::with('images')->whereIn('id', $validated['ids'])->get();

        foreach ($products as $product) {
            foreach ($product->images as $img) {
                if ($img->image_path && str_starts_with($img->image_path, '/storage/')) {
                    $relative = str_replace('/storage/', '', $img->image_path);
                    Storage::disk('public')->delete($relative);
                }
            }
            $product->delete();
        }

        return redirect()->route('admin.products.index')
            ->with('success', count($validated['ids']) . ' produk terpilih berhasil dihapus.');
    }
}