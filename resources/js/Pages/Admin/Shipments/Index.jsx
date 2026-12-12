import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ArrowLeftRight,
    Clock,
    Truck,
    CheckCircle2,
    XCircle,
    Calendar,
    Search,
    RotateCw,
    Download,
    Eye,
    Trash2,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    Package,
} from 'lucide-react';

const formatDateTime = (dateString) => {
    if (!dateString) return { date: '-', time: '' };
    const d = new Date(dateString);
    return {
        date: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':'),
    };
};

const shipmentStatusConfig = {
    diproses: {
        label: 'Diproses',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    processing: {
        label: 'Diproses',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    dikirim: {
        label: 'Dalam Perjalanan',
        badge: 'bg-sky-50 text-sky-600 border-sky-200',
    },
    shipped: {
        label: 'Dalam Perjalanan',
        badge: 'bg-sky-50 text-sky-600 border-sky-200',
    },
    dalam_perjalanan: {
        label: 'Dalam Perjalanan',
        badge: 'bg-sky-50 text-sky-600 border-sky-200',
    },
    selesai: {
        label: 'Terkirim',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    completed: {
        label: 'Terkirim',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    terkirim: {
        label: 'Terkirim',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    dibatalkan: {
        label: 'Gagal',
        badge: 'bg-red-50 text-red-600 border-red-200',
    },
    gagal: {
        label: 'Gagal',
        badge: 'bg-red-50 text-red-600 border-red-200',
    },
    retur: {
        label: 'Retur',
        badge: 'bg-red-50 text-red-600 border-red-200',
    },
};

const renderCourierBadge = (courierName) => {
    const c = (courierName || '').toUpperCase();

    if (c.includes('JNE')) {
        return (
            <span className="font-extrabold italic tracking-tight text-[#003399] text-xs">
                JNE
            </span>
        );
    }
    if (c.includes('J&T') || c.includes('JNT')) {
        return (
            <span className="font-extrabold italic tracking-tight text-red-600 text-[11px]">
                J&T<span className="font-bold text-[9px] ml-0.5">EXPRESS</span>
            </span>
        );
    }
    if (c.includes('SICEPAT')) {
        return (
            <span className="font-extrabold text-red-600 text-xs inline-flex items-center gap-0.5">
                <span className="text-amber-500">⚡</span>SiCepat
            </span>
        );
    }
    if (c.includes('ANTERAJA')) {
        return (
            <span className="font-extrabold text-purple-600 text-xs">
                Anter<span className="text-pink-500">Aja</span>
            </span>
        );
    }
    if (c.includes('TIKI')) {
        return (
            <span className="font-extrabold tracking-wide text-[#004A99] text-xs">
                TIKI
            </span>
        );
    }

    return (
        <span className="font-bold text-[#0F172A] text-xs">
            {courierName || '-'}
        </span>
    );
};

export default function Index({ shipments, stats = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [courier, setCourier] = useState(filters.courier || '');
    const [selectedIds, setSelectedIds] = useState([]);
    const isFirstRender = useRef(true);

    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const applyFilters = (
        nextSearch = search,
        nextStatus = status,
        nextCourier = courier
    ) => {
        setSelectedIds([]);
        router.get(
            '/admin/pengiriman',
            {
                search: nextSearch.trim() || undefined,
                status: nextStatus || undefined,
                courier: nextCourier || undefined,
            },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            applyFilters(search, status, courier);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    const handleResetFilter = () => {
        setSearch('');
        setStatus('');
        setCourier('');
        applyFilters('', '', '');
    };

    const hasActiveFilters = Boolean(search || status || courier);

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        if (confirm(`Yakin ingin menghapus ${selectedIds.length} data pengiriman yang dipilih?`)) {
            router.post(
                '/admin/pengiriman/hapus-massal',
                { ids: selectedIds },
                {
                    preserveScroll: true,
                    onSuccess: () => setSelectedIds([]),
                }
            );
        }
    };

    const kpis = [
        {
            label: 'Total Pengiriman',
            value: stats.total ?? 0,
            trend: '↑ 12%',
            trendColor: 'text-emerald-600',
            icon: ArrowLeftRight,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Diproses',
            value: stats.processing ?? 0,
            trend: '↑ 8%',
            trendColor: 'text-emerald-600',
            icon: Clock,
            iconClass: 'bg-sky-50 text-sky-500',
        },
        {
            label: 'Dalam Perjalanan',
            value: stats.inTransit ?? 0,
            trend: '↑ 15%',
            trendColor: 'text-emerald-600',
            icon: Truck,
            iconClass: 'bg-indigo-50 text-indigo-500',
        },
        {
            label: 'Terkirim',
            value: stats.delivered ?? 0,
            trend: '↑ 20%',
            trendColor: 'text-emerald-600',
            icon: CheckCircle2,
            iconClass: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'Gagal / Retur',
            value: stats.failed ?? 0,
            trend: '↓ 5%',
            trendColor: 'text-red-500',
            icon: XCircle,
            iconClass: 'bg-red-50 text-red-500',
        },
    ];

    const itemList = shipments?.data || [];

    const allSelected =
        itemList.length > 0 && itemList.every((item) => selectedIds.includes(item.id));

    const toggleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(itemList.map((item) => item.id));
        } else {
            setSelectedIds([]);
        }
    };

    const toggleSelectOne = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    return (
        <AdminLayout>
            <Head title="Kelola Pengiriman — CampusKit" />

            <style>{`
                .kpi-five-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 0.75rem;
                }
                @media (min-width: 768px) {
                    .kpi-five-grid {
                        grid-template-columns: repeat(5, minmax(0, 1fr));
                    }
                }
            `}</style>

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Pengiriman</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Pantau dan kelola semua data pengiriman pesanan pelanggan di toko CampusKit.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

            {/* 5 KPI Cards Sejajar & Ringkas */}
            <div className="kpi-five-grid mb-6">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                        <div
                            key={kpi.label}
                            className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs min-w-0"
                        >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.iconClass}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <p className="text-[11px] font-medium text-slate-500 mt-2.5 truncate">
                                {kpi.label}
                            </p>
                            <p className="text-xl font-extrabold text-[#0F172A] mt-0.5 leading-tight">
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

            {/* Search & Dropdown Otomatis (Tanpa Tombol Filter) */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nomor pesanan, resi, kurir, atau nama pelanggan..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={status}
                        onChange={(e) => {
                            const nextStatus = e.target.value;
                            setStatus(nextStatus);
                            applyFilters(search, nextStatus, courier);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Status</option>
                        <option value="diproses">Diproses</option>
                        <option value="dalam_perjalanan">Dalam Perjalanan</option>
                        <option value="terkirim">Terkirim</option>
                        <option value="gagal">Gagal / Retur</option>
                    </select>

                    <select
                        value={courier}
                        onChange={(e) => {
                            const nextCourier = e.target.value;
                            setCourier(nextCourier);
                            applyFilters(search, status, nextCourier);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Kurir</option>
                        <option value="JNE">JNE</option>
                        <option value="J&T">J&T Express</option>
                        <option value="SiCepat">SiCepat</option>
                        <option value="AnterAja">AnterAja</option>
                        <option value="TIKI">TIKI</option>
                        <option value="COD">COD Kampus</option>
                    </select>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilter}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition cursor-pointer"
                            title="Reset Pencarian"
                        >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Reset</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Pengiriman</h2>

                    <div className="flex items-center gap-3">
                        {selectedIds.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                    {selectedIds.length} pengiriman dipilih
                                </span>
                                <button
                                    type="button"
                                    onClick={handleBulkDelete}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Hapus Terpilih</span>
                                </button>
                            </div>
                        )}

                        <a
                            href="/admin/pengiriman/ekspor"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0066FE] hover:text-[#092C56] transition"
                        >
                            <span>Ekspor Data</span>
                            <Download className="w-3.5 h-3.5" />
                        </a>
                    </div>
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
                                <th className="py-3.5 px-3">NO. PESANAN</th>
                                <th className="py-3.5 px-3 min-w-[210px]">PELANGGAN</th>
                                <th className="py-3.5 px-3">KURIR</th>
                                <th className="py-3.5 px-3">NO. RESI</th>
                                <th className="py-3.5 px-3 min-w-[160px]">TUJUAN</th>
                                <th className="py-3.5 px-3">STATUS PENGIRIMAN</th>
                                <th className="py-3.5 px-3">TANGGAL KIRIM</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-slate-400">
                                        Belum ada data pengiriman ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((order) => {
                                    const dt = formatDateTime(order.shipped_at || order.updated_at || order.created_at);
                                    const orderNumber = (
                                        order.order_number ||
                                        `CK${String(order.id).padStart(10, '0')}`
                                    ).replace(/^#+/, '');

                                    const customerName =
                                        order.recipient_name || order.user?.name || 'Pelanggan';
                                    const customerPhone =
                                        order.recipient_phone || order.phone || order.user?.phone || '-';

                                    const firstItem = order.items?.[0];
                                    const thumbUrl = firstItem?.product?.primary_image?.image_path;
                                    const totalItems =
                                        order.items?.reduce((sum, i) => sum + Number(i.quantity || 1), 0) ||
                                        1;

                                    const courierName =
                                        order.courier_name ||
                                        order.shipping_courier ||
                                        order.shipping_method ||
                                        '-';
                                    const resiNumber =
                                        order.tracking_number || order.resi_number || '-';

                                    const destination =
                                        order.shipping_city ||
                                        order.shipping_address ||
                                        order.address ||
                                        'Area Kampus';

                                    const statusInfo =
                                        shipmentStatusConfig[order.status] || {
                                            label: 'Diproses',
                                            badge: 'bg-amber-50 text-amber-700 border-amber-200',
                                        };

                                    const isChecked = selectedIds.includes(order.id);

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
                                            <td className="py-4 px-3 font-bold text-[#0066FE] whitespace-nowrap">
                                                <Link
                                                    href={`/admin/pesanan/${order.id}`}
                                                    className="hover:underline"
                                                >
                                                    #{orderNumber}
                                                </Link>
                                            </td>
                                            <td className="py-4 px-3">
                                                <p className="font-bold text-[#0F172A] leading-snug">
                                                    {customerName}
                                                </p>
                                                <p className="text-[11px] text-slate-400 mb-1.5">
                                                    {customerPhone}
                                                </p>
                                                {firstItem && (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-md bg-slate-100 border border-slate-200/70 overflow-hidden flex items-center justify-center shrink-0">
                                                            {thumbUrl ? (
                                                                <img
                                                                    src={thumbUrl}
                                                                    alt={firstItem.product_name}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <Package className="w-3 h-3 text-slate-400" />
                                                            )}
                                                        </div>
                                                        <span className="text-[11px] text-slate-500 truncate max-w-[150px] inline-flex items-center gap-1">
                                                            <span className="truncate">
                                                                {firstItem.product_name}
                                                            </span>
                                                            <span className="font-semibold text-slate-600 shrink-0">
                                                                x{totalItems}
                                                            </span>
                                                            <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                                                        </span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                {renderCourierBadge(courierName)}
                                            </td>
                                            <td className="py-4 px-3 font-mono text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                                                {resiNumber}
                                            </td>
                                            <td className="py-4 px-3 text-slate-600 leading-snug max-w-[180px]">
                                                <span className="line-clamp-2">{destination}</span>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold border ${statusInfo.badge}`}
                                                >
                                                    {statusInfo.label}
                                                </span>
                                            </td>
                                            <td className="py-4 px-3 text-slate-600 whitespace-nowrap">
                                                <span className="block font-medium">{dt.date}</span>
                                                <span className="text-[11px] text-slate-400">{dt.time}</span>
                                            </td>
                                            <td className="py-4 px-5 text-right whitespace-nowrap">
                                                <Link
                                                    href={`/admin/pesanan/${order.id}`}
                                                    className="inline-flex p-1.5 rounded-lg text-[#0066FE] hover:bg-blue-50 transition"
                                                    title="Kelola Pengiriman & Resi"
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
                {shipments?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{shipments.from} - {shipments.to}</strong> dari{' '}
                            <strong className="text-slate-700">{shipments.total}</strong> pengiriman
                        </p>

                        <div className="flex items-center gap-1">
                            {shipments.links?.map((link, i) => {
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