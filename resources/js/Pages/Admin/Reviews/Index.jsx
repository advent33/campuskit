import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    Star,
    Calendar,
    Search,
    RotateCw,
    Download,
    Eye,
    CheckCircle2,
    EyeOff,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Package,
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

const avatarColors = [
    'bg-[#0066FE]',
    'bg-purple-600',
    'bg-emerald-500',
    'bg-rose-500',
    'bg-cyan-500',
    'bg-amber-500',
];

const getInitials = (name = '') => {
    const str = String(name || '').trim();
    const parts = str.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return str.slice(0, 2).toUpperCase() || 'PL';
};

const getAvatarUrl = (user) => {
    if (user?.avatar_url) return user.avatar_url;
    if (!user?.avatar) return null;
    if (user.avatar.startsWith('http://') || user.avatar.startsWith('https://')) {
        return user.avatar;
    }
    return `/storage/${user.avatar.replace(/^\/?storage\//, '')}`;
};

const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }
    return `/storage/${path.replace(/^\/?storage\//, '')}`;
};

const reviewStatusConfig = {
    terverifikasi: {
        label: 'Terverifikasi',
        badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    menunggu_verifikasi: {
        label: 'Menunggu Verifikasi',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    disembunyikan: {
        label: 'Disembunyikan',
        badge: 'bg-slate-100 text-slate-600 border-slate-200',
    },
};

const StarRatingDisplay = ({ rating = 5 }) => {
    const num = Math.max(0, Math.min(5, Number(rating) || 0));
    return (
        <div>
            <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                            star <= num ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-200'
                        }`}
                    />
                ))}
            </div>
            <span className="text-[11px] font-bold text-[#0F172A] mt-0.5 block">
                {num.toFixed(1)}
            </span>
        </div>
    );
};

export default function Index({ reviews, products = [], stats = {}, filters = {} }) {
    const safeFilters = filters && !Array.isArray(filters) ? filters : {};

    const [search, setSearch] = useState(
        typeof safeFilters.search === 'string' ? safeFilters.search : ''
    );
    const [productId, setProductId] = useState(
        typeof safeFilters.product_id === 'string' ? safeFilters.product_id : ''
    );
    const [rating, setRating] = useState(
        typeof safeFilters.rating === 'string' ? safeFilters.rating : ''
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
        nextProductId = productId,
        nextRating = rating,
        nextStatus = status
    ) => {
        setSelectedIds([]);
        router.get(
            '/admin/ulasan',
            {
                search: String(nextSearch || '').trim() || undefined,
                product_id: nextProductId || undefined,
                rating: nextRating || undefined,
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
            applyFilters(search, productId, rating, status);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    const handleResetFilter = () => {
        setSearch('');
        setProductId('');
        setRating('');
        setStatus('');
        applyFilters('', '', '', '');
    };

    const hasActiveFilters = Boolean(search || productId || rating || status);

    const handleQuickStatus = (reviewId, nextStatus) => {
        router.put(
            `/admin/ulasan/${reviewId}`,
            { status: nextStatus },
            { preserveScroll: true }
        );
    };

    const handleDelete = (review) => {
        setConfirmModal({ open: true, type: 'single', item: review });
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        setConfirmModal({ open: true, type: 'bulk', item: null });
    };

    const executeDelete = () => {
        setDeleting(true);
        if (confirmModal.type === 'single' && confirmModal.item) {
            const target = confirmModal.item;
            router.delete(`/admin/ulasan/${target.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
                    setConfirmModal({ open: false, type: null, item: null });
                },
                onFinish: () => setDeleting(false),
            });
        } else if (confirmModal.type === 'bulk') {
            router.post(
                '/admin/ulasan/hapus-massal',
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
            label: 'Total Ulasan',
            value: stats?.total ?? 0,
            trend: '↑ 12%',
            trendColor: 'text-emerald-600',
            iconClass: 'bg-blue-50 text-[#0066FE]',
        },
        {
            label: 'Ulasan 5 Bintang',
            value: stats?.fiveStar ?? 0,
            trend: '↑ 18%',
            trendColor: 'text-emerald-600',
            iconClass: 'bg-emerald-50 text-emerald-500',
        },
        {
            label: 'Ulasan 4 Bintang',
            value: stats?.fourStar ?? 0,
            trend: '↑ 8%',
            trendColor: 'text-emerald-600',
            iconClass: 'bg-amber-50 text-amber-500',
        },
        {
            label: 'Ulasan 3 Bintang',
            value: stats?.threeStar ?? 0,
            trend: '↑ 5%',
            trendColor: 'text-emerald-600',
            iconClass: 'bg-orange-50 text-orange-500',
        },
        {
            label: 'Ulasan 1–2 Bintang',
            value: stats?.lowStar ?? 0,
            trend: '↓ 3%',
            trendColor: 'text-red-500',
            iconClass: 'bg-red-50 text-red-500',
        },
    ];

    const itemList = Array.isArray(reviews?.data) ? reviews.data : [];
    const startNumber = reviews?.from || 1;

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
            <Head title="Kelola Ulasan Produk — CampusKit" />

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
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Ulasan Produk</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Kelola dan pantau semua ulasan pelanggan untuk meningkatkan kualitas produk di toko CampusKit.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

            {/* 5 KPI Cards Sejajar & Ringkas */}
            <div className="kpi-five-grid mb-6">
                {kpis.map((kpi) => (
                    <div
                        key={kpi.label}
                        className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs min-w-0"
                    >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.iconClass}`}>
                            <Star className="w-4 h-4 fill-current" />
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
                ))}
            </div>

            {/* Search & Dropdown Otomatis */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama produk, nama pelanggan, atau isi ulasan..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                        value={productId}
                        onChange={(e) => {
                            const nextProd = e.target.value;
                            setProductId(nextProd);
                            applyFilters(search, nextProd, rating, status);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer max-w-[180px]"
                    >
                        <option value="">Semua Produk</option>
                        {products.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={rating}
                        onChange={(e) => {
                            const nextRating = e.target.value;
                            setRating(nextRating);
                            applyFilters(search, productId, nextRating, status);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Rating</option>
                        <option value="5">5 Bintang</option>
                        <option value="4">4 Bintang</option>
                        <option value="3">3 Bintang</option>
                        <option value="1-2">1–2 Bintang</option>
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            const nextStatus = e.target.value;
                            setStatus(nextStatus);
                            applyFilters(search, productId, rating, nextStatus);
                        }}
                        className="pl-3.5 pr-8 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] cursor-pointer"
                    >
                        <option value="">Semua Status</option>
                        <option value="terverifikasi">Terverifikasi</option>
                        <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                        <option value="disembunyikan">Disembunyikan</option>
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
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Ulasan Produk</h2>

                    <div className="flex items-center gap-3">
                        {selectedIds.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#0066FE] bg-blue-50 px-3 py-1 rounded-full">
                                    {selectedIds.length} ulasan dipilih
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
                            href="/admin/ulasan/ekspor"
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
                                <th className="py-3.5 px-3 min-w-[180px]">PELANGGAN</th>
                                <th className="py-3.5 px-3 min-w-[180px]">PRODUK</th>
                                <th className="py-3.5 px-3">RATING</th>
                                <th className="py-3.5 px-3 min-w-[230px]">ULASAN</th>
                                <th className="py-3.5 px-3">TANGGAL</th>
                                <th className="py-3.5 px-3">STATUS</th>
                                <th className="py-3.5 px-5 text-right">AKSI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {itemList.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-slate-400">
                                        Belum ada ulasan produk masuk.
                                    </td>
                                </tr>
                            ) : (
                                itemList.map((review, index) => {
                                    const dt = formatDateTime(review.created_at);
                                    const user = review.user || {};
                                    const product = review.product || {};
                                    const avatarUrl = getAvatarUrl(user);
                                    const thumbUrl = getImageUrl(product.primary_image?.image_path);
                                    const colorClass = avatarColors[(user.id || review.id) % avatarColors.length];
                                    const statusInfo =
                                        reviewStatusConfig[review.status] || reviewStatusConfig.terverifikasi;
                                    const isChecked = selectedIds.includes(review.id);

                                    return (
                                        <tr
                                            key={review.id}
                                            className={`transition ${
                                                isChecked ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                                            }`}
                                        >
                                            <td className="py-4 px-3 w-12">
                                                <div className="flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggleSelectOne(review.id)}
                                                        style={{ boxShadow: 'none', outline: 'none' }}
                                                        className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-4 px-2 font-medium text-slate-500">
                                                {startNumber + index}
                                            </td>
                                            <td className="py-4 px-3">
                                                <div className="flex items-center gap-2.5">
                                                    {avatarUrl ? (
                                                        <img
                                                            src={avatarUrl}
                                                            alt={user.name}
                                                            className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                                                        />
                                                    ) : (
                                                        <div
                                                            className={`w-8 h-8 rounded-full ${colorClass} text-white text-[11px] font-bold flex items-center justify-center shrink-0`}
                                                        >
                                                            {getInitials(user.name)}
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#0F172A] truncate">
                                                            {user.name || 'Pelanggan'}
                                                        </p>
                                                        <p className="text-[11px] text-slate-400 truncate">
                                                            {user.email || '-'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-3">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/70 overflow-hidden flex items-center justify-center shrink-0">
                                                        {thumbUrl ? (
                                                            <img
                                                                src={thumbUrl}
                                                                alt={product.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <Package className="w-4 h-4 text-slate-400" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#0F172A] line-clamp-1">
                                                            {product.name || 'Produk'}
                                                        </p>
                                                        <p className="text-[11px] text-slate-400 truncate">
                                                            {review.variant || 'Varian Standar'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-3 whitespace-nowrap">
                                                <StarRatingDisplay rating={review.rating} />
                                            </td>
                                            <td className="py-4 px-3 text-slate-600 leading-relaxed max-w-[260px]">
                                                <p className="line-clamp-2">{review.comment}</p>
                                            </td>
                                            <td className="py-4 px-3 text-slate-600 whitespace-nowrap">
                                                <span className="block font-medium">{dt.date}</span>
                                                <span className="text-[11px] text-slate-400">{dt.time}</span>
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
                                                        href={`/admin/ulasan/${review.id}`}
                                                        className="p-1.5 rounded-lg text-[#0066FE] hover:bg-blue-50 transition"
                                                        title="Detail & Moderasi Ulasan"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Link>

                                                    {review.status !== 'terverifikasi' ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleQuickStatus(review.id, 'terverifikasi')
                                                            }
                                                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                                                            title="Verifikasi & Tampilkan"
                                                        >
                                                            <CheckCircle2 className="w-4 h-4" />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleQuickStatus(review.id, 'disembunyikan')
                                                            }
                                                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                                                            title="Sembunyikan Ulasan"
                                                        >
                                                            <EyeOff className="w-4 h-4" />
                                                        </button>
                                                    )}

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(review)}
                                                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
                                                        title="Hapus Ulasan"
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
                {reviews?.total > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
                        <p>
                            Menampilkan <strong className="text-slate-700">{reviews.from} - {reviews.to}</strong> dari{' '}
                            <strong className="text-slate-700">{reviews.total}</strong> ulasan
                        </p>

                        <div className="flex items-center gap-1">
                            {reviews.links?.map((link, i) => {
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
                title={confirmModal.type === 'bulk' ? 'Hapus Ulasan Terpilih' : 'Hapus Ulasan'}
                message={
                    confirmModal.type === 'bulk'
                        ? 'Apakah kamu yakin ingin menghapus seluruh ulasan yang dipilih?'
                        : 'Apakah kamu yakin ingin menghapus ulasan dari pelanggan ini?'
                }
                itemName={
                    confirmModal.type === 'bulk'
                        ? `${selectedIds.length} Ulasan Dipilih`
                        : confirmModal.item
                        ? `${confirmModal.item.user?.name || 'Pelanggan'} — ${confirmModal.item.product?.name || 'Produk'}`
                        : ''
                }
                processing={deleting}
                onConfirm={executeDelete}
                onClose={() => setConfirmModal({ open: false, type: null, item: null })}
            />
        </AdminLayout>
    );
}