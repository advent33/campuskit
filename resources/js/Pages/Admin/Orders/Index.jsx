import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    ShoppingCart,
    Clock,
    PackageCheck,
    Truck,
    CheckCircle2,
    Calendar,
    Search,
    Filter,
    Download,
    Eye,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Package,
} from 'lucide-react';

const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);

const formatDateTime = (dateString) => {
    if (!dateString) return { date: '-', time: '' };
    const d = new Date(dateString);
    return {
        date: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':'),
    };
};

const orderStatusConfig = {
    menunggu_pembayaran: {
        label: 'Menunggu Pembayaran',
        badge: 'bg-red-50 text-red-600 border-red-200',
    },
    pending: {
        label: 'Menunggu Pembayaran',
        badge: 'bg-red-50 text-red-600 border-red-200',
    },
    diproses: {
        label: 'Diproses',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    processing: {
        label: 'Diproses',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    dikirim: {
        label: 'Dikirim',
        badge: 'bg-sky-50 text-sky-600 border-sky-200',
    },
    shipped: {
        label: 'Dikirim',
        badge: 'bg-sky-50 text-sky-600 border-sky-200',
    },
    selesai: {
        label: 'Selesai',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    completed: {
        label: 'Selesai',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    dibatalkan: {
        label: 'Dibatalkan',
        badge: 'bg-rose-50 text-rose-600 border-rose-200',
    },
};

const paymentStatusConfig = {
    terverifikasi: { label: 'Terverifikasi', color: 'text-emerald-600' },
    verified: { label: 'Terverifikasi', color: 'text-emerald-600' },
    paid: { label: 'Terverifikasi', color: 'text-emerald-600' },
    ditolak: { label: 'Ditolak', color: 'text-red-600' },
    rejected: { label: 'Ditolak', color: 'text-red-600' },
    menunggu: { label: 'Menunggu', color: 'text-amber-600' },
    pending: { label: 'Menunggu', color: 'text-amber-600' },
};

const paymentMethodLabels = {
    transfer_bank: 'Transfer Bank',
    'transfer bank': 'Transfer Bank',
    ewallet: 'E-Wallet',
    'e-wallet': 'E-Wallet',
    qris: 'QRIS',
    cod: 'COD',
};

export default function Index({ orders, stats = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [paymentMethod, setPaymentMethod] = useState(filters.payment_method || '');
    const [status, setStatus] = useState(filters.status || '');
    const [selectedIds, setSelectedIds] = useState([]);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const applyFilters = (
        nextSearch = search,
        nextMethod = paymentMethod,
        nextStatus = status
    ) => {
        setSelectedIds([]);
        router.get(
            '/admin/pesanan',
            {
                search: nextSearch || undefined,
                payment_method: nextMethod || undefined,
                status: nextStatus || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleFilterSubmit = (e) => {
        e.preventDefault();
        applyFilters(search, paymentMethod, status);
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        setConfirmOpen(true);
    };

    const executeBulkDelete = () => {
        setDeleting(true);
        router.post(
            '/admin/pesanan/hapus-massal',
            { ids: selectedIds },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds([]);
                    setConfirmOpen(false);
                },
                onFinish: () => setDeleting(false),
            }
        );
    };

    const kpis = [
        {
            label: 'Total Pesanan',
            value: stats.total ?? 0,
            trend: '+ 12%',
            trendColor: 'text-emerald-600',
            icon: ShoppingCart,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Menunggu Pembayaran',
            value: stats.pendingPayment ?? 0,
            trend: '+ 5%',
            trendColor: 'text-emerald-600',
            icon: Clock,
            iconClass: 'bg-red-50 text-red-500',
        },
        {
            label: 'Diproses',
            value: stats.processing ?? 0,
            trend: '+ 8%',
            trendColor: 'text-emerald-600',
            icon: PackageCheck,
            iconClass: 'bg-amber-50 text-amber-500',
        },
        {
            label: 'Dikirim',
            value: stats.shipped ?? 0,
            trend: '+ 15%',
            trendColor: 'text-emerald-600',
            icon: Truck,
            iconClass: 'bg-sky-50 text-sky-500',
        },
        {
            label: 'Selesai',
            value: stats.completed ?? 0,
            trend: '+ 20%',
            trendColor: 'text-emerald-600',
            icon: CheckCircle2,
            iconClass: 'bg-emerald-50 text-emerald-600',
        },
    ];

    const itemList = orders?.data || [];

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
            <Head title="Kelola Pesanan — CampusKit" />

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
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Pesanan</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Pantau dan kelola semua pesanan pelanggan di toko CampusKit.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

            {/* 5 KPI Cards Sejajar & Kecil */}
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

            {/* Filter Toolbar */}
            <form
                onSubmit={handleFilterSubmit}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
                <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nomor pesanan, nama pelanggan, atau produk..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={paymentMethod}
                        onChange={(e) => {
                            setPaymentMethod(e.target.value);
                            applyFilters(search, e.target.value, status);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                    >
                        <option value="">Semua Metode</option>
                        <option value="transfer_bank">Transfer Bank</option>
                        <option value="ewallet">E-Wallet</option>
                        <option value="qris">QRIS</option>
                        <option value="cod">COD</option>
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            applyFilters(search, paymentMethod, e.target.value);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                    >
                        <option value="">Semua Status</option>
                        <option value="menunggu_pembayaran">Menunggu Pembayaran</option>
                        <option value="diproses">Diproses</option>
                        <option value="dikirim">Dikirim</option>
                        <option value="selesai">Selesai</option>
                        <option value="dibatalkan">Dibatalkan</option>
                    </select>

                    <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                        <Filter className="w-3.5 h-3.5" />
                        <span>Filter</span>
                    </button>
                </div>
            </form>

            {/* Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Pesanan</h2>

                    <div className="flex items-center gap-3">
                        {selectedIds.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                    {selectedIds.length} pesanan dipilih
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
                            href="/admin/pesanan/ekspor"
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
                                <th className="py-3.5 px-3">PELANGGAN</th>
                                <th className="py-3.5 px-3 min-w-[200px]">PRODUK</th>
                                <th className="py-3.5 px-3">TOTAL</th>
                                <th className="py-3.5 px-3">PEMBAYARAN</th>
                                <th className="py-3.5 px-3">PENGIRIMAN</th>
                                <th className="py-3.5 px-3">STATUS</th>
                                <th className="py-3.5 px-3">TANGGAL</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="10" className="py-12 text-center text-slate-400">
                                        Belum ada data pesanan ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((order) => {
                                    const dt = formatDateTime(order.created_at);
                                    const orderNumber = (
                                        order.order_number ||
                                        `CK${String(order.id).padStart(10, '0')}`
                                    ).replace(/^#+/, '');

                                    const customerName =
                                        order.recipient_name || order.user?.name || 'Pelanggan';
                                    const customerEmail = order.user?.email || '-';
                                    const customerPhone =
                                        order.recipient_phone || order.phone || order.user?.phone || '';

                                    const firstItem = order.items?.[0];
                                    const totalItemsCount =
                                        order.items?.reduce((sum, i) => sum + Number(i.quantity || 1), 0) ||
                                        order.items?.length ||
                                        0;
                                    const thumbUrl = firstItem?.product?.primary_image?.image_path;

                                    const rawMethod = (
                                        order.payment_method ||
                                        order.payment?.payment_method ||
                                        order.payment?.method ||
                                        'Transfer Bank'
                                    ).toLowerCase();
                                    const methodLabel =
                                        paymentMethodLabels[rawMethod] ||
                                        order.payment_method ||
                                        order.payment?.payment_method ||
                                        'Transfer Bank';

                                    const rawPayStatus = (
                                        order.payment?.status ||
                                        order.payment_status ||
                                        'menunggu'
                                    ).toLowerCase();
                                    const payStatus =
                                        paymentStatusConfig[rawPayStatus] || paymentStatusConfig.menunggu;

                                    const courier =
                                        order.courier_name ||
                                        order.shipping_courier ||
                                        order.shipping_method ||
                                        '-';
                                    const resi =
                                        order.tracking_number || order.resi_number || '-';

                                    const statusInfo =
                                        orderStatusConfig[order.status] || {
                                            label: order.status || 'Diproses',
                                            badge: 'bg-slate-100 text-slate-600 border-slate-200',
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
                                                #{orderNumber}
                                            </td>
                                            <td className="py-4 px-3">
                                                <p className="font-bold text-[#0F172A] leading-snug">
                                                    {customerName}
                                                </p>
                                                <p className="text-[11px] text-slate-400">{customerEmail}</p>
                                                {customerPhone && (
                                                    <p className="text-[11px] text-slate-400">
                                                        {customerPhone}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="py-4 px-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/60 overflow-hidden flex items-center justify-center shrink-0">
                                                        {thumbUrl ? (
                                                            <img
                                                                src={thumbUrl}
                                                                alt={firstItem?.product_name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <Package className="w-4 h-4 text-slate-400" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#0F172A] leading-snug line-clamp-2">
                                                            {firstItem?.product_name || 'Produk Pesanan'}{' '}
                                                            {firstItem?.product_condition === 'preloved' && (
                                                                <span className="text-[11px] font-semibold text-amber-600">
                                                                    (Preloved)
                                                                </span>
                                                            )}
                                                        </p>
                                                        <span className="text-[11px] text-slate-400">
                                                            {totalItemsCount} item
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 font-extrabold text-[#0F172A] whitespace-nowrap">
                                                {formatRupiah(order.total_amount)}
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <p className="font-bold text-[#0F172A]">{methodLabel}</p>
                                                <span className={`text-[11px] font-bold ${payStatus.color}`}>
                                                    {payStatus.label}
                                                </span>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <p className="font-bold text-[#0F172A]">{courier}</p>
                                                <span className="text-[11px] text-slate-400 block">
                                                    No. Resi:
                                                </span>
                                                <span className="text-[11px] text-slate-500 font-mono">
                                                    {resi}
                                                </span>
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
                                                    title="Detail & Kelola Pesanan"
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
                {orders?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{orders.from} - {orders.to}</strong> dari{' '}
                            <strong className="text-slate-700">{orders.total}</strong> pesanan
                        </p>

                        <div className="flex items-center gap-1">
                            {orders.links?.map((link, i) => {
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

            <ConfirmModal
                open={confirmOpen}
                title="Hapus Pesanan Terpilih"
                message="Apakah kamu yakin ingin menghapus seluruh pesanan yang dipilih?"
                itemName={`${selectedIds.length} Pesanan Dipilih`}
                processing={deleting}
                onConfirm={executeBulkDelete}
                onClose={() => setConfirmOpen(false)}
            />
        </AdminLayout>
    );
}