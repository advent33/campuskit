<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class AdminReportController extends Controller
{
    public function index(Request $request)
    {
        $period = (int) $request->input('period', 30);
        if (!in_array($period, [7, 30, 90], true)) {
            $period = 30;
        }

        $reportType = (string) $request->input('report_type', 'all');
        $startDate = Carbon::now()->subDays($period - 1)->startOfDay();

        // Kolom total pesanan yang fleksibel
        $orderAmountCol = Schema::hasColumn('orders', 'grand_total') ? 'grand_total' : 'total_amount';

        // 1. KPI Cards
        $paidStatuses = ['dibayar', 'diproses', 'dikirim', 'selesai'];
        $totalSales = (float) Order::whereIn('status', $paidStatuses)->sum($orderAmountCol);
        $totalTransactions = Order::count();
        $totalCustomers = User::where('role', 'pelanggan')->count();

        $totalProductsSold = Schema::hasTable('order_items')
            ? (int) OrderItem::whereHas('order', fn ($q) => $q->whereIn('status', $paidStatuses))->sum('quantity')
            : 0;

        $cancelledCount = Order::whereIn('status', ['dibatalkan', 'dikembalikan'])->count();
        $returnRate = $totalTransactions > 0
            ? round(($cancelledCount / $totalTransactions) * 100, 1)
            : 0.0;

        // 2. Grafik Ringkasan Penjualan (per hari dalam rentang period)
        $rawDailySales = Order::whereIn('status', $paidStatuses)
            ->where('created_at', '>=', $startDate)
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw("SUM({$orderAmountCol}) as total"),
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        $salesSeries = [];
        $step = $period === 90 ? 10 : ($period === 30 ? 4 : 1);
        for ($i = $period - 1; $i >= 0; $i -= $step) {
            $d = Carbon::now()->subDays($i);
            $key = $d->format('Y-m-d');

            // Agregasi rentang step jika 30 atau 90 hari
            $sumRange = 0;
            $countRange = 0;
            for ($s = 0; $s < $step && ($i - $s) >= 0; $s++) {
                $subKey = Carbon::now()->subDays($i - $s)->format('Y-m-d');
                if (isset($rawDailySales[$subKey])) {
                    $sumRange += (float) $rawDailySales[$subKey]->total;
                    $countRange += (int) $rawDailySales[$subKey]->count;
                }
            }

            $salesSeries[] = [
                'label' => $d->translatedFormat('d M'),
                'sales' => $sumRange,
                'traffic' => max($countRange * 18, $countRange > 0 ? 120 : 0),
            ];
        }

        // 3. Penjualan per Kategori
        $categoryStats = [];
        if (Schema::hasTable('order_items') && Schema::hasTable('products') && Schema::hasTable('categories')) {
            $rows = DB::table('order_items')
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->join('products', 'order_items.product_id', '=', 'products.id')
                ->leftJoin('categories', 'products.category_id', '=', 'categories.id')
                ->whereIn('orders.status', $paidStatuses)
                ->select(
                    DB::raw("COALESCE(categories.name, 'Lainnya') as category_name"),
                    DB::raw('SUM(order_items.subtotal) as revenue')
                )
                ->groupBy('category_name')
                ->orderByDesc('revenue')
                ->get();

            $sumCat = (float) $rows->sum('revenue');
            $colors = ['#0066FE', '#10B981', '#F59E0B', '#A855F7', '#F43F5E'];

            foreach ($rows->take(5) as $idx => $row) {
                $pct = $sumCat > 0 ? round(($row->revenue / $sumCat) * 100) : 0;
                $categoryStats[] = [
                    'name'       => $row->category_name,
                    'revenue'    => (float) $row->revenue,
                    'percentage' => $pct,
                    'color'      => $colors[$idx % count($colors)],
                ];
            }
        }

        // 4. Metode Pembayaran
        $paymentMethods = [];
        if (Schema::hasTable('payments')) {
            $methodCol = Schema::hasColumn('payments', 'payment_method') ? 'payment_method' : 'method';
            $payRows = Payment::select($methodCol . ' as method_name', DB::raw('COUNT(*) as total'))
                ->groupBy('method_name')
                ->orderByDesc('total')
                ->get();

            $sumPay = (int) $payRows->sum('total');
            foreach ($payRows as $row) {
                $label = match (strtolower((string) $row->method_name)) {
                    'transfer_bank', 'bank_transfer' => 'Transfer Bank',
                    'e_wallet', 'ewallet', 'qris'    => 'E-Wallet',
                    'virtual_account', 'va'          => 'Virtual Account',
                    'cod'                            => 'COD',
                    'credit_card', 'kartu_kredit'    => 'Kartu Kredit',
                    default                          => ucwords(str_replace('_', ' ', (string) ($row->method_name ?: 'Transfer Bank'))),
                };

                $paymentMethods[] = [
                    'name'       => $label,
                    'count'      => (int) $row->total,
                    'percentage' => $sumPay > 0 ? round(($row->total / $sumPay) * 100) : 0,
                ];
            }
        }

        // 5. Tabel Laporan Transaksi Terbaru
        $ordersQuery = Order::with(['user', 'items.product', 'payment'])->latest();

        if ($reportType === 'paid') {
            $ordersQuery->whereIn('status', $paidStatuses);
        } elseif ($reportType === 'pending') {
            $ordersQuery->where('status', 'menunggu_konfirmasi');
        } elseif ($reportType === 'cancelled') {
            $ordersQuery->whereIn('status', ['dibatalkan', 'dikembalikan']);
        }

        $transactions = $ordersQuery->paginate(10)->withQueryString();

        return Inertia::render('Admin/Reports/Index', [
            'stats' => [
                'totalSales'        => $totalSales,
                'totalTransactions' => $totalTransactions,
                'totalCustomers'    => $totalCustomers,
                'totalProductsSold' => $totalProductsSold,
                'returnRate'        => $returnRate,
            ],
            'salesSeries'    => $salesSeries,
            'categoryStats'  => $categoryStats,
            'paymentMethods' => $paymentMethods,
            'transactions'   => $transactions,
            'filters' => [
                'period'      => $period,
                'report_type' => $reportType,
            ],
        ]);
    }

    public function exportCsv(Request $request)
    {
        $reportType = (string) $request->input('report_type', 'all');
        $orderAmountCol = Schema::hasColumn('orders', 'grand_total') ? 'grand_total' : 'total_amount';

        $query = Order::with(['user', 'items.product', 'payment'])->latest();

        if ($reportType === 'paid') {
            $query->whereIn('status', ['dibayar', 'diproses', 'dikirim', 'selesai']);
        } elseif ($reportType === 'pending') {
            $query->where('status', 'menunggu_konfirmasi');
        } elseif ($reportType === 'cancelled') {
            $query->whereIn('status', ['dibatalkan', 'dikembalikan']);
        }

        $orders = $query->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="laporan-transaksi-campuskit-' . now()->format('Ymd-His') . '.csv"',
        ];

        $callback = function () use ($orders, $orderAmountCol) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['No', 'Nomor Pesanan', 'Tanggal', 'Pelanggan', 'Email', 'Produk', 'Metode Pembayaran', 'Jumlah (Rp)', 'Status']);

            foreach ($orders as $idx => $order) {
                $productNames = $order->items->map(fn ($i) => ($i->product?->name ?? 'Produk') . ' (x' . $i->quantity . ')')->implode('; ');
                $method = $order->payment?->payment_method ?? $order->payment?->method ?? $order->payment_method ?? '-';

                fputcsv($file, [
                    $idx + 1,
                    $order->order_number ?? ('#' . $order->id),
                    $order->created_at?->format('Y-m-d H:i:s'),
                    $order->user?->name ?? 'Pelanggan',
                    $order->user?->email ?? '-',
                    $productNames ?: '-',
                    ucwords(str_replace('_', ' ', (string) $method)),
                    $order->{$orderAmountCol} ?? 0,
                    ucwords(str_replace('_', ' ', (string) $order->status)),
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}