<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminNotificationController extends Controller
{
    public function index(Request $request)
    {
        $totalNotifications = Notification::count();
        $sentNotifications = Notification::where('status', 'terkirim')->count();
        $readNotifications = Notification::where('is_read', true)->count();
        $failedNotifications = Notification::where('status', 'gagal')->count();

        $query = Notification::with('user');

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $notifications = $query->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Notifications/Index', [
            'notifications' => $notifications,
            'stats' => [
                'total'  => $totalNotifications,
                'sent'   => $sentNotifications,
                'read'   => $readNotifications,
                'failed' => $failedNotifications,
            ],
            'filters' => [
                'search' => (string) $request->input('search', ''),
                'type'   => (string) $request->input('type', ''),
                'status' => (string) $request->input('status', ''),
            ],
        ]);
    }

    public function create()
    {
        $customers = User::where('role', 'pelanggan')
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return Inertia::render('Admin/Notifications/Create', [
            'customers' => $customers,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'message'     => ['required', 'string'],
            'type'        => ['required', 'in:promo,pesanan,pembayaran,stok,pengiriman,sistem,event,ulasan,voucher'],
            'target_type' => ['required', 'in:semua_pelanggan,pelanggan_tertentu'],
            'user_id'     => ['nullable', 'required_if:target_type,pelanggan_tertentu', 'exists:users,id'],
            'action_url'  => ['nullable', 'string', 'max:255'],
            'status'      => ['required', 'in:terkirim,gagal'],
        ]);

        Notification::create([
            'title'       => $validated['title'],
            'message'     => $validated['message'],
            'type'        => $validated['type'],
            'target_type' => $validated['target_type'],
            'user_id'     => $validated['target_type'] === 'pelanggan_tertentu' ? $validated['user_id'] : null,
            'action_url'  => $validated['action_url'] ?: null,
            'is_read'     => false,
            'status'      => $validated['status'],
        ]);

        return redirect()->route('admin.notifications.index')
            ->with('success', 'Notifikasi baru berhasil dibuat dan dikirim.');
    }

    public function show($id)
    {
        $notification = Notification::with('user')->findOrFail($id);

        return Inertia::render('Admin/Notifications/Show', [
            'notification' => $notification,
        ]);
    }

    public function edit($id)
    {
        $notification = Notification::findOrFail($id);
        $customers = User::where('role', 'pelanggan')
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return Inertia::render('Admin/Notifications/Edit', [
            'notification' => $notification,
            'customers'    => $customers,
        ]);
    }

    public function update(Request $request, $id)
    {
        $notification = Notification::findOrFail($id);

        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'message'     => ['required', 'string'],
            'type'        => ['required', 'in:promo,pesanan,pembayaran,stok,pengiriman,sistem,event,ulasan,voucher'],
            'target_type' => ['required', 'in:semua_pelanggan,pelanggan_tertentu'],
            'user_id'     => ['nullable', 'required_if:target_type,pelanggan_tertentu', 'exists:users,id'],
            'action_url'  => ['nullable', 'string', 'max:255'],
            'is_read'     => ['boolean'],
            'status'      => ['required', 'in:terkirim,gagal'],
        ]);

        $notification->update([
            'title'       => $validated['title'],
            'message'     => $validated['message'],
            'type'        => $validated['type'],
            'target_type' => $validated['target_type'],
            'user_id'     => $validated['target_type'] === 'pelanggan_tertentu' ? $validated['user_id'] : null,
            'action_url'  => $validated['action_url'] ?: null,
            'is_read'     => $request->boolean('is_read'),
            'status'      => $validated['status'],
        ]);

        return redirect()->route('admin.notifications.index')
            ->with('success', 'Data notifikasi berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $notification = Notification::findOrFail($id);
        $notification->delete();

        return redirect()->route('admin.notifications.index')
            ->with('success', 'Notifikasi berhasil dihapus.');
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:notifications,id'],
        ]);

        Notification::whereIn('id', $validated['ids'])->delete();

        return redirect()->route('admin.notifications.index')
            ->with('success', count($validated['ids']) . ' notifikasi terpilih berhasil dihapus.');
    }

    public function exportCsv(Request $request)
    {
        $query = Notification::with('user')->latest();

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%");
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $items = $query->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="data-notifikasi-campuskit-' . now()->format('Ymd-His') . '.csv"',
        ];

        $callback = function () use ($items) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['ID', 'Judul Notifikasi', 'Isi Pesan', 'Tipe', 'Target', 'Penerima', 'Dibaca', 'Status', 'Tanggal Kirim']);

            foreach ($items as $item) {
                fputcsv($file, [
                    $item->id,
                    $item->title,
                    $item->message,
                    ucfirst($item->type),
                    $item->target_type === 'semua_pelanggan' ? 'Semua Pelanggan' : 'Pelanggan Tertentu',
                    $item->user?->name ?? 'Semua Pelanggan',
                    $item->is_read ? 'Sudah Dibaca' : 'Belum Dibaca',
                    ucfirst($item->status),
                    $item->created_at?->format('Y-m-d H:i:s'),
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}