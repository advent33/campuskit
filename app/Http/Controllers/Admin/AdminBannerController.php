<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AdminBannerController extends Controller
{
    public function index(Request $request)
    {
        $totalBanners = Banner::count();
        $activeBanners = Banner::where('status', 'aktif')->count();
        $inactiveBanners = Banner::where('status', 'nonaktif')->count();
        $totalViews = (int) Banner::sum('views_count');

        $query = Banner::query();

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('subtitle', 'like', "%{$search}%")
                  ->orWhere('badge_text', 'like', "%{$search}%")
                  ->orWhere('link_url', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('position')) {
            $query->where('position', $request->input('position'));
        }

        $banners = $query->orderBy('sort_order')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Banners/Index', [
            'banners' => $banners,
            'stats' => [
                'total'      => $totalBanners,
                'active'     => $activeBanners,
                'inactive'   => $inactiveBanners,
                'totalViews' => $totalViews,
            ],
            'filters' => [
                'search'   => (string) $request->input('search', ''),
                'status'   => (string) $request->input('status', ''),
                'position' => (string) $request->input('position', ''),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Banners/Create');
    }

    public function store(Request $request)
    {
        if ($uploadError = $this->checkPhpUploadError('image_file')) {
            return back()->withErrors(['image_file' => $uploadError])->withInput();
        }

        $validated = $request->validate([
            'badge_text'  => ['nullable', 'string', 'max:100'],
            'title'       => ['required', 'string', 'max:255'],
            'subtitle'    => ['nullable', 'string'],
            'button_text' => ['required', 'string', 'max:50'],
            'image_file'  => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'image_url'   => ['nullable', 'string', 'max:500'],
            'position'    => ['required', 'in:homepage_slider,promo_card,kategori_slider'],
            'link_url'    => ['required', 'string', 'max:255'],
            'sort_order'  => ['nullable', 'integer', 'min:0'],
            'status'      => ['required', 'in:aktif,nonaktif'],
        ]);

        if (!$request->hasFile('image_file') && empty($validated['image_url'])) {
            return back()->withErrors([
                'image_file' => 'Silakan unggah gambar banner atau masukkan URL gambar.',
            ])->withInput();
        }

        $imagePath = $validated['image_url'] ?? '';
        if ($request->hasFile('image_file')) {
            $imagePath = $this->storeBannerImage($request->file('image_file'));
        }

        Banner::create([
            'badge_text'  => $validated['badge_text'] ?: null,
            'title'       => $validated['title'],
            'subtitle'    => $validated['subtitle'] ?: null,
            'button_text' => $validated['button_text'],
            'image_path'  => $imagePath,
            'position'    => $validated['position'],
            'link_url'    => $validated['link_url'],
            'views_count' => 0,
            'sort_order'  => $validated['sort_order'] ?? 0,
            'status'      => $validated['status'],
        ]);

        return redirect()->route('admin.banners.index')
            ->with('success', 'Banner / Slider baru berhasil ditambahkan.');
    }

    public function edit($id)
    {
        $banner = Banner::findOrFail($id);

        return Inertia::render('Admin/Banners/Edit', [
            'banner' => $banner,
        ]);
    }

    public function update(Request $request, $id)
    {
        if ($uploadError = $this->checkPhpUploadError('image_file')) {
            return back()->withErrors(['image_file' => $uploadError])->withInput();
        }

        $banner = Banner::findOrFail($id);

        $validated = $request->validate([
            'badge_text'  => ['nullable', 'string', 'max:100'],
            'title'       => ['required', 'string', 'max:255'],
            'subtitle'    => ['nullable', 'string'],
            'button_text' => ['required', 'string', 'max:50'],
            'image_file'  => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'image_url'   => ['nullable', 'string', 'max:500'],
            'position'    => ['required', 'in:homepage_slider,promo_card,kategori_slider'],
            'link_url'    => ['required', 'string', 'max:255'],
            'sort_order'  => ['nullable', 'integer', 'min:0'],
            'status'      => ['required', 'in:aktif,nonaktif'],
        ]);

        $imagePath = $banner->image_path;

        if ($request->hasFile('image_file')) {
            $this->deleteOldBannerImage($banner->image_path);
            $imagePath = $this->storeBannerImage($request->file('image_file'));
        } elseif (!empty($validated['image_url'])) {
            $imagePath = $validated['image_url'];
        }

        $banner->update([
            'badge_text'  => $validated['badge_text'] ?: null,
            'title'       => $validated['title'],
            'subtitle'    => $validated['subtitle'] ?: null,
            'button_text' => $validated['button_text'],
            'image_path'  => $imagePath,
            'position'    => $validated['position'],
            'link_url'    => $validated['link_url'],
            'sort_order'  => $validated['sort_order'] ?? 0,
            'status'      => $validated['status'],
        ]);

        return redirect()->route('admin.banners.index')
            ->with('success', 'Banner / Slider berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $banner = Banner::findOrFail($id);
        $this->deleteOldBannerImage($banner->image_path);
        $banner->delete();

        return redirect()->route('admin.banners.index')
            ->with('success', 'Banner / Slider berhasil dihapus.');
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:banners,id'],
        ]);

        $banners = Banner::whereIn('id', $validated['ids'])->get();
        foreach ($banners as $banner) {
            $this->deleteOldBannerImage($banner->image_path);
            $banner->delete();
        }

        return redirect()->route('admin.banners.index')
            ->with('success', count($validated['ids']) . ' banner terpilih berhasil dihapus.');
    }

    private function storeBannerImage($file): string
    {
        Storage::disk('public')->makeDirectory('banners');
        $stored = $file->store('banners', 'public');

        // Pastikan symlink public/storage tersedia agar gambar langsung muncul
        $publicStorage = public_path('storage');
        if (!file_exists($publicStorage)) {
            @symlink(storage_path('app/public'), $publicStorage);
        }

        return '/storage/' . $stored;
    }

    private function deleteOldBannerImage(?string $path): void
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