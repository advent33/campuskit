<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminCustomerController extends Controller
{
    public function index(Request $request)
    {
        $customerBase = User::where('role', 'customer');

        $totalCustomers = (clone $customerBase)->count();
        $activeCustomers = (clone $customerBase)->where('status', 'aktif')->count();
        $newCustomers = (clone $customerBase)
            ->where('created_at', '>=', now()->subDays(30))
            ->count();

        $totalSpending = Order::whereHas('user', function ($q) {
            $q->where('role', 'customer');
        })->where('status', '!=', 'dibatalkan')->sum('total_amount');

        $query = User::where('role', 'customer')
            ->withCount('orders')
            ->withSum(['orders as total_spent' => function ($q) {
                $q->where('status', '!=', 'dibatalkan');
            }], 'total_amount');

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('institution', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $sort = $request->input('sort', 'latest');
        switch ($sort) {
            case 'oldest':
                $query->oldest();
                break;
            case 'highest_spent':
                $query->orderByDesc('total_spent');
                break;
            case 'most_orders':
                $query->orderByDesc('orders_count');
                break;
            case 'name_asc':
                $query->orderBy('name');
                break;
            default:
                $query->latest();
                break;
        }

        $customers = $query->paginate(10)->withQueryString();

        return Inertia::render('Admin/Customers/Index', [
            'customers' => $customers,
            'stats' => [
                'total'         => $totalCustomers,
                'active'        => $activeCustomers,
                'newCustomers'  => $newCustomers,
                'totalSpending' => $totalSpending,
            ],
            'filters' => [
                'search' => (string) $request->input('search', ''),
                'status' => (string) $request->input('status', ''),
                'sort'   => (string) $request->input('sort', 'latest'),
            ],
        ]);
    }

    public function edit($id)
    {
        $customer = User::where('role', 'customer')
            ->withCount('orders')
            ->withSum(['orders as total_spent' => function ($q) {
                $q->where('status', '!=', 'dibatalkan');
            }], 'total_amount')
            ->findOrFail($id);

        return Inertia::render('Admin/Customers/Edit', [
            'customer' => $customer,
        ]);
    }

    public function update(Request $request, $id)
    {
        $customer = User::where('role', 'customer')->findOrFail($id);

        // Jika hanya update status cepat dari dropdown titik tiga
        if ($request->has('quick_status')) {
            $validated = $request->validate([
                'status' => ['required', 'in:aktif,pending,nonaktif'],
            ]);

            $customer->update(['status' => $validated['status']]);

            return back()->with('success', 'Status pelanggan berhasil diperbarui.');
        }

        $validated = $request->validate([
            'name'        => ['required', 'string', 'max:255'],
            'email'       => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($customer->id)],
            'phone'       => ['nullable', 'string', 'max:20', Rule::unique('users', 'phone')->ignore($customer->id)],
            'institution' => ['nullable', 'string', 'max:255'],
            'status'      => ['required', 'in:aktif,pending,nonaktif'],
            'password'    => ['nullable', 'string', 'min:8'],
        ]);

        $payload = [
            'name'        => $validated['name'],
            'email'       => $validated['email'],
            'phone'       => $validated['phone'] ?? null,
            'institution' => $validated['institution'] ?? null,
            'status'      => $validated['status'],
        ];

        if (!empty($validated['password'])) {
            $payload['password'] = Hash::make($validated['password']);
        }

        $customer->update($payload);

        return redirect()->route('admin.customers.index')
            ->with('success', 'Data pelanggan berhasil diperbarui.');
    }

    public function destroy($id)
    {
        $customer = User::where('role', 'customer')->findOrFail($id);
        $customer->delete();

        return redirect()->route('admin.customers.index')
            ->with('success', 'Pelanggan berhasil dihapus.');
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:users,id'],
        ]);

        User::where('role', 'customer')->whereIn('id', $validated['ids'])->delete();

        return redirect()->route('admin.customers.index')
            ->with('success', count($validated['ids']) . ' pelanggan terpilih berhasil dihapus.');
    }

    public function export()
    {
        $customers = User::where('role', 'customer')
            ->withCount('orders')
            ->withSum(['orders as total_spent' => function ($q) {
                $q->where('status', '!=', 'dibatalkan');
            }], 'total_amount')
            ->latest()
            ->get();

        $filename = 'laporan-pelanggan-campuskit-' . now()->format('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($customers) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, [
                'Nama Pelanggan',
                'Email',
                'No. HP',
                'Institusi / Kampus',
                'Jumlah Pesanan',
                'Total Belanja',
                'Status',
                'Tanggal Bergabung',
            ]);

            foreach ($customers as $c) {
                fputcsv($handle, [
                    $c->name,
                    $c->email,
                    $c->phone ?? '-',
                    $c->institution ?? '-',
                    $c->orders_count ?? 0,
                    $c->total_spent ?? 0,
                    $c->status,
                    $c->created_at?->format('Y-m-d H:i'),
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}