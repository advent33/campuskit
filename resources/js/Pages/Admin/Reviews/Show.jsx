import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    ArrowLeft,
    Star,
    Package,
    User,
    Mail,
    Phone,
    Calendar,
    ShieldCheck,
    Save,
    Trash2,
    MessageSquare,
} from 'lucide-react';

const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).replace('.', ':');
};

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

export default function Show({ review }) {
    const user = review?.user || {};
    const product = review?.product || {};
    const avatarUrl = getAvatarUrl(user);
    const productThumb = getImageUrl(product.primary_image?.image_path);
    const statusInfo = reviewStatusConfig[review?.status] || reviewStatusConfig.terverifikasi;

    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, put, processing, errors } = useForm({
        status: review?.status || 'terverifikasi',
        admin_reply: review?.admin_reply || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/admin/ulasan/${review.id}`, {
            preserveScroll: true,
        });
    };

    const executeDelete = () => {
        setDeleting(true);
        router.delete(`/admin/ulasan/${review.id}`, {
            onFinish: () => {
                setDeleting(false);
                setConfirmDelete(false);
            },
        });
    };

    const numRating = Math.max(0, Math.min(5, Number(review?.rating) || 0));

    return (
        <AdminLayout>
            <Head title={`Detail Ulasan #${review?.id} — CampusKit`} />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/ulasan"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#0066FE]">Detail &amp; Moderasi Ulasan</span>
                            <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.badge}`}
                            >
                                {statusInfo.label}
                            </span>
                        </div>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">
                            Ulasan #{review?.id}
                        </h1>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition self-start cursor-pointer"
                >
                    <Trash2 className="w-4 h-4" />
                    <span>Hapus Ulasan</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Kolom Kiri (2 Kolom): Detail Ulasan, Produk & Pelanggan */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Kartu Isi Ulasan */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
                                    <MessageSquare className="w-4 h-4" />
                                </span>
                                <div>
                                    <h2 className="text-sm font-extrabold text-[#0F172A]">Isi Ulasan Pelanggan</h2>
                                    <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                        <Calendar className="w-3 h-3" />
                                        <span>Dikirim pada {formatDateTime(review?.created_at)}</span>
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5 bg-amber-50/70 border border-amber-200/70 px-3 py-1.5 rounded-xl">
                                <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`w-4 h-4 ${
                                                star <= numRating
                                                    ? 'fill-amber-400 text-amber-400'
                                                    : 'text-slate-200 fill-slate-200'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <span className="text-xs font-extrabold text-[#0F172A] ml-1">
                                    {numRating.toFixed(1)} / 5.0
                                </span>
                            </div>
                        </div>

                        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                            {review?.comment || 'Tidak ada komentar tertulis.'}
                        </div>

                        {Array.isArray(review?.photos) && review.photos.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs font-bold text-slate-700">Foto Lampiran Ulasan</p>
                                <div className="flex flex-wrap gap-3">
                                    {review.photos.map((photo, idx) => (
                                        <img
                                            key={idx}
                                            src={getImageUrl(photo)}
                                            alt={`Lampiran ${idx + 1}`}
                                            className="w-20 h-20 rounded-xl object-cover border border-slate-200"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Kartu Info Pelanggan & Produk */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Info Pelanggan */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                                <User className="w-4 h-4 text-[#0066FE]" />
                                <span>Informasi Pelanggan</span>
                            </div>

                            <div className="flex items-center gap-3.5">
                                {avatarUrl ? (
                                    <img
                                        src={avatarUrl}
                                        alt={user.name}
                                        className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                                    />
                                ) : (
                                    <div className="w-12 h-12 rounded-full bg-[#0066FE] text-white text-sm font-bold flex items-center justify-center shrink-0">
                                        {getInitials(user.name)}
                                    </div>
                                )}
                                <div className="min-w-0">
                                    <p className="text-sm font-extrabold text-[#0F172A] truncate">
                                        {user.name || 'Pelanggan'}
                                    </p>
                                    {user.institution && (
                                        <p className="text-[11px] text-slate-500 truncate">
                                            {user.institution}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                                <div className="flex items-center gap-2">
                                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span className="truncate">{user.email || '-'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span>{user.phone || '-'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Info Produk */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                                <Package className="w-4 h-4 text-[#0066FE]" />
                                <span>Produk yang Diulas</span>
                            </div>

                            <div className="flex items-center gap-3.5">
                                <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200/70 overflow-hidden flex items-center justify-center shrink-0">
                                    {productThumb ? (
                                        <img
                                            src={productThumb}
                                            alt={product.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <Package className="w-5 h-5 text-slate-400" />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-extrabold text-[#0F172A] line-clamp-2">
                                        {product.name || 'Produk'}
                                    </p>
                                    <p className="text-[11px] text-slate-400 mt-0.5">
                                        Varian: {review?.variant || 'Varian Standar'}
                                    </p>
                                </div>
                            </div>

                            {product.slug && (
                                <div className="pt-2 border-t border-slate-100">
                                    <Link
                                        href={`/produk/${product.slug}`}
                                        className="text-xs font-bold text-[#0066FE] hover:underline"
                                    >
                                        Lihat Halaman Produk →
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Moderasi & Balasan Admin */}
                <form
                    onSubmit={handleSubmit}
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4"
                >
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                        <ShieldCheck className="w-4 h-4 text-[#0066FE]" />
                        <span>Moderasi Ulasan</span>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Status Tampil Ulasan
                        </label>
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        >
                            <option value="terverifikasi">Terverifikasi (Tampilkan)</option>
                            <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                            <option value="disembunyikan">Disembunyikan</option>
                        </select>
                        {errors.status && (
                            <p className="text-[11px] text-red-600 mt-1">{errors.status}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Balasan Toko / Admin (Opsional)
                        </label>
                        <textarea
                            rows={4}
                            value={data.admin_reply}
                            onChange={(e) => setData('admin_reply', e.target.value)}
                            placeholder="Tulis ucapan terima kasih atau tanggapan resmi toko untuk ulasan ini..."
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        />
                        {errors.admin_reply && (
                            <p className="text-[11px] text-red-600 mt-1">{errors.admin_reply}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs disabled:opacity-60 cursor-pointer"
                    >
                        <Save className="w-4 h-4" />
                        <span>{processing ? 'Menyimpan...' : 'Simpan Moderasi'}</span>
                    </button>
                </form>
            </div>

            <ConfirmModal
                open={confirmDelete}
                title="Hapus Ulasan"
                message="Apakah kamu yakin ingin menghapus ulasan dari pelanggan ini?"
                itemName={`${user.name || 'Pelanggan'} — ${product.name || 'Produk'}`}
                processing={deleting}
                onConfirm={executeDelete}
                onClose={() => !deleting && setConfirmDelete(false)}
            />
        </AdminLayout>
    );
}