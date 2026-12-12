<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AdminDashboardController extends Controller
{
    public function index()
    {
        $paidStatuses = ['diproses', 'dikirim', 'selesai'];

        $totalSales = Order::whereIn('status', $paidStatuses)->sum('total_amount');
        $totalOrders = Order::count();
        $productsSold = OrderItem::whereHas('order', fn ($q) => $q->whereIn('status', $paidStatuses))
            ->sum('quantity');
        $totalCustomers = User::where('role', 'customer')->count();

        // Grafik penjualan 7 hari terakhir
        $salesChart = collect(range(6, 0))->map(function ($daysAgo) use ($paidStatuses) {
            $date = Carbon::today()->subDays($daysAgo);
            $amount = Order::whereIn('status', $paidStatuses)
                ->whereDate('created_at', $date)
                ->sum('total_amount');

            return [
                'label' => $date->translatedFormat('d M'),
                'value' => (float) $amount,
            ];
        })->values();

        // Breakdown status pesanan untuk donut chart
        $statusBreakdown = [
            'menunggu' => Order::whereIn('status', ['belum_dibayar', 'menunggu_pembayaran'])->count(),
            'diproses' => Order::where('status', 'diproses')->count(),
            'dikirim' => Order::where('status', 'dikirim')->count(),
            'selesai' => Order::where('status', 'selesai')->count(),
            'dibatalkan' => Order::where('status', 'dibatalkan')->count(),
        ];

        $recentOrders = Order::with('user')
            ->latest()
            ->take(5)
            ->get();

        $topProducts = Product::with(['category', 'primaryImage'])
            ->withSum(['orderItems as sold_count' => function ($q) use ($paidStatuses) {
                $q->whereHas('order', fn ($oq) => $oq->whereIn('status', $paidStatuses));
            }], 'quantity')
            ->orderByDesc('sold_count')
            ->take(5)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalSales' => (float) $totalSales,
                'totalOrders' => $totalOrders,
                'productsSold' => (int) $productsSold,
                'totalCustomers' => $totalCustomers,
            ],
            'salesChart' => $salesChart,
            'statusBreakdown' => $statusBreakdown,
            'recentOrders' => $recentOrders,
            'topProducts' => $topProducts,
        ]);
    }
}