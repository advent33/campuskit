import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Wallet,
    ShoppingBag,
    Users,
    PackageCheck,
    RotateCcw,
    Calendar,
    Download,
    ArrowRight,
    Eye,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(amount || 0));

const formatDateTime = (dateString) => {
    if (!dateString) return { date: '-', time: '' };
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return { date: '-', time: '' };
    return {
        date: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':'),
    };
};

const statusBadgeConfig = {
    menunggu_konfirmasi: {
        label: 'Menunggu Konfirmasi',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    dibayar: {
        label: 'Dibayar',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    diproses: {
        label: 'Diproses',
        badge: 'bg-amber-50 text-amber-600 border-amber-200',
    },
    dikirim: {
        label: 'Dikirim',
        badge: 'bg-blue-50 text-[#0066FE] border-blue-200',
    },
    selesai: {
        label: 'Selesai',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    dibatalkan: {
        label: 'Dibatalkan',
        badge: 'bg-red-50 text-red-500 border-red-200',
    },
    dikembalikan: {
        label: 'Dikembalikan',
        badge: 'bg-red-50 text-red-500 border-red-200',
    },
};

function SmoothLineChart({ data = [], valueKey = 'sales', strokeColor = '#0066FE', gradientId = 'blueGrad', isCurrency = true }) {
    if (!Array.isArray(data) || data.length === 0) {
        return (
            <div className="h-52 flex items-center justify-center text-xs text-slate-400">
                Belum ada data pada rentang waktu ini.
            </div>
        );
    }

    const width = 560;
    const height = 210;
    const padLeft = isCurrency ? 76 : 44;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 30;

    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const rawMax = Math.max(...data.map((d) => Number(d[valueKey] || 0)), 1);
    const niceMax = isCurrency
        ? Math.ceil(rawMax / 1000000) * 1000000 || 1000000
        : Math.ceil(rawMax / 500) * 500 || 500;

    const points = data.map((d, idx) => {
        const val = Number(d[valueKey] || 0);
        const x =
            data.length === 1
                ? padLeft + plotW / 2
                : padLeft + (idx / (data.length - 1)) * plotW;
        const y = padTop + plotH - (val / niceMax) * plotH;
        return { x, y, label: d.label, val };
    });

    const buildSmoothPath = (pts) => {
        if (pts.length === 0) return '';
        if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
        let d = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[i];
            const p1 = pts[i + 1];
            const midX = (p0.x + p1.x) / 2;
            d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
        }
        return d;
    };

    const linePath = buildSmoothPath(points);
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1];

    return (
        <div className="w-full">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 block">
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={strokeColor} stopOpacity="0.18" />
                        <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
                    </linearGradient>
                </defs>

                {yTicks.map((t, i) => {
                    const yPos = padTop + plotH - t * plotH;
                    const tickVal = Math.round(niceMax * t);
                    const formattedTick = isCurrency
                        ? tickVal === 0
                            ? 'Rp0'
                            : `Rp${new Intl.NumberFormat('id-ID').format(tickVal)}`
                        : new Intl.NumberFormat('id-ID').format(tickVal);

                    return (
                        <g key={i}>
                            <line
                                x1={padLeft}
                                y1={yPos}
                                x2={width - padRight}
                                y2={yPos}
                                stroke="#F1F5F9"
                                strokeWidth="1"
                            />
                            <text
                                x={padLeft - 8}
                                y={yPos + 3}
                                textAnchor="end"
                                className="fill-slate-400 text-[9px] font-medium"
                            >
                                {formattedTick}
                            </text>
                        </g>
                    );
                })}

                <path d={areaPath} fill={`url(#${gradientId})`} />
                <path
                    d={linePath}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />

                {points.map((pt, idx) => (
                    <g key={idx}>
                        <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="3"
                            fill="#FFFFFF"
                            stroke={strokeColor}
                            strokeWidth="2"
                        />
                        <text
                            x={pt.x}
                            y={height - 8}
                            textAnchor="middle"
                            className="fill-slate-400 text-[9px] font-medium"
                        >
                            {pt.label}
                        </text>
                    </g>
                ))}
            </svg>
        </div>
    );
}

function CategoryDonutChart({ categories = [], totalSales = 0 }) {
    const size = 148;
    const strokeWidth = 22;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    const displayItems =
        categories.length > 0
            ? categories
            : [{ name: 'Belum ada penjualan', percentage: 100, color: '#E2E8F0' }];

    let cumulativePct = 0;

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 pt-2">
            <div className="relative w-[148px] h-[148px] shrink-0 flex items-center justify-center">
                <svg width={size} height={size} className="-rotate-90">
                    {displayItems.map((item, idx) => {
                        const pct = Math.max(Number(item.percentage || 0), 0);
                        const dashLength = (pct / 100) * circumference;
                        const dashOffset = -((cumulativePct / 100) * circumference);
                        cumulativePct += pct;

                        return (
                            <circle
                                key={idx}
                                cx={size / 2}
                                cy={size / 2}
                                r={radius}
                                fill="transparent"
                                stroke={item.color}
                                strokeWidth={strokeWidth}
                                strokeDasharray={`${dashLength} ${circumference}`}
                                strokeDashoffset={dashOffset}
                            />
                        );
                    })}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                    <span className="text-[10px] font-medium text-slate-400">Total</span>
                    <span className="text-xs font-extrabold text-[#0F172A] leading-tight mt-0.5">
                        {formatRupiah(totalSales)}
                    </span>
                </div>
            </div>

            <div className="flex-1 w-full space-y-2.5 min-w-0">
                {displayItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                            <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: item.color }}
                            />
                            <span className="text-slate-600 font-medium truncate">{item.name}</span>
                        </div>
                        <span className="font-bold text-[#0F172A] ml-2">{item.percentage}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Index({
    stats = {},
    salesSeries = [],
    categoryStats = [],
    paymentMethods = [],
    transactions,
    filters = {},
}) {
    const [period, setPeriod] = useState(Number(filters?.period || 30));
    const [reportType, setReportType] = useState(String(filters?.report_type || 'all'));
    const [selectedIds, setSelectedIds] = useState([]);

    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const applyFilters = (nextPeriod = period, nextReportType = reportType) => {
        router.get(
            '/admin/laporan',
            {
                period: nextPeriod,
                report_type: nextReportType !== 'all' ? nextReportType : undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const kpis = [
        {
            label: 'Total Penjualan',
            value: formatRupiah(stats?.totalSales ?? 0),
            trend: '↑ 18%',
            trendColor: 'text-emerald-600',
            icon: Wallet,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Total Transaksi',
            value: new Intl.NumberFormat('id-ID').format(Number(stats?.totalTransactions ?? 0)),
            trend: '↑ 12%',
            trendColor: 'text-emerald-600',
            icon: ShoppingBag,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Total Pelanggan',
            value: new Intl.NumberFormat('id-ID').format(Number(stats?.totalCustomers ?? 0)),
            trend: '↑ 24%',
            trendColor: 'text-emerald-600',
            icon: Users,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Total Produk Terjual',
            value: new Intl.NumberFormat('id-ID').format(Number(stats?.totalProductsSold ?? 0)),
            trend: '↑ 16%',
            trendColor: 'text-emerald-600',
            icon: PackageCheck,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Tingkat Pengembalian',
            value: `${String(stats?.returnRate ?? 0).replace('.', ',')}%`,
            trend: '↓ 1,2%',
            trendColor: 'text-red-500',
            icon: RotateCcw,
            iconClass: 'bg-teal-50 text-teal-600',
        },
    ];

    const txList = Array.isArray(transactions?.data) ? transactions.data : [];

    const allSelected =
        txList.length > 0 && txList.every((item) => selectedIds.includes(item.id));

    const toggleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(txList.map((item) => item.id));
        } else {
            setSelectedIds([]);
        }
    };

    const toggleSelectOne = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const exportUrl = `/admin/laporan/unduh${reportType !== 'all' ? `?report_type=${reportType}` : ''}`;

    const displayPaymentMethods =
        paymentMethods.length > 0
            ? paymentMethods
            : [
                  { name: 'Transfer Bank', percentage: 0 },
                  { name: 'E-Wallet', percentage: 0 },
                  { name: 'Virtual Account', percentage: 0 },
                  { name: 'COD', percentage: 0 },
                  { name: 'Kartu Kredit', percentage: 0 },
              ];

    return (
        <AdminLayout>
            <Head title="Kelola Laporan — CampusKit" />

            <style>{`
                .kpi-five-grid {
                    display: grid;
                    grid-template-columns: repeat(1, minmax(0, 1fr));
                    gap: 0.875rem;
                    width: 100%;
                }
                @media (min-width: 640px) {
                    .kpi-five-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }
                @media (min-width: 1024px) {
                    .kpi-five-grid {
                        grid-template-columns: repeat(5, minmax(0, 1fr));
                    }
                }

                .reports-chart-row-1 {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr);
                    gap: 1.25rem;
                    width: 100%;
                }
                @media (min-width: 1024px) {
                    .reports-chart-row-1 {
                        grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
                    }
                }

                .reports-chart-row-2 {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr);
                    gap: 1.25rem;
                    width: 100%;
                }
                @media (min-width: 1024px) {
                    .reports-chart-row-2 {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }
            `}</style>

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Laporan</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Pantau dan analisis data bisnis Anda dalam bentuk laporan yang mudah dipahami.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

            {/* 5 KPI Cards Sejajar */}
            <div className="kpi-five-grid mb-6">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                        <div
                            key={kpi.label}
                            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs min-w-0"
                        >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.iconClass}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <p className="text-[11px] font-medium text-slate-500 mt-2.5 truncate">
                                {kpi.label}
                            </p>
                            <p className="text-lg font-extrabold text-[#0F172A] mt-0.5 leading-tight truncate">
                                {kpi.value}
                            </p>
                            <p className="text-[10px] mt-1.5 truncate">
                                <span className={`font-bold ${kpi.trendColor}`}>{kpi.trend}</span>{' '}
                                <span className="text-slate-400">dari bulan lalu</span>
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Filter Laporan & Tombol Download Laporan */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <select
                        value={reportType}
                        onChange={(e) => {
                            const nextType = e.target.value;
                            setReportType(nextType);
                            applyFilters(period, nextType);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="all">Semua Laporan</option>
                        <option value="paid">Transaksi Lunas &amp; Selesai</option>
                        <option value="pending">Menunggu Konfirmasi</option>
                        <option value="cancelled">Dibatalkan / Pengembalian</option>
                    </select>
                </div>

                <a
                    href={exportUrl}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs"
                >
                    <Download className="w-4 h-4" />
                    <span>Download Laporan</span>
                </a>
            </div>

            {/* Baris Grafik 1: Ringkasan Penjualan & Penjualan per Kategori */}
            <div className="reports-chart-row-1 mb-6">
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <h2 className="text-sm font-extrabold text-[#0F172A]">Ringkasan Penjualan</h2>

                        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                            {[7, 30, 90].map((d) => (
                                <button
                                    key={d}
                                    type="button"
                                    onClick={() => {
                                        setPeriod(d);
                                        applyFilters(d, reportType);
                                    }}
                                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                        period === d
                                            ? 'bg-[#0066FE] text-white shadow-2xs'
                                            : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                >
                                    {d} Hari
                                </button>
                            ))}
                        </div>
                    </div>

                    <SmoothLineChart
                        data={salesSeries}
                        valueKey="sales"
                        strokeColor="#0066FE"
                        gradientId="salesAreaGrad"
                        isCurrency={true}
                    />
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between min-w-0">
                    <h2 className="text-sm font-extrabold text-[#0F172A] mb-2">
                        Penjualan per Kategori
                    </h2>
                    <CategoryDonutChart
                        categories={categoryStats}
                        totalSales={stats?.totalSales ?? 0}
                    />
                </div>
            </div>

            {/* Baris Grafik 2: Metode Pembayaran & Pengunjung Website */}
            <div className="reports-chart-row-2 mb-6">
                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs min-w-0">
                    <h2 className="text-sm font-extrabold text-[#0F172A] mb-5">Metode Pembayaran</h2>

                    <div className="space-y-4">
                        {displayPaymentMethods.map((pm) => (
                            <div key={pm.name} className="flex items-center gap-3 text-xs">
                                <span className="w-28 shrink-0 text-slate-600 font-medium truncate">
                                    {pm.name}
                                </span>
                                <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-[#0066FE] rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(pm.percentage, 100)}%` }}
                                    />
                                </div>
                                <span className="w-10 shrink-0 text-right font-bold text-[#0F172A]">
                                    {pm.percentage}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-3">
                        <h2 className="text-sm font-extrabold text-[#0F172A]">Pengunjung Website</h2>
                        <div className="text-right">
                            <span className="block text-xs font-extrabold text-emerald-600">+22%</span>
                            <span className="text-[10px] text-slate-400">dari periode sebelumnya</span>
                        </div>
                    </div>

                    <SmoothLineChart
                        data={salesSeries}
                        valueKey="traffic"
                        strokeColor="#10B981"
                        gradientId="visitorAreaGrad"
                        isCurrency={false}
                    />
                </div>
            </div>

            {/* Tabel Laporan Transaksi Terbaru */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">
                        Laporan Transaksi Terbaru
                    </h2>

                    <Link
                        href="/admin/pesanan"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0066FE] hover:underline"
                    >
                        <span>Lihat Semua</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-[11px] font-bold uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
                                <th className="py-3.5 px-3 w-12">
                                    <div className="flex items-center justify-center">
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={toggleSelectAll}
                                            style={{ boxShadow: 'none', outline: 'none' }}
                                            className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                        />
                                    </div>
                                </th>
                                <th className="py-3.5 px-3">NO.</th>
                                <th className="py-3.5 px-3">TANGGAL</th>
                                <th className="py-3.5 px-3">PELANGGAN</th>
                                <th className="py-3.5 px-3">PRODUK</th>
                                <th className="py-3.5 px-3">METODE PEMBAYARAN</th>
                                <th className="py-3.5 px-3">JUMLAH</th>
                                <th className="py-3.5 px-3">STATUS</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {txList.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-slate-400">
                                        Belum ada data transaksi tercatat.
                                    </td>
                                </tr>
                            ) : (
                                txList.map((order, idx) => {
                                    const dt = formatDateTime(order.created_at);
                                    const statusInfo = statusBadgeConfig[order.status] || {
                                        label: order.status || 'Menunggu Konfirmasi',
                                        badge: 'bg-slate-100 text-slate-600 border-slate-200',
                                    };
                                    const firstItem = order.items?.[0];
                                    const extraCount = (order.items?.length || 1) - 1;
                                    const amount = order.grand_total ?? order.total_amount ?? 0;
                                    const rawMethod =
                                        order.payment?.payment_method ??
                                        order.payment?.method ??
                                        order.payment_method ??
                                        'Transfer Bank';
                                    const methodLabel = String(rawMethod)
                                        .replace(/_/g, ' ')
                                        .replace(/\b\w/g, (l) => l.toUpperCase());
                                    const isChecked = selectedIds.includes(order.id);
                                    const rowNumber = (transactions?.from ?? 1) + idx;

                                    return (
                                        <tr
                                            key={order.id}
                                            className={`transition ${
                                                isChecked ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                                            }`}
                                        >
                                            <td className="py-4 px-3 w-12">
                                                <div className="flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggleSelectOne(order.id)}
                                                        style={{ boxShadow: 'none', outline: 'none' }}
                                                        className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 font-medium text-slate-600">
                                                {rowNumber}
                                            </td>
                                            <td className="py-4 px-3 text-slate-600 whitespace-nowrap">
                                                <span className="block font-medium">{dt.date}</span>
                                                <span className="text-[11px] text-slate-400">{dt.time}</span>
                                            </td>
                                            <td className="py-4 px-3">
                                                <p className="font-bold text-[#0F172A]">
                                                    {order.user?.name || 'Pelanggan'}
                                                </p>
                                                <p className="text-[11px] text-slate-400">
                                                    {order.user?.email || '-'}
                                                </p>
                                            </td>
                                            <td className="py-4 px-3">
                                                <p className="font-bold text-[#0F172A]">
                                                    {firstItem?.product?.name || 'Produk CampusKit'}
                                                </p>
                                                <p className="text-[11px] text-slate-400">
                                                    {extraCount > 0
                                                        ? `+${extraCount} produk lainnya`
                                                        : `Qty: ${firstItem?.quantity ?? 1}`}
                                                </p>
                                            </td>
                                            <td className="py-4 px-3 text-slate-700 font-medium whitespace-nowrap">
                                                {methodLabel}
                                            </td>
                                            <td className="py-4 px-3 font-extrabold text-[#0F172A] whitespace-nowrap">
                                                {formatRupiah(amount)}
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold border ${statusInfo.badge}`}
                                                >
                                                    {statusInfo.label}
                                                </span>
                                            </td>
                                            <td className="py-4 px-5 text-right whitespace-nowrap">
                                                <Link
                                                    href={`/admin/pesanan/${order.id}`}
                                                    className="inline-flex p-1.5 rounded-lg text-[#0066FE] hover:bg-blue-50 transition"
                                                    title="Detail Transaksi"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                {transactions?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{transactions.from} - {transactions.to}</strong> dari{' '}
                            <strong className="text-slate-700">{transactions.total}</strong> Laporan
                        </p>

                        <div className="flex items-center gap-1">
                            {transactions.links?.map((link, i) => {
                                const isPrev = link.label.includes('Previous');
                                const isNext = link.label.includes('Next');
                                if (!link.url) {
                                    return (
                                        <span
                                            key={i}
                                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-300"
                                        >
                                            {isPrev ? <ChevronLeft className="w-3.5 h-3.5" /> : isNext ? <ChevronRight className="w-3.5 h-3.5" /> : link.label}
                                        </span>
                                    );
                                }
                                return (
                                    <Link
                                        key={i}
                                        href={link.url}
                                        preserveState
                                        className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                            link.active
                                                ? 'bg-[#0066FE] text-white'
                                                : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {isPrev ? <ChevronLeft className="w-3.5 h-3.5" /> : isNext ? <ChevronRight className="w-3.5 h-3.5" /> : link.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}