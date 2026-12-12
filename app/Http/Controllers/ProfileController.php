<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\Order;
use App\Models\UserAddress;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProfileController extends Controller
{
    private function getDefaultColumn(): ?string
    {
        if (Schema::hasColumn('user_addresses', 'is_default')) {
            return 'is_default';
        }
        if (Schema::hasColumn('user_addresses', 'is_primary')) {
            return 'is_primary';
        }
        return null;
    }

    public function index(Request $request)
    {
        $userId = $request->user()->id;
        $defaultCol = $this->getDefaultColumn();

        $addresses = UserAddress::where('user_id', $userId)
            ->when($defaultCol, fn ($q) => $q->orderByDesc($defaultCol))
            ->latest()
            ->get()
            ->map(function ($addr) use ($defaultCol) {
                $addr->is_default = $defaultCol ? (bool) $addr->{$defaultCol} : false;
                $addr->address_line = $addr->address ?? $addr->address_line ?? '';
                return $addr;
            });

        $wishlistCount = Wishlist::where('user_id', $userId)->count();
        $unreadNotificationsCount = Notification::where('user_id', $userId)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Profile', [
            'addresses' => $addresses,
            'wishlistCount' => $wishlistCount,
            'unreadNotificationsCount' => $unreadNotificationsCount,
        ]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'phone' => ['nullable', 'string', 'max:30'],
            'university' => ['nullable', 'string', 'max:255'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $data = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
        ];

        if (Schema::hasColumn('users', 'institution')) {
            $data['institution'] = $validated['university'] ?? null;
        } elseif (Schema::hasColumn('users', 'university')) {
            $data['university'] = $validated['university'] ?? null;
        }

        if ($request->hasFile('avatar')) {
            if ($user->avatar && !str_starts_with($user->avatar, 'http')) {
                Storage::disk('public')->delete($user->avatar);
            }

            $data['avatar'] = $request->file('avatar')->store('avatars', 'public');
        }

        $user->update($data);

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function destroyAvatar(Request $request)
    {
        $user = $request->user();

        if ($user->avatar && !str_starts_with($user->avatar, 'http')) {
            Storage::disk('public')->delete($user->avatar);
        }

        $user->update(['avatar' => null]);

        return back()->with('success', 'Foto profil berhasil dihapus.');
    }

    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', 'Kata sandi berhasil diubah.');
    }

    public function storeAddress(Request $request)
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:100'],
            'recipient_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:30'],
            'address_line' => ['required', 'string', 'max:500'],
            'district' => ['nullable', 'string', 'max:150'],
            'city' => ['required', 'string', 'max:150'],
            'postal_code' => ['required', 'string', 'max:20'],
            'is_default' => ['boolean'],
        ]);

        $user = $request->user();
        $defaultCol = $this->getDefaultColumn();
        $isFirst = UserAddress::where('user_id', $user->id)->count() === 0;
        $makeDefault = $isFirst || !empty($validated['is_default']);

        if ($defaultCol && $makeDefault) {
            UserAddress::where('user_id', $user->id)->update([$defaultCol => false]);
        }

        $payload = [
            'user_id' => $user->id,
            'label' => $validated['label'],
            'recipient_name' => $validated['recipient_name'],
            'phone' => $validated['phone'],
            'city' => $validated['city'],
            'postal_code' => $validated['postal_code'],
        ];

        if (Schema::hasColumn('user_addresses', 'address')) {
            $payload['address'] = $validated['address_line'];
        }
        if (Schema::hasColumn('user_addresses', 'address_line')) {
            $payload['address_line'] = $validated['address_line'];
        }
        if (Schema::hasColumn('user_addresses', 'district')) {
            $payload['district'] = $validated['district'] ?? '';
        }
        if ($defaultCol) {
            $payload[$defaultCol] = $makeDefault;
        }
        if (Schema::hasColumn('user_addresses', 'province')) {
            $payload['province'] = $request->input('province', 'Sumatera Utara');
        }
        UserAddress::create($payload);

        return back()->with('success', 'Alamat pengiriman baru berhasil ditambahkan.');
    }

    public function setDefaultAddress(Request $request, $id)
    {
        $user = $request->user();
        $defaultCol = $this->getDefaultColumn();
        $address = UserAddress::where('user_id', $user->id)->where('id', $id)->firstOrFail();

        if ($defaultCol) {
            UserAddress::where('user_id', $user->id)->update([$defaultCol => false]);
            $address->update([$defaultCol => true]);
        }

        return back()->with('success', 'Alamat utama berhasil diubah.');
    }

    public function destroyAddress(Request $request, $id)
    {
        UserAddress::where('user_id', $request->user()->id)->where('id', $id)->delete();

        return back()->with('success', 'Alamat berhasil dihapus.');
    }

    private function resolveNotificationTarget(Notification $notif, int $userId): array
    {
        $text = ($notif->title ?? '') . ' ' . ($notif->message ?? '');
        $orderNumber = null;
        $targetUrl = $notif->action_url ?? $notif->link ?? $notif->url ?? null;
        $actionLabel = 'Lihat Detail';

        // Deteksi nomor pesanan format CK-YYYYMMDD-XXXXX
        if (preg_match('/\b(CK-[A-Z0-9-]+)\b/i', $text, $matches)) {
            $orderNumber = strtoupper($matches[1]);
            $order = Order::where('user_id', $userId)
                ->where('order_number', $orderNumber)
                ->first();

            if ($order) {
                if (in_array($order->status, ['belum_dibayar', 'menunggu_pembayaran'])) {
                    $targetUrl = "/pembayaran/{$order->order_number}";
                    $actionLabel = 'Bayar Sekarang';
                } else {
                    $targetUrl = "/pesanan-saya/{$order->order_number}/lacak";
                    $actionLabel = 'Lacak Pesanan';
                }
            } else {
                $targetUrl = '/pesanan-saya';
                $actionLabel = 'Lihat Pesanan';
            }
        } elseif (!$targetUrl) {
            $type = strtolower((string) ($notif->type ?? ''));
            if (
                str_contains($type, 'promo') ||
                str_contains($type, 'voucher') ||
                str_contains(strtolower($text), 'voucher') ||
                str_contains(strtolower($text), 'promo')
            ) {
                $targetUrl = '/promo';
                $actionLabel = 'Lihat Promo';
            } elseif (str_contains($type, 'pesanan') || str_contains($type, 'order') || str_contains($type, 'pembayaran')) {
                $targetUrl = '/pesanan-saya';
                $actionLabel = 'Lihat Pesanan';
            } else {
                $targetUrl = '/katalog';
                $actionLabel = 'Jelajahi Katalog';
            }
        } elseif ($targetUrl === '/promo') {
            $actionLabel = 'Lihat Promo';
        }

        return [
            'order_number' => $orderNumber,
            'target_url' => $targetUrl,
            'action_label' => $actionLabel,
        ];
    }

    public function notifications(Request $request)
    {
        $userId = $request->user()->id;
        $filter = (string) $request->input('filter', 'semua');

        $baseQuery = Notification::where('user_id', $userId);
        $totalAllCount = (clone $baseQuery)->count();
        $unreadCount = (clone $baseQuery)->where('is_read', false)->count();

        $query = Notification::where('user_id', $userId);

        if ($filter === 'belum_dibaca') {
            $query->where('is_read', false);
        } elseif ($filter === 'pembayaran') {
            $query->where(function ($q) {
                $q->where('type', 'like', '%pembayaran%')
                  ->orWhere('title', 'like', '%pembayaran dikonfirmasi%')
                  ->orWhere('message', 'like', '%pembayaran dikonfirmasi%')
                  ->orWhere('title', 'like', '%terverifikasi%')
                  ->orWhere('message', 'like', '%terverifikasi%');
            });
        } elseif ($filter === 'promo') {
            $query->where(function ($q) {
                $q->whereIn('type', ['promo', 'voucher'])
                  ->orWhere('type', 'like', '%promo%')
                  ->orWhere('title', 'like', '%promo%')
                  ->orWhere('title', 'like', '%voucher%')
                  ->orWhere('title', 'like', '%diskon%')
                  ->orWhere('message', 'like', '%promo%')
                  ->orWhere('message', 'like', '%voucher%');
            });
        } elseif ($filter === 'pesanan') {
            $query->where(function ($q) {
                $q->whereNotIn('type', ['promo', 'voucher', 'pembayaran'])
                  ->where('type', 'not like', '%promo%')
                  ->where('type', 'not like', '%pembayaran%')
                  ->where('title', 'not like', '%promo%')
                  ->where('title', 'not like', '%voucher%');
            });
        }

        $notifications = $query->latest()
            ->paginate(5)
            ->withQueryString()
            ->through(function ($notif) use ($userId) {
                $resolved = $this->resolveNotificationTarget($notif, $userId);
                $notif->order_number = $resolved['order_number'];
                $notif->target_url = $resolved['target_url'];
                $notif->action_label = $resolved['action_label'];
                return $notif;
            });

        $wishlistCount = Wishlist::where('user_id', $userId)->count();

        return Inertia::render('Notifications', [
            'notifications' => $notifications,
            'totalAllCount' => $totalAllCount,
            'unreadCount' => $unreadCount,
            'activeFilter' => $filter,
            'wishlistCount' => $wishlistCount,
        ]);
    }

    public function openNotification(Request $request, $id)
    {
        $userId = $request->user()->id;

        $notif = Notification::where('user_id', $userId)
            ->where('id', $id)
            ->firstOrFail();

        if (!$notif->is_read) {
            $notif->update(['is_read' => true]);
        }

        $resolved = $this->resolveNotificationTarget($notif, $userId);

        return redirect($resolved['target_url']);
    }

    public function markAllNotificationsRead(Request $request)
    {
        Notification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return back()->with('success', 'Semua notifikasi ditandai sudah dibaca.');
    }

    public function destroyNotification(Request $request, $id)
    {
        Notification::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->delete();

        return back()->with('success', 'Notifikasi dihapus.');
    }
}