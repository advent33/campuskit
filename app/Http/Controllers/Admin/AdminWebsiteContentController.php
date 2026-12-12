<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\WebsiteContent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminWebsiteContentController extends Controller
{
    public function index(Request $request)
    {
        $totalContents = WebsiteContent::count();
        $staticPagesCount = WebsiteContent::where('type', 'halaman_statis')->count();
        $articlesCount = WebsiteContent::where('type', 'artikel')->count();
        $categoriesCount = WebsiteContent::whereNotNull('category')
            ->where('category', '!=', '')
            ->distinct('category')
            ->count('category');

        $query = WebsiteContent::query();

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('excerpt', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%")
                  ->orWhere('category', 'like', "%{$search}%");
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $contents = $query->orderBy('sort_order')
            ->latest('updated_at')
            ->paginate(10)
            ->withQueryString();

        $availableCategories = WebsiteContent::whereNotNull('category')
            ->where('category', '!=', '')
            ->distinct()
            ->orderBy('category')
            ->pluck('category');

        return Inertia::render('Admin/WebsiteContents/Index', [
            'contents' => $contents,
            'availableCategories' => $availableCategories,
            'stats' => [
                'total'      => $totalContents,
                'static'     => $staticPagesCount,
                'articles'   => $articlesCount,
                'categories' => $categoriesCount,
            ],
            'filters' => [
                'search'   => (string) $request->input('search', ''),
                'type'     => (string) $request->input('type', ''),
                'category' => (string) $request->input('category', ''),
                'status'   => (string) $request->input('status', ''),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/WebsiteContents/Create');
    }

    public function store(Request $request)
    {
        if ($uploadError = $this->checkPhpUploadError('thumbnail_file')) {
            return back()->withErrors(['thumbnail_file' => $uploadError])->withInput();
        }

        $validated = $request->validate([
            'title'          => ['required', 'string', 'max:255'],
            'slug'           => ['nullable', 'string', 'max:255'],
            'type'           => ['required', 'in:halaman_statis,artikel,faq'],
            'category'       => ['nullable', 'string', 'max:100'],
            'thumbnail_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumbnail_url'  => ['nullable', 'string', 'max:500'],
            'excerpt'        => ['nullable', 'string'],
            'content'        => ['required', 'string'],
            'sort_order'     => ['nullable', 'integer', 'min:0'],
            'status'         => ['required', 'in:aktif,draft'],
        ]);

        $slug = $this->generateUniqueSlug($validated['slug'] ?: $validated['title']);

        $thumbnailPath = $validated['thumbnail_url'] ?: null;
        if ($request->hasFile('thumbnail_file')) {
            $thumbnailPath = $this->storeThumbnail($request->file('thumbnail_file'));
        }

        WebsiteContent::create([
            'title'      => $validated['title'],
            'slug'       => $slug,
            'type'       => $validated['type'],
            'category'   => $validated['category'] ?: null,
            'thumbnail'  => $thumbnailPath,
            'excerpt'    => $validated['excerpt'] ?: Str::limit(strip_tags($validated['content']), 140),
            'content'    => $validated['content'],
            'sort_order' => $validated['sort_order'] ?? 0,
            'status'     => $validated['status'],
        ]);

        return redirect()->route('admin.website-contents.index')
            ->with('success', 'Konten website baru berhasil ditambahkan.');
    }

    public function show($id)
    {
        $websiteContent = WebsiteContent::findOrFail($id);

        return Inertia::render('Admin/WebsiteContents/Show', [
            'websiteContent' => $websiteContent,
        ]);
    }

    public function edit($id)
    {
        $websiteContent = WebsiteContent::findOrFail($id);

        return Inertia::render('Admin/WebsiteContents/Edit', [
            'websiteContent' => $websiteContent,
        ]);
    }

    public function update(Request $request, $id)
    {
        if ($uploadError = $this->checkPhpUploadError('thumbnail_file')) {
            return back()->withErrors(['thumbnail_file' => $uploadError])->withInput();
        }

        $websiteContent = WebsiteContent::findOrFail($id);

        $validated = $request->validate([
            'title'          => ['required', 'string', 'max:255'],
            'slug'           => ['nullable', 'string', 'max:255'],
            'type'           => ['required', 'in:halaman_statis,artikel,faq'],
            'category'       => ['nullable', 'string', 'max:100'],
            'thumbnail_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumbnail_url'  => ['nullable', 'string', 'max:500'],
            'excerpt'        => ['nullable', 'string'],
            'content'        => ['required', 'string'],
            'sort_order'     => ['nullable', 'integer', 'min:0'],
            'status'         => ['required', 'in:aktif,draft'],
        ]);

        $slug = $this->generateUniqueSlug($validated['slug'] ?: $validated['title'], $websiteContent->id);

        $thumbnailPath = $websiteContent->thumbnail;
        if ($request->hasFile('thumbnail_file')) {
            $this->deleteOldThumbnail($websiteContent->thumbnail);
            $thumbnailPath = $this->storeThumbnail($request->file('thumbnail_file'));
        } elseif (array_key_exists('thumbnail_url', $validated)) {
            $thumbnailPath = $validated['thumbnail_url'] ?: null;
        }

        $websiteContent->update([
            'title'      => $validated['title'],
            'slug'       => $slug,
            'type'       => $validated['type'],
            'category'   => $validated['category'] ?: null,
            'thumbnail'  => $thumbnailPath,
            'excerpt'    => $validated['excerpt'] ?: Str::limit(strip_tags($validated['content']), 140),
            'content'    => $validated['content'],
            'sort_order' => $validated['sort_order'] ?? 0,
            'status'     => $validated['status'],
        ]);

        return redirect()->route('admin.website-contents.index')
            ->with('success', 'Konten website berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $websiteContent = WebsiteContent::findOrFail($id);
        $this->deleteOldThumbnail($websiteContent->thumbnail);
        $websiteContent->delete();

        return redirect()->route('admin.website-contents.index')
            ->with('success', 'Konten website berhasil dihapus.');
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:website_contents,id'],
        ]);

        $items = WebsiteContent::whereIn('id', $validated['ids'])->get();
        foreach ($items as $item) {
            $this->deleteOldThumbnail($item->thumbnail);
            $item->delete();
        }

        return redirect()->route('admin.website-contents.index')
            ->with('success', count($validated['ids']) . ' konten terpilih berhasil dihapus.');
    }

    private function generateUniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'konten-' . time();
        $slug = $base;
        $counter = 1;

        while (
            WebsiteContent::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function storeThumbnail($file): string
    {
        Storage::disk('public')->makeDirectory('website-contents');
        $stored = $file->store('website-contents', 'public');

        $publicStorage = public_path('storage');
        if (!file_exists($publicStorage)) {
            @symlink(storage_path('app/public'), $publicStorage);
        }

        return '/storage/' . $stored;
    }

    private function deleteOldThumbnail(?string $path): void
    {
        if ($path && str_starts_with($path, '/storage/')) {
            $oldRelative = str_replace('/storage/', '', $path);
            Storage::disk('public')->delete($oldRelative);
        } elseif ($path && str_starts_with($path, '/uploads/')) {
            $fullPath = public_path(ltrim($path, '/'));
            if (File::exists($fullPath)) {
                File::delete($fullPath);
            }
        }
    }

    private function checkPhpUploadError(string $field): ?string
    {
        if (!isset($_FILES[$field])) {
            return null;
        }

        return match ($_FILES[$field]['error']) {
            UPLOAD_ERR_OK, UPLOAD_ERR_NO_FILE => null,
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Ukuran file gambar melebihi batas maksimal server (' . ini_get('upload_max_filesize') . '). Kompres gambar terlebih dahulu.',
            UPLOAD_ERR_PARTIAL => 'File gambar hanya terunggah sebagian. Silakan coba lagi.',
            default => 'Gagal mengunggah gambar (Kode error PHP: ' . $_FILES[$field]['error'] . ').',
        };
    }
}