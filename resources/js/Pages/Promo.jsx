import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    ChevronRight,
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
    PackageOpen,
    Percent,
    TicketPercent,
    Truck,
    Calendar,
    ArrowRight,
    Copy,
    Check,
    Zap,
    Tag,
    CheckCircle2,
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

export default function Promo({
    categories = [],
    vouchers = [],
    usedPromoIds = [],
    promoProducts = [],
    flashSaleEnd = null,
    wishlistIds = [],
    userWishlistIds = [],
}) {
    const page = usePage();
    const { auth, storeSettings = {} } = page.props;
    const storeName = storeSettings.store_name || 'CampusKit';

    const [selectedCategory, setSelectedCategory] = useState('all');
    const [copiedCode, setCopiedCode] = useState(null);
    const [showAllVouchers, setShowAllVouchers] = useState(false);
    const [heroImgError, setHeroImgError] = useState(false);
    const [cardImgErrors, setCardImgErrors] = useState({});
    const [pendingWishlistIds, setPendingWishlistIds] = useState([]);
    const [pendingCartIds, setPendingCartIds] = useState([]);
    const [pendingBuyNowIds, setPendingBuyNowIds] = useState([]);

    const serverWishlistIds = useMemo(() => {
        const rawIds =
            (Array.isArray(userWishlistIds) && userWishlistIds.length > 0
                ? userWishlistIds
                : wishlistIds) ??
            page.props.userWishlistIds ??
            page.props.wishlistIds ??
            auth?.wishlistIds ??
            [];
        const fromArray = Array.isArray(rawIds) ? rawIds.map((id) => Number(id)) : [];
        const fromProducts = promoProducts
            .filter((p) => Boolean(p.is_wishlisted || p.wishlisted))
            .map((p) => Number(p.id));
        return Array.from(new Set([...fromArray, ...fromProducts]));
    }, [
        JSON.stringify(userWishlistIds),
        JSON.stringify(wishlistIds),
        JSON.stringify(page.props.userWishlistIds),
        JSON.stringify(page.props.wishlistIds),
        promoProducts,
    ]);

    const [wishlistedIds, setWishlistedIds] = useState(serverWishlistIds);

    useEffect(() => {
        if (pendingWishlistIds.length === 0) {
            setWishlistedIds(serverWishlistIds);
        }
    }, [serverWishlistIds, pendingWishlistIds.length]);

    const [timeLeft, setTimeLeft] = useState({
        days: '02',
        hours: '15',
        minutes: '43',
        seconds: '21',
    });

    useEffect(() => {
        if (!flashSaleEnd) return;
        const target = new Date(flashSaleEnd).getTime();

        const updateTimer = () => {
            const diff = Math.max(0, target - Date.now());
            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const m = Math.floor((diff / 1000 / 60) % 60);
            const s = Math.floor((diff / 1000) % 60);

            setTimeLeft({
                days: String(d).padStart(2, '0'),
                hours: String(h).padStart(2, '0'),
                minutes: String(m).padStart(2, '0'),
                seconds: String(s).padStart(2, '0'),
            });
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, [flashSaleEnd]);

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'Tanpa batas waktu';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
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

    const handleCopyVoucher = (code) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        if (navigator.clipboard) {
            navigator.clipboard.writeText(code);
        }
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleProductClick = (e, slug) => {
        if (!auth?.user) {
            e.preventDefault();
            router.visit('/login');
            return;
        }
        router.visit(`/produk/${slug}`);
    };

    const handleToggleWishlist = (e, productId) => {
        e.preventDefault();
        e.stopPropagation();

        if (!auth?.user) {
            router.visit('/login');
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

    const handleAddToCart = (e, product) => {
        e.preventDefault();
        e.stopPropagation();

        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        if (Number(product.stock ?? 0) <= 0 || hasSelectableVariants(product)) {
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

        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        if (Number(product.stock ?? 0) <= 0 || hasSelectableVariants(product)) {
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

    const filteredProducts =
        selectedCategory === 'all'
            ? promoProducts
            : promoProducts.filter((item) => item.category?.slug === selectedCategory);

    const ongoingPromos = [
        {
            key: 'elektronik',
            badge: 'ELEKTRONIK',
            titleTop: 'DISKON ELEKTRONIK',
            titleBottom: 'HINGGA 50%',
            desc: 'Laptop, aksesoris, dan gadget pilihan dengan harga spesial.',
            period: '1 Sep - 30 Sep 2026',
            categorySlug: 'elektronik',
            imagePath: '/images/banners/promo-card-elektronik.png',
            wrapperClass: 'bg-[#006BD6] text-white',
            mobileOverlayClass:
                'bg-gradient-to-r from-[#005BB5] via-[#006BD6]/95 to-transparent',
            badgeClass: 'bg-[#004A99]/80 border border-white/20 text-white',
            titleTopClass: 'text-white',
            titleBottomClass: 'text-white',
            descClass: 'text-white/85',
            periodClass: 'bg-white/15 border border-white/20 text-white',
            buttonClass: 'bg-white text-[#006BD6] hover:bg-blue-50',
        },
        {
            key: 'fashion',
            badge: 'FASHION',
            titleTop: 'DISKON FASHION',
            titleBottom: 'HINGGA 30%',
            desc: 'Tampil keren dengan koleksi fashion terbaik untuk mahasiswa.',
            period: '5 Sep - 15 Sep 2026',
            categorySlug: 'fashion',
            imagePath: '/images/banners/promo-card-fashion.png',
            wrapperClass: 'bg-[#DCEAFE] text-[#0C2E59]',
            mobileOverlayClass:
                'bg-gradient-to-r from-[#EAF3FE] via-[#E2EEFD]/95 to-transparent',
            badgeClass: 'bg-[#006BD6] text-white',
            titleTopClass: 'text-[#006BD6]',
            titleBottomClass: 'text-[#0C2E59]',
            descClass: 'text-[#475569]',
            periodClass: 'bg-white/95 border border-[#E2E8F0] text-[#475569]',
            buttonClass: 'bg-white text-[#006BD6] hover:bg-blue-50 shadow-2xs',
        },
        {
            key: 'preloved',
            badge: 'BUKU & ALAT TULIS',
            titleTop: 'DISKON PRELOVED',
            titleBottom: 'HINGGA 20%',
            desc: 'Lengkapi kebutuhan belajarmu dengan produk berkualitas.',
            period: '10 Sep - 10 Okt 2026',
            categorySlug: 'buku-alat-tulis',
            imagePath: '/images/banners/promo-card-preloved.png',
            wrapperClass: 'bg-[#D2F0F2] text-[#0F4C5C]',
            mobileOverlayClass:
                'bg-gradient-to-r from-[#E6F7F8] via-[#DAF3F5]/95 to-transparent',
            badgeClass: 'bg-[#127475] text-white',
            titleTopClass: 'text-[#127475]',
            titleBottomClass: 'text-[#0C2E59]',
            descClass: 'text-[#475569]',
            periodClass: 'bg-white/95 border border-[#D4ECEE] text-[#475569]',
            buttonClass: 'bg-white text-[#127475] hover:bg-teal-50 shadow-2xs',
        },
    ];

    const fallbackVouchers = [
        {
            id: 'v1',
            code: 'MAHASISWA10',
            discount_type: 'percentage',
            discount_value: 10,
            min_purchase: 100000,
            end_date: null,
        },
        {
            id: 'v2',
            code: 'CAMPUS50',
            discount_type: 'fixed',
            discount_value: 50000,
            min_purchase: 300000,
            end_date: null,
        },
        {
            id: 'v3',
            code: 'ONGKIRKU',
            discount_type: 'free_shipping',
            discount_value: 0,
            min_purchase: 250000,
            end_date: null,
        },
        {
            id: 'v4',
            code: 'WELCOME10',
            discount_type: 'percentage',
            discount_value: 10,
            min_purchase: 150000,
            end_date: null,
        },
    ];

    const displayVouchers = vouchers.length > 0 ? vouchers : fallbackVouchers;
    const visibleVouchers = showAllVouchers ? displayVouchers : displayVouchers.slice(0, 4);

    const getVoucherBenefitText = (v) => {
        if (v.type === 'gratis_ongkir' || v.discount_type === 'free_shipping') {
            return 'Gratis Ongkir';
        }
        if (['fixed', 'nominal'].includes(v.discount_type)) {
            return `Potongan ${formatRupiah(v.discount_value)}`;
        }
        return `Diskon ${Number(v.discount_value)}%`;
    };

    return (
        <MainLayout>
            <Head title={`Promo & Penawaran Spesial — ${storeName}`} />

            <div className="max-w-7xl mx-auto px-4 pt-5 space-y-10">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#006BD6]">Promo</span>
                </nav>

                {/* 1. Hero Banner Promo (1376 x 428) */}
                <StaggerItem index={0}>
                    <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E2E8F0] bg-gradient-to-r from-[#F4F9FF] via-[#E5F0FE] to-[#D4E6FD] min-h-[260px] sm:min-h-[320px] md:aspect-[1376/428] flex items-center">
                        {!heroImgError && (
                            <>
                                <img
                                    src="/images/banners/promo-hero.png"
                                    alt="Penawaran Spesial Untuk Mahasiswa"
                                    onError={() => setHeroImgError(true)}
                                    className="absolute inset-0 w-full h-full object-cover object-right translate-x-[22%] sm:translate-x-[14%] md:translate-x-0 md:scale-[1.015] z-0 transition-all duration-500"
                                />
                                <div
                                    aria-hidden="true"
                                    className="md:hidden absolute inset-0 z-[1] bg-gradient-to-r from-[#F4F9FF] via-[#EAF3FE]/95 to-transparent pointer-events-none"
                                />
                            </>
                        )}

                        {/* Konten Teks & Pill Benefit Sisi Kiri */}
                        <div className="relative z-10 w-full px-6 py-6 sm:px-10 md:px-14 md:py-8">
                            <div className="w-[68%] sm:w-[60%] md:w-[52%] space-y-2.5 sm:space-y-3.5">
                                <span className="inline-block px-3.5 py-1 rounded-full bg-[#006BD6] text-white text-[10px] sm:text-xs font-bold tracking-wide shadow-2xs">
                                    PROMO &amp; DISKON
                                </span>

                                <h1 className="text-xl sm:text-3xl lg:text-[40px] font-extrabold text-[#0C2E59] leading-tight">
                                    Penawaran Spesial
                                    <br />
                                    <span className="text-[#006BD6]">Untuk Mahasiswa</span>
                                </h1>

                                <p className="text-[11px] sm:text-sm text-[#475569] max-w-md leading-relaxed font-medium line-clamp-2 sm:line-clamp-none">
                                    Dapatkan berbagai promo menarik, diskon hingga 50%, voucher
                                    belanja, dan gratis ongkir untuk produk pilihan.
                                </p>

                                {/* 3 Kartu Benefit */}
                                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
                                    <div className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-white/95 border border-white shadow-2xs">
                                        <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#006BD6] text-white flex items-center justify-center shrink-0">
                                            <Percent className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                        </span>
                                        <div className="text-left">
                                            <p className="text-[10px] sm:text-[11px] font-extrabold text-[#0C2E59] leading-none">
                                                Diskon hingga
                                            </p>
                                            <p className="text-[9px] sm:text-[10px] text-[#64748B] mt-0.5">
                                                50%
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-white/95 border border-white shadow-2xs">
                                        <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#006BD6] text-white flex items-center justify-center shrink-0">
                                            <TicketPercent className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                        </span>
                                        <div className="text-left">
                                            <p className="text-[10px] sm:text-[11px] font-extrabold text-[#0C2E59] leading-none">
                                                Voucher
                                            </p>
                                            <p className="text-[9px] sm:text-[10px] text-[#64748B] mt-0.5">
                                                Eksklusif
                                            </p>
                                        </div>
                                    </div>

                                    <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/95 border border-white shadow-2xs">
                                        <span className="w-7 h-7 rounded-full bg-[#006BD6] text-white flex items-center justify-center shrink-0">
                                            <Truck className="w-3.5 h-3.5" />
                                        </span>
                                        <div className="text-left">
                                            <p className="text-[11px] font-extrabold text-[#0C2E59] leading-none">
                                                Gratis Ongkir
                                            </p>
                                            <p className="text-[10px] text-[#64748B] mt-0.5">
                                                Min. belanja tertentu
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </StaggerItem>

                {/* 2. Kategori Promo */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-extrabold text-[#334155]">Kategori Promo</h2>
                        <button
                            type="button"
                            onClick={() => setSelectedCategory('all')}
                            className="text-xs font-semibold text-[#006BD6] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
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

                {/* 3. Promo Sedang Berlangsung */}
                <section className="pt-3">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-extrabold text-[#334155]">
                            Promo Sedang Berlangsung
                        </h2>
                        <Link
                            href="/katalog"
                            className="text-xs font-semibold text-[#006BD6] hover:underline flex items-center gap-1"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {ongoingPromos.map((promo, idx) => (
                            <StaggerItem key={promo.key} index={idx} className="w-full">
                                <div
                                    className={`relative overflow-hidden w-full h-full min-h-[245px] rounded-2xl group flex items-center hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 ${promo.wrapperClass}`}
                                >
                                    {!cardImgErrors[promo.key] && (
                                        <>
                                            <img
                                                src={promo.imagePath}
                                                alt={`${promo.titleTop} ${promo.titleBottom}`}
                                                onError={() =>
                                                    setCardImgErrors((prev) => ({
                                                        ...prev,
                                                        [promo.key]: true,
                                                    }))
                                                }
                                                className="absolute inset-0 w-full h-full object-cover object-right translate-x-[3%] sm:translate-x-0 scale-[1.03] z-0 transition-transform duration-500 group-hover:scale-[1.06]"
                                            />
                                            <div
                                                aria-hidden="true"
                                                className={`sm:hidden absolute inset-0 z-[1] pointer-events-none ${promo.mobileOverlayClass}`}
                                            />
                                        </>
                                    )}

                                    {/* Konten Teks Kiri */}
                                    <div className="relative z-10 w-[62%] sm:w-[58%] p-5 sm:p-6 flex flex-col justify-between h-full gap-4">
                                        <div className="space-y-2">
                                            <span
                                                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide ${promo.badgeClass}`}
                                            >
                                                {promo.badge}
                                            </span>

                                            <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                                                <span className={`block ${promo.titleTopClass}`}>
                                                    {promo.titleTop}
                                                </span>
                                                <span className={`block ${promo.titleBottomClass}`}>
                                                    {promo.titleBottom}
                                                </span>
                                            </h3>

                                            <p
                                                className={`text-[11px] leading-relaxed line-clamp-2 ${promo.descClass}`}
                                            >
                                                {promo.desc}
                                            </p>

                                            <div
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${promo.periodClass}`}
                                            >
                                                <Calendar className="w-3 h-3 shrink-0" />
                                                <span>{promo.period}</span>
                                            </div>
                                        </div>

                                        <div className="pt-1">
                                            <Link
                                                href={`/katalog?kategori=${promo.categorySlug}`}
                                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold transition ${promo.buttonClass}`}
                                            >
                                                <span>Lihat Produk</span>
                                                <ArrowRight className="w-3 h-3" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </StaggerItem>
                        ))}
                    </div>
                </section>

                {/* 4. Voucher CampusKit */}
                <StaggerItem index={0}>
                    <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-7 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="w-9 h-9 rounded-xl bg-[#006BD6] text-white flex items-center justify-center shrink-0">
                                    <Tag className="w-4 h-4" />
                                </span>
                                <div>
                                    <h2 className="text-base font-extrabold text-[#0C2E59]">
                                        Voucher {storeName}
                                    </h2>
                                    <p className="text-xs text-[#64748B]">
                                        Gunakan kode voucher untuk mendapatkan potongan harga tambahan
                                    </p>
                                </div>
                            </div>

                            {displayVouchers.length > 4 && (
                                <button
                                    type="button"
                                    onClick={() => setShowAllVouchers(!showAllVouchers)}
                                    className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#006BD6] text-xs font-bold text-[#006BD6] transition cursor-pointer"
                                >
                                    {showAllVouchers
                                        ? 'Tampilkan Lebih Sedikit'
                                        : 'Lihat Semua Voucher →'}
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {visibleVouchers.map((voucher, idx) => {
                                const isCopied = copiedCode === voucher.code;
                                const isUsed = usedPromoIds.includes(voucher.id);

                                return (
                                    <StaggerItem key={voucher.id} index={idx}>
                                        <div
                                            className={`h-full rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all duration-300 ${
                                                isUsed
                                                    ? 'bg-slate-50 border-slate-200 opacity-75'
                                                    : 'bg-[#F5F8FC] border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1'
                                            }`}
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                            isUsed
                                                                ? 'bg-slate-300 text-slate-600'
                                                                : 'bg-[#006BD6] text-white'
                                                        }`}
                                                    >
                                                        <Percent className="w-4 h-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-extrabold text-[#0C2E59] tracking-wide truncate">
                                                            {voucher.code}
                                                        </p>
                                                        <p
                                                            className={`text-[11px] font-bold ${
                                                                isUsed
                                                                    ? 'text-slate-500'
                                                                    : 'text-[#006BD6]'
                                                            }`}
                                                        >
                                                            {getVoucherBenefitText(voucher)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="text-[11px] text-[#64748B] space-y-0.5 pt-2 border-t border-slate-200/80">
                                                    <p>
                                                        Min. belanja{' '}
                                                        <span className="font-semibold text-[#334155]">
                                                            {formatRupiah(voucher.min_purchase)}
                                                        </span>
                                                    </p>
                                                    <p>Berlaku hingga {formatDate(voucher.end_date)}</p>
                                                </div>
                                            </div>

                                            {isUsed ? (
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="w-full py-2 px-3 rounded-xl bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed"
                                                >
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    <span>Voucher Telah Digunakan</span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopyVoucher(voucher.code)}
                                                    className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                                                        isCopied
                                                            ? 'bg-emerald-600 text-white'
                                                            : 'bg-[#006BD6] hover:bg-[#005BB8] text-white'
                                                    }`}
                                                >
                                                    {isCopied ? (
                                                        <>
                                                            <Check className="w-3.5 h-3.5" />
                                                            <span>Kode Tersalin!</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="w-3.5 h-3.5" />
                                                            <span>Salin Kode</span>
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </StaggerItem>
                                );
                            })}
                        </div>
                    </section>
                </StaggerItem>

                {/* 5. Bar Flash Sale + Countdown */}
                <StaggerItem index={0}>
                    <section className="rounded-3xl bg-gradient-to-r from-[#006BD6] via-[#0284C7] to-[#38BDF8] p-6 sm:p-7 text-white flex flex-col lg:flex-row items-center justify-between gap-6 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white text-[#006BD6] flex items-center justify-center shrink-0 shadow-xs">
                                <Zap className="w-6 h-6 fill-[#006BD6]" />
                            </div>
                            <div>
                                <h2 className="text-xl sm:text-2xl font-extrabold">Flash Sale</h2>
                                <p className="text-xs text-white/90 mt-0.5">
                                    Produk pilihan dengan diskon spesial. Jangan sampai kelewatan!
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            {[
                                { value: timeLeft.days, label: 'Hari' },
                                { value: timeLeft.hours, label: 'Jam' },
                                { value: timeLeft.minutes, label: 'Menit' },
                                { value: timeLeft.seconds, label: 'Detik' },
                            ].map((box) => (
                                <div
                                    key={box.label}
                                    className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur-xs border border-white/30 flex flex-col items-center justify-center"
                                >
                                    <span className="text-base font-extrabold leading-none">
                                        {box.value}
                                    </span>
                                    <span className="text-[10px] text-white/85 mt-1">
                                        {box.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>
                </StaggerItem>

                {/* 6. Produk Promo Pilihan */}
                <section id="produk-promo-pilihan">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-lg font-extrabold text-[#334155]">
                                Produk Promo Pilihan
                            </h2>
                            {selectedCategory !== 'all' && (
                                <p className="text-xs text-[#64748B]">
                                    Menampilkan kategori:{' '}
                                    <span className="font-semibold text-[#006BD6] capitalize">
                                        {selectedCategory.replace('-', ' ')}
                                    </span>
                                </p>
                            )}
                        </div>
                        <Link
                            href="/katalog"
                            className="text-xs font-semibold text-[#006BD6] hover:underline flex items-center gap-1"
                        >
                            <span>Lihat Semua</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    {filteredProducts.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center">
                            <p className="text-sm font-bold text-[#334155]">
                                Belum ada produk promo pada kategori ini
                            </p>
                            <button
                                type="button"
                                onClick={() => setSelectedCategory('all')}
                                className="mt-3 px-4 py-2 rounded-xl bg-[#006BD6] text-white text-xs font-semibold cursor-pointer"
                            >
                                Tampilkan Semua Produk Promo
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {filteredProducts.map((product, idx) => {
                                const isPreloved = product.condition === 'preloved';
                                const hasDiscount =
                                    product.original_price &&
                                    Number(product.original_price) > Number(product.price);
                                const discountPercent = hasDiscount
                                    ? Math.round(
                                          ((Number(product.original_price) -
                                              Number(product.price)) /
                                              Number(product.original_price)) *
                                              100
                                      )
                                    : null;

                                return (
                                    <StaggerItem key={product.id} index={idx % 6}>
                                        <div
                                            onClick={(e) => handleProductClick(e, product.slug)}
                                            className="h-full group cursor-pointer bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 p-3 flex flex-col justify-between"
                                        >
                                            {/* Kotak Gambar */}
                                            <div className="relative aspect-square rounded-xl bg-[#F5F8FC] flex items-center justify-center p-3.5 overflow-hidden">
                                                {discountPercent && discountPercent > 0 && (
                                                    <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-[#006BD6] text-white text-[10px] font-extrabold">
                                                        {discountPercent}% OFF
                                                    </span>
                                                )}

                                                {product.primary_image ? (
                                                    <img
                                                        src={product.primary_image.image_path}
                                                        alt={product.name}
                                                        className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-14 h-14 rounded-2xl bg-[#006BD6]/10 text-[#006BD6] flex items-center justify-center group-hover:scale-105 transition duration-300">
                                                        <PackageOpen className="w-7 h-7" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Detail Ringkas */}
                                            <div className="pt-3 space-y-1.5">
                                                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#006BD6] text-white text-[10px] font-bold">
                                                    {isPreloved ? 'Preloved' : 'Baru'}
                                                </span>

                                                <h3 className="text-xs font-bold text-[#334155] line-clamp-1 group-hover:text-[#006BD6] transition">
                                                    {product.name}
                                                </h3>

                                                <div className="flex items-baseline gap-1.5 flex-wrap">
                                                    <p className="text-sm font-extrabold text-[#006BD6]">
                                                        {formatRupiah(product.price)}
                                                    </p>
                                                    {hasDiscount && (
                                                        <p className="text-[10px] text-[#94A3B8] line-through">
                                                            {formatRupiah(product.original_price)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </StaggerItem>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </MainLayout>
    );
}