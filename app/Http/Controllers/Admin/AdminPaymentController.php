<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\OrderTracking;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class AdminPaymentController extends Controller
{
    public function index(Request $request)
    {
        $pendingCount = Payment::where('status', 'menunggu_verifikasi')->count();
        $verifiedCount = Payment::where('status', 'terverifikasi')->count();$rejectedCount = Payment::where('status', 'ditolak')->count();
        $expiredCount = Payment::where('status', 'kedaluwarsa')->count();$refundCount = Payment::where('status', 'refund')->count();

        $query = Payment::with(['order.user']);

        if ($request->filled('search')) {
            $search = ltrim(trim($request->input('search')), '#');
            $query->where(function ($q) use ($search) {
                $q->where('transaction_number', 'like', "\%{$search}%")
                  ->orWhere('payment_channel', 'like', "%{$search}%")
                  ->orWhere('virtual_account_number', 'like', "%{$search}%")
                  ->orWhereHas('order', function ($oq) use ($search) {
                      $oq->where('order_number', 'like', "\%{$search}%")
                         ->orWhereHas('user', function ($uq) use ($search) {
                             $uq->where('name', 'like', "\%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                         });
                  });
            });
        }

        if ($request->filled('payment_method')) {
            $method =$request->input('payment_method');

            $methodMap = [
                'transfer_bank' => ['Transfer Bank', 'transfer_bank', 'transfer bank'],
                'ewallet'       => ['E-Wallet', 'ewallet', 'e-wallet'],
                'qris'          => ['QRIS', 'qris'],
                'cod'           => ['COD', 'cod'],
            ];

            $variants =$methodMap[strtolower($method)] ?? [$method];

            $query->where(function ($q) use ($variants,$method) {
                $q->whereIn('payment_method',$variants)
                  ->orWhere('payment_channel', 'like', "%{$method}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status',$request->input('status'));
        }

        $payments =$query->latest()->paginate(10)->withQueryString();

        return Inertia::render('Admin/Payments/Index', [
            'payments' => $payments,
            'stats' => [
                'pending' => $pendingCount,
                'verified' => $verifiedCount,
                'rejected' => $rejectedCount,
                'expired' => $expiredCount,
                'refund' => $refundCount,
            ],
            'filters' => $request->only(['search', 'payment_method', 'status']),
        ]);
    }

    public function show($id)
    {
        $payment = Payment::with([ 'order.user', 'order.items.product.primaryImage', ])->findOrFail($id);

        return Inertia::render('Admin/Payments/Show', [
            'payment' => $payment,
        ]);
    }

    public function update(Request $request,$id)
    {
        $payment = Payment::with('order')->findOrFail($id);

        $validated =$request->validate([
            'status' => ['required', 'in:menunggu_verifikasi,terverifikasi,ditolak,kedaluwarsa,refund'],
            'admin_note' => ['nullable', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($payment,$validated) {
            $oldStatus =$payment->status;

            $payload = [
                'status' => $validated['status'],
                'admin_note' => $validated['admin_note'] ?? $payment->admin_note,
            ];

            if ($validated['status'] === 'terverifikasi') {$payload['verified_at'] = now();
                if (!$payment->paid_at) {$payload['paid_at'] = now();
                }
            }

            $payment->update($payload);

            if ($payment->order) {
                $order =$payment->order;
                $orderUpdate = [];

                if (Schema::hasColumn('orders', 'payment_status')) {
                    $orderUpdate['payment_status'] =$validated['status'];
                }

                if ($validated['status'] === 'terverifikasi' && $order->status === 'menunggu_pembayaran') {$orderUpdate['status'] = 'diproses';
                } elseif (in_array($validated['status'], ['ditolak', 'kedaluwarsa']) && $order->status === 'menunggu_pembayaran') {$orderUpdate['status'] = 'dibatalkan';
                }

                if (!empty($orderUpdate)) {
                    $order->update($orderUpdate);
                }

                if ($oldStatus !== $validated['status'] && Schema::hasTable('order_trackings')) {$titles = [
                        'menunggu_verifikasi' => 'Menunggu Verifikasi Pembayaran',
                        'terverifikasi' => 'Pembayaran Terverifikasi',
                        'ditolak' => 'Pembayaran Ditolak',
                        'kedaluwarsa' => 'Pembayaran Kedaluwarsa',
                        'refund' => 'Dana Pembayaran Dikembalikan (Refund)',
                    ];

                    $trackPayload = ['order_id' =>$order->id];

                    if (Schema::hasColumn('order_trackings', 'stage')) {
                        $trackPayload['stage'] = $validated['status'] === 'terverifikasi' ? 'diproses' :$order->status;
                    }
                    if (Schema::hasColumn('order_trackings', 'title')) {
                        $trackPayload['title'] =$titles[$validated['status']] ?? $validated['status'];
                    }
                    if (Schema::hasColumn('order_trackings', 'description')) {
                        $trackPayload['description'] =$validated['admin_note']
                            ?: 'Status pembayaran diperbarui oleh administrator.';
                    }
                    if (Schema::hasColumn('order_trackings', 'tracked_at')) {
                        $trackPayload['tracked_at'] = now();
                    }

                    OrderTracking::create($trackPayload);
                }
            }
        });

        return back()->with('success', 'Status transaksi pembayaran berhasil diperbarui.');
    }

    public function export()
    {
        $payments = Payment::with(['order.user'])->latest()->get();$filename = 'laporan-pembayaran-campuskit-' . now()->format('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($payments) {$handle = fopen('php://output', 'w');
            fputcsv($handle, [
                'No. Transaksi',
                'No. Pesanan',
                'Pelanggan',
                'Email',
                'Metode Pembayaran',
                'Channel',
                'No. Virtual Account',
                'Jumlah',
                'Status',
                'Tanggal Transaksi',
            ]);

            foreach ($payments as$pay) {
                fputcsv($handle, [
                    '#' . ltrim($pay->transaction_number, '#'),
                    $pay->order ? '#' . ltrim($pay->order->order_number, '#') : '-',
                    $pay->order?->recipient_name ?? $pay->order?->user?->name ?? '-',
                    $pay->order?->user?->email ?? '-',
                    $pay->payment_method,$pay->payment_channel ?? '-',
                    $pay->virtual_account_number ?? '-',
                    $pay->amount,
                    $pay->status,$pay->created_at?->format('Y-m-d H:i'),
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function bulkDestroy(Request $request)
    {
        $validated =$request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:payments,id'],
        ]);

        Payment::whereIn('id', $validated['ids'])->delete();

        return redirect()->route('admin.payments.index')
            ->with('success', count($validated['ids']) . ' data pembayaran terpilih berhasil dihapus.');
    }
}