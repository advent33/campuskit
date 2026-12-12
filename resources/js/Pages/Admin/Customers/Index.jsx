import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    Users,
    ShoppingBag,
    UserPlus,
    Star,
    Calendar,
    Search,
    RotateCw,
    Download,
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

const formatDateTime = (dateString) => {
    if (!dateString) return { date: '-', time: '' };
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return { date: '-', time: '' };
    return {
        date: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':'),
    };
};

const avatarColors = [
    'bg-[#0066FE]',
    'bg-purple-600',
    'bg-emerald-500',
    'bg-rose-500',
    'bg-cyan-500',
    'bg-amber-500',
    'bg-indigo-500',
    'bg-teal-500',
];

const getInitials = (name = '') => {
    const str = String(name || '').trim();
    const parts = str.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return str.slice(0, 2).toUpperCase() || 'PL';
};

const getAvatarUrl = (customer) => {
    if (customer?.avatar_url) return customer.avatar_url;
    if (!customer?.avatar) return null;
    if (customer.avatar.startsWith('http://') || customer.avatar.startsWith('https://')) {
        return customer.avatar;
    }
    return `/storage/${customer.avatar.replace(/^\/?storage\//, '')}`;
};

const statusConfig = {
    aktif: {
        label: 'Aktif',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    pending: {
        label: 'Pending',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    nonaktif: {
        label: 'Nonaktif',
        badge: 'bg-red-50 text-red-600 border-red-200',
    },
};

export default function Index({ customers, stats = {}, filters = {} }) {
    const safeFilters = filters && !Array.isArray(filters) ? filters : {};

    const [search, setSearch] = useState(
        typeof safeFilters.search === 'string' ? safeFilters.search : ''
    );
    const [status, setStatus] = useState(
        typeof safeFilters.status === 'string' ? safeFilters.status : ''
    );
    const [sort, setSort] = useState(
        typeof safeFilters.sort === 'string' && safeFilters.sort ? safeFilters.sort : 'latest'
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
        nextStatus = status,
        nextSort = sort
    ) => {
        setSelectedIds([]);
        router.get(
            '/admin/pelanggan',
            {
                search: String(nextSearch || '').trim() || undefined,
                status: nextStatus || undefined,
                sort: nextSort !== 'latest' ? nextSort : undefined,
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
            applyFilters(search, status, sort);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    const handleResetFilter = () => {
        setSearch('');
        setStatus('');
        setSort('latest');
        applyFilters('', '', 'latest');
    };

    const hasActiveFilters = Boolean(search || status || sort !== 'latest');

    const handleDelete = (customer) => {
        setConfirmModal({ open: true, type: 'single', item: customer });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        setConfirmModal({ open: true, type: 'bulk', item: null });
    };

    const executeDelete = () => {
        setDeleting(true);
        if (confirmModal.type === 'single' && confirmModal.item) {
            const target = confirmModal.item;
            router.delete(`/admin/pelanggan/${target.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
                    setConfirmModal({ open: false, type: null, item: null });
                },
                onFinish: () => setDeleting(false),
            });
        } else if (confirmModal.type === 'bulk') {
            router.post(
                '/admin/pelanggan/hapus-massal',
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
            label: 'Total Pelanggan',
            value: stats?.total ?? 0,
            trend: '↑ 12%',
            trendColor: 'text-emerald-600',
            icon: Users,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Pelanggan Aktif',
            value: stats?.active ?? 0,
            trend: '↑ 10%',
            trendColor: 'text-emerald-600',
            icon: ShoppingBag,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Pelanggan Baru',
            value: stats?.newCustomers ?? 0,
            trend: '↑ 24%',
            trendColor: 'text-emerald-600',
            icon: UserPlus,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Total Pembelanjaan',
            value: formatRupiah(stats?.totalSpending ?? 0),
            trend: '↑ 18%',
            trendColor: 'text-emerald-600',
            icon: Star,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
    ];

    const itemList = Array.isArray(customers?.data) ? customers.data : [];
    const startNumber = customers?.from || 1;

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
            <Head title="Kelola Pelanggan — CampusKit" />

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

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Pelanggan</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Daftar dan kelola semua pelanggan yang terdaftar di toko CampusKit.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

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
                            <p className="text-xl font-extrabold text-[#0F172A] mt-0.5 leading-tight truncate">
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

            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama, email, atau nomor telepon..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={status}
                        onChange={(e) => {
                            const nextStatus = e.target.value;
                            setStatus(nextStatus);
                            applyFilters(search, nextStatus, sort);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Status</option>
                        <option value="aktif">Aktif</option>
                        <option value="pending">Pending</option>
                        <option value="nonaktif">Nonaktif</option>
                    </select>

                    <select
                        value={sort}
                        onChange={(e) => {
                            const nextSort = e.target.value;
                            setSort(nextSort);
                            applyFilters(search, status, nextSort);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="latest">Urutkan: Terbaru</option>
                        <option value="oldest">Urutkan: Terlama</option>
                        <option value="highest_spent">Belanja Tertinggi</option>
                        <option value="most_orders">Pesanan Terbanyak</option>
                        <option value="name_asc">Nama A–Z</option>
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

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Pelanggan</h2>

                    <div className="flex items-center gap-3">
                        {selectedIds.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                    {selectedIds.length} pelanggan dipilih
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
                            href="/admin/pelanggan/ekspor"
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
                                <th className="py-3.5 px-2 w-12">NO.</th>
                                <th className="py-3.5 px-3 min-w-[200px]">NAMA PELANGGAN</th>
                                <th className="py-3.5 px-3">EMAIL</th>
                                <th className="py-3.5 px-3">NO. HP</th>
                                <th className="py-3.5 px-3 text-center">JUMLAH PESANAN</th>
                                <th className="py-3.5 px-3">TOTAL BELANJA</th>
                                <th className="py-3.5 px-3">STATUS</th>
                                <th className="py-3.5 px-3">TANGGAL BERGABUNG</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="10" className="py-12 text-center text-slate-400">
                                        Belum ada data pelanggan terdaftar.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((customer, index) => {
                                    const dt = formatDateTime(customer.created_at);
                                    const colorClass = avatarColors[(customer.id || 0) % avatarColors.length];
                                    const statusInfo = statusConfig[customer.status] || statusConfig.aktif;
                                    const isChecked = selectedIds.includes(customer.id);
                                    const avatarUrl = getAvatarUrl(customer);

                                    return (
                                        <tr
                                            key={customer.id}
                                            className={`transition ${
                                                isChecked ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                                            }`}
                                        >
                                            <td className="py-4 px-3 w-12">
                                                <div className="flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggleSelectOne(customer.id)}
                                                        style={{ boxShadow: 'none', outline: 'none' }}
                                                        className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 px-2 font-medium text-slate-500">
                                                {startNumber + index}
                                            </td>
                                            <td className="py-4 px-3">
                                                <div className="flex items-center gap-3">
                                                    {avatarUrl ? (
                                                        <img
                                                            src={avatarUrl}
                                                            alt={customer.name}
                                                            className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                                                        />
                                                    ) : (
                                                        <div
                                                            className={`w-8 h-8 rounded-full ${colorClass} text-white text-[11px] font-bold flex items-center justify-center shrink-0`}
                                                        >
                                                            {getInitials(customer.name)}
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#0F172A] truncate">
                                                            {customer.name}
                                                        </p>
                                                        {customer.institution && (
                                                            <p className="text-[11px] text-slate-400 truncate">
                                                                {customer.institution}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 text-slate-500 whitespace-nowrap">
                                                {customer.email}
                                            </td>
                                            <td className="py-4 px-3 text-slate-600 whitespace-nowrap">
                                                {customer.phone || '-'}
                                            </td>
                                            <td className="py-4 px-3 text-center font-bold text-[#0F172A]">
                                                {customer.orders_count ?? 0}
                                            </td>
                                            <td className="py-4 px-3 font-extrabold text-[#0F172A] whitespace-nowrap">
                                                {formatRupiah(customer.total_spent ?? 0)}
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
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/pelanggan/${customer.id}/edit`}
                                                        className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                                                        title="Edit Pelanggan"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(customer)}
                                                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                                                        title="Hapus Pelanggan"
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

                {customers?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{customers.from} - {customers.to}</strong> dari{' '}
                            <strong className="text-slate-700">{customers.total}</strong> pelanggan
                        </p>

                        <div className="flex items-center gap-1">
                            {customers.links?.map((link, i) => {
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
                title={confirmModal.type === 'bulk' ? 'Hapus Pelanggan Terpilih' : 'Hapus Akun Pelanggan'}
                message={
                    confirmModal.type === 'bulk'
                        ? 'Apakah kamu yakin ingin menghapus seluruh akun pelanggan yang dipilih?'
                        : 'Apakah kamu yakin ingin menghapus akun pelanggan ini?'
                }
                itemName={
                    confirmModal.type === 'bulk'
                        ? `${selectedIds.length} Pelanggan Dipilih`
                        : confirmModal.item?.name
                }
                processing={deleting}
                onConfirm={executeDelete}
                onClose={() => setConfirmModal({ open: false, type: null, item: null })}
            />
        </AdminLayout>
    );
}