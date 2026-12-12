<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Promo;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminPromoController extends Controller
{
    public function index(Request $request)
    {
        $now = now();

        $totalPromo = Promo::whereIn('type', ['promo', 'flash_sale'])->count();
        $totalVoucher = Promo::where('type', 'voucher')->count();
        $voucherUsed = (int) Promo::sum('used_count');
        $voucherExpired = Promo::where('end_date', '<', $now)->count();

        $query = Promo::query();

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('status')) {
            $statusFilter = $request->input('status');
            if ($statusFilter === 'kadaluarsa') {
                $query->where('end_date', '<', $now);
            } elseif ($statusFilter === 'aktif') {
                $query->where('status', 'aktif')
                      ->where('end_date', '>=', $now);
            } else {
                $query->where('status', $statusFilter);
            }
        }

        if ($request->filled('period')) {
            $period = $request->input('period');
            if ($period === 'berjalan') {
                $query->where('start_date', '<=', $now)
                      ->where('end_date', '>=', $now);
            } elseif ($period === 'akan_datang') {
                $query->where('start_date', '>', $now);
            } elseif ($period === 'berakhir') {
                $query->where('end_date', '<', $now);
            }
        }

        $promos = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('Admin/Promos/Index', [
            'promos' => $promos,
            'stats' => [
                'totalPromo'     => $totalPromo,
                'totalVoucher'   => $totalVoucher,
                'voucherUsed'    => $voucherUsed,
                'voucherExpired' => $voucherExpired,
            ],
            'filters' => [
                'search' => (string) $request->input('search', ''),
                'type'   => (string) $request->input('type', ''),
                'status' => (string) $request->input('status', ''),
                'period' => (string) $request->input('period', ''),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Promos/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'           => ['required', 'string', 'max:255'],
            'code'           => ['required', 'string', 'max:50', 'unique:promos,code'],
            'description'    => ['nullable', 'string'],
            'type'           => ['required', 'in:promo,voucher,flash_sale'],
            'discount_type'  => ['required', 'in:persen,nominal,gratis_ongkir'],
            'discount_value' => ['required', 'numeric', 'min:0'],
            'max_discount'   => ['nullable', 'numeric', 'min:0'],
            'min_purchase'   => ['nullable', 'numeric', 'min:0'],
            'start_date'     => ['required', 'date'],
            'end_date'       => ['required', 'date', 'after_or_equal:start_date'],
            'quota'          => ['nullable', 'integer', 'min:1'],
            'status'         => ['required', 'in:aktif,nonaktif'],
        ]);

        $promo = Promo::create([
            'name'           => $validated['name'],
            'code'           => strtoupper(trim($validated['code'])),
            'description'    => $validated['description'] ?? null,
            'type'           => $validated['type'],
            'discount_type'  => $validated['discount_type'],
            'discount_value' => $validated['discount_type'] === 'gratis_ongkir' ? 0 : $validated['discount_value'],
            'max_discount'   => $validated['max_discount'] ?: null,
            'min_purchase'   => $validated['min_purchase'] ?? 0,
            'start_date'     => $validated['start_date'],
            'end_date'       => $validated['end_date'],
            'quota'          => $validated['quota'] ?: null,
            'used_count'     => 0,
            'status'         => $validated['status'],
        ]);

        if ($promo->status === 'aktif') {
            $this->broadcastPromoNotification($promo);
        }

        return redirect()->route('admin.promos.index')
            ->with('success', 'Promo / Voucher baru berhasil ditambahkan.');
    }

    private function broadcastPromoNotification(Promo $promo): void
    {
        $discountLabel = match ($promo->discount_type) {
            'persen'        => 'diskon ' . rtrim(rtrim(number_format((float) $promo->discount_value, 2, '.', ''), '0'), '.') . '%',
            'gratis_ongkir' => 'gratis ongkos kirim',
            default         => 'potongan Rp ' . number_format((float) $promo->discount_value, 0, ',', '.'),
        };

        $typeLabel = match ($promo->type) {
            'flash_sale' => 'Flash Sale Baru',
            'voucher'    => 'Voucher Baru',
            default      => 'Promo Spesial Baru',
        };

        $title = "{$typeLabel}: {$promo->name}";
        $message = "Gunakan kode {$promo->code} untuk menikmati {$discountLabel} di CampusKit.";

        $hasTargetType = Schema::hasColumn('notifications', 'target_type');
        $hasActionUrl  = Schema::hasColumn('notifications', 'action_url');
        $hasStatus     = Schema::hasColumn('notifications', 'status');

        $customerIds = User::where('role', 'pelanggan')->pluck('id');
        if ($customerIds->isEmpty()) {
            $customerIds = User::where('role', '!=', 'admin')->pluck('id');
        }

        $now = now();
        $rows = [];

        foreach ($customerIds as $userId) {
            $row = [
                'user_id'    => $userId,
                'title'      => $title,
                'message'    => $message,
                'type'       => 'promo',
                'is_read'    => false,
                'created_at' => $now,
                'updated_at' => $now,
            ];

            if ($hasTargetType) {
                $row['target_type'] = 'semua_pelanggan';
            }
            if ($hasActionUrl) {
                $row['action_url'] = '/promo';
            }
            if ($hasStatus) {
                $row['status'] = 'terkirim';
            }

            $rows[] = $row;
        }

        if (!empty($rows)) {
            foreach (array_chunk($rows, 200) as $chunk) {
                Notification::insert($chunk);
            }
        }
    }

    public function edit($id)
    {
        $promo = Promo::findOrFail($id);

        return Inertia::render('Admin/Promos/Edit', [
            'promo' => $promo,
        ]);
    }

    public function update(Request $request, $id)
    {
        $promo = Promo::findOrFail($id);

        $validated = $request->validate([
            'name'           => ['required', 'string', 'max:255'],
            'code'           => ['required', 'string', 'max:50', Rule::unique('promos', 'code')->ignore($promo->id)],
            'description'    => ['nullable', 'string'],
            'type'           => ['required', 'in:promo,voucher,flash_sale'],
            'discount_type'  => ['required', 'in:persen,nominal,gratis_ongkir'],
            'discount_value' => ['required', 'numeric', 'min:0'],
            'max_discount'   => ['nullable', 'numeric', 'min:0'],
            'min_purchase'   => ['nullable', 'numeric', 'min:0'],
            'start_date'     => ['required', 'date'],
            'end_date'       => ['required', 'date', 'after_or_equal:start_date'],
            'quota'          => ['nullable', 'integer', 'min:1'],
            'status'         => ['required', 'in:aktif,nonaktif'],
        ]);

        $promo->update([
            'name'           => $validated['name'],
            'code'           => strtoupper(trim($validated['code'])),
            'description'    => $validated['description'] ?? null,
            'type'           => $validated['type'],
            'discount_type'  => $validated['discount_type'],
            'discount_value' => $validated['discount_type'] === 'gratis_ongkir' ? 0 : $validated['discount_value'],
            'max_discount'   => $validated['max_discount'] ?: null,
            'min_purchase'   => $validated['min_purchase'] ?? 0,
            'start_date'     => $validated['start_date'],
            'end_date'       => $validated['end_date'],
            'quota'          => $validated['quota'] ?: null,
            'status'         => $validated['status'],
        ]);

        return redirect()->route('admin.promos.index')
            ->with('success', 'Promo / Voucher berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $promo = Promo::findOrFail($id);
        $promo->delete();

        return redirect()->route('admin.promos.index')
            ->with('success', 'Promo / Voucher berhasil dihapus.');
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:promos,id'],
        ]);

        Promo::whereIn('id', $validated['ids'])->delete();

        return redirect()->route('admin.promos.index')
            ->with('success', count($validated['ids']) . ' promo / voucher terpilih berhasil dihapus.');
    }
}