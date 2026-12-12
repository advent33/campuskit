import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import AccountSidebar from '@/Components/AccountSidebar';
import {
    ChevronLeft,
    ChevronRight,
    PackageOpen,
    Truck,
    CheckCircle2,
    Star,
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

const STATUS_BADGE = {
    belum_dibayar: {
        label: 'Belum Bayar',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    menunggu_pembayaran: {
        label: 'Menunggu Pembayaran',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    diproses: {
        label: 'Sedang Diproses',
        className: 'bg-blue-50 text-[#006BD6] border-blue-200',
    },
    dikirim: {
        label: 'Dalam Pengiriman',
        className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    selesai: {
        label: 'Selesai',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    dibatalkan: {
        label: 'Dibatalkan',
        className: 'bg-red-50 text-red-600 border-red-200',
    },
};

export default function Orders({
    orders = { data: [] },
    totalAllOrders = 0,
    activeStatus = 'semua',
    reviewedProductIds = [],
    userReviews = {},
    wishlistCount = 0,
    unreadNotificationsCount = 0,
}) {
    const { auth } = usePage().props;
    const [reviewTarget, setReviewTarget] = useState(null);

    const orderList = Array.isArray(orders) ? orders : orders?.data || [];

    const totalOrders = Number(
        auth?.orderCount ?? totalAllOrders ?? orders?.total ?? orderList.length ?? 0
    );

    const reviewForm = useForm({
        product_id: '',
        order_id: '',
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

    const tabs = [
        { id: 'semua', label: 'Semua' },
        { id: 'belum_dibayar', label: 'Belum Bayar' },
        { id: 'diproses', label: 'Diproses' },
        { id: 'dikirim', label: 'Dikirim' },
        { id: 'selesai', label: 'Selesai' },
        { id: 'dibatalkan', label: 'Dibatalkan' },
    ];

    const handlePageVisit = (url) => {
        if (!url) return;
        router.visit(url, { preserveState: true, preserveScroll: false });
    };

    const openReviewModal = (orderId, item) => {
        const existing = userReviews?.[item.product_id] || null;
        setReviewTarget(item);
        reviewForm.clearErrors();
        reviewForm.setData({
            product_id: item.product_id,
            order_id: orderId,
            rating: existing ? Number(existing.rating) : 5,
            comment: existing ? existing.comment : '',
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

    return (
        <MainLayout>
            <Head title="Pesanan Saya - CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155]">Pesanan Saya</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <StaggerItem index={0} className="lg:col-span-3">
                        <AccountSidebar
                            activeMenu="orders"
                            orderCount={totalOrders}
                            wishlistCount={wishlistCount}
                            unreadNotificationsCount={unreadNotificationsCount}
                        />
                    </StaggerItem>

                    <div className="lg:col-span-9 space-y-5">
                        <StaggerItem index={1}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-2 flex overflow-x-auto gap-1.5">
                                {tabs.map((tab) => (
                                    <Link
                                        key={tab.id}
                                        href={
                                            tab.id === 'semua'
                                                ? '/pesanan-saya'
                                                : `/pesanan-saya?status=${tab.id}`
                                        }
                                        preserveScroll
                                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                                            activeStatus === tab.id
                                                ? 'bg-[#006BD6] text-white'
                                                : 'text-[#64748B] hover:bg-[#F5F8FC] hover:text-[#334155]'
                                        }`}
                                    >
                                        {tab.label}
                                    </Link>
                                ))}
                            </div>
                        </StaggerItem>

                        {orderList.length === 0 ? (
                            <StaggerItem index={2}>
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-14 text-center space-y-3">
                                    <PackageOpen className="w-10 h-10 text-[#94A3B8] mx-auto" />
                                    <h3 className="text-base font-extrabold text-[#334155]">
                                        Belum Ada Pesanan
                                    </h3>
                                    <p className="text-xs text-[#64748B]">
                                        Pesanan dengan status ini belum ditemukan.
                                    </p>
                                    <Link
                                        href="/katalog"
                                        className="inline-block px-5 py-2.5 rounded-xl bg-[#006BD6] text-white text-xs font-semibold"
                                    >
                                        Mulai Belanja
                                    </Link>
                                </div>
                            </StaggerItem>
                        ) : (
                            <div className="space-y-4">
                                {orderList.map((order, idx) => {
                                    const badge =
                                        STATUS_BADGE[order.status] || STATUS_BADGE.diproses;
                                    const isUnpaid = [
                                        'belum_dibayar',
                                        'menunggu_pembayaran',
                                    ].includes(order.status);

                                    return (
                                        <StaggerItem key={order.id} index={idx}>
                                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
                                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                                                    <div className="flex items-center gap-3 text-xs">
                                                        <span className="font-extrabold text-[#0C2E59]">
                                                            {order.order_number}
                                                        </span>
                                                        {order.tracking_number && (
                                                            <span className="px-2.5 py-0.5 rounded bg-[#F5F8FC] border border-[#E2E8F0] text-[#64748B] font-mono text-[11px]">
                                                                Resi: {order.tracking_number}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span
                                                        className={`px-3 py-1 rounded-full border text-[11px] font-bold ${badge.className}`}
                                                    >
                                                        {badge.label}
                                                    </span>
                                                </div>

                                                <div className="divide-y divide-[#E2E8F0]">
                                                    {order.items?.map((item) => {
                                                        const alreadyReviewed =
                                                            reviewedProductIds.includes(
                                                                Number(item.product_id)
                                                            );
                                                        const existingRev =
                                                            userReviews?.[item.product_id];

                                                        return (
                                                            <div
                                                                key={item.id}
                                                                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                                                            >
                                                                <div className="flex items-center gap-3 min-w-0">
                                                                    <div className="w-14 h-14 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] flex items-center justify-center p-1.5 shrink-0">
                                                                        {item.product
                                                                            ?.primary_image ? (
                                                                            <img
                                                                                src={
                                                                                    item.product
                                                                                        .primary_image
                                                                                        .image_path
                                                                                }
                                                                                alt={
                                                                                    item.product_name
                                                                                }
                                                                                className="w-full h-full object-contain"
                                                                            />
                                                                        ) : (
                                                                            <PackageOpen className="w-6 h-6 text-[#006BD6]" />
                                                                        )}
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        {item.product?.slug ? (
                                                                            <Link
                                                                                href={`/produk/${item.product.slug}`}
                                                                                className="text-xs font-bold text-[#334155] hover:text-[#006BD6] truncate block transition"
                                                                            >
                                                                                {item.product_name}
                                                                            </Link>
                                                                        ) : (
                                                                            <p className="text-xs font-bold text-[#334155] truncate">
                                                                                {item.product_name}
                                                                            </p>
                                                                        )}
                                                                        <p className="text-[11px] text-[#64748B]">
                                                                            {item.variant
                                                                                ? `Varian: ${item.variant} • `
                                                                                : ''}
                                                                            {item.quantity} x{' '}
                                                                            {formatRupiah(
                                                                                item.price
                                                                            )}
                                                                        </p>
                                                                        {alreadyReviewed &&
                                                                            existingRev && (
                                                                                <div className="flex items-center gap-1 mt-1 text-[11px] text-amber-600 font-semibold">
                                                                                    <Star className="w-3 h-3 fill-[#FBBF24] text-[#FBBF24]" />
                                                                                    <span>
                                                                                        Ulasanmu:{' '}
                                                                                        {
                                                                                            existingRev.rating
                                                                                        }
                                                                                        /5
                                                                                    </span>
                                                                                </div>
                                                                            )}
                                                                    </div>
                                                                </div>

                                                                {order.status === 'selesai' && (
                                                                    <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                openReviewModal(
                                                                                    order.id,
                                                                                    item
                                                                                )
                                                                            }
                                                                            className={`px-3.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                                                                                alreadyReviewed
                                                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                                                    : 'border-[#006BD6] text-[#006BD6] hover:bg-[#006BD6] hover:text-white'
                                                                            }`}
                                                                        >
                                                                            <Star className="w-3.5 h-3.5" />
                                                                            <span>
                                                                                {alreadyReviewed
                                                                                    ? 'Edit Ulasan'
                                                                                    : 'Beri Ulasan'}
                                                                            </span>
                                                                        </button>

                                                                        {alreadyReviewed &&
                                                                            item.product?.slug && (
                                                                                <Link
                                                                                    href={`/produk/${item.product.slug}`}
                                                                                    className="text-[11px] font-semibold text-[#006BD6] hover:underline"
                                                                                >
                                                                                    Lihat di Produk →
                                                                                </Link>
                                                                            )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                                <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                                                    <div>
                                                        <p className="text-[11px] text-[#64748B]">
                                                            Total Belanja
                                                        </p>
                                                        <p className="text-base font-extrabold text-[#006BD6]">
                                                            {formatRupiah(order.total_amount)}
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Link
                                                            href={`/pesanan-saya/${order.order_number}/lacak`}
                                                            className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#006BD6] text-xs font-semibold text-[#334155] flex items-center gap-1.5 transition"
                                                        >
                                                            <Truck className="w-3.5 h-3.5 text-[#006BD6]" />
                                                            <span>Lacak Pesanan</span>
                                                        </Link>

                                                        {isUnpaid && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/pesanan-saya/${order.order_number}/batal`
                                                                        )
                                                                    }
                                                                    className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition cursor-pointer"
                                                                >
                                                                    Batalkan
                                                                </button>
                                                                <Link
                                                                    href={`/pembayaran/${order.order_number}`}
                                                                    className="px-4 py-2 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold transition"
                                                                >
                                                                    Bayar Sekarang
                                                                </Link>
                                                            </>
                                                        )}

                                                        {order.status === 'dikirim' && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    router.post(
                                                                        `/pesanan-saya/${order.order_number}/selesai`
                                                                    )
                                                                }
                                                                className="px-4 py-2 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                                                            >
                                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                                <span>Pesanan Diterima</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </StaggerItem>
                                    );
                                })}

                                {orders?.last_page > 1 && (
                                    <div className="bg-white rounded-2xl border border-[#E2E8F0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-xs text-[#64748B]">
                                            Menampilkan{' '}
                                            <span className="font-bold text-[#334155]">
                                                {orders.from}–{orders.to}
                                            </span>{' '}
                                            dari{' '}
                                            <span className="font-bold text-[#334155]">
                                                {orders.total}
                                            </span>{' '}
                                            pesanan
                                        </p>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                aria-label="Halaman Sebelumnya"
                                                disabled={!orders.prev_page_url}
                                                onClick={() =>
                                                    handlePageVisit(orders.prev_page_url)
                                                }
                                                className="w-9 h-9 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#334155] hover:border-[#006BD6] hover:text-[#006BD6] disabled:text-[#CBD5E1] disabled:pointer-events-none transition cursor-pointer"
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                            </button>

                                            <span className="px-3.5 py-1.5 rounded-full bg-[#EAF4FF] text-[#006BD6] text-xs font-extrabold">
                                                {orders.current_page} / {orders.last_page}
                                            </span>

                                            <button
                                                type="button"
                                                aria-label="Halaman Berikutnya"
                                                disabled={!orders.next_page_url}
                                                onClick={() =>
                                                    handlePageVisit(orders.next_page_url)
                                                }
                                                className="w-9 h-9 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#334155] hover:border-[#006BD6] hover:text-[#006BD6] disabled:text-[#CBD5E1] disabled:pointer-events-none transition cursor-pointer"
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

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
                                            onClick={() => reviewForm.setData('rating', star)}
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