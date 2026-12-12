import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    User,
    Package,
    Heart,
    Bell,
    MapPin,
    LogOut,
    ChevronRight,
    Calendar,
    Truck,
    Check,
    PackageOpen,
    ExternalLink,
    Headset,
    MessageCircle,
    ArrowLeft,
    Star,
    Copy,
    X,
} from 'lucide-react';

function StaggerItem({ children, index = 0, className = '' }) {
    const [visible, setVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{
                transitionDelay: `${index * 75}ms`,
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`transition-all duration-700 transform ${
                visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-7 scale-[0.97]'
            } ${className}`}
        >
            {children}
        </div>
    );
}

const STATUS_LABEL = {
    belum_dibayar: {
        label: 'Belum Bayar',
        bannerText: 'Pesanan kamu menunggu pembayaran',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        dotClass: 'bg-amber-500',
    },
    menunggu_pembayaran: {
        label: 'Menunggu Pembayaran',
        bannerText: 'Pesanan kamu menunggu pembayaran',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        dotClass: 'bg-amber-500',
    },
    diproses: {
        label: 'Sedang Diproses',
        bannerText: 'Pesanan kamu sedang dikemas',
        badgeClass: 'bg-blue-50 text-[#006BD6] border-blue-200',
        dotClass: 'bg-[#006BD6]',
    },
    dikirim: {
        label: 'Dalam Perjalanan',
        bannerText: 'Pesanan kamu sedang dalam perjalanan',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500',
    },
    selesai: {
        label: 'Pesanan Sampai',
        bannerText: 'Pesanan kamu telah sampai di tujuan',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500',
    },
    dibatalkan: {
        label: 'Dibatalkan',
        bannerText: 'Pesanan ini telah dibatalkan',
        badgeClass: 'bg-red-50 text-red-600 border-red-200',
        dotClass: 'bg-red-500',
    },
};

const RATING_TEMPLATES = {
    5: 'Produk sangat bagus, kualitas sesuai deskripsi, pengemasan rapi, dan pengiriman cepat!',
    4: 'Produk bagus dan sesuai pesanan, kualitas memuaskan dengan pengiriman yang cukup cepat.',
    3: 'Produk cukup baik dan berfungsi sesuai deskripsi, namun masih ada sedikit hal yang bisa ditingkatkan.',
    2: 'Kualitas produk kurang sesuai harapan, semoga ke depannya bisa lebih baik lagi.',
    1: 'Produk tidak sesuai ekspektasi dan kurang memuaskan.',
};

export default function OrderTracking({
    order,
    reviewedProductIds = [],
    userReviews = {},
    orderCount = 0,
    wishlistCount = 0,
    unreadNotificationsCount = 0,
}) {
    const { auth } = usePage().props;
    const [copiedResi, setCopiedResi] = useState(false);
    const [showFullAddress, setShowFullAddress] = useState(false);
    const [reviewTarget, setReviewTarget] = useState(null);

    const totalOrders = Number(auth?.orderCount ?? orderCount ?? 0);
    const totalWishlist = Number(auth?.wishlistCount ?? wishlistCount ?? 0);
    const totalUnreadNotif = Number(auth?.unreadNotifCount ?? unreadNotificationsCount ?? 0);

    const reviewForm = useForm({
        product_id: '',
        order_id: order.id,
        rating: 5,
        comment: '',
    });

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const formatDateTime = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatDateOnly = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const createdDate = new Date(order.created_at);
    const estimatedArrival = new Date(createdDate.getTime() + 3 * 24 * 60 * 60 * 1000);

    const getActiveStepIndex = () => {
        if (['belum_dibayar', 'menunggu_pembayaran'].includes(order.status)) return 0;
        if (order.status === 'diproses') return 3;
        if (order.status === 'dikirim') return 4;
        if (order.status === 'selesai') return 6;
        return 0;
    };

    const activeStepIndex = getActiveStepIndex();
    const trackingMap = {};
    (order.trackings || []).forEach((t) => {
        trackingMap[t.stage] = t;
    });

    const steps = [
        {
            key: 'pesanan_dibuat',
            title: 'Pesanan Dibuat',
            desc: trackingMap.pesanan_dibuat?.description || 'Pesanan kamu telah berhasil dibuat.',
            time: formatDateTime(trackingMap.pesanan_dibuat?.tracked_at || order.created_at),
        },
        {
            key: 'pembayaran_dikonfirmasi',
            title: 'Pembayaran Dikonfirmasi',
            desc:
                trackingMap.pembayaran_dikonfirmasi?.description ||
                'Pembayaran kamu sudah terkonfirmasi.',
            time:
                activeStepIndex >= 1
                    ? formatDateTime(
                          trackingMap.pembayaran_dikonfirmasi?.tracked_at ||
                              order.payment?.updated_at ||
                              order.created_at
                      )
                    : '',
        },
        {
            key: 'diproses',
            title: 'Diproses',
            desc: trackingMap.diproses?.description || 'Pesanan sedang diproses di gudang.',
            time:
                activeStepIndex >= 2
                    ? formatDateTime(trackingMap.diproses?.tracked_at || order.updated_at)
                    : '',
        },
        {
            key: 'dikemas',
            title: 'Dikemas',
            desc: trackingMap.dikemas?.description || 'Pesanan telah dikemas dengan aman.',
            time:
                activeStepIndex >= 3
                    ? formatDateTime(trackingMap.dikemas?.tracked_at || order.updated_at)
                    : '',
        },
        {
            key: 'dikirim',
            title: 'Dikirim',
            desc: trackingMap.dikirim?.description || 'Pesanan sudah dikirim oleh kurir.',
            time:
                activeStepIndex >= 4
                    ? formatDateTime(trackingMap.dikirim?.tracked_at || order.updated_at)
                    : '',
        },
        {
            key: 'dalam_perjalanan',
            title: 'Dalam Perjalanan',
            desc:
                trackingMap.dalam_perjalanan?.description ||
                'Pesanan dalam perjalanan menuju alamat kamu.',
            time:
                activeStepIndex >= 5
                    ? formatDateTime(trackingMap.dalam_perjalanan?.tracked_at || order.updated_at)
                    : '',
        },
        {
            key: 'sampai',
            title: 'Sampai',
            desc:
                order.status === 'selesai'
                    ? 'Paket telah diterima oleh pembeli.'
                    : 'Pesanan akan segera tiba di tujuan.',
            time:
                order.status === 'selesai'
                    ? formatDateTime(trackingMap.sampai?.tracked_at || order.updated_at)
                    : `Estimasi ${formatDateOnly(estimatedArrival)}`,
        },
    ];

    const statusInfo = STATUS_LABEL[order.status] || STATUS_LABEL.diproses;
    const courierName = order.courier || 'CampusKit Express';
    const resiNumber = order.tracking_number || `CK-${order.order_number.slice(-6)}`;

    const handleCopyResi = () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(resiNumber);
        }
        setCopiedResi(true);
        setTimeout(() => setCopiedResi(false), 2000);
    };

    const getCourierTrackingUrl = () => {
        const lower = courierName.toLowerCase();
        if (lower.includes('j&t')) return 'https://jet.co.id/track';
        if (lower.includes('jne')) return 'https://www.jne.co.id/id/tracking/trace';
        if (lower.includes('sicepat')) return 'https://www.sicepat.com/checkAwb';
        if (lower.includes('anteraja')) return 'https://anteraja.id/tracking';
        return `https://www.google.com/search?q=cek+resi+${encodeURIComponent(
            courierName + ' ' + resiNumber
        )}`;
    };

    const openReviewModal = (item) => {
        const existing = userReviews?.[item.product_id] || null;
        const initialRating = existing ? Number(existing.rating) : 5;
        setReviewTarget(item);
        reviewForm.clearErrors();
        reviewForm.setData({
            product_id: item.product_id,
            order_id: order.id,
            rating: initialRating,
            comment: existing ? existing.comment : RATING_TEMPLATES[initialRating],
        });
    };

    const handleSelectStar = (star) => {
        const currentComment = (reviewForm.data.comment || '').trim();
        const isPresetOrEmpty =
            !currentComment || Object.values(RATING_TEMPLATES).includes(currentComment);

        reviewForm.setData({
            ...reviewForm.data,
            rating: star,
            comment: isPresetOrEmpty ? RATING_TEMPLATES[star] : reviewForm.data.comment,
        });
    };

    const submitReview = (e) => {
        e.preventDefault();
        reviewForm.post('/ulasan', {
            preserveScroll: true,
            onSuccess: () => {
                setReviewTarget(null);
                reviewForm.reset();
            },
        });
    };

    const firstItem = order.items?.[0];
    const hasReviewedFirst = firstItem
        ? reviewedProductIds.includes(Number(firstItem.product_id))
        : false;

    return (
        <MainLayout>
            <Head title={`Lacak Pesanan ${order.order_number} — CampusKit`} />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/profil" className="hover:text-[#006BD6] transition">
                        Profil
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <Link href="/pesanan-saya" className="hover:text-[#006BD6] transition">
                        Pesanan Saya
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#006BD6]">Lacak Pesanan</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Sidebar Akun */}
                    <StaggerItem index={0} className="lg:col-span-3">
                        <aside className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-5">
                            <div className="flex items-center gap-3 pb-4 border-b border-[#E2E8F0]">
                                <div className="w-11 h-11 rounded-full bg-[#006BD6] text-white font-bold text-sm flex items-center justify-center shrink-0">
                                    {auth?.user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-extrabold text-[#334155] truncate">
                                        {auth?.user?.name}
                                    </p>
                                    <p className="text-xs text-[#64748B] truncate">
                                        {auth?.user?.email}
                                    </p>
                                </div>
                            </div>

                            <nav className="space-y-1 text-xs font-semibold">
                                <Link
                                    href="/profil"
                                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[#334155] hover:bg-[#F5F8FC] transition"
                                >
                                    <User className="w-4 h-4" />
                                    <span>Profil Saya</span>
                                </Link>
                                <Link
                                    href="/pesanan-saya"
                                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F5F8FC] text-[#006BD6] border border-[#E2E8F0]"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Package className="w-4 h-4" />
                                        <span>Pesanan Saya</span>
                                    </span>
                                    {totalOrders > 0 && (
                                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                                            {totalOrders}
                                        </span>
                                    )}
                                </Link>
                                <Link
                                    href="/wishlist"
                                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[#334155] hover:bg-[#F5F8FC] transition"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Heart className="w-4 h-4" />
                                        <span>Wishlist</span>
                                    </span>
                                    {totalWishlist > 0 && (
                                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                                            {totalWishlist}
                                        </span>
                                    )}
                                </Link>
                                <Link
                                    href="/notifikasi"
                                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[#334155] hover:bg-[#F5F8FC] transition"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Bell className="w-4 h-4" />
                                        <span>Notifikasi</span>
                                    </span>
                                    {totalUnreadNotif > 0 && (
                                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                                            {totalUnreadNotif}
                                        </span>
                                    )}
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => router.post('/logout')}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-red-600 hover:bg-red-50 transition cursor-pointer"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Logout</span>
                                </button>
                            </nav>
                        </aside>
                    </StaggerItem>

                    {/* Area Konten Utama Pelacakan */}
                    <div className="lg:col-span-9 space-y-5">
                        {/* 1. Banner Header Nomor Pesanan */}
                        <StaggerItem index={1}>
                            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#EBF3FE] via-[#DCEAFE] to-[#CFE2FC] border border-[#E2E8F0] p-6 sm:p-8">
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                                    <div className="space-y-2.5">
                                        <p className="text-xs font-semibold text-[#64748B]">
                                            No. Pesanan
                                        </p>
                                        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2E59] tracking-tight">
                                            {order.order_number}
                                        </h1>
                                        <p className="text-xs text-[#64748B]">
                                            Dipesan pada: {formatDateTime(order.created_at)}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 pt-2">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${statusInfo.badgeClass}`}
                                            >
                                                <span
                                                    className={`w-2 h-2 rounded-full ${statusInfo.dotClass}`}
                                                />
                                                <span>{statusInfo.label}</span>
                                            </span>

                                            {order.status !== 'dibatalkan' && (
                                                <span className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                                                    <span>Estimasi tiba:</span>
                                                    <Calendar className="w-3.5 h-3.5 text-[#006BD6]" />
                                                    <strong className="text-[#0C2E59]">
                                                        {formatDateOnly(estimatedArrival)}
                                                    </strong>
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-start md:items-end gap-3">
                                        <span className="px-3.5 py-1 rounded-full bg-white text-[#006BD6] text-xs font-bold -rotate-2 shadow-2xs">
                                            {statusInfo.bannerText}
                                        </span>
                                        <div className="w-16 h-16 rounded-2xl bg-[#006BD6] text-white flex items-center justify-center shadow-sm">
                                            <Truck className="w-8 h-8" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </StaggerItem>

                        {/* 2. Grid Status Pengiriman (Kiri) & Data Pengiriman + Butuh Bantuan (Kanan) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            <StaggerItem index={2} className="lg:col-span-7">
                                <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-7">
                                    <h2 className="text-base font-extrabold text-[#0C2E59] mb-6">
                                        Status Pengiriman
                                    </h2>

                                    <div className="relative space-y-6">
                                        {steps.map((step, idx) => {
                                            const isCompleted =
                                                order.status !== 'dibatalkan' &&
                                                idx < activeStepIndex;
                                            const isCurrent =
                                                order.status !== 'dibatalkan' &&
                                                idx === activeStepIndex;
                                            const isLast = idx === steps.length - 1;

                                            return (
                                                <div
                                                    key={step.key}
                                                    className="relative flex items-start gap-4"
                                                >
                                                    {!isLast && (
                                                        <span
                                                            className={`absolute left-3.5 top-7 w-0.5 h-[calc(100%+10px)] ${
                                                                isCompleted
                                                                    ? 'bg-emerald-500'
                                                                    : 'bg-slate-200'
                                                            }`}
                                                        />
                                                    )}

                                                    <div
                                                        className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition ${
                                                            isCompleted
                                                                ? 'bg-emerald-500 text-white'
                                                                : isCurrent
                                                                ? 'bg-[#006BD6] text-white ring-4 ring-blue-100'
                                                                : 'bg-slate-100 border border-slate-200 text-slate-400'
                                                        }`}
                                                    >
                                                        {isCompleted ? (
                                                            <Check className="w-4 h-4 stroke-[2.5]" />
                                                        ) : isCurrent ? (
                                                            <Truck className="w-3.5 h-3.5" />
                                                        ) : (
                                                            <Package className="w-3.5 h-3.5" />
                                                        )}
                                                    </div>

                                                    <div className="flex-1 flex flex-wrap items-start justify-between gap-2 min-w-0">
                                                        <div>
                                                            <p
                                                                className={`text-xs font-extrabold ${
                                                                    isCurrent
                                                                        ? 'text-[#006BD6]'
                                                                        : isCompleted
                                                                        ? 'text-[#0C2E59]'
                                                                        : 'text-slate-400'
                                                                }`}
                                                            >
                                                                {step.title}
                                                            </p>
                                                            <p
                                                                className={`text-[11px] mt-0.5 ${
                                                                    isCompleted || isCurrent
                                                                        ? 'text-[#64748B]'
                                                                        : 'text-slate-400'
                                                                }`}
                                                            >
                                                                {step.desc}
                                                            </p>
                                                        </div>

                                                        {step.time && (
                                                            <span
                                                                className={`text-[11px] font-semibold whitespace-nowrap ${
                                                                    isCurrent
                                                                        ? 'text-[#006BD6]'
                                                                        : 'text-[#64748B]'
                                                                }`}
                                                            >
                                                                {step.time}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </StaggerItem>

                            {/* Kolom Kanan: Data Pengiriman & Kartu Butuh Bantuan */}
                            <div className="lg:col-span-5 space-y-5">
                                <StaggerItem index={3}>
                                    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4">
                                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#006BD6] uppercase tracking-wider">
                                            <Truck className="w-4 h-4" />
                                            <span>Data Pengiriman</span>
                                        </div>

                                        <div className="space-y-1">
                                            <p className="text-[11px] text-[#64748B]">Kurir</p>
                                            <div className="flex items-center gap-2">
                                                <span className="px-2.5 py-0.5 rounded bg-[#006BD6] text-white text-[11px] font-extrabold">
                                                    {courierName}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <p className="text-[11px] text-[#64748B]">Nomor Resi</p>
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-sm font-extrabold text-[#0C2E59] font-mono">
                                                    {resiNumber}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={handleCopyResi}
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#006BD6] hover:underline cursor-pointer"
                                                >
                                                    {copiedResi ? (
                                                        <>
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                            <span className="text-emerald-600">
                                                                Tersalin
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="w-3.5 h-3.5" />
                                                            <span>Salin</span>
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        <a
                                            href={getCourierTrackingUrl()}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="w-full py-2.5 px-4 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                                        >
                                            <span>Lacak di Website Kurir</span>
                                            <ExternalLink className="w-3.5 h-3.5" />
                                        </a>

                                        <div className="pt-3 border-t border-slate-100 space-y-1.5">
                                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0C2E59]">
                                                <MapPin className="w-3.5 h-3.5 text-[#006BD6]" />
                                                <span>Alamat Pengiriman</span>
                                            </div>
                                            <p
                                                className={`text-xs text-[#64748B] leading-relaxed ${
                                                    showFullAddress ? '' : 'line-clamp-2'
                                                }`}
                                            >
                                                {order.shipping_address}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => setShowFullAddress(!showFullAddress)}
                                                className="text-[11px] font-bold text-[#006BD6] hover:underline cursor-pointer"
                                            >
                                                {showFullAddress ? 'Sembunyikan' : 'Lihat Detail'}
                                            </button>
                                        </div>
                                    </div>
                                </StaggerItem>

                                {/* Kartu Butuh Bantuan */}
                                <StaggerItem index={4}>
                                    <div className="rounded-3xl bg-[#EBF3FE] border border-blue-200 p-6 space-y-4">
                                        <div className="flex items-start gap-3.5">
                                            <div className="w-11 h-11 rounded-2xl bg-[#006BD6] text-white flex items-center justify-center shrink-0">
                                                <Headset className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-extrabold text-[#006BD6]">
                                                    Butuh Bantuan?
                                                </h3>
                                                <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                                                    Jika ada kendala pada pengiriman pesanan, silakan
                                                    hubungi layanan customer service kami.
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            href="/kontak"
                                            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-[#006BD6] text-xs font-bold flex items-center justify-center gap-1.5 transition"
                                        >
                                            <MessageCircle className="w-4 h-4" />
                                            <span>Hubungi CS</span>
                                        </Link>
                                    </div>
                                </StaggerItem>
                            </div>
                        </div>

                        {/* 3. Detail Produk */}
                        <StaggerItem index={0}>
                            <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4">
                                <h2 className="text-base font-extrabold text-[#0C2E59]">
                                    Detail Produk
                                </h2>

                                <div className="divide-y divide-slate-100">
                                    {order.items?.map((item) => (
                                        <div
                                            key={item.id}
                                            className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                                        >
                                            <div className="flex items-center gap-3.5 min-w-0">
                                                <div className="w-16 h-16 rounded-2xl bg-[#F5F8FC] border border-[#E2E8F0] flex items-center justify-center p-2 shrink-0">
                                                    {item.product?.primary_image ? (
                                                        <img
                                                            src={
                                                                item.product.primary_image
                                                                    .image_path
                                                            }
                                                            alt={item.product_name}
                                                            className="w-full h-full object-contain"
                                                        />
                                                    ) : (
                                                        <PackageOpen className="w-7 h-7 text-[#006BD6]" />
                                                    )}
                                                </div>

                                                <div className="min-w-0 space-y-0.5">
                                                    <p className="text-sm font-extrabold text-[#0C2E59] truncate">
                                                        {item.product_name}
                                                    </p>
                                                    {item.variant && (
                                                        <p className="text-xs text-[#64748B]">
                                                            Varian: {item.variant}
                                                        </p>
                                                    )}
                                                    <p className="text-xs text-[#64748B]">
                                                        Qty: {item.quantity}
                                                    </p>
                                                </div>
                                            </div>

                                            <p className="text-sm font-extrabold text-[#006BD6] shrink-0">
                                                {formatRupiah(
                                                    item.subtotal || item.price * item.quantity
                                                )}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </StaggerItem>

                        {/* 4. Rincian Pembayaran */}
                        <StaggerItem index={1}>
                            <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-3">
                                <h2 className="text-base font-extrabold text-[#0C2E59]">
                                    Rincian Pembayaran
                                </h2>

                                <div className="space-y-2 text-xs">
                                    <div className="flex items-center justify-between text-[#64748B]">
                                        <span>Subtotal Produk</span>
                                        <span className="font-semibold text-[#334155]">
                                            {formatRupiah(order.subtotal)}
                                        </span>
                                    </div>

                                    {Number(order.discount_amount) > 0 && (
                                        <div className="flex items-center justify-between text-emerald-600">
                                            <span>Diskon / Voucher</span>
                                            <span className="font-semibold">
                                                - {formatRupiah(order.discount_amount)}
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between text-[#64748B]">
                                        <span>Ongkir</span>
                                        <span className="font-semibold text-[#334155]">
                                            {formatRupiah(order.shipping_cost)}
                                        </span>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-sm font-extrabold text-[#0C2E59]">
                                        Total Pembayaran
                                    </span>
                                    <span className="text-lg font-extrabold text-[#006BD6]">
                                        {formatRupiah(order.total_amount)}
                                    </span>
                                </div>
                            </div>
                        </StaggerItem>

                        {/* 5. Bar Tombol Bawah (Kembali & Beri Ulasan di kanan) */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <Link
                                href="/pesanan-saya"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#006BD6] text-xs font-bold text-[#006BD6] transition"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span>Kembali ke Pesanan Saya</span>
                            </Link>

                            {order.status === 'selesai' && firstItem && (
                                <button
                                    type="button"
                                    onClick={() => openReviewModal(firstItem)}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-bold transition cursor-pointer"
                                >
                                    <Star className="w-4 h-4" />
                                    <span>
                                        {hasReviewedFirst ? 'Edit Ulasan' : 'Beri Ulasan'}
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Beri / Edit Ulasan */}
            {reviewTarget && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-[#E2E8F0] max-w-md w-full p-6 space-y-4 shadow-xl">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-extrabold text-[#0C2E59]">
                                {reviewedProductIds.includes(Number(reviewTarget.product_id))
                                    ? 'Edit Ulasan Produk'
                                    : 'Beri Ulasan Produk'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setReviewTarget(null)}
                                className="text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {order.items?.length > 1 ? (
                            <div>
                                <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                    Pilih Produk yang Diulas
                                </label>
                                <select
                                    value={reviewTarget.product_id}
                                    onChange={(e) => {
                                        const chosen = order.items.find(
                                            (i) => Number(i.product_id) === Number(e.target.value)
                                        );
                                        if (chosen) openReviewModal(chosen);
                                    }}
                                    className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#334155] focus:outline-none focus:border-[#006BD6]"
                                >
                                    {order.items.map((item) => (
                                        <option key={item.id} value={item.product_id}>
                                            {item.product_name}
                                            {item.variant ? ` (${item.variant})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <div className="p-3 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0]">
                                <p className="text-xs font-bold text-[#334155]">
                                    {reviewTarget.product_name}
                                </p>
                                {reviewTarget.variant && (
                                    <p className="text-[11px] text-[#64748B] mt-0.5">
                                        Varian: {reviewTarget.variant}
                                    </p>
                                )}
                            </div>
                        )}

                        <form onSubmit={submitReview} className="space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-[#334155] mb-1.5">
                                    Rating Kualitas Produk ({reviewForm.data.rating}/5)
                                </label>
                                <div className="flex items-center gap-1.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => handleSelectStar(star)}
                                            className="p-1 cursor-pointer transition-transform hover:scale-110"
                                        >
                                            <Star
                                                className={`w-7 h-7 ${
                                                    star <= reviewForm.data.rating
                                                        ? 'fill-[#FBBF24] text-[#FBBF24]'
                                                        : 'text-[#CBD5E1]'
                                                }`}
                                            />
                                        </button>
                                    ))}
                                </div>
                                {reviewForm.errors.rating && (
                                    <p className="text-red-600 text-[11px] mt-1">
                                        {reviewForm.errors.rating}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block font-semibold text-[#334155] mb-1.5">
                                    Tulis Ulasan Kamu
                                </label>
                                <textarea
                                    required
                                    rows={4}
                                    value={reviewForm.data.comment}
                                    onChange={(e) => reviewForm.setData('comment', e.target.value)}
                                    placeholder="Bagikan pengalamanmu tentang kualitas dan pengiriman produk ini..."
                                    className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                                />
                                {reviewForm.errors.comment && (
                                    <p className="text-red-600 text-[11px] mt-1">
                                        {reviewForm.errors.comment}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setReviewTarget(null)}
                                    className="px-4 py-2 rounded-xl border border-[#E2E8F0] text-[#64748B] font-semibold cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={reviewForm.processing}
                                    className="px-5 py-2 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] disabled:bg-[#94A3B8] text-white font-semibold cursor-pointer"
                                >
                                    {reviewForm.processing ? 'Menyimpan...' : 'Simpan Ulasan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </MainLayout>
    );
}