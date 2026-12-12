<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class AdminShipmentController extends Controller
{
    public function index(Request $request)
    {
        // Hitung KPI Pengiriman dari tabel orders
        $baseQuery = Order::where('status', '!=', 'menunggu_pembayaran');

        $totalShipments = (clone $baseQuery)->count();
        $processingCount = Order::whereIn('status', ['diproses', 'processing'])->count();
        $inTransitCount = Order::whereIn('status', ['dikirim', 'shipped', 'dalam_perjalanan'])->count();
        $deliveredCount = Order::whereIn('status', ['selesai', 'completed', 'terkirim'])->count();
        $failedCount = Order::whereIn('status', ['dibatalkan', 'gagal', 'retur'])->count();

        $query = Order::with([
            'user',
            'items.product.primaryImage',
        ])->where('status', '!=', 'menunggu_pembayaran');

        if ($request->filled('search')) {
            $search = ltrim(trim($request->input('search')), '#');
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  });

                if (Schema::hasColumn('orders', 'recipient_name')) {
                    $q->orWhere('recipient_name', 'like', "%{$search}%");
                }
                if (Schema::hasColumn('orders', 'tracking_number')) {
                    $q->orWhere('tracking_number', 'like', "%{$search}%");
                } elseif (Schema::hasColumn('orders', 'resi_number')) {
                    $q->orWhere('resi_number', 'like', "%{$search}%");
                }
                if (Schema::hasColumn('orders', 'courier_name')) {
                    $q->orWhere('courier_name', 'like', "%{$search}%");
                } elseif (Schema::hasColumn('orders', 'shipping_courier')) {
                    $q->orWhere('shipping_courier', 'like', "%{$search}%");
                }
            });
        }

        if ($request->filled('status')) {
            $statusMap = [
                'diproses'         => ['diproses', 'processing'],
                'dalam_perjalanan' => ['dikirim', 'shipped', 'dalam_perjalanan'],
                'terkirim'         => ['selesai', 'completed', 'terkirim'],
                'gagal'            => ['dibatalkan', 'gagal', 'retur'],
            ];

            $statuses = $statusMap[$request->input('status')] ?? [$request->input('status')];
            $query->whereIn('status', $statuses);
        }

        if ($request->filled('courier')) {
            $courier = $request->input('courier');
            $query->where(function ($q) use ($courier) {
                if (Schema::hasColumn('orders', 'courier_name')) {
                    $q->where('courier_name', 'like', "%{$courier}%");
                }
                if (Schema::hasColumn('orders', 'shipping_courier')) {
                    $q->orWhere('shipping_courier', 'like', "%{$courier}%");
                }
                if (Schema::hasColumn('orders', 'shipping_method')) {
                    $q->orWhere('shipping_method', 'like', "%{$courier}%");
                }
            });
        }

        $shipments = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('Admin/Shipments/Index', [
            'shipments' => $shipments,
            'stats' => [
                'total'      => $totalShipments,
                'processing' => $processingCount,
                'inTransit'  => $inTransitCount,
                'delivered'  => $deliveredCount,
                'failed'     => $failedCount,
            ],
            'filters' => $request->only(['search', 'status', 'courier']),
        ]);
    }

    public function export()
    {
        $shipments = Order::with(['user', 'items'])
            ->where('status', '!=', 'menunggu_pembayaran')
            ->latest()
            ->get();

        $filename = 'laporan-pengiriman-campuskit-' . now()->format('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($shipments) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, [
                'No. Pesanan',
                'Pelanggan',
                'No. Telepon',
                'Produk',
                'Kurir',
                'No. Resi',
                'Tujuan Pengiriman',
                'Status Pengiriman',
                'Tanggal Kirim',
            ]);

            foreach ($shipments as $order) {
                $orderNo = $order->order_number ?: 'CK' . str_pad($order->id, 10, '0', STR_PAD_LEFT);
                $customerName = $order->recipient_name ?? $order->user?->name ?? '-';
                $phone = $order->recipient_phone ?? $order->phone ?? $order->user?->phone ?? '-';
                $firstItem = $order->items->first();
                $productSummary = $firstItem
                    ? $firstItem->product_name . ' x' . $firstItem->quantity
                    : '-';
                $courier = $order->courier_name ?? $order->shipping_courier ?? $order->shipping_method ?? '-';
                $resi = $order->tracking_number ?? $order->resi_number ?? '-';
                $destination = $order->shipping_city ?? $order->shipping_address ?? '-';

                fputcsv($handle, [
                    '#' . ltrim($orderNo, '#'),
                    $customerName,
                    $phone,
                    $productSummary,
                    $courier,
                    $resi,
                    $destination,
                    $order->status,
                    $order->updated_at?->format('Y-m-d H:i'),
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function bulkDestroy(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:orders,id'],
        ]);

        Order::whereIn('id', $validated['ids'])->delete();

        return redirect()->route('admin.shipments.index')
            ->with('success', count($validated['ids']) . ' data pengiriman terpilih berhasil dihapus.');
    }
}