<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminCategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = Category::withCount('products');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('name', 'like', "%{$search}%");
        }

        if ($request->filled('status') && Schema::hasColumn('categories', 'status')) {
            $query->where('status', $request->input('status'));
        }

        $categories = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('Admin/Categories/Index', [
            'categories' => $categories,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Categories/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:categories,name'],
            'icon' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'status' => ['required', 'in:aktif,nonaktif'],
        ]);

        $slug = Str::slug($validated['name']);
        if (Category::where('slug', $slug)->exists()) {
            $slug .= '-' . Str::lower(Str::random(4));
        }

        $payload = [
            'name' => $validated['name'],
            'slug' => $slug,
        ];

        if (Schema::hasColumn('categories', 'icon')) {
            $payload['icon'] = $validated['icon'] ?: 'Package';
        }
        if (Schema::hasColumn('categories', 'description')) {
            $payload['description'] = $validated['description'] ?? null;
        }
        if (Schema::hasColumn('categories', 'status')) {
            $payload['status'] = $validated['status'];
        }

        Category::create($payload);

        return redirect()->route('admin.categories.index')
            ->with('success', 'Kategori baru berhasil ditambahkan.');
    }

    public function edit($id)
    {
        $category = Category::findOrFail($id);

        return Inertia::render('Admin/Categories/Edit', [
            'category' => $category,
        ]);
    }

    public function update(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:categories,name,' . $category->id],
            'icon' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'status' => ['required', 'in:aktif,nonaktif'],
        ]);

        $slug = Str::slug($validated['name']);
        if (Category::where('slug', $slug)->where('id', '!=', $category->id)->exists()) {
            $slug .= '-' . Str::lower(Str::random(4));
        }

        $payload = [
            'name' => $validated['name'],
            'slug' => $slug,
        ];

        if (Schema::hasColumn('categories', 'icon')) {
            $payload['icon'] = $validated['icon'] ?: $category->icon;
        }
        if (Schema::hasColumn('categories', 'description')) {
            $payload['description'] = $validated['description'] ?? null;
        }
        if (Schema::hasColumn('categories', 'status')) {
            $payload['status'] = $validated['status'];
        }

        $category->update($payload);

        return redirect()->route('admin.categories.index')
            ->with('success', 'Kategori berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $category = Category::withCount('products')->findOrFail($id);

        if ($category->products_count > 0) {
            return back()->with('error', "Kategori tidak dapat dihapus karena masih memiliki {$category->products_count} produk.");
        }

        $category->delete();

        return redirect()->route('admin.categories.index')
            ->with('success', 'Kategori berhasil dihapus.');
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:categories,id'],
        ]);

        $categories = Category::withCount('products')->whereIn('id', $validated['ids'])->get();
        $deletedCount = 0;

        foreach ($categories as $category) {
            if ($category->products_count === 0) {
                $category->delete();
                $deletedCount++;
            }
        }

        if ($deletedCount === 0) {
            return back()->with('error', 'Kategori terpilih tidak dapat dihapus karena masih memiliki produk.');
        }

        return redirect()->route('admin.categories.index')
            ->with('success', "{$deletedCount} kategori berhasil dihapus.");
    }
}