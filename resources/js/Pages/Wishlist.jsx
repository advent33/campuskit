import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import AccountSidebar from '@/Components/AccountSidebar';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    Heart,
    LogOut,
    Trash2,
    ShoppingCart,
    Star,
    PackageOpen,
    ChevronLeft,
    ChevronRight,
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

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{
                transitionDelay: `${index * 60}ms`,
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`transition-all duration-700 transform ${
                visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.98]'
            } ${className}`}
        >
            {children}
        </div>
    );
}

export default function Wishlist({
    wishlists = { data: [] },
    orderCount = 0,
    unreadNotificationsCount = 0,
}) {
    const { auth } = usePage().props;
    const [confirmModal, setConfirmModal] = useState({ open: false, type: null, item: null });
    const [processingModal, setProcessingModal] = useState(false);
    const [addingProductId, setAddingProductId] = useState(null);

    const wishlistItems = Array.isArray(wishlists) ? wishlists : wishlists?.data || [];
    const totalWishlist = Number(
        wishlists?.total ?? auth?.wishlistCount ?? wishlistItems.length ?? 0
    );

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const handlePageVisit = (url) => {
        if (!url) return;
        router.visit(url, { preserveState: true, preserveScroll: false });
    };

    const handleGoToPage = (pageNumber) => {
        if (!pageNumber || pageNumber === wishlists?.current_page) return;
        router.get(
            '/wishlist',
            pageNumber === 1 ? {} : { page: pageNumber },
            { preserveState: true, preserveScroll: false }
        );
    };

    const getVisiblePages = () => {
        const current = Number(wishlists?.current_page || 1);
        const last = Number(wishlists?.last_page || 1);
        if (last <= 5) {
            return Array.from({ length: last }, (_, i) => i + 1);
        }
        if (current <= 3) {
            return [1, 2, 3, 4, '...', last];
        }
        if (current >= last - 2) {
            return [1, '...', last - 3, last - 2, last - 1, last];
        }
        return [1, '...', current - 1, current, current + 1, '...', last];
    };

    const handleRemoveWishlist = (e, product) => {
        e.preventDefault();
        e.stopPropagation();
        setConfirmModal({ open: true, type: 'remove_wishlist', item: product });
    };

    const handleMoveToCart = (e, prod) => {
        e.preventDefault();
        e.stopPropagation();

        if (prod.stock !== null && prod.stock !== undefined && Number(prod.stock) <= 0) {
            window.dispatchEvent(
                new CustomEvent('campuskit:toast', {
                    detail: {
                        type: 'error',
                        message: 'Maaf, stok produk ini telah habis.',
                    },
                })
            );
            return;
        }

        if (addingProductId === prod.id) return;

        setAddingProductId(prod.id);
        router.post(
            '/keranjang',
            { product_id: prod.id, quantity: 1 },
            {
                preserveScroll: true,
                onFinish: () => setAddingProductId(null),
            }
        );
    };

    const executeConfirmModal = () => {
        setProcessingModal(true);
        if (confirmModal.type === 'logout') {
            router.post(
                '/logout',
                {},
                {
                    onFinish: () => {
                        setProcessingModal(false);
                        setConfirmModal({ open: false, type: null, item: null });
                    },
                }
            );
        } else if (confirmModal.type === 'remove_wishlist' && confirmModal.item) {
            router.post(
                '/wishlist/toggle',
                { product_id: confirmModal.item.id },
                {
                    preserveScroll: true,
                    onSuccess: () => setConfirmModal({ open: false, type: null, item: null }),
                    onFinish: () => setProcessingModal(false),
                }
            );
        }
    };

    return (
        <MainLayout>
            <Head title="Wishlist Saya - CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155]">Wishlist</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <StaggerItem index={0} className="lg:col-span-3">
                        <AccountSidebar
                            activeMenu="wishlist"
                            orderCount={orderCount}
                            wishlistCount={totalWishlist}
                            unreadNotificationsCount={unreadNotificationsCount}
                            onLogoutClick={() =>
                                setConfirmModal({ open: true, type: 'logout', item: null })
                            }
                        />
                    </StaggerItem>

                    <div className="lg:col-span-9 space-y-5">
                        <StaggerItem index={1}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-11 h-11 rounded-2xl bg-[#EAF4FF] text-[#006BD6] flex items-center justify-center shrink-0">
                                        <Heart className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h1 className="text-xl font-extrabold text-[#0C2E59]">
                                                Wishlist <span className="text-[#006BD6]">Saya</span>
                                            </h1>
                                            {totalWishlist > 0 && (
                                                <span className="px-2.5 py-0.5 rounded-full bg-[#EAF4FF] border border-[#CFE4FF] text-[#006BD6] text-[11px] font-extrabold">
                                                    {totalWishlist} Produk
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-[#64748B] mt-0.5">
                                            Simpan perlengkapan kampus favoritmu dan pindahkan ke
                                            keranjang kapan saja.
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href="/katalog"
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F5F8FC] border border-[#CFE4FF] hover:bg-[#006BD6] hover:text-white text-xs font-bold text-[#006BD6] transition"
                                >
                                    <span>Tambah Produk</span>
                                </Link>
                            </div>
                        </StaggerItem>

                        {wishlistItems.length === 0 ? (
                            <StaggerItem index={2}>
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-14 text-center space-y-3">
                                    <div className="w-14 h-14 rounded-2xl bg-[#F5F8FC] text-[#006BD6] flex items-center justify-center mx-auto">
                                        <Heart className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-base font-extrabold text-[#334155]">
                                        Wishlist Kamu Masih Kosong
                                    </h3>
                                    <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                                        Klik ikon hati pada produk di katalog untuk menyimpannya di
                                        sini.
                                    </p>
                                    <Link
                                        href="/katalog"
                                        className="inline-block px-5 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold transition"
                                    >
                                        Jelajahi Katalog
                                    </Link>
                                </div>
                            </StaggerItem>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {wishlistItems.map((item, idx) => {
                                        const prod = item.product;
                                        if (!prod) return null;

                                        const hasDiscount =
                                            prod.original_price &&
                                            Number(prod.original_price) > Number(prod.price);
                                        const discountPercent = hasDiscount
                                            ? Math.round(
                                                  ((Number(prod.original_price) -
                                                      Number(prod.price)) /
                                                      Number(prod.original_price)) *
                                                      100
                                              )
                                            : 0;
                                        const isOutOfStock =
                                            prod.stock !== null &&
                                            prod.stock !== undefined &&
                                            Number(prod.stock) <= 0;
                                        const ratingValue = Number(
                                            prod.avg_rating ?? prod.rating ?? 0
                                        );

                                        return (
                                            <StaggerItem key={item.id} index={idx % 4}>
                                                <div className="h-full group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1 hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col justify-between">
                                                    <div>
                                                        <div className="relative aspect-[4/3] bg-[#F5F8FC] flex items-center justify-center p-3 overflow-hidden">
                                                            <span
                                                                className={`absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded text-[10px] font-bold text-white ${
                                                                    prod.condition === 'preloved'
                                                                        ? 'bg-[#0C2E59]'
                                                                        : 'bg-[#006BD6]'
                                                                }`}
                                                            >
                                                                {prod.condition === 'preloved'
                                                                    ? 'Preloved'
                                                                    : 'Baru'}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={(e) =>
                                                                    handleRemoveWishlist(e, prod)
                                                                }
                                                                className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 border border-[#E2E8F0] text-[#94A3B8] hover:text-red-500 hover:border-red-200 hover:bg-red-50 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 cursor-pointer"
                                                                title="Hapus dari wishlist"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>

                                                            {discountPercent > 0 && (
                                                                <span className="absolute bottom-2 left-2.5 z-10 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold">
                                                                    -{discountPercent}%
                                                                </span>
                                                            )}

                                                            <Link
                                                                href={`/produk/${prod.slug}`}
                                                                className="w-full h-full flex items-center justify-center"
                                                            >
                                                                {prod.primary_image ? (
                                                                    <img
                                                                        src={
                                                                            prod.primary_image
                                                                                .image_path
                                                                        }
                                                                        alt={prod.name}
                                                                        className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                                                                    />
                                                                ) : (
                                                                    <PackageOpen className="w-10 h-10 text-[#006BD6]" />
                                                                )}
                                                            </Link>
                                                        </div>

                                                        <div className="p-3.5 pb-2 space-y-1.5">
                                                            <Link
                                                                href={`/produk/${prod.slug}`}
                                                                className="text-xs font-bold text-[#334155] group-hover:text-[#006BD6] line-clamp-2 leading-snug block transition"
                                                            >
                                                                {prod.name}
                                                            </Link>

                                                            <div>
                                                                <p className="text-sm font-extrabold text-[#006BD6]">
                                                                    {formatRupiah(prod.price)}
                                                                </p>
                                                                {hasDiscount && (
                                                                    <p className="text-[11px] text-[#94A3B8] line-through">
                                                                        {formatRupiah(
                                                                            prod.original_price
                                                                        )}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <div className="flex items-center justify-between pt-0.5 text-[11px] text-[#64748B]">
                                                                <span className="flex items-center gap-1 font-semibold">
                                                                    <Star className="w-3 h-3 fill-[#FBBF24] text-[#FBBF24]" />
                                                                    {ratingValue > 0
                                                                        ? ratingValue.toFixed(1)
                                                                        : '0.0'}
                                                                </span>
                                                                <span
                                                                    className={`font-semibold ${
                                                                        isOutOfStock
                                                                            ? 'text-red-500'
                                                                            : 'text-emerald-600'
                                                                    }`}
                                                                >
                                                                    {isOutOfStock
                                                                        ? 'Stok Habis'
                                                                        : 'Tersedia'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="p-3.5 pt-2 relative z-10">
                                                        <button
                                                            type="button"
                                                            disabled={addingProductId === prod.id}
                                                            onClick={(e) =>
                                                                handleMoveToCart(e, prod)
                                                            }
                                                            className={`w-full py-2 px-3 rounded-xl active:scale-[0.98] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                                                                isOutOfStock
                                                                    ? 'bg-[#94A3B8] hover:bg-[#64748B]'
                                                                    : 'bg-[#006BD6] hover:bg-[#005BB8]'
                                                            }`}
                                                        >
                                                            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                                                            <span className="truncate">
                                                                {isOutOfStock
                                                                    ? 'Stok Habis'
                                                                    : addingProductId === prod.id
                                                                    ? 'Menambah...'
                                                                    : '+ Keranjang'}
                                                            </span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </StaggerItem>
                                        );
                                    })}
                                </div>

                                {wishlists?.last_page > 1 && (
                                    <div className="pt-2 flex items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            aria-label="Halaman Sebelumnya"
                                            disabled={!wishlists.prev_page_url}
                                            onClick={() => handlePageVisit(wishlists.prev_page_url)}
                                            className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#334155] hover:border-[#006BD6] hover:text-[#006BD6] disabled:text-[#CBD5E1] disabled:pointer-events-none transition cursor-pointer"
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                        </button>

                                        {getVisiblePages().map((page, index) =>
                                            page === '...' ? (
                                                <span
                                                    key={`ellipsis-${index}`}
                                                    className="w-10 h-10 flex items-center justify-center text-xs font-bold text-[#94A3B8]"
                                                >
                                                    ...
                                                </span>
                                            ) : (
                                                <button
                                                    key={page}
                                                    type="button"
                                                    onClick={() => handleGoToPage(page)}
                                                    className={`w-10 h-10 rounded-xl border text-xs font-bold flex items-center justify-center transition cursor-pointer ${
                                                        wishlists.current_page === page
                                                            ? 'bg-[#006BD6] border-[#006BD6] text-white shadow-xs'
                                                            : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#006BD6] hover:text-[#006BD6]'
                                                    }`}
                                                >
                                                    {page}
                                                </button>
                                            )
                                        )}

                                        <button
                                            type="button"
                                            aria-label="Halaman Berikutnya"
                                            disabled={!wishlists.next_page_url}
                                            onClick={() => handlePageVisit(wishlists.next_page_url)}
                                            className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#334155] hover:border-[#006BD6] hover:text-[#006BD6] disabled:text-[#CBD5E1] disabled:pointer-events-none transition cursor-pointer"
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmModal
                open={confirmModal.open}
                icon={confirmModal.type === 'logout' ? LogOut : Trash2}
                title={confirmModal.type === 'logout' ? 'Konfirmasi Keluar' : 'Hapus dari Wishlist'}
                message={
                    confirmModal.type === 'logout'
                        ? 'Apakah kamu yakin ingin keluar dari akun CampusKit?'
                        : 'Apakah kamu yakin ingin menghapus produk ini dari daftar wishlist?'
                }
                itemName={
                    confirmModal.type === 'logout'
                        ? auth?.user?.name
                        : confirmModal.item?.name
                }
                confirmText={confirmModal.type === 'logout' ? 'Ya, Keluar' : 'Ya, Hapus'}
                processingText={confirmModal.type === 'logout' ? 'Keluar...' : 'Menghapus...'}
                processing={processingModal}
                onConfirm={executeConfirmModal}
                onClose={() =>
                    !processingModal && setConfirmModal({ open: false, type: null, item: null })
                }
            />
        </MainLayout>
    );
}