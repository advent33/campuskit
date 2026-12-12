<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\Setting;
use App\Models\WebsiteContent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class PageController extends Controller
{
    public function about()
    {
        $aboutContent = WebsiteContent::where('status', 'aktif')
            ->where(function ($q) {
                $q->where('slug', 'tentang-kami')
                  ->orWhere('category', 'Tentang Kami');
            })
            ->orderBy('sort_order')
            ->first();

        $settings = Schema::hasTable('settings')
            ? Setting::pluck('value', 'key')->toArray()
            : [];

        return Inertia::render('About', [
            'aboutContent' => $aboutContent,
            'settings'     => $settings,
        ]);
    }

    public function contact()
    {
        $contactContent = WebsiteContent::where('status', 'aktif')
            ->where(function ($q) {
                $q->where('slug', 'hubungi-kami')
                  ->orWhere('category', 'Kontak');
            })
            ->orderBy('sort_order')
            ->first();

        $settings = Schema::hasTable('settings')
            ? Setting::pluck('value', 'key')->toArray()
            : [];

        return Inertia::render('Contact', [
            'contactContent' => $contactContent,
            'settings'       => $settings,
        ]);
    }

    public function sendContact(Request $request)
    {
        $validated = $request->validate([
            'name'    => ['required', 'string', 'max:120'],
            'email'   => ['required', 'email', 'max:150'],
            'phone'   => ['nullable', 'string', 'max:30'],
            'subject' => ['required', 'string', 'max:150'],
            'message' => ['required', 'string', 'max:2000'],
            'agree'   => ['accepted'],
        ], [
            'agree.accepted' => 'Anda harus menyetujui Kebijakan Privasi dan Syarat & Ketentuan.',
        ]);

        // Simpan pesan masuk ke tabel notifications agar terbaca di Admin Workspace
        if (Schema::hasTable('notifications')) {
            Notification::create([
                'user_id' => $request->user()?->id,
                'title'   => 'Pesan Kontak: ' . $validated['subject'],
                'message' => "Dari: {$validated['name']} ({$validated['email']}" .
                    (!empty($validated['phone']) ? " / {$validated['phone']}" : '') .
                    ")\n\n{$validated['message']}",
                'type'    => 'system',
                'is_read' => false,
            ]);
        }

        return back()->with('success', 'Terima kasih! Pesan Anda telah berhasil dikirim. Tim kami akan segera menghubungi Anda.');
    }

    public function articles(Request $request)
    {
        $query = WebsiteContent::where('status', 'aktif')
            ->where('type', 'artikel');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('excerpt', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        if ($request->filled('kategori') && $request->kategori !== 'semua') {
            $query->where('category', $request->kategori);
        }

        $articles = $query->orderBy('sort_order')
            ->latest()
            ->paginate(9)
            ->withQueryString();

        $categories = WebsiteContent::where('status', 'aktif')
            ->where('type', 'artikel')
            ->whereNotNull('category')
            ->distinct()
            ->pluck('category');

        return Inertia::render('Articles', [
            'articles'   => $articles,
            'categories' => $categories,
            'filters'    => $request->only(['search', 'kategori']),
        ]);
    }

    public function articleDetail(string $slug)
    {
        $article = WebsiteContent::where('status', 'aktif')
            ->where('type', 'artikel')
            ->where('slug', $slug)
            ->firstOrFail();

        $relatedArticles = WebsiteContent::where('status', 'aktif')
            ->where('type', 'artikel')
            ->where('id', '!=', $article->id)
            ->orderBy('sort_order')
            ->latest()
            ->take(3)
            ->get();

        return Inertia::render('ArticleDetail', [
            'article'         => $article,
            'relatedArticles' => $relatedArticles,
        ]);
    }

    public function staticPage(string $slug)
    {
        $page = WebsiteContent::where('status', 'aktif')
            ->where('slug', $slug)
            ->firstOrFail();

        $otherPages = WebsiteContent::where('status', 'aktif')
            ->where('type', 'halaman_statis')
            ->orderBy('sort_order')
            ->get(['id', 'title', 'slug', 'category']);

        return Inertia::render('Page', [
            'page'       => $page,
            'otherPages' => $otherPages,
        ]);
    }
}