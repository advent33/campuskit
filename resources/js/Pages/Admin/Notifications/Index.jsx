import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    Bell,
    Send,
    Eye,
    AlertCircle,
    Calendar,
    Search,
    RotateCw,
    Download,
    Plus,
    Pencil,
    Trash2,
    Percent,
    ShoppingCart,
    CreditCard,
    Package,
    Truck,
    Settings,
    CalendarDays,
    Star,
    Ticket,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

const formatDateTime = (dateString) => {
    if (!dateString) return { date: '-', time: '' };
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return { date: '-', time: '' };
    return {
        date: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':'),
    };
};

const TYPE_CONFIG = {
    promo: {
        label: 'Promo',
        icon: Percent,
        iconBg: 'bg-rose-500 text-white',
    },
    pesanan: {
        label: 'Pesanan',
        icon: ShoppingCart,
        iconBg: 'bg-[#0066FE] text-white',
    },
    pembayaran: {
        label: 'Pembayaran',
        icon: CreditCard,
        iconBg: 'bg-indigo-500 text-white',
    },
    stok: {
        label: 'Stok',
        icon: Package,
        iconBg: 'bg-amber-500 text-white',
    },
    pengiriman: {
        label: 'Pengiriman',
        icon: Truck,
        iconBg: 'bg-emerald-500 text-white',
    },
    sistem: {
        label: 'Sistem',
        icon: Settings,
        iconBg: 'bg-purple-500 text-white',
    },
    event: {
        label: 'Event',
        icon: CalendarDays,
        iconBg: 'bg-sky-500 text-white',
    },
    ulasan: {
        label: 'Ulasan',
        icon: Star,
        iconBg: 'bg-amber-400 text-white',
    },
    voucher: {
        label: 'Voucher',
        icon: Ticket,
        iconBg: 'bg-teal-500 text-white',
    },
};

export default function Index({ notifications, stats = {}, filters = {} }) {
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
        nextStatus = status
    ) => {
        setSelectedIds([]);
        router.get(
            '/admin/notifikasi',
            {
                search: String(nextSearch || '').trim() || undefined,
                type: nextType || undefined,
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
            applyFilters(search, type, status);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    const handleResetFilter = () => {
        setSearch('');
        setType('');
        setStatus('');
        applyFilters('', '', '');
    };

    const hasActiveFilters = Boolean(search || type || status);

    const handleDelete = (item) => {
        setConfirmModal({ open: true, type: 'single', item });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        setConfirmModal({ open: true, type: 'bulk', item: null });
    };

    const executeDelete = () => {
        setDeleting(true);
        if (confirmModal.type === 'single' && confirmModal.item) {
            const target = confirmModal.item;
            router.delete(`/admin/notifikasi/${target.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
                    setConfirmModal({ open: false, type: null, item: null });
                },
                onFinish: () => setDeleting(false),
            });
        } else if (confirmModal.type === 'bulk') {
            router.post(
                '/admin/notifikasi/hapus-massal',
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

    const exportParams = new URLSearchParams();
    if (search) exportParams.set('search', search);
    if (type) exportParams.set('type', type);
    if (status) exportParams.set('status', status);
    const exportUrl = `/admin/notifikasi/ekspor${exportParams.toString() ? `?${exportParams.toString()}` : ''}`;

    const kpis = [
        {
            label: 'Total Notifikasi',
            value: new Intl.NumberFormat('id-ID').format(Number(stats?.total ?? 0)),
            trend: '↑ 12%',
            trendColor: 'text-emerald-600',
            icon: Bell,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Terkirim',
            value: new Intl.NumberFormat('id-ID').format(Number(stats?.sent ?? 0)),
            trend: '↑ 15%',
            trendColor: 'text-emerald-600',
            icon: Send,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Dibaca',
            value: new Intl.NumberFormat('id-ID').format(Number(stats?.read ?? 0)),
            trend: '↑ 18%',
            trendColor: 'text-emerald-600',
            icon: Eye,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Gagal Terkirim',
            value: new Intl.NumberFormat('id-ID').format(Number(stats?.failed ?? 0)),
            trend: '↓ 5%',
            trendColor: 'text-red-500',
            icon: AlertCircle,
            iconClass: 'bg-red-50 text-red-500',
        },
    ];

    const itemList = Array.isArray(notifications?.data) ? notifications.data : [];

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
            <Head title="Kelola Notifikasi — CampusKit" />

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
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Notifikasi</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Kelola semua notifikasi yang dikirim ke pelanggan, baik melalui sistem, email, maupun push notification.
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
                        placeholder="Cari judul notifikasi, isi pesan, atau nama pelanggan..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={type}
                        onChange={(e) => {
                            const nextType = e.target.value;
                            setType(nextType);
                            applyFilters(search, nextType, status);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Tipe</option>
                        <option value="promo">Promo</option>
                        <option value="pesanan">Pesanan</option>
                        <option value="pembayaran">Pembayaran</option>
                        <option value="stok">Stok</option>
                        <option value="pengiriman">Pengiriman</option>
                        <option value="sistem">Sistem</option>
                        <option value="event">Event</option>
                        <option value="ulasan">Ulasan</option>
                        <option value="voucher">Voucher</option>
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            const nextStatus = e.target.value;
                            setStatus(nextStatus);
                            applyFilters(search, type, nextStatus);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Status</option>
                        <option value="terkirim">Terkirim</option>
                        <option value="gagal">Gagal</option>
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
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Notifikasi</h2>

                    <div className="flex flex-wrap items-center gap-3">
                        {selectedIds.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                    {selectedIds.length} notifikasi dipilih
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
                            href={exportUrl}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0066FE] text-xs font-bold transition"
                        >
                            <span>Ekspor Data</span>
                            <Download className="w-3.5 h-3.5" />
                        </a>

                        <Link
                            href="/admin/notifikasi/tambah"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Kirim Notifikasi</span>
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
                                <th className="py-3.5 px-3">NO.</th>
                                <th className="py-3.5 px-3 min-w-[160px]">JUDUL NOTIFIKASI</th>
                                <th className="py-3.5 px-3 min-w-[230px]">ISI PESAN</th>
                                <th className="py-3.5 px-3">TIPE</th>
                                <th className="py-3.5 px-3">TARGET</th>
                                <th className="py-3.5 px-3">STATUS</th>
                                <th className="py-3.5 px-3">TANGGAL KIRIM</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-slate-400">
                                        Belum ada riwayat notifikasi ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((item, idx) => {
                                    const dt = formatDateTime(item.created_at);
                                    const typeInfo = TYPE_CONFIG[item.type] || TYPE_CONFIG.sistem;
                                    const TypeIcon = typeInfo.icon;
                                    const isChecked = selectedIds.includes(item.id);
                                    const rowNumber = (notifications?.from ?? 1) + idx;

                                    return (
                                        <tr
                                            key={item.id}
                                            className={`transition ${
                                                isChecked ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                                            }`}
                                        >
                                            <td className="py-4 px-3 w-12">
                                                <div className="flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggleSelectOne(item.id)}
                                                        style={{ boxShadow: 'none', outline: 'none' }}
                                                        className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 font-medium text-slate-600">
                                                {rowNumber}
                                            </td>
                                            <td className="py-4 px-3">
                                                <p className="font-bold text-[#0F172A] leading-snug">
                                                    {item.title}
                                                </p>
                                            </td>
                                            <td className="py-4 px-3 max-w-[260px]">
                                                <p className="text-slate-600 line-clamp-1">
                                                    {item.message}
                                                </p>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <div className="inline-flex items-center gap-2">
                                                    <span
                                                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${typeInfo.iconBg}`}
                                                    >
                                                        <TypeIcon className="w-3.5 h-3.5" />
                                                    </span>
                                                    <span className="font-semibold text-slate-700">
                                                        {typeInfo.label}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                {item.target_type === 'semua_pelanggan' ? (
                                                    <span className="text-slate-700 font-medium">
                                                        Semua Pelanggan
                                                    </span>
                                                ) : (
                                                    <div>
                                                        <span className="block text-slate-700 font-medium">
                                                            Pelanggan Tertentu
                                                        </span>
                                                        {item.user?.name && (
                                                            <span className="text-[11px] text-slate-400">
                                                                {item.user.name}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold border ${
                                                        item.status === 'terkirim'
                                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                            : 'bg-red-50 text-red-500 border-red-200'
                                                    }`}
                                                >
                                                    {item.status === 'terkirim' ? 'Terkirim' : 'Gagal'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-3 text-slate-600 whitespace-nowrap">
                                                <span className="block font-medium">{dt.date}</span>
                                                <span className="text-[11px] text-slate-400">{dt.time}</span>
                                            </td>
                                            <td className="py-4 px-5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/notifikasi/${item.id}`}
                                                        className="p-1.5 rounded-lg text-[#0066FE] hover:bg-blue-50 transition"
                                                        title="Detail Notifikasi"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Link>

                                                    <Link
                                                        href={`/admin/notifikasi/${item.id}/edit`}
                                                        className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                                                        title="Edit Notifikasi"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(item)}
                                                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                                                        title="Hapus Notifikasi"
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
                {notifications?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{notifications.from} - {notifications.to}</strong> dari{' '}
                            <strong className="text-slate-700">{notifications.total}</strong> notifikasi
                        </p>

                        <div className="flex items-center gap-1">
                            {notifications.links?.map((link, i) => {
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
                title={confirmModal.type === 'bulk' ? 'Hapus Notifikasi Terpilih' : 'Hapus Notifikasi'}
                message={
                    confirmModal.type === 'bulk'
                        ? 'Apakah kamu yakin ingin menghapus seluruh notifikasi yang dipilih?'
                        : 'Apakah kamu yakin ingin menghapus notifikasi ini?'
                }
                itemName={
                    confirmModal.type === 'bulk'
                        ? `${selectedIds.length} Notifikasi Dipilih`
                        : confirmModal.item?.title
                }
                processing={deleting}
                onConfirm={executeDelete}
                onClose={() => setConfirmModal({ open: false, type: null, item: null })}
            />
        </AdminLayout>
    );
}