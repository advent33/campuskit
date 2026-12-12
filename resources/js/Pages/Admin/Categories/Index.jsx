import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    FolderTree,
    Package,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Shirt,
    Backpack,
    BookOpen,
    Laptop,
    GraduationCap,
    LampDesk,
    Dumbbell,
    HeartPulse,
    Headphones,
    Recycle,
} from 'lucide-react';

const ICON_MAP = {
    Shirt,
    Backpack,
    BookOpen,
    Laptop,
    GraduationCap,
    LampDesk,
    Dumbbell,
    HeartPulse,
    Headphones,
    Recycle,
    Package,
    FolderTree,
};

export default function Index({ categories, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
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

    const applyFilters = (nextSearch = search, nextStatus = status) => {
        setSelectedIds([]);
        router.get(
            '/admin/kategori',
            {
                search: nextSearch || undefined,
                status: nextStatus || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters(search, status);
    };

    const handleDelete = (category) => {
        setConfirmModal({ open: true, type: 'single', item: category });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        setConfirmModal({ open: true, type: 'bulk', item: null });
    };

    const executeDelete = () => {
        setDeleting(true);
        if (confirmModal.type === 'single' && confirmModal.item) {
            const target = confirmModal.item;
            router.delete(`/admin/kategori/${target.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
                    setConfirmModal({ open: false, type: null, item: null });
                },
                onFinish: () => setDeleting(false),
            });
        } else if (confirmModal.type === 'bulk') {
            router.post(
                '/admin/kategori/hapus-massal',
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

    const itemList = categories?.data || [];
    const startNumber = categories?.from || 1;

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
            <Head title="Kelola Kategori — CampusKit" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Kategori</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Atur pengelompokan produk untuk memudahkan pencarian mahasiswa di katalog.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

            {/* Toolbar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <form onSubmit={handleSearch} className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama kategori..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </form>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            applyFilters(search, e.target.value);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                    >
                        <option value="">Semua Status</option>
                        <option value="aktif">Aktif</option>
                        <option value="nonaktif">Nonaktif</option>
                    </select>

                    <Link
                        href="/admin/kategori/tambah"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Kategori</span>
                    </Link>
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Kategori</h2>
                    {selectedIds.length > 0 && (
                        <div className="flex items-center gap-2.5">
                            <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                {selectedIds.length} kategori dipilih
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
                                <th className="py-3.5 px-3">NAMA KATEGORI</th>
                                <th className="py-3.5 px-3">SLUG</th>
                                <th className="py-3.5 px-3">JUMLAH PRODUK</th>
                                <th className="py-3.5 px-3">STATUS</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-slate-400">
                                        Belum ada data kategori.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((category, index) => {
                                    const isActive = (category.status || 'aktif') === 'aktif';
                                    const isChecked = selectedIds.includes(category.id);
                                    const CategoryIcon = ICON_MAP[category.icon] || FolderTree;

                                    return (
                                        <tr
                                            key={category.id}
                                            className={`transition ${
                                                isChecked ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                                            }`}
                                        >
                                            <td className="py-4 px-3 w-12">
                                                <div className="flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggleSelectOne(category.id)}
                                                        style={{ boxShadow: 'none', outline: 'none' }}
                                                        className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 px-2 font-medium text-slate-500">
                                                {startNumber + index}
                                            </td>
                                            <td className="py-4 px-3 max-w-[260px]">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FE] flex items-center justify-center shrink-0">
                                                        <CategoryIcon className="w-4 h-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#0F172A] truncate">
                                                            {category.name}
                                                        </p>
                                                        {category.description && (
                                                            <p className="text-[11px] text-slate-400 truncate">
                                                                {category.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 font-mono text-[11px] text-slate-500">
                                                {category.slug}
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                                                    <Package className="w-3.5 h-3.5 text-slate-500" />
                                                    {category.products_count ?? 0} produk
                                                </span>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold border ${
                                                        isActive
                                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                            : 'bg-red-50 text-red-600 border-red-200'
                                                    }`}
                                                >
                                                    {isActive ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/kategori/${category.id}/edit`}
                                                        className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                                                        title="Edit Kategori"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(category)}
                                                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                                                        title="Hapus Kategori"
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

                {/* Pagination */}
                {categories?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{categories.from} - {categories.to}</strong> dari{' '}
                            <strong className="text-slate-700">{categories.total}</strong> kategori
                        </p>

                        <div className="flex items-center gap-1">
                            {categories.links?.map((link, i) => {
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
                title={confirmModal.type === 'bulk' ? 'Hapus Kategori Terpilih' : 'Hapus Kategori'}
                message={
                    confirmModal.type === 'bulk'
                        ? 'Apakah kamu yakin ingin menghapus seluruh kategori yang dipilih?'
                        : 'Apakah kamu yakin ingin menghapus kategori ini?'
                }
                itemName={
                    confirmModal.type === 'bulk'
                        ? `${selectedIds.length} Kategori Dipilih`
                        : confirmModal.item?.name
                }
                processing={deleting}
                onConfirm={executeDelete}
                onClose={() => setConfirmModal({ open: false, type: null, item: null })}
            />
        </AdminLayout>
    );
}