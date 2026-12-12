<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderTracking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class AdminOrderController extends Controller
{
    public function index(Request $request)
    {
        $totalOrders = Order::count();
        $pendingPaymentOrders = Order::whereIn('status', ['menunggu_pembayaran', 'pending'])->count();
        $processingOrders = Order::whereIn('status', ['diproses', 'processing'])->count();
        $shippedOrders = Order::whereIn('status', ['dikirim', 'shipped'])->count();
        $completedOrders = Order::whereIn('status', ['selesai', 'completed'])->count();

        $query = Order::with([
            'user',
            'payment',
            'items.product.primaryImage',
        ]);

        if ($request->filled('search')) {
            $search = ltrim($request->input('search'), '#');
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  })
                  ->orWhereHas('items', function ($iq) use ($search) {
                      $iq->where('product_name', 'like', "%{$search}%");
                  });

                if (Schema::hasColumn('orders', 'recipient_name')) {
                    $q->orWhere('recipient_name', 'like', "%{$search}%");
                }
            });
        }

        if ($request->filled('payment_method')) {
            $method = $request->input('payment_method');
            $query->where(function ($q) use ($method) {
                if (Schema::hasColumn('orders', 'payment_method')) {
                    $q->where('payment_method', $method);
                }
                $q->orWhereHas('payment', function ($pq) use ($method) {
                    if (Schema::hasColumn('payments', 'payment_method')) {
                        $pq->where('payment_method', $method);
                    } elseif (Schema::hasColumn('payments', 'method')) {
                        $pq->where('method', $method);
                    }
                });
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $orders = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'stats' => [
                'total' => $totalOrders,
                'pendingPayment' => $pendingPaymentOrders,
                'processing' => $processingOrders,
                'shipped' => $shippedOrders,
                'completed' => $completedOrders,
            ],
            'filters' => $request->only(['search', 'payment_method', 'status']),
        ]);
    }

    public function show($id)
    {
        $order = Order::with([
            'user',
            'promo',
            'payment',
            'items.product.primaryImage',
            'trackings',
        ])->findOrFail($id);

        return Inertia::render('Admin/Orders/Show', [
            'order' => $order,
        ]);
    }

    public function update(Request $request, $id)
    {
        $order = Order::with('payment')->findOrFail($id);

        $validated = $request->validate([
            'status' => ['required', 'in:menunggu_pembayaran,diproses,dikirim,selesai,dibatalkan'],
            'payment_status' => ['nullable', 'in:menunggu,terverifikasi,ditolak'],
            'courier_name' => ['nullable', 'string', 'max:100'],
            'tracking_number' => ['nullable', 'string', 'max:100'],
            'tracking_note' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($order, $validated) {
            $orderPayload = [
                'status' => $validated['status'],
            ];

            if (Schema::hasColumn('orders', 'courier_name')) {
                $orderPayload['courier_name'] = $validated['courier_name'] ?? $order->courier_name;
            } elseif (Schema::hasColumn('orders', 'shipping_courier')) {
                $orderPayload['shipping_courier'] = $validated['courier_name'] ?? $order->shipping_courier;
            }

            if (Schema::hasColumn('orders', 'tracking_number')) {
                $orderPayload['tracking_number'] = $validated['tracking_number'] ?? $order->tracking_number;
            } elseif (Schema::hasColumn('orders', 'resi_number')) {
                $orderPayload['resi_number'] = $validated['tracking_number'] ?? $order->resi_number;
            }

            if (!empty($validated['payment_status']) && Schema::hasColumn('orders', 'payment_status')) {
                $orderPayload['payment_status'] = $validated['payment_status'];
            }

            $oldStatus = $order->status;
            $order->update($orderPayload);

            // Sinkronkan ke tabel payments jika ada relasi payment
            if (!empty($validated['payment_status']) && $order->payment) {
                $payUpdate = ['status' => $validated['payment_status']];
                if ($validated['payment_status'] === 'terverifikasi' && Schema::hasColumn('payments', 'verified_at')) {
                    $payUpdate['verified_at'] = now();
                }
                $order->payment->update($payUpdate);
            }

            // Catat riwayat tracking jika status berubah atau ada catatan baru
            if (
                Schema::hasTable('order_trackings') &&
                ($oldStatus !== $validated['status'] || !empty($validated['tracking_note']))
            ) {
                $statusLabels = [
                    'menunggu_pembayaran' => 'Menunggu Pembayaran',
                    'diproses' => 'Pesanan Sedang Diproses',
                    'dikirim' => 'Pesanan Dalam Pengiriman',
                    'selesai' => 'Pesanan Selesai Diterima',
                    'dibatalkan' => 'Pesanan Dibatalkan',
                ];

                $trackingPayload = [
                    'order_id' => $order->id,
                ];

                if (Schema::hasColumn('order_trackings', 'stage')) {
                    $trackingPayload['stage'] = $validated['status'];
                }
                if (Schema::hasColumn('order_trackings', 'status')) {
                    $trackingPayload['status'] = $statusLabels[$validated['status']] ?? $validated['status'];
                }
                if (Schema::hasColumn('order_trackings', 'title')) {
                    $trackingPayload['title'] = $statusLabels[$validated['status']] ?? $validated['status'];
                }
                if (Schema::hasColumn('order_trackings', 'description')) {
                    $trackingPayload['description'] = $validated['tracking_note']
                        ?: 'Status pesanan diperbarui oleh administrator.';
                } elseif (Schema::hasColumn('order_trackings', 'note')) {
                    $trackingPayload['note'] = $validated['tracking_note']
                        ?: 'Status pesanan diperbarui oleh administrator.';
                }
                if (Schema::hasColumn('order_trackings', 'tracked_at')) {
                    $trackingPayload['tracked_at'] = now();
                }

                OrderTracking::create($trackingPayload);
            }
        });

        return back()->with('success', 'Status pesanan berhasil diperbarui.');
    }

    public function export(Request $request)
    {
        $orders = Order::with(['user', 'payment', 'items'])->latest()->get();

        $filename = 'laporan-pesanan-campuskit-' . now()->format('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($orders) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, [
                'No. Pesanan',
                'Pelanggan',
                'Email',
                'Jumlah Item',
                'Total Tagihan',
                'Metode Pembayaran',
                'Status Pembayaran',
                'Kurir',
                'No. Resi',
                'Status Pesanan',
                'Tanggal Pesan',
            ]);

            foreach ($orders as $order) {
                $orderNo = $order->order_number ?: 'CK' . str_pad($order->id, 8, '0', STR_PAD_LEFT);
                $customerName = $order->recipient_name ?? $order->user?->name ?? '-';
                $customerEmail = $order->user?->email ?? '-';
                $paymentMethod = $order->payment_method ?? $order->payment?->payment_method ?? $order->payment?->method ?? '-';
                $paymentStatus = $order->payment?->status ?? $order->payment_status ?? 'menunggu';
                $courier = $order->courier_name ?? $order->shipping_courier ?? '-';
                $resi = $order->tracking_number ?? $order->resi_number ?? '-';

                fputcsv($handle, [
                    '#' . ltrim($orderNo, '#'),
                    $customerName,
                    $customerEmail,
                    $order->items->sum('quantity'),
                    $order->total_amount,
                    $paymentMethod,
                    $paymentStatus,
                    $courier,
                    $resi,
                    $order->status,
                    $order->created_at?->format('Y-m-d H:i'),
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

        return redirect()->route('admin.orders.index')
            ->with('success', count($validated['ids']) . ' pesanan terpilih berhasil dihapus.');
    }
}