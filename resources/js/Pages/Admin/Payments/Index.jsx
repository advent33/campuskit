import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    CreditCard,
    CheckCircle2,
    XCircle,
    Clock,
    RotateCcw,
    Calendar,
    Search,
    RotateCw,
    Download,
    Eye,
    MoreVertical,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Building2,
    Wallet,
    QrCode,
    Banknote,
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

const statusBadges = {
    menunggu_verifikasi: {
        label: 'Menunggu Verifikasi',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    terverifikasi: {
        label: 'Terverifikasi',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    ditolak: {
        label: 'Ditolak',
        badge: 'bg-red-50 text-red-600 border-red-200',
    },
    kedaluwarsa: {
        label: 'Kedaluwarsa',
        badge: 'bg-slate-100 text-slate-600 border-slate-200',
    },
    refund: {
        label: 'Refund',
        badge: 'bg-purple-50 text-purple-600 border-purple-200',
    },
};

const renderChannelBadge = (method, channel) => {
    const ch = (channel || method || '').toUpperCase();

    if (ch.includes('BCA')) {
        return (
            <span className="w-8 h-6 rounded-md bg-blue-50 text-[#0066FE] border border-blue-100 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                BCA
            </span>
        );
    }
    if (ch.includes('BRI')) {
        return (
            <span className="w-8 h-6 rounded-md bg-[#00529C] text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                BRI
            </span>
        );
    }
    if (ch.includes('BNI')) {
        return (
            <span className="w-8 h-6 rounded-md bg-orange-500 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                BNI
            </span>
        );
    }
    if (ch.includes('MANDIRI')) {
        return (
            <span className="w-8 h-6 rounded-md bg-amber-500 text-white text-[9px] font-extrabold flex items-center justify-center shrink-0">
                MDR
            </span>
        );
    }
    if (ch.includes('GOPAY')) {
        return (
            <span className="w-6 h-6 rounded-full bg-sky-500 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                G
            </span>
        );
    }
    if (ch.includes('OVO')) {
        return (
            <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-[9px] font-extrabold flex items-center justify-center shrink-0">
                OVO
            </span>
        );
    }
    if (ch.includes('DANA')) {
        return (
            <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                D
            </span>
        );
    }
    if (ch.includes('SHOPEE')) {
        return (
            <span className="w-6 h-6 rounded-md bg-orange-500 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                S
            </span>
        );
    }
    if (ch.includes('LINKAJA')) {
        return (
            <span className="w-6 h-6 rounded-md bg-red-600 text-white text-[9px] font-extrabold flex items-center justify-center shrink-0">
                LA
            </span>
        );
    }
    if (ch.includes('QRIS')) {
        return (
            <span className="w-6 h-6 rounded-md bg-slate-900 text-white flex items-center justify-center shrink-0">
                <QrCode className="w-3.5 h-3.5" />
            </span>
        );
    }
    if (ch.includes('COD')) {
        return (
            <span className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Banknote className="w-3.5 h-3.5" />
            </span>
        );
    }
    if (method?.toLowerCase().includes('wallet')) {
        return (
            <span className="w-6 h-6 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Wallet className="w-3.5 h-3.5" />
            </span>
        );
    }

    return (
        <span className="w-6 h-6 rounded-md bg-blue-50 text-[#0066FE] flex items-center justify-center shrink-0">
            <Building2 className="w-3.5 h-3.5" />
        </span>
    );
};

export default function Index({ payments, stats = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [paymentMethod, setPaymentMethod] = useState(filters.payment_method || '');
    const [status, setStatus] = useState(filters.status || '');
    const [selectedIds, setSelectedIds] = useState([]);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const isFirstRender = useRef(true);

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
            '/admin/pembayaran',
            {
                search: nextSearch.trim() || undefined,
                payment_method: nextMethod || undefined,
                status: nextStatus || undefined,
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
            applyFilters(search, paymentMethod, status);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    const handleResetFilter = () => {
        setSearch('');
        setPaymentMethod('');
        setStatus('');
        applyFilters('', '', '');
    };

    const hasActiveFilters = Boolean(search || paymentMethod || status);

    const handleQuickStatus = (paymentId, nextStatus) => {
        setOpenMenuId(null);
        router.put(
            `/admin/pembayaran/${paymentId}`,
            { status: nextStatus },
            { preserveScroll: true }
        );
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        setConfirmOpen(true);
    };

    const executeBulkDelete = () => {
        setDeleting(true);
        router.post(
            '/admin/pembayaran/hapus-massal',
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
            label: 'Menunggu Verifikasi',
            value: stats.pending ?? 0,
            trend: '↓ 30%',
            trendColor: 'text-emerald-600',
            icon: CreditCard,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Terverifikasi',
            value: stats.verified ?? 0,
            trend: '↑ 12%',
            trendColor: 'text-emerald-600',
            icon: CheckCircle2,
            iconClass: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'Ditolak',
            value: stats.rejected ?? 0,
            trend: '↑ 50%',
            trendColor: 'text-red-500',
            icon: XCircle,
            iconClass: 'bg-red-50 text-red-500',
        },
        {
            label: 'Kedaluwarsa',
            value: stats.expired ?? 0,
            trend: '↓ 20%',
            trendColor: 'text-emerald-600',
            icon: Clock,
            iconClass: 'bg-indigo-50 text-indigo-500',
        },
        {
            label: 'Refund',
            value: stats.refund ?? 0,
            trend: '↓ 60%',
            trendColor: 'text-emerald-600',
            icon: RotateCcw,
            iconClass: 'bg-sky-50 text-sky-500',
        },
    ];

    const itemList = payments?.data || [];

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
            <Head title="Kelola Pembayaran — CampusKit" />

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
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Pembayaran</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Pantau dan kelola semua transaksi pembayaran pelanggan di toko CampusKit.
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

            {/* Filter Toolbar Otomatis (Tanpa Tombol Filter) */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nomor transaksi, pesanan, atau nama pelanggan..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={paymentMethod}
                        onChange={(e) => {
                            const nextMethod = e.target.value;
                            setPaymentMethod(nextMethod);
                            applyFilters(search, nextMethod, status);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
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
                            const nextStatus = e.target.value;
                            setStatus(nextStatus);
                            applyFilters(search, paymentMethod, nextStatus);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Status</option>
                        <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                        <option value="terverifikasi">Terverifikasi</option>
                        <option value="ditolak">Ditolak</option>
                        <option value="kedaluwarsa">Kedaluwarsa</option>
                        <option value="refund">Refund</option>
                    </select>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilter}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition cursor-pointer"
                            title="Reset Filter"
                        >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Reset</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-visible">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Pembayaran</h2>

                    <div className="flex items-center gap-3">
                        {selectedIds.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                    {selectedIds.length} transaksi dipilih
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
                            href="/admin/pembayaran/ekspor"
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
                                <th className="py-3.5 px-3">NO. TRANSAKSI</th>
                                <th className="py-3.5 px-3">PESANAN</th>
                                <th className="py-3.5 px-3">PELANGGAN</th>
                                <th className="py-3.5 px-3">METODE PEMBAYARAN</th>
                                <th className="py-3.5 px-3">JUMLAH</th>
                                <th className="py-3.5 px-3">STATUS</th>
                                <th className="py-3.5 px-3">TANGGAL</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-slate-400">
                                        Tidak ada data transaksi pembayaran yang sesuai filter.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((payment) => {
                                    const dt = formatDateTime(payment.paid_at || payment.created_at);
                                    const trxNo = (
                                        payment.transaction_number ||
                                        `TRX${String(payment.id).padStart(10, '0')}`
                                    ).replace(/^#+/, '');

                                    const orderNo = (
                                        payment.order?.order_number ||
                                        `KC${String(payment.order_id).padStart(10, '0')}`
                                    ).replace(/^#+/, '');

                                    const customerName =
                                        payment.order?.recipient_name ||
                                        payment.order?.user?.name ||
                                        'Pelanggan';
                                    const customerEmail = payment.order?.user?.email || '-';
                                    const customerPhone =
                                        payment.order?.recipient_phone ||
                                        payment.order?.user?.phone ||
                                        '';

                                    const statusInfo =
                                        statusBadges[payment.status] || statusBadges.menunggu_verifikasi;
                                    const isChecked = selectedIds.includes(payment.id);

                                    return (
                                        <tr
                                            key={payment.id}
                                            className={`transition ${
                                                isChecked ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                                            }`}
                                        >
                                            <td className="py-4 px-3 w-12">
                                                <div className="flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggleSelectOne(payment.id)}
                                                        style={{ boxShadow: 'none', outline: 'none' }}
                                                        className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 font-bold text-[#0066FE] whitespace-nowrap">
                                                <Link
                                                    href={`/admin/pembayaran/${payment.id}`}
                                                    className="hover:underline"
                                                >
                                                    #{trxNo}
                                                </Link>
                                            </td>
                                            <td className="py-4 px-3 font-semibold text-slate-500 whitespace-nowrap">
                                                {payment.order_id ? (
                                                    <Link
                                                        href={`/admin/pesanan/${payment.order_id}`}
                                                        className="hover:text-[#0066FE] transition"
                                                    >
                                                        #{orderNo}
                                                    </Link>
                                                ) : (
                                                    `#${orderNo}`
                                                )}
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
                                                <div className="flex items-center gap-2.5">
                                                    {renderChannelBadge(
                                                        payment.payment_method,
                                                        payment.payment_channel
                                                    )}
                                                    <div>
                                                        <p className="font-bold text-[#0F172A] leading-tight">
                                                            {payment.payment_channel || payment.payment_method}
                                                        </p>
                                                        {payment.payment_channel &&
                                                            payment.payment_channel !== payment.payment_method && (
                                                                <span className="text-[11px] text-slate-400">
                                                                    {payment.payment_method}
                                                                </span>
                                                            )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 font-extrabold text-[#0F172A] whitespace-nowrap">
                                                {formatRupiah(payment.amount)}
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
                                            <td className="py-4 px-5 text-right whitespace-nowrap relative">
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/pembayaran/${payment.id}`}
                                                        className="p-1.5 rounded-lg text-[#0066FE] hover:bg-blue-50 transition"
                                                        title="Detail & Verifikasi Pembayaran"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Link>

                                                    <div className="relative">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setOpenMenuId(
                                                                    openMenuId === payment.id ? null : payment.id
                                                                )
                                                            }
                                                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                                                            title="Aksi Cepat"
                                                        >
                                                            <MoreVertical className="w-4 h-4" />
                                                        </button>

                                                        {openMenuId === payment.id && (
                                                            <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-30 text-left">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleQuickStatus(payment.id, 'terverifikasi')
                                                                    }
                                                                    className="w-full px-3.5 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 flex items-center gap-2 cursor-pointer"
                                                                >
                                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                                    <span>Verifikasi Lunas</span>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleQuickStatus(payment.id, 'ditolak')
                                                                    }
                                                                    className="w-full px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                                                                >
                                                                    <XCircle className="w-3.5 h-3.5" />
                                                                    <span>Tolak Pembayaran</span>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleQuickStatus(payment.id, 'refund')
                                                                    }
                                                                    className="w-full px-3.5 py-2 text-xs font-semibold text-purple-600 hover:bg-purple-50 flex items-center gap-2 cursor-pointer"
                                                                >
                                                                    <RotateCcw className="w-3.5 h-3.5" />
                                                                    <span>Tandai Refund</span>
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                {payments?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{payments.from} - {payments.to}</strong> dari{' '}
                            <strong className="text-slate-700">{payments.total}</strong> pembayaran
                        </p>

                        <div className="flex items-center gap-1">
                            {payments.links?.map((link, i) => {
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
                title="Hapus Transaksi Pembayaran"
                message="Apakah kamu yakin ingin menghapus seluruh transaksi pembayaran yang dipilih?"
                itemName={`${selectedIds.length} Transaksi Dipilih`}
                processing={deleting}
                onConfirm={executeBulkDelete}
                onClose={() => setConfirmOpen(false)}
            />
        </AdminLayout>
    );
}