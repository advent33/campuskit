import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    Tag,
    Ticket,
    Users,
    Clock,
    Calendar,
    Search,
    RotateCw,
    Plus,
    Pencil,
    Trash2,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

const formatRupiah = (amount) => {
    const num = Number(amount);
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number.isFinite(num) ? num : 0);
};

const formatDateShort = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const typeBadgeConfig = {
    promo: {
        label: 'Promo',
        badge: 'bg-blue-50 text-[#0066FE] border-blue-200',
    },
    voucher: {
        label: 'Voucher',
        badge: 'bg-purple-50 text-purple-600 border-purple-200',
    },
    flash_sale: {
        label: 'Flash Sale',
        badge: 'bg-rose-50 text-rose-600 border-rose-200',
    },
};

const getPromoBadgeBox = (promo) => {
    if (promo.type === 'flash_sale') {
        return {
            bg: 'bg-red-600',
            top: 'FLASH',
            bottom: 'SALE',
        };
    }
    if (promo.discount_type === 'gratis_ongkir') {
        return {
            bg: 'bg-[#0066FE]',
            top: 'GRATIS',
            bottom: 'ONGKIR',
        };
    }
    if (promo.discount_type === 'persen') {
        return {
            bg: 'bg-[#092C56]',
            top: 'DISKON',
            bottom: `${Math.round(Number(promo.discount_value || 0))}%`,
        };
    }
    const val = Number(promo.discount_value || 0);
    const shortVal = val >= 1000 ? `${Math.round(val / 1000)}K` : val;
    return {
        bg: promo.type === 'voucher' ? 'bg-emerald-500' : 'bg-amber-500',
        top: promo.type === 'voucher' ? 'VOUCHER' : 'DISKON',
        bottom: String(shortVal),
    };
};

export default function Index({ promos, stats = {}, filters = {} }) {
    const safeFilters = filters && !Array.isArray(filters) ? filters : {};

    const [search, setSearch] = useState(
        typeof safeFilters.search === 'string' ? safeFilters.search : ''
    );
    const [type, setType] = useState(
        typeof safeFilters.type === 'string' ? safeFilters.type : ''
    );
    const [status, setStatus] = useState(
        typeof safeFilters.status === 'string' ? safeFilters.status : ''
    );
    const [period, setPeriod] = useState(
        typeof safeFilters.period === 'string' ? safeFilters.period : ''
    );
    const [selectedIds, setSelectedIds] = useState([]);
    const [confirmModal, setConfirmModal] = useState({ open: false, type: null, item: null });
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
        nextType = type,
        nextStatus = status,
        nextPeriod = period
    ) => {
        setSelectedIds([]);
        router.get(
            '/admin/promo',
            {
                search: String(nextSearch || '').trim() || undefined,
                type: nextType || undefined,
                status: nextStatus || undefined,
                period: nextPeriod || undefined,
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
            applyFilters(search, type, status, period);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    const handleResetFilter = () => {
        setSearch('');
        setType('');
        setStatus('');
        setPeriod('');
        applyFilters('', '', '', '');
    };

    const hasActiveFilters = Boolean(search || type || status || period);

    const handleDelete = (promo) => {
        setConfirmModal({ open: true, type: 'single', item: promo });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        setConfirmModal({ open: true, type: 'bulk', item: null });
    };

    const executeDelete = () => {
        setDeleting(true);
        if (confirmModal.type === 'single' && confirmModal.item) {
            const target = confirmModal.item;
            router.delete(`/admin/promo/${target.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
                    setConfirmModal({ open: false, type: null, item: null });
                },
                onFinish: () => setDeleting(false),
            });
        } else if (confirmModal.type === 'bulk') {
            router.post(
                '/admin/promo/hapus-massal',
                { ids: selectedIds },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setSelectedIds([]);
                        setConfirmModal({ open: false, type: null, item: null });
                    },
                    onFinish: () => setDeleting(false),
                }
            );
        }
    };

    const kpis = [
        {
            label: 'Total Promo',
            value: stats?.totalPromo ?? 0,
            trend: '↑ 20%',
            trendColor: 'text-emerald-600',
            icon: Tag,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Total Voucher',
            value: stats?.totalVoucher ?? 0,
            trend: '↑ 12%',
            trendColor: 'text-emerald-600',
            icon: Ticket,
            iconClass: 'bg-emerald-50 text-emerald-500',
        },
        {
            label: 'Voucher Terpakai',
            value: stats?.voucherUsed ?? 0,
            trend: '↑ 25%',
            trendColor: 'text-emerald-600',
            icon: Users,
            iconClass: 'bg-amber-50 text-amber-500',
        },
        {
            label: 'Voucher Kadaluarsa',
            value: stats?.voucherExpired ?? 0,
            trend: '↓ 50%',
            trendColor: 'text-red-500',
            icon: Clock,
            iconClass: 'bg-red-50 text-red-500',
        },
    ];

    const itemList = Array.isArray(promos?.data) ? promos.data : [];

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

    const getStatusBadge = (promo) => {
        const isExpired = promo.end_date && new Date(promo.end_date) < new Date();
        if (isExpired) {
            return {
                label: 'Kadaluarsa',
                badge: 'bg-slate-100 text-slate-500 border-slate-200',
            };
        }
        if (promo.status === 'aktif') {
            return {
                label: 'Aktif',
                badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
            };
        }
        return {
            label: 'Nonaktif',
            badge: 'bg-red-50 text-red-600 border-red-200',
        };
    };

    return (
        <AdminLayout>
            <Head title="Kelola Promo & Voucher — CampusKit" />

            <style>{`
                .kpi-four-grid {
                    display: grid;
                    grid-template-columns: repeat(1, minmax(0, 1fr));
                    gap: 0.875rem;
                }
                @media (min-width: 640px) {
                    .kpi-four-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }
                @media (min-width: 1024px) {
                    .kpi-four-grid {
                        grid-template-columns: repeat(4, minmax(0, 1fr));
                    }
                }
            `}</style>

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Promo &amp; Voucher</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Kelola promo dan voucher untuk meningkatkan penjualan di toko CampusKit.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

            {/* 4 KPI Cards Sejajar */}
            <div className="kpi-four-grid mb-6">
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
                        placeholder="Cari kode promo, nama promo, atau deskripsi..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={type}
                        onChange={(e) => {
                            const nextType = e.target.value;
                            setType(nextType);
                            applyFilters(search, nextType, status, period);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Tipe</option>
                        <option value="promo">Promo</option>
                        <option value="voucher">Voucher</option>
                        <option value="flash_sale">Flash Sale</option>
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            const nextStatus = e.target.value;
                            setStatus(nextStatus);
                            applyFilters(search, type, nextStatus, period);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Status</option>
                        <option value="aktif">Aktif</option>
                        <option value="nonaktif">Nonaktif</option>
                        <option value="kadaluarsa">Kadaluarsa</option>
                    </select>

                    <select
                        value={period}
                        onChange={(e) => {
                            const nextPeriod = e.target.value;
                            setPeriod(nextPeriod);
                            applyFilters(search, type, status, nextPeriod);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Periode</option>
                        <option value="berjalan">Sedang Berjalan</option>
                        <option value="akan_datang">Akan Datang</option>
                        <option value="berakhir">Sudah Berakhir</option>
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
                <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Promo &amp; Voucher</h2>

                    <div className="flex items-center gap-3">
                        {selectedIds.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                    {selectedIds.length} item dipilih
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

                        <Link
                            href="/admin/promo/tambah"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Tambah Promo / Voucher</span>
                        </Link>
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
                                <th className="py-3.5 px-3 min-w-[230px]">NAMA PROMO / VOUCHER</th>
                                <th className="py-3.5 px-3">TIPE</th>
                                <th className="py-3.5 px-3">KODE</th>
                                <th className="py-3.5 px-3">DISKON</th>
                                <th className="py-3.5 px-3">MIN. BELANJA</th>
                                <th className="py-3.5 px-3">PERIODE</th>
                                <th className="py-3.5 px-3">STATUS</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-slate-400">
                                        Belum ada promo atau voucher dibuat.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((promo) => {
                                    const badgeBox = getPromoBadgeBox(promo);
                                    const typeInfo = typeBadgeConfig[promo.type] || typeBadgeConfig.voucher;
                                    const statusInfo = getStatusBadge(promo);
                                    const isChecked = selectedIds.includes(promo.id);

                                    let discountLabel = 'Gratis Ongkir';
                                    if (promo.discount_type === 'persen') {
                                        discountLabel = `${Math.round(Number(promo.discount_value || 0))}%`;
                                    } else if (promo.discount_type === 'nominal') {
                                        discountLabel = formatRupiah(promo.discount_value);
                                    }

                                    return (
                                        <tr
                                            key={promo.id}
                                            className={`transition ${
                                                isChecked ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                                            }`}
                                        >
                                            <td className="py-4 px-3 w-12">
                                                <div className="flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggleSelectOne(promo.id)}
                                                        style={{ boxShadow: 'none', outline: 'none' }}
                                                        className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 px-3">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`w-11 h-11 rounded-xl ${badgeBox.bg} text-white flex flex-col items-center justify-center shrink-0 px-1 text-center leading-tight`}
                                                    >
                                                        <span className="text-[7px] font-bold tracking-wider opacity-90">
                                                            {badgeBox.top}
                                                        </span>
                                                        <span className="text-[11px] font-extrabold mt-0.5">
                                                            {badgeBox.bottom}
                                                        </span>
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#0F172A] truncate">
                                                            {promo.name}
                                                        </p>
                                                        <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                                                            {promo.description ||
                                                                (promo.quota
                                                                    ? `Terpakai ${promo.used_count}/${promo.quota}`
                                                                    : `Terpakai ${promo.used_count}x`)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold border ${typeInfo.badge}`}
                                                >
                                                    {typeInfo.label}
                                                </span>
                                            </td>
                                            <td className="py-4 px-3 font-mono font-extrabold text-[#0F172A] whitespace-nowrap">
                                                {promo.code}
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span className="block text-[10px] text-slate-400">Diskon</span>
                                                <span className="font-extrabold text-[#0F172A]">
                                                    {discountLabel}
                                                </span>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span className="block text-[10px] text-slate-400">
                                                    Min. Belanja
                                                </span>
                                                <span className="font-semibold text-slate-700">
                                                    {formatRupiah(promo.min_purchase)}
                                                </span>
                                            </td>
                                            <td className="py-4 px-3 text-[11px] text-slate-600 whitespace-nowrap leading-snug">
                                                <span className="block font-medium">
                                                    {formatDateShort(promo.start_date)} –
                                                </span>
                                                <span className="text-slate-500">
                                                    {formatDateShort(promo.end_date)}
                                                </span>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold border ${statusInfo.badge}`}
                                                >
                                                    {statusInfo.label}
                                                </span>
                                            </td>
                                            <td className="py-4 px-5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/promo/${promo.id}/edit`}
                                                        className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                                                        title="Edit Promo / Voucher"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(promo)}
                                                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                                                        title="Hapus Promo / Voucher"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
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
                {promos?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{promos.from} - {promos.to}</strong> dari{' '}
                            <strong className="text-slate-700">{promos.total}</strong> data
                        </p>

                        <div className="flex items-center gap-1">
                            {promos.links?.map((link, i) => {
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
                open={confirmModal.open}
                title={confirmModal.type === 'bulk' ? 'Hapus Promo / Voucher Terpilih' : 'Hapus Promo / Voucher'}
                message={
                    confirmModal.type === 'bulk'
                        ? 'Apakah kamu yakin ingin menghapus seluruh promo/voucher yang dipilih?'
                        : 'Apakah kamu yakin ingin menghapus promo/voucher ini?'
                }
                itemName={
                    confirmModal.type === 'bulk'
                        ? `${selectedIds.length} Item Dipilih`
                        : confirmModal.item
                        ? `${confirmModal.item.name} (${confirmModal.item.code})`
                        : ''
                }
                processing={deleting}
                onConfirm={executeDelete}
                onClose={() => setConfirmModal({ open: false, type: null, item: null })}
            />
        </AdminLayout>
    );
}