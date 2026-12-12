import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ShoppingBag,
    FileText,
    Package,
    Users,
    Calendar,
    TrendingUp,
    PieChart,
    ShoppingCart,
    Award,
    ArrowRight,
    BarChart2,
    User,
} from 'lucide-react';

const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);

const statusBadge = {
    belum_dibayar: { label: 'Menunggu', cls: 'bg-amber-400 text-white' },
    menunggu_pembayaran: { label: 'Menunggu', cls: 'bg-amber-400 text-white' },
    diproses: { label: 'Diproses', cls: 'bg-[#0066FE] text-white' },
    dikirim: { label: 'Dikirim', cls: 'bg-emerald-500 text-white' },
    selesai: { label: 'Selesai', cls: 'bg-teal-500 text-white' },
    dibatalkan: { label: 'Dibatalkan', cls: 'bg-red-500 text-white' },
};

export default function Dashboard({
    stats,
    salesChart = [],
    statusBreakdown = {},
    recentOrders = [],
    topProducts = [],
}) {
    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const kpis = [
        {
            label: 'Total Penjualan',
            value: formatRupiah(stats?.totalSales),
            trend: '+ 12%',
            note: 'dari kemarin',
            icon: ShoppingBag,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Pesanan',
            value: stats?.totalOrders ?? 0,
            trend: '+ 8%',
            note: 'dari kemarin',
            icon: FileText,
            iconClass: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'Produk Terjual',
            value: stats?.productsSold ?? 0,
            trend: '+ 15%',
            note: 'dari kemarin',
            icon: Package,
            iconClass: 'bg-sky-50 text-sky-600',
        },
        {
            label: 'Pelanggan',
            value: stats?.totalCustomers ?? 0,
            trend: '+ 6%',
            note: 'dari kemarin',
            icon: Users,
            iconClass: 'bg-indigo-50 text-indigo-600',
        },
    ];

    // Hitung koordinat SVG Line Chart
    const maxSale = Math.max(...salesChart.map((d) => d.value), 1);
    const chartWidth = 560;
    const chartHeight = 190;
    const points = salesChart.map((item, idx) => {
        const x = salesChart.length > 1 ? (idx / (salesChart.length - 1)) * (chartWidth - 40) + 20 : 20;
        const y = chartHeight - 25 - (item.value / maxSale) * (chartHeight - 50);
        return { x, y, ...item };
    });
    const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
    const areaPoints =
        points.length > 0
            ? `20,${chartHeight - 25} ${polylinePoints} ${points[points.length - 1].x},${chartHeight - 25}`
            : '';

    // Hitung Donut Chart Status Pesanan
    const statusItems = [
        { key: 'menunggu', label: 'Menunggu Pembayaran', count: statusBreakdown.menunggu || 0, color: '#3B82F6' },
        { key: 'diproses', label: 'Diproses', count: statusBreakdown.diproses || 0, color: '#F59E0B' },
        { key: 'dikirim', label: 'Dikirim', count: statusBreakdown.dikirim || 0, color: '#10B981' },
        { key: 'selesai', label: 'Selesai', count: statusBreakdown.selesai || 0, color: '#06B6D4' },
        { key: 'dibatalkan', label: 'Dibatalkan', count: statusBreakdown.dibatalkan || 0, color: '#EF4444' },
    ];
    const totalStatusCount = statusItems.reduce((acc, i) => acc + i.count, 0);

    let cumulativePercent = 0;
    const gradientStops =
        totalStatusCount > 0
            ? statusItems
                  .map((item) => {
                      const pct = (item.count / totalStatusCount) * 100;
                      const start = cumulativePercent;
                      cumulativePercent += pct;
                      return `${item.color} ${start}% ${cumulativePercent}%`;
                  })
                  .join(', ')
            : '#E2E8F0 0% 100%';

    const displayedTopProducts = topProducts.slice(0, 5);

    return (
        <AdminLayout showTopSearch={true}>
            <Head title="Dashboard Admin — CampusKit" />

            {/* Header Greeting + Date Pill */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                    <p className="text-xs font-medium text-slate-500">Selamat Datang,</p>
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Administrator!</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Berikut adalah ringkasan aktivitas toko CampusKit hari ini.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                        <div
                            key={kpi.label}
                            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs"
                        >
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.iconClass}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <p className="text-xs font-medium text-slate-500 mt-3">{kpi.label}</p>
                            <p className="text-2xl font-extrabold text-[#0F172A] mt-1">{kpi.value}</p>
                            <p className="text-[11px] mt-2">
                                <span className="font-bold text-emerald-600">{kpi.trend}</span>{' '}
                                <span className="text-slate-400">{kpi.note}</span>
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Row 2: Sales Line Chart & Order Status Donut */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
                {/* Grafik Penjualan */}
                <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <TrendingUp className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Penjualan</h2>
                                <p className="text-[11px] text-slate-400">
                                    Total penjualan dalam 7 hari terakhir
                                </p>
                            </div>
                        </div>
                        <span className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600">
                            7 Hari Terakhir
                        </span>
                    </div>

                    <div className="w-full overflow-x-auto">
                        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-52">
                            <defs>
                                <linearGradient id="salesArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#0066FE" stopOpacity="0.22" />
                                    <stop offset="100%" stopColor="#0066FE" stopOpacity="0.0" />
                                </linearGradient>
                            </defs>

                            {[0.25, 0.5, 0.75, 1].map((ratio, idx) => (
                                <line
                                    key={idx}
                                    x1="20"
                                    x2={chartWidth - 20}
                                    y1={chartHeight - 25 - ratio * (chartHeight - 50)}
                                    y2={chartHeight - 25 - ratio * (chartHeight - 50)}
                                    stroke="#F1F5F9"
                                    strokeWidth="1"
                                />
                            ))}

                            {areaPoints && <polygon points={areaPoints} fill="url(#salesArea)" />}
                            {polylinePoints && (
                                <polyline
                                    fill="none"
                                    stroke="#0066FE"
                                    strokeWidth="2.5"
                                    points={polylinePoints}
                                />
                            )}

                            {points.map((pt, i) => (
                                <g key={i}>
                                    <circle cx={pt.x} cy={pt.y} r="4" fill="#0066FE" stroke="#fff" strokeWidth="1.5" />
                                    <text
                                        x={pt.x}
                                        y={chartHeight - 6}
                                        textAnchor="middle"
                                        className="fill-slate-400 text-[10px]"
                                    >
                                        {pt.label}
                                    </text>
                                </g>
                            ))}
                        </svg>
                    </div>
                </div>

                {/* Status Pesanan Donut */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-center gap-2.5 mb-4">
                        <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                            <PieChart className="w-4 h-4" />
                        </span>
                        <h2 className="text-sm font-extrabold text-[#0F172A]">Status Pesanan</h2>
                    </div>

                    <div className="flex justify-center my-2">
                        <div
                            className="w-36 h-36 rounded-full flex items-center justify-center relative"
                            style={{ background: `conic-gradient(${gradientStops})` }}
                        >
                            <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center shadow-2xs">
                                <span className="text-[10px] text-slate-400">Total Pesanan</span>
                                <span className="text-xl font-extrabold text-[#0F172A]">
                                    {totalStatusCount}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2 mt-4">
                        {statusItems.map((item) => {
                            const pct =
                                totalStatusCount > 0
                                    ? ((item.count / totalStatusCount) * 100).toFixed(1).replace('.', ',')
                                    : '0,0';
                            return (
                                <div key={item.key} className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2 text-slate-600">
                                        <span
                                            className="w-2.5 h-2.5 rounded-full"
                                            style={{ backgroundColor: item.color }}
                                        />
                                        <span>{item.label}</span>
                                    </div>
                                    <span className="font-bold text-slate-800">
                                        {item.count}{' '}
                                        <span className="font-normal text-slate-400">({pct}%)</span>
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Row 3: Pesanan Terbaru & Produk Terlaris */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
                {/* Pesanan Terbaru */}
                <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <ShoppingCart className="w-4 h-4" />
                            </span>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">Pesanan Terbaru</h2>
                        </div>
                        <Link
                            href="/admin/pesanan"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0066FE] hover:underline"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-[11px] font-semibold text-slate-400 border-b border-slate-100">
                                    <th className="pb-3">No. Pesanan</th>
                                    <th className="pb-3">Pelanggan</th>
                                    <th className="pb-3">Total</th>
                                    <th className="pb-3 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="py-8 text-center text-slate-400">
                                            Belum ada pesanan terbaru.
                                        </td>
                                    </tr>
                                ) : (
                                    recentOrders.map((order, idx) => {
                                        const st = statusBadge[order.status] || {
                                            label: order.status,
                                            cls: 'bg-slate-500 text-white',
                                        };
                                        return (
                                            <tr key={order.id}>
                                                <td className="py-3.5 font-bold text-[#0F172A]">
                                                    {idx + 1}. #{order.order_number}
                                                </td>
                                                <td className="py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-6 h-6 rounded-full bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                                            <User className="w-3.5 h-3.5" />
                                                        </span>
                                                        <span className="font-semibold text-slate-800">
                                                            {order.recipient_name || order.user?.name || '-'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 font-bold text-slate-800">
                                                    {formatRupiah(order.total_amount)}
                                                </td>
                                                <td className="py-3.5 text-right">
                                                    <span
                                                        className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold ${st.cls}`}
                                                    >
                                                        {st.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Produk Terlaris */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs flex flex-col">
                    <div className="flex items-center justify-between mb-4 shrink-0">
                        <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <Award className="w-4 h-4" />
                            </span>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">Produk Terlaris</h2>
                        </div>
                        <Link
                            href="/admin/produk"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0066FE] hover:underline"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="flex-1 flex flex-col justify-between gap-2.5">
                        {displayedTopProducts.length === 0 ? (
                            <p className="text-xs text-slate-400 text-center my-auto py-6">
                                Belum ada data penjualan produk.
                            </p>
                        ) : (
                            displayedTopProducts.map((product, index) => (
                                <div key={product.id} className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="text-xs font-bold text-slate-400 w-4 shrink-0">
                                            {index + 1}
                                        </span>
                                        <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center p-1">
                                            {product.primary_image?.image_path ? (
                                                <img
                                                    src={product.primary_image.image_path}
                                                    alt={product.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            ) : (
                                                <Package className="w-4 h-4 text-slate-400" />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-slate-800 truncate">
                                                {product.name}
                                            </p>
                                            <p className="text-[11px] text-slate-400 truncate">
                                                {product.category?.name || 'Umum'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-[11px] text-slate-500">
                                            <strong className="text-slate-800">{product.sold_count || 0}</strong> terjual
                                        </p>
                                        <p className="text-xs font-bold text-[#0066FE]">
                                            {formatRupiah((product.sold_count || 0) * product.price)}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Banner Laporan Lengkap & Akurat */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0066FE] flex items-center justify-center shrink-0">
                        <BarChart2 className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[11px] font-bold text-[#0066FE]">Pantau Performa Toko Anda</p>
                        <h3 className="text-base font-extrabold text-[#0F172A]">
                            Laporan Lengkap & Akurat
                        </h3>
                        <p className="text-xs text-slate-500">
                            Dapatkan laporan penjualan, pesanan, dan performa produk secara real-time dengan mudah.
                        </p>
                    </div>
                </div>

                <Link
                    href="/admin/laporan"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shrink-0"
                >
                    <span>Lihat Laporan</span>
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </AdminLayout>
    );
}