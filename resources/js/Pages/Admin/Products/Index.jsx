import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    Box,
    Tag,
    PauseCircle,
    AlertTriangle,
    Calendar,
    Search,
    Plus,
    Pencil,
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

export default function Index({ products, categories = [], stats = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [categoryId, setCategoryId] = useState(filters.category_id || '');
    const [status, setStatus] = useState(filters.status || '');
    const [selectedIds, setSelectedIds] = useState([]);
    const [confirmModal, setConfirmModal] = useState({ open: false, type: null, item: null });
    const [deleting, setDeleting] = useState(false);

    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const applyFilters = (nextSearch = search, nextCategory = categoryId, nextStatus = status) => {
        setSelectedIds([]);
        router.get(
            '/admin/produk',
            {
                search: nextSearch || undefined,
                category_id: nextCategory || undefined,
                status: nextStatus || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilters(search, categoryId, status);
    };

    const handleDelete = (product) => {
        setConfirmModal({ open: true, type: 'single', item: product });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        setConfirmModal({ open: true, type: 'bulk', item: null });
    };

    const executeDelete = () => {
        setDeleting(true);
        if (confirmModal.type === 'single' && confirmModal.item) {
            const target = confirmModal.item;
            router.delete(`/admin/produk/${target.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
                    setConfirmModal({ open: false, type: null, item: null });
                },
                onFinish: () => setDeleting(false),
            });
        } else if (confirmModal.type === 'bulk') {
            router.post(
                '/admin/produk/hapus-massal',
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
            label: 'Total Produk',
            value: stats.total ?? 0,
            trend: '+ 12%',
            trendColor: 'text-emerald-600',
            icon: Box,
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Produk Aktif',
            value: stats.active ?? 0,
            trend: '+ 10%',
            trendColor: 'text-emerald-600',
            icon: Tag,
            iconClass: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'Produk Nonaktif',
            value: stats.inactive ?? 0,
            trend: '- 3%',
            trendColor: 'text-red-500',
            icon: PauseCircle,
            iconClass: 'bg-red-50 text-red-500',
        },
        {
            label: 'Stok Menipis',
            value: stats.lowStock ?? 0,
            trend: '+ 5%',
            trendColor: 'text-emerald-600',
            icon: AlertTriangle,
            iconClass: 'bg-amber-50 text-amber-500',
        },
    ];

    const itemList = products?.data || [];
    const startNumber = products?.from || 1;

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
            <Head title="Kelola Produk — CampusKit" />

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Produk</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Atur dan kelola seluruh produk yang tersedia di toko CampusKit.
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
                                <span className={`font-bold ${kpi.trendColor}`}>{kpi.trend}</span>{' '}
                                <span className="text-slate-400">dari bulan lalu</span>
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Filter & Action Toolbar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama produk, kode, atau kategori..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </form>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={categoryId}
                        onChange={(e) => {
                            setCategoryId(e.target.value);
                            applyFilters(search, e.target.value, status);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            applyFilters(search, categoryId, e.target.value);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                    >
                        <option value="">Semua Status</option>
                        <option value="aktif">Aktif</option>
                        <option value="stok_menipis">Stok Menipis</option>
                        <option value="nonaktif">Nonaktif</option>
                    </select>

                    <Link
                        href="/admin/produk/tambah"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Produk</span>
                    </Link>
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Produk</h2>
                    {selectedIds.length > 0 && (
                        <div className="flex items-center gap-2.5">
                            <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                {selectedIds.length} produk dipilih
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
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-[11px] font-bold uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
                                <th className="py-3.5 px-4 w-14">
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
                                <th className="py-3.5 px-3">GAMBAR</th>
                                <th className="py-3.5 px-4 min-w-[220px]">NAMA PRODUK</th>
                                <th className="py-3.5 px-4">KATEGORI</th>
                                <th className="py-3.5 px-4">HARGA</th>
                                <th className="py-3.5 px-4">STOK</th>
                                <th className="py-3.5 px-4">STATUS</th>
                                <th className="py-3.5 px-4">TANGGAL INPUT</th>
                                <th className="py-3.5 px-6 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="10" className="py-12 text-center text-slate-400">
                                        Belum ada data produk ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((product, index) => {
                                    const dt = formatDateTime(product.created_at);
                                    const rawSku = product.sku || `CKP${String(product.id).padStart(3, '0')}`;
                                    const skuCode = rawSku.replace(/^#+/, '');
                                    const isInactive = product.status === 'nonaktif';
                                    const isLowStock = !isInactive && Number(product.stock) <= 5;
                                    const showPrelovedTag =
                                        product.condition === 'preloved' &&
                                        !product.name.toLowerCase().includes('preloved');
                                    const isChecked = selectedIds.includes(product.id);

                                    return (
                                        <tr
                                            key={product.id}
                                            className={`transition ${
                                                isChecked ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                                            }`}
                                        >
                                            <td className="py-4 px-4 w-14">
                                                <div className="flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggleSelectOne(product.id)}
                                                        style={{ boxShadow: 'none', outline: 'none' }}
                                                        className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 font-medium text-slate-500">
                                                {startNumber + index}
                                            </td>
                                            <td className="py-4 px-3">
                                                <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/60 overflow-hidden flex items-center justify-center">
                                                    {product.primary_image?.image_path ? (
                                                        <img
                                                            src={product.primary_image.image_path}
                                                            alt={product.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <Package className="w-5 h-5 text-slate-400" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <p className="font-bold text-[#0F172A] leading-snug">
                                                    {product.name}{' '}
                                                    {showPrelovedTag && (
                                                        <span className="text-[11px] font-semibold text-amber-600">
                                                            (Preloved)
                                                        </span>
                                                    )}
                                                </p>
                                                <span className="text-[11px] font-semibold text-[#0066FE]">
                                                    #{skuCode}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-slate-600">
                                                {product.category?.name || '-'}
                                            </td>
                                            <td className="py-4 px-4 font-bold text-[#0F172A] whitespace-nowrap">
                                                {formatRupiah(product.price)}
                                            </td>
                                            <td className="py-4 px-4 font-bold text-slate-700">
                                                {product.stock}
                                            </td>
                                            <td className="py-4 px-4">
                                                {isInactive ? (
                                                    <span className="inline-flex px-3 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-600 border border-red-200">
                                                        Nonaktif
                                                    </span>
                                                ) : isLowStock ? (
                                                    <span className="inline-flex px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 text-center leading-tight">
                                                        Stok Menipis
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                                                        Aktif
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                                                <span className="block font-medium">{dt.date}</span>
                                                <span className="text-[11px] text-slate-400">{dt.time}</span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/produk/${product.id}/edit`}
                                                        className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                                                        title="Edit Produk"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(product)}
                                                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                                                        title="Hapus Produk"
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
                {products?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{products.from} - {products.to}</strong> dari{' '}
                            <strong className="text-slate-700">{products.total}</strong> produk
                        </p>

                        <div className="flex items-center gap-1">
                            {products.links?.map((link, i) => {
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
                title={confirmModal.type === 'bulk' ? 'Hapus Produk Terpilih' : 'Hapus Produk'}
                message={
                    confirmModal.type === 'bulk'
                        ? 'Apakah kamu yakin ingin menghapus seluruh produk yang telah dicentang?'
                        : 'Apakah kamu yakin ingin menghapus produk ini dari daftar katalog?'
                }
                itemName={
                    confirmModal.type === 'bulk'
                        ? `${selectedIds.length} Produk Dipilih`
                        : confirmModal.item?.name
                }
                processing={deleting}
                onConfirm={executeDelete}
                onClose={() => setConfirmModal({ open: false, type: null, item: null })}
            />
        </AdminLayout>
    );
}