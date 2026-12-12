import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    BookOpen,
    Laptop,
    Shirt,
    Backpack,
    Dumbbell,
    HeartPulse,
    Headphones,
    Recycle,
    GraduationCap,
    LampDesk,
    ArrowRight,
    Heart,
    Star,
    ShoppingCart,
    Truck,
    ShieldCheck,
    CreditCard,
    Headset,
    Clock,
    Plus,
    PackageOpen,
    ChevronLeft,
    ChevronRight,
    Eye,
    Tag,
    TrendingUp,
} from 'lucide-react';

const ICON_MAP = {
    BookOpen,
    Laptop,
    Shirt,
    Backpack,
    Dumbbell,
    HeartPulse,
    Headphones,
    Recycle,
    GraduationCap,
    LampDesk,
};

const TITLE_HIGHLIGHTS = [
    'di Satu Tempat',
    'Produk Elektronik',
    'Diskon Spesial Fashion',
    'Belanja Untukmu!',
    'Belanja Untukmu',
];

function renderStyledTitle(title) {
    if (!title) return null;

    if (title.includes('|')) {
        const [mainText, accentText] = title.split('|');
        return (
            <>
                {mainText.trim()}{' '}
                <span className="text-[#006BD6]">{accentText.trim()}</span>
            </>
        );
    }

    for (const phrase of TITLE_HIGHLIGHTS) {
        const idx = title.toLowerCase().indexOf(phrase.toLowerCase());
        if (idx !== -1) {
            const before = title.slice(0, idx);
            const matched = title.slice(idx, idx + phrase.length);
            const after = title.slice(idx + phrase.length);
            return (
                <>
                    {before}
                    <span className="text-[#006BD6]">{matched}</span>
                    {after}
                </>
            );
        }
    }

    return title;
}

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

export default function Home({
    banners = [],
    categories = [],
    latestProducts = [],
    mostViewedProducts = [],
    faqs = [],
    wishlistIds,
    filters = {},
}) {
    const page = usePage();
    const pageProps = page.props;
    const { auth } = pageProps;
    const [openFaqId, setOpenFaqId] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [bannerIndex, setBannerIndex] = useState(0);
    const [imgError, setImgError] = useState(false);
    const [pendingWishlistIds, setPendingWishlistIds] = useState([]);
    const [pendingCartIds, setPendingCartIds] = useState([]);
    const [pendingBuyNowIds, setPendingBuyNowIds] = useState([]);

    const activeSearch = useMemo(() => {
        if (filters?.search) return String(filters.search).trim();
        try {
            const queryString = (page.url || '').split('?')[1] || '';
            return (new URLSearchParams(queryString).get('search') || '').trim();
        } catch {
            return '';
        }
    }, [filters?.search, page.url]);

    const serverWishlistIds = useMemo(() => {
        const rawIds =
            wishlistIds ??
            pageProps.wishlistIds ??
            auth?.wishlistIds ??
            auth?.wishlist_ids ??
            null;

        const fromArray = Array.isArray(rawIds) ? rawIds.map((id) => Number(id)) : [];
        const allRenderedProducts = [...latestProducts, ...mostViewedProducts];
        const fromProducts = allRenderedProducts
            .filter((p) => Boolean(p.is_wishlisted || p.wishlisted))
            .map((p) => Number(p.id));

        return Array.from(new Set([...fromArray, ...fromProducts]));
    }, [
        JSON.stringify(wishlistIds),
        JSON.stringify(pageProps.wishlistIds),
        JSON.stringify(auth?.wishlistIds),
        latestProducts,
        mostViewedProducts,
    ]);

    const [wishlistedIds, setWishlistedIds] = useState(serverWishlistIds);

    useEffect(() => {
        const hasExplicitServerData =
            Array.isArray(wishlistIds) ||
            Array.isArray(pageProps.wishlistIds) ||
            Array.isArray(auth?.wishlistIds) ||
            Array.isArray(auth?.wishlist_ids);

        if (hasExplicitServerData && pendingWishlistIds.length === 0) {
            setWishlistedIds(serverWishlistIds);
        }
    }, [
        serverWishlistIds,
        wishlistIds,
        pageProps.wishlistIds,
        auth?.wishlistIds,
        auth?.wishlist_ids,
        pendingWishlistIds.length,
    ]);

    useEffect(() => {
        setImgError(false);
    }, [bannerIndex]);

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatAddedDateWIB = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '-';

        const datePart = new Intl.DateTimeFormat('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
        }).format(date);

        const timeParts = new Intl.DateTimeFormat('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Asia/Jakarta',
        }).formatToParts(date);

        const hour = timeParts.find((p) => p.type === 'hour')?.value || '00';
        const minute = timeParts.find((p) => p.type === 'minute')?.value || '00';

        return `${datePart} (${hour}.${minute} WIB)`;
    };

    const filteredProducts = useMemo(() => {
        const list =
            selectedCategory === 'all'
                ? latestProducts
                : latestProducts.filter((item) => item.category?.slug === selectedCategory);
        return list.slice(0, 12);
    }, [latestProducts, selectedCategory]);

    const topViewedProducts = useMemo(() => {
        return mostViewedProducts.slice(0, 6);
    }, [mostViewedProducts]);

    const handleResetHomeFilters = () => {
        setSelectedCategory('all');
        if (activeSearch) {
            router.get('/', {}, { preserveState: true, preserveScroll: true, replace: true });
        }
    };

    const handleProductAction = (e, targetUrl) => {
        router.visit(targetUrl);
    };

    const hasSelectableVariants = (product) => {
        if (Array.isArray(product.variants)) {
            return product.variants.length > 0;
        }
        if (product.variants && typeof product.variants === 'object') {
            return Object.keys(product.variants).length > 0;
        }
        return false;
    };

    const notifyOutOfStock = () => {
        window.dispatchEvent(
            new CustomEvent('campuskit:toast', {
                detail: {
                    type: 'error',
                    message: 'Maaf, stok produk ini telah habis.',
                },
            })
        );
    };

    const handleAddToCart = (e, product) => {
        e.preventDefault();
        e.stopPropagation();

        if (Number(product.stock ?? 0) <= 0) {
            notifyOutOfStock();
            return;
        }

        if (!auth?.user) {
            router.post('/keranjang', {
                product_id: product.id,
                quantity: 1,
            });
            return;
        }

        if (hasSelectableVariants(product)) {
            router.visit(`/produk/${product.slug}`);
            return;
        }

        const numericId = Number(product.id);
        if (pendingCartIds.includes(numericId)) return;

        setPendingCartIds((prev) => [...prev, numericId]);

        router.post(
            '/keranjang',
            {
                product_id: product.id,
                quantity: 1,
            },
            {
                preserveScroll: true,
                preserveState: true,
                showProgress: false,
                only: ['auth', 'flash'],
                onFinish: () => {
                    setPendingCartIds((prev) => prev.filter((id) => id !== numericId));
                },
            }
        );
    };

    const handleBuyNow = (e, product) => {
        e.preventDefault();
        e.stopPropagation();

        if (Number(product.stock ?? 0) <= 0) {
            notifyOutOfStock();
            return;
        }

        if (!auth?.user) {
            router.post('/keranjang', {
                product_id: product.id,
                quantity: 1,
                buy_now: true,
            });
            return;
        }

        if (hasSelectableVariants(product)) {
            router.visit(`/produk/${product.slug}`);
            return;
        }

        const numericId = Number(product.id);
        if (pendingBuyNowIds.includes(numericId)) return;

        setPendingBuyNowIds((prev) => [...prev, numericId]);

        router.post(
            '/keranjang',
            {
                product_id: product.id,
                quantity: 1,
                buy_now: true,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setPendingBuyNowIds((prev) => prev.filter((id) => id !== numericId));
                },
            }
        );
    };

    const handleToggleWishlist = (e, productId) => {
        e.preventDefault();
        e.stopPropagation();

        if (!auth?.user) {
            router.post('/wishlist/toggle', { product_id: productId });
            return;
        }

        const numericId = Number(productId);
        if (pendingWishlistIds.includes(numericId)) return;

        const alreadyWishlisted = wishlistedIds.includes(numericId);

        setWishlistedIds((prev) =>
            alreadyWishlisted ? prev.filter((id) => id !== numericId) : [...prev, numericId]
        );
        setPendingWishlistIds((prev) => [...prev, numericId]);

        router.post(
            '/wishlist/toggle',
            { product_id: productId },
            {
                preserveScroll: true,
                preserveState: true,
                showProgress: false,
                only: ['auth', 'flash'],
                onError: () => {
                    setWishlistedIds((prev) =>
                        alreadyWishlisted
                            ? [...prev, numericId]
                            : prev.filter((id) => id !== numericId)
                    );
                },
                onFinish: () => {
                    setPendingWishlistIds((prev) => prev.filter((id) => id !== numericId));
                },
            }
        );
    };

    const renderProductCard = (product, idx) => {
        const isPreloved = product.condition === 'preloved';
        const isWishlisted = wishlistedIds.includes(Number(product.id));
        const isCartPending = pendingCartIds.includes(Number(product.id));
        const isBuyNowPending = pendingBuyNowIds.includes(Number(product.id));
        const stockCount = Number(product.stock ?? 0);
        const isOutOfStock = stockCount <= 0;
        const rawRating = Number(product.avg_rating ?? product.reviews_avg_rating ?? 0);
        const reviewsCount = Number(product.reviews_count ?? 0);
        const hasReviews = reviewsCount > 0 && rawRating > 0;
        const hasDiscount =
            product.original_price && Number(product.original_price) > Number(product.price);
        const viewsCount = Number(product.views_count ?? 0);
        const CategoryIcon = ICON_MAP[product.category?.icon] || Tag;

        return (
            <StaggerItem key={product.id} index={idx % 6}>
                <div
                    onClick={(e) => handleProductAction(e, `/produk/${product.slug}`)}
                    className="h-full group cursor-pointer bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden"
                >
                    <div>
                        <div className="relative aspect-square bg-[#F5F8FC] flex items-center justify-center p-4 pb-9 overflow-hidden">
                            {product.primary_image ? (
                                <img
                                    src={product.primary_image.image_path}
                                    alt={product.name}
                                    className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                                />
                            ) : (
                                <div className="w-16 h-16 rounded-2xl bg-[#006BD6]/10 text-[#006BD6] flex items-center justify-center group-hover:scale-105 transition duration-300">
                                    <PackageOpen className="w-8 h-8" />
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={(e) => handleToggleWishlist(e, product.id)}
                                title={
                                    isWishlisted
                                        ? 'Hapus dari Wishlist'
                                        : 'Tambah ke Wishlist'
                                }
                                aria-label={
                                    isWishlisted
                                        ? 'Hapus dari Wishlist'
                                        : 'Tambah ke Wishlist'
                                }
                                style={
                                    isWishlisted
                                        ? {
                                              backgroundColor: '#FEF2F2',
                                              borderColor: '#FECACA',
                                              color: '#EF4444',
                                          }
                                        : undefined
                                }
                                className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90 ${
                                    isWishlisted
                                        ? 'opacity-100 bg-red-50 border-red-200 text-red-500 shadow-2xs'
                                        : 'opacity-0 group-hover:opacity-100 focus:opacity-100 bg-white/95 border-[#E2E8F0] text-[#94A3B8] hover:text-red-500 hover:border-red-200'
                                }`}
                            >
                                <Heart
                                    fill={isWishlisted ? '#EF4444' : 'none'}
                                    color={isWishlisted ? '#EF4444' : 'currentColor'}
                                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                        isWishlisted ? 'scale-110' : ''
                                    }`}
                                />
                            </button>

                            <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1.5 pointer-events-none">
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#EBF3FE]/95 border border-[#006BD6]/20 text-[#006BD6] text-[10px] font-bold shadow-2xs shrink-0">
                                    <Eye className="w-3 h-3 text-[#006BD6]" />
                                    <span>{viewsCount}</span>
                                </span>

                                {product.category?.name && (
                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#EBF3FE]/95 border border-[#006BD6]/20 text-[#006BD6] text-[10px] font-bold shadow-2xs min-w-0">
                                        <CategoryIcon className="w-3 h-3 text-[#006BD6] shrink-0" />
                                        <span className="truncate">
                                            {product.category.name}
                                        </span>
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="p-3.5 pb-2">
                            <span
                                className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold text-white mb-1 ${
                                    isPreloved ? 'bg-[#0C2E59]' : 'bg-[#006BD6]'
                                }`}
                            >
                                {isPreloved ? 'Preloved' : 'Baru'}
                            </span>

                            <h3 className="text-xs font-bold text-[#334155] leading-snug line-clamp-2 group-hover:text-[#006BD6] transition">
                                {product.name}
                            </h3>

                            <div className="mt-1">
                                <p className="text-sm font-extrabold text-[#000000] leading-tight">
                                    {formatRupiah(product.price)}
                                </p>
                                {hasDiscount && (
                                    <p className="text-[11px] text-[#94A3B8] line-through leading-tight mt-0.5">
                                        {formatRupiah(product.original_price)}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px] text-[#64748B]">
                                <div className="flex items-center gap-1 min-w-0">
                                    {hasReviews ? (
                                        <>
                                            <Star className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24] shrink-0" />
                                            <span className="font-semibold text-[#334155]">
                                                {rawRating.toFixed(1)}
                                            </span>
                                            <span>({reviewsCount})</span>
                                        </>
                                    ) : (
                                        <>
                                            <Star className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
                                            <span className="text-[#94A3B8] truncate">
                                                Belum ada ulasan
                                            </span>
                                        </>
                                    )}
                                </div>

                                <span
                                    className={`shrink-0 font-semibold ${
                                        isOutOfStock ? 'text-red-500' : 'text-[#64748B]'
                                    }`}
                                >
                                    Stok: {stockCount}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="p-3.5 pt-1 space-y-2.5">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={isCartPending}
                                onClick={(e) => handleAddToCart(e, product)}
                                title={isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
                                aria-label={isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
                                className={`w-10 py-2.5 rounded-xl border flex items-center justify-center shrink-0 transition active:scale-95 cursor-pointer disabled:opacity-60 ${
                                    isOutOfStock
                                        ? 'border-slate-200 bg-slate-100 text-slate-400 hover:bg-slate-200'
                                        : 'border-[#006BD6]/30 bg-[#EBF3FE] hover:bg-[#006BD6] text-[#006BD6] hover:text-white'
                                }`}
                            >
                                <ShoppingCart className="w-4 h-4" />
                            </button>

                            <button
                                type="button"
                                disabled={isBuyNowPending}
                                onClick={(e) => handleBuyNow(e, product)}
                                className={`flex-1 py-2.5 px-3 rounded-xl text-white text-xs font-semibold flex items-center justify-center transition active:scale-95 cursor-pointer disabled:opacity-60 ${
                                    isOutOfStock
                                        ? 'bg-[#64748B] hover:bg-[#475569]'
                                        : 'bg-[#006BD6] hover:bg-[#005BB8]'
                                }`}
                            >
                                <span className="truncate">
                                    {isOutOfStock
                                        ? 'Stok Habis'
                                        : isBuyNowPending
                                          ? 'Memproses...'
                                          : 'Beli Sekarang'}
                                </span>
                            </button>
                        </div>

                        <div className="pt-2 border-t border-slate-100 text-[10px] leading-snug text-[#64748B]">
                            <p>Ditambahkan pada</p>
                            <p className="font-medium text-[#475569]">
                                {formatAddedDateWIB(product.created_at)}
                            </p>
                        </div>
                    </div>
                </div>
            </StaggerItem>
        );
    };

    const fallbackBanners = [
        {
            badge_text: 'Selamat Datang di CampusKit',
            title: 'Temukan Semua Kebutuhan Kampusmu di Satu Tempat',
            subtitle:
                'Produk baru & preloved dengan harga terbaik, kualitas terjamin, dan pengiriman cepat.',
            button_text: 'Belanja Sekarang',
            link_url: '/katalog',
            image_path: null,
        },
    ];

    const slideList = banners.length > 0 ? banners : fallbackBanners;
    const activeBanner = slideList[bannerIndex % slideList.length];
    const hasCustomBackground = Boolean(activeBanner.image_path) && !imgError;

    const advantages = [
        {
            icon: Truck,
            title: 'Pengiriman Cepat',
            desc: 'Pesanan sampai dalam 2-5 hari',
        },
        {
            icon: ShieldCheck,
            title: 'Produk Terkurasi',
            desc: '100% original & lulus cek kualitas',
        },
        {
            icon: CreditCard,
            title: 'Pembayaran Aman',
            desc: 'Transfer Bank, QRIS & E-Wallet',
        },
        {
            icon: Headset,
            title: 'Customer Support',
            desc: 'Siap membantu mahasiswa 24 jam',
        },
    ];

    const latestSeeAllHref = useMemo(() => {
        const params = new URLSearchParams();
        if (activeSearch) params.set('search', activeSearch);
        if (selectedCategory !== 'all') params.set('kategori', selectedCategory);
        const query = params.toString();
        return query ? `/katalog?${query}` : '/katalog';
    }, [activeSearch, selectedCategory]);

    return (
        <MainLayout>
            <Head title="Beranda - CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-10">
                {/* 1. Hero Banner Utama */}
                <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E2E8F0] bg-[#EBF3FE] min-h-[250px] sm:min-h-[320px] md:aspect-[1376/465] flex items-center">
                    {hasCustomBackground && (
                        <>
                            <img
                                src={activeBanner.image_path}
                                alt={activeBanner.title}
                                onError={() => setImgError(true)}
                                className="absolute inset-0 w-full h-full object-cover object-right translate-x-[28%] sm:translate-x-[16%] md:translate-x-0 md:scale-[1.015] z-0 transition-all duration-500"
                            />
                            <div
                                aria-hidden="true"
                                className="md:hidden absolute inset-0 z-[1] bg-gradient-to-r from-[#F4F9FF] via-[#EAF3FE]/95 to-transparent pointer-events-none"
                            />
                        </>
                    )}

                    {slideList.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={() =>
                                    setBannerIndex(
                                        (prev) => (prev - 1 + slideList.length) % slideList.length
                                    )
                                }
                                aria-label="Banner Sebelumnya"
                                className="flex absolute left-1.5 sm:left-3.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white text-[#64748B] hover:text-[#006BD6] items-center justify-center shadow-xs transition cursor-pointer"
                            >
                                <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setBannerIndex((prev) => (prev + 1) % slideList.length)
                                }
                                aria-label="Banner Berikutnya"
                                className="flex absolute right-1.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white text-[#64748B] hover:text-[#006BD6] items-center justify-center shadow-xs transition cursor-pointer"
                            >
                                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                        </>
                    )}

                    <div className="relative z-10 w-full px-9 py-6 sm:px-12 md:px-14 md:py-8">
                        <div className="w-[62%] sm:w-[58%] md:w-[55%] lg:w-[53%] space-y-2 sm:space-y-3.5">
                            {activeBanner.badge_text && (
                                <span className="inline-block px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full bg-white text-[#006BD6] text-[10px] sm:text-xs font-bold shadow-2xs">
                                    {activeBanner.badge_text}
                                </span>
                            )}
                            <h1 className="text-base sm:text-3xl lg:text-[40px] font-extrabold text-[#0C2E59] leading-snug sm:leading-tight">
                                {renderStyledTitle(activeBanner.title)}
                            </h1>
                            <p className="text-[11px] sm:text-sm text-[#475569] max-w-lg leading-relaxed font-medium line-clamp-2 sm:line-clamp-none">
                                {activeBanner.subtitle}
                            </p>
                            <div className="pt-0.5 sm:pt-1.5">
                                <Link
                                    href={activeBanner.link_url || '/katalog'}
                                    className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2 sm:py-3 rounded-full bg-[#006BD6] hover:bg-[#005BB8] text-white text-[11px] sm:text-sm font-semibold shadow-sm hover:-translate-y-0.5 transition-all duration-300"
                                >
                                    <span>{activeBanner.button_text || 'Belanja Sekarang'}</span>
                                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                </Link>
                            </div>

                            {slideList.length > 1 && (
                                <div className="flex items-center gap-1.5 pt-1 sm:pt-2.5">
                                    {slideList.map((_, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            aria-label={`Slide ${idx + 1}`}
                                            onClick={() => setBannerIndex(idx)}
                                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                                bannerIndex % slideList.length === idx
                                                    ? 'w-5 sm:w-6 bg-[#006BD6]'
                                                    : 'w-1.5 sm:w-2 bg-[#94A3B8]/60'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* 2. Kategori Pilihan */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-extrabold text-[#334155]">Kategori Pilihan</h2>
                        <Link
                            href="/katalog"
                            className="text-xs font-semibold text-[#006BD6] hover:underline flex items-center gap-1"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                        {categories.map((cat, idx) => {
                            const IconComponent = ICON_MAP[cat.icon] || PackageOpen;
                            const isActive = selectedCategory === cat.slug;

                            return (
                                <StaggerItem key={cat.id} index={idx}>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedCategory(isActive ? 'all' : cat.slug)
                                        }
                                        className={`w-full h-full group flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300 text-center hover:-translate-y-1 cursor-pointer ${
                                            isActive
                                                ? 'bg-[#006BD6] border-[#006BD6] text-white shadow-sm'
                                                : 'bg-white border-[#E2E8F0] hover:border-[#006BD6] hover:shadow-md text-[#334155]'
                                        }`}
                                    >
                                        <div
                                            className={`w-11 h-11 rounded-xl flex items-center justify-center mb-2.5 transition-transform duration-300 group-hover:scale-110 ${
                                                isActive
                                                    ? 'bg-white/20 text-white'
                                                    : 'bg-[#F5F8FC] text-[#006BD6]'
                                            }`}
                                        >
                                            <IconComponent className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-semibold leading-snug">
                                            {cat.name}
                                        </span>
                                    </button>
                                </StaggerItem>
                            );
                        })}
                    </div>
                </section>

                {/* 3. Dua Banner Promo */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <StaggerItem index={0}>
                        <div className="relative overflow-hidden h-full min-h-[215px] md:min-h-0 md:aspect-[676/272] group rounded-2xl border border-[#E2E8F0] bg-gradient-to-r from-[#F4F9FF] via-[#E5F0FE] to-[#D4E6FD] flex items-center hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                            <img
                                src="/images/banners/promo-preloved.png"
                                alt="Produk Preloved"
                                className="absolute inset-0 w-full h-full object-cover object-right-bottom md:object-[right_20%] z-0 transition-transform duration-500 group-hover:scale-[1.02]"
                            />
                            <div
                                aria-hidden="true"
                                className="sm:hidden absolute inset-0 z-[1] bg-gradient-to-r from-[#F4F9FF] via-[#EAF3FE]/95 to-transparent pointer-events-none"
                            />

                            <div className="relative z-10 w-[62%] sm:w-[56%] p-6 sm:p-7 space-y-2.5">
                                <span className="inline-block px-3 py-0.5 rounded-full bg-[#006BD6] text-white text-[11px] font-bold">
                                    Produk Preloved
                                </span>
                                <h3 className="text-lg sm:text-xl font-extrabold text-[#0C2E59] leading-snug">
                                    Barang Berkualitas, Harga Lebih Bersahabat
                                </h3>
                                <p className="text-xs text-[#475569] leading-relaxed">
                                    Pilihan tepat untuk kamu yang peduli lingkungan dan hemat.
                                </p>
                                <div className="pt-1">
                                    <Link
                                        href="/katalog?kondisi=preloved"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold shadow-2xs transition"
                                    >
                                        <span>Lihat Koleksi</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </StaggerItem>

                    <StaggerItem index={1}>
                        <div className="relative overflow-hidden h-full min-h-[215px] md:min-h-0 md:aspect-[676/272] group rounded-2xl border border-[#E2E8F0] bg-gradient-to-r from-[#F4F9FF] via-[#E5F0FE] to-[#D4E6FD] flex items-center hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                            <img
                                src="/images/banners/promo-elektronik.png"
                                alt="Promo Spesial Elektronik"
                                className="absolute inset-0 w-full h-full object-cover object-right-bottom md:object-[right_20%] z-0 transition-transform duration-500 group-hover:scale-[1.02]"
                            />
                            <div
                                aria-hidden="true"
                                className="sm:hidden absolute inset-0 z-[1] bg-gradient-to-r from-[#F4F9FF] via-[#EAF3FE]/95 to-transparent pointer-events-none"
                            />

                            <div className="relative z-10 w-[62%] sm:w-[56%] p-6 sm:p-7 space-y-2.5">
                                <span className="inline-block px-3 py-0.5 rounded-full bg-[#006BD6] text-white text-[11px] font-bold">
                                    Promo Spesial
                                </span>
                                <h3 className="text-lg sm:text-xl font-extrabold text-[#0C2E59] leading-snug">
                                    Diskon hingga 50% untuk Produk Elektronik
                                </h3>
                                <p className="text-xs text-[#475569] leading-relaxed">
                                    Lengkapi kebutuhanmu dengan perangkat terbaik!
                                </p>
                                <div className="pt-1">
                                    <Link
                                        href="/promo"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold shadow-2xs transition"
                                    >
                                        <span>Lihat Promo</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </StaggerItem>
                </section>

                {/* 4. Grid Produk Terbaru (2 Baris / Maksimal 12 Produk) */}
                <section id="produk-terbaru" className="scroll-mt-24">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-lg font-extrabold text-[#334155]">Produk Terbaru</h2>
                            {(selectedCategory !== 'all' || activeSearch) && (
                                <p className="text-xs text-[#64748B] mt-0.5">
                                    {activeSearch && (
                                        <>
                                            Hasil pencarian:{' '}
                                            <span className="font-semibold text-[#006BD6]">
                                                "{activeSearch}"
                                            </span>
                                            {selectedCategory !== 'all' ? ' • ' : ''}
                                        </>
                                    )}
                                    {selectedCategory !== 'all' && (
                                        <>
                                            Kategori:{' '}
                                            <span className="font-semibold text-[#006BD6] capitalize">
                                                {selectedCategory.replace('-', ' ')}
                                            </span>
                                        </>
                                    )}
                                </p>
                            )}
                        </div>
                        <Link
                            href={latestSeeAllHref}
                            className="text-xs font-semibold text-[#006BD6] hover:underline flex items-center gap-1"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    {filteredProducts.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center">
                            <p className="text-sm font-bold text-[#334155]">
                                {activeSearch
                                    ? `Produk "${activeSearch}" tidak ditemukan`
                                    : 'Belum ada produk pada kategori ini'}
                            </p>
                            <div className="mt-3 flex items-center justify-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleResetHomeFilters}
                                    className="px-4 py-2 rounded-xl bg-[#006BD6] text-white text-xs font-semibold cursor-pointer"
                                >
                                    Tampilkan Semua Produk
                                </button>
                                {activeSearch && (
                                    <Link
                                        href={`/katalog?search=${encodeURIComponent(activeSearch)}`}
                                        className="px-4 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#006BD6] text-xs font-semibold text-[#334155] hover:text-[#006BD6] transition"
                                    >
                                        Buka di Halaman Katalog
                                    </Link>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {filteredProducts.map((product, idx) =>
                                renderProductCard(product, idx)
                            )}
                        </div>
                    )}
                </section>

                {/* 5. Grid Paling Banyak Dilihat (1 Baris / Maksimal 6 Produk) */}
                {topViewedProducts.length > 0 && (
                    <section id="paling-banyak-dilihat" className="scroll-mt-24">
                        <div className="flex items-center justify-between gap-3 mb-4">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                    <TrendingUp className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-lg font-extrabold text-[#334155]">
                                        Paling Banyak Dilihat
                                    </h2>
                                    <p className="text-xs text-[#64748B]">
                                        Produk pilihan yang paling sering dikunjungi mahasiswa
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/katalog?urutkan=paling_banyak_dilihat"
                                className="text-xs font-semibold text-[#006BD6] hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap"
                            >
                                <span>Lihat Semua</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {topViewedProducts.map((product, idx) =>
                                renderProductCard(product, idx)
                            )}
                        </div>
                    </section>
                )}

                {/* 6. Bar Keunggulan 4 Kolom */}
                <section
                    id="keunggulan-section"
                    className="bg-white rounded-2xl border border-[#E2E8F0] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                >
                    {advantages.map((adv, idx) => {
                        const Icon = adv.icon;
                        return (
                            <StaggerItem key={adv.title} index={idx}>
                                <div className="flex items-center gap-3.5">
                                    <div className="w-11 h-11 rounded-xl bg-[#F5F8FC] text-[#006BD6] flex items-center justify-center shrink-0">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-bold text-[#334155]">
                                            {adv.title}
                                        </h4>
                                        <p className="text-[11px] text-[#64748B]">{adv.desc}</p>
                                    </div>
                                </div>
                            </StaggerItem>
                        );
                    })}
                </section>

                {/* 7. Pertanyaan yang Sering Diajukan (FAQ) */}
                <section id="faq-section" className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2 items-start">
                    <StaggerItem index={0} className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
                        <span className="inline-block px-3 py-1 rounded-full bg-[#006BD6]/10 text-[#006BD6] text-xs font-bold">
                            FAQ
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#334155] leading-tight">
                            Pertanyaan yang Sering Diajukan (FAQ)
                        </h2>
                        <p className="text-xs text-[#64748B] leading-relaxed">
                            Temukan jawaban untuk pertanyaan umum seputar pemesanan, kurasi barang
                            preloved, dan pengiriman di CampusKit.
                        </p>

                        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4 shadow-2xs">
                            <div className="flex items-start gap-3.5">
                                <div className="w-10 h-10 rounded-xl bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                    <Headset className="w-5 h-5" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-sm font-bold text-[#334155]">
                                        Masih membutuhkan bantuan?
                                    </h4>
                                    <p className="text-xs text-[#64748B] leading-relaxed">
                                        Tim CampusKit siap membantu kamu jika memiliki pertanyaan
                                        lainnya seputar pesanan maupun produk.
                                    </p>
                                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#006BD6] pt-1">
                                        <Clock className="w-3.5 h-3.5 shrink-0" />
                                        <span>Senin – Minggu, 08.00 – 22.00 WIB</span>
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/kontak"
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold transition"
                            >
                                <span>Hubungi Customer Support</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    </StaggerItem>

                    <div className="lg:col-span-7 space-y-3">
                        {faqs.map((faq, idx) => {
                            const isOpen = openFaqId === faq.id;
                            return (
                                <StaggerItem key={faq.id} index={idx}>
                                    <div
                                        className={`bg-white rounded-2xl border transition-colors duration-300 overflow-hidden ${
                                            isOpen
                                                ? 'border-[#006BD6]/50 shadow-2xs'
                                                : 'border-[#E2E8F0] hover:border-[#006BD6]/30'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                                            className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                                        >
                                            <span
                                                className={`text-sm font-bold transition-colors duration-300 ${
                                                    isOpen ? 'text-[#006BD6]' : 'text-[#334155]'
                                                }`}
                                            >
                                                {faq.title}
                                            </span>
                                            <span
                                                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                                                    isOpen
                                                        ? 'bg-[#006BD6] text-white rotate-45'
                                                        : 'bg-[#F5F8FC] text-[#64748B] rotate-0'
                                                }`}
                                            >
                                                <Plus className="w-4 h-4" />
                                            </span>
                                        </button>

                                        <div
                                            className={`grid transition-all duration-300 ease-in-out ${
                                                isOpen
                                                    ? 'grid-rows-[1fr] opacity-100'
                                                    : 'grid-rows-[0fr] opacity-0'
                                            }`}
                                        >
                                            <div className="overflow-hidden">
                                                <div className="px-5 pb-4 pt-1">
                                                    <div className="p-4 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] text-xs text-[#334155] leading-relaxed">
                                                        {faq.content}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </StaggerItem>
                            );
                        })}
                    </div>
                </section>
            </div>
        </MainLayout>
    );
}