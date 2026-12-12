import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    SlidersHorizontal,
    Heart,
    Star,
    ShoppingCart,
    PackageOpen,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    Check,
    RotateCcw,
    Eye,
    Tag,
    LayoutGrid,
    List,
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
                transitionDelay: `${index * 70}ms`,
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

const SORT_OPTIONS = [
    { value: 'terbaru', label: 'Terbaru' },
    { value: 'paling_banyak_dilihat', label: 'Paling Banyak Dilihat' },
    { value: 'harga_terendah', label: 'Harga: Terendah' },
    { value: 'harga_tertinggi', label: 'Harga: Tertinggi' },
    { value: 'rating_tertinggi', label: 'Rating Tertinggi' },
];

const RATING_OPTIONS = [5, 4, 3, 2, 1];

export default function Catalog({ products, categories = [], filters = {}, userWishlistIds = [] }) {
    const { auth } = usePage().props;

    const [selectedCategories, setSelectedCategories] = useState(
        filters.kategori ? filters.kategori.split(',') : []
    );
    const [selectedConditions, setSelectedConditions] = useState(
        filters.kondisi ? filters.kondisi.split(',') : []
    );
    const [selectedRating, setSelectedRating] = useState(
        filters.rating ? String(filters.rating) : ''
    );
    const [minHarga, setMinHarga] = useState(filters.min_harga || '');
    const [maxHarga, setMaxHarga] = useState(filters.max_harga || '');
    const [urutkan, setUrutkan] = useState(filters.urutkan || 'terbaru');
    const [viewMode, setViewMode] = useState(filters.tampilan === 'list' ? 'list' : 'grid');
    const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
    const [bannerImgError, setBannerImgError] = useState(false);
    const sortDropdownRef = useRef(null);

    const [pendingWishlistIds, setPendingWishlistIds] = useState([]);
    const [pendingCartIds, setPendingCartIds] = useState([]);
    const [pendingBuyNowIds, setPendingBuyNowIds] = useState([]);

    const serverWishlistIds = useMemo(() => {
        return Array.isArray(userWishlistIds)
            ? userWishlistIds.map((id) => Number(id))
            : [];
    }, [JSON.stringify(userWishlistIds)]);

    const [wishlistedIds, setWishlistedIds] = useState(serverWishlistIds);

    useEffect(() => {
        if (pendingWishlistIds.length === 0) {
            setWishlistedIds(serverWishlistIds);
        }
    }, [serverWishlistIds, pendingWishlistIds.length]);

    useEffect(() => {
        setSelectedCategories(filters.kategori ? filters.kategori.split(',') : []);
        setSelectedConditions(filters.kondisi ? filters.kondisi.split(',') : []);
        setSelectedRating(filters.rating ? String(filters.rating) : '');
        setMinHarga(filters.min_harga || '');
        setMaxHarga(filters.max_harga || '');
        setUrutkan(filters.urutkan || 'terbaru');
        setViewMode(filters.tampilan === 'list' ? 'list' : 'grid');

        if (filters.urutkan === 'paling_banyak_dilihat' && typeof window !== 'undefined') {
            const timer = window.setTimeout(() => {
                const url = new URL(window.location.href);
                if (url.searchParams.get('urutkan') === 'paling_banyak_dilihat') {
                    url.searchParams.delete('urutkan');
                    const cleanUrl = url.pathname + (url.search ? url.search : '');
                    const nextState =
                        window.history.state && typeof window.history.state === 'object'
                            ? { ...window.history.state, url: cleanUrl }
                            : window.history.state;
                    window.history.replaceState(nextState, '', cleanUrl);
                }
            }, 60);

            return () => window.clearTimeout(timer);
        }
    }, [
        filters.kategori,
        filters.kondisi,
        filters.rating,
        filters.min_harga,
        filters.max_harga,
        filters.urutkan,
        filters.tampilan,
    ]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target)) {
                setSortDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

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

    const applyFilters = (overrides = {}) => {
        const cats = overrides.kategori !== undefined ? overrides.kategori : selectedCategories;
        const conds = overrides.kondisi !== undefined ? overrides.kondisi : selectedConditions;
        const min = overrides.min_harga !== undefined ? overrides.min_harga : minHarga;
        const max = overrides.max_harga !== undefined ? overrides.max_harga : maxHarga;
        const rating = overrides.rating !== undefined ? overrides.rating : selectedRating;
        const sort = overrides.urutkan !== undefined ? overrides.urutkan : urutkan;
        const mode = overrides.tampilan !== undefined ? overrides.tampilan : viewMode;
        const search = overrides.search !== undefined ? overrides.search : filters.search || '';

        router.get(
            '/katalog',
            {
                ...(search ? { search } : {}),
                ...(cats.length > 0 ? { kategori: cats.join(',') } : {}),
                ...(conds.length > 0 ? { kondisi: conds.join(',') } : {}),
                ...(min ? { min_harga: min } : {}),
                ...(max ? { max_harga: max } : {}),
                ...(rating ? { rating } : {}),
                ...(sort ? { urutkan: sort } : {}),
                ...(mode === 'list' ? { tampilan: 'list' } : {}),
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleChangeViewMode = (mode) => {
        if (mode === viewMode) return;
        setViewMode(mode);
        applyFilters({ tampilan: mode });
    };

    const toggleCategory = (slug) => {
        const updated = selectedCategories.includes(slug)
            ? selectedCategories.filter((item) => item !== slug)
            : [...selectedCategories, slug];
        setSelectedCategories(updated);
        applyFilters({ kategori: updated });
    };

    const toggleCondition = (cond) => {
        const updated = selectedConditions.includes(cond)
            ? selectedConditions.filter((item) => item !== cond)
            : [...selectedConditions, cond];
        setSelectedConditions(updated);
        applyFilters({ kondisi: updated });
    };

    const toggleRating = (starValue) => {
        const strVal = String(starValue);
        const updated = selectedRating === strVal ? '' : strVal;
        setSelectedRating(updated);
        applyFilters({ rating: updated });
    };

    const resetAllFilters = () => {
        setSelectedCategories([]);
        setSelectedConditions([]);
        setSelectedRating('');
        setMinHarga('');
        setMaxHarga('');
        setUrutkan('terbaru');
        setViewMode('grid');
        router.get('/katalog');
    };

    const handleProductClick = (e, slug) => {
        router.visit(`/produk/${slug}`);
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

    const activeSortLabel =
        SORT_OPTIONS.find((opt) => opt.value === urutkan)?.label || 'Terbaru';

    return (
        <MainLayout>
            <Head title="Katalog Produk - CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155]">Katalog Produk</span>
                </div>

                {/* Banner Header Katalog */}
                <StaggerItem index={0}>
                    <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#006BD6] via-[#1279E6] to-[#3B95F6] min-h-[200px] sm:min-h-[245px] md:aspect-[1376/330] flex items-center shadow-xs">
                        {!bannerImgError && (
                            <>
                                <img
                                    src="/images/banners/catalog-banner.png"
                                    alt="Katalog Produk CampusKit"
                                    onError={() => setBannerImgError(true)}
                                    className="absolute inset-0 w-full h-full object-cover object-right translate-x-[29%] sm:translate-x-[14%] md:translate-x-0 md:scale-[1.015] z-0 transition-all duration-500"
                                />
                                <div
                                    aria-hidden="true"
                                    className="md:hidden absolute inset-0 z-[1] bg-gradient-to-r from-[#006BD6] via-[#0670DC]/95 to-transparent pointer-events-none"
                                />
                            </>
                        )}

                        <div className="relative z-10 w-full px-6 pt-7 pb-6 sm:px-10 md:px-14 md:pt-10 md:pb-8">
                            <div className="w-[66%] sm:w-[58%] md:w-[52%] space-y-2 sm:space-y-3">
                                <span className="inline-block mt-1 px-3.5 py-1 rounded-full bg-white/15 border border-white/20 text-white text-[11px] sm:text-xs font-semibold backdrop-blur-2xs">
                                    Katalog Produk
                                </span>
                                <h1 className="text-xl sm:text-3xl lg:text-[38px] font-extrabold text-white leading-tight">
                                    Temukan Produk Terbaik untuk Kebutuhan Kampusmu
                                </h1>
                                <p className="text-[11px] sm:text-sm text-white/90 max-w-md leading-relaxed">
                                    Dari perlengkapan kuliah, elektronik, hingga barang preloved.
                                    Semua ada di CampusKit!
                                </p>
                            </div>
                        </div>
                    </section>
                </StaggerItem>

                {/* Main Content: Sidebar Filter + Grid Produk */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Sidebar Filter */}
                    <StaggerItem index={1} className="lg:col-span-3">
                        <aside className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-6">
                            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
                                <div className="flex items-center gap-2 text-sm font-extrabold text-[#334155]">
                                    <SlidersHorizontal className="w-4 h-4 text-[#006BD6]" />
                                    <span>Filter Produk</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={resetAllFilters}
                                    className="text-xs font-semibold text-[#006BD6] hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Reset</span>
                                </button>
                            </div>

                            {/* Filter Kategori */}
                            <div>
                                <h3 className="text-xs font-bold text-[#334155] uppercase tracking-wider mb-3">
                                    Kategori
                                </h3>
                                <div className="space-y-2">
                                    {categories.map((cat) => (
                                        <label
                                            key={cat.id}
                                            className="flex items-center justify-between text-xs text-[#334155] cursor-pointer hover:text-[#006BD6] transition"
                                        >
                                            <span className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedCategories.includes(cat.slug)}
                                                    onChange={() => toggleCategory(cat.slug)}
                                                    className="rounded border-[#E2E8F0] text-[#006BD6] focus:ring-0 focus:ring-offset-0 focus:outline-none"
                                                />
                                                <span>{cat.name}</span>
                                            </span>
                                            <span className="text-[11px] text-[#94A3B8]">
                                                ({cat.products_count})
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Filter Kondisi */}
                            <div className="border-t border-[#E2E8F0] pt-5">
                                <h3 className="text-xs font-bold text-[#334155] uppercase tracking-wider mb-3">
                                    Kondisi Barang
                                </h3>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-xs text-[#334155] cursor-pointer hover:text-[#006BD6] transition">
                                        <input
                                            type="checkbox"
                                            checked={selectedConditions.includes('baru')}
                                            onChange={() => toggleCondition('baru')}
                                            className="rounded border-[#E2E8F0] text-[#006BD6] focus:ring-0 focus:ring-offset-0 focus:outline-none"
                                        />
                                        <span>Produk Baru</span>
                                    </label>
                                    <label className="flex items-center gap-2 text-xs text-[#334155] cursor-pointer hover:text-[#006BD6] transition">
                                        <input
                                            type="checkbox"
                                            checked={selectedConditions.includes('preloved')}
                                            onChange={() => toggleCondition('preloved')}
                                            className="rounded border-[#E2E8F0] text-[#006BD6] focus:ring-0 focus:ring-offset-0 focus:outline-none"
                                        />
                                        <span>Preloved (Terkurasi)</span>
                                    </label>
                                </div>
                            </div>

                            {/* Filter Rating */}
                            <div className="border-t border-[#E2E8F0] pt-5">
                                <h3 className="text-xs font-bold text-[#334155] uppercase tracking-wider mb-3">
                                    Rating
                                </h3>
                                <div className="space-y-2.5">
                                    {RATING_OPTIONS.map((starCount) => {
                                        const isChecked = selectedRating === String(starCount);
                                        return (
                                            <label
                                                key={starCount}
                                                className="flex items-center gap-2.5 text-xs text-[#334155] cursor-pointer hover:text-[#006BD6] transition"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={() => toggleRating(starCount)}
                                                    className="rounded border-[#E2E8F0] text-[#006BD6] focus:ring-0 focus:ring-offset-0 focus:outline-none"
                                                />
                                                <span className="flex items-center gap-0.5">
                                                    {[1, 2, 3, 4, 5].map((i) => (
                                                        <Star
                                                            key={i}
                                                            className={`w-3.5 h-3.5 ${
                                                                i <= starCount
                                                                    ? 'fill-[#FBBF24] text-[#FBBF24]'
                                                                    : 'fill-[#E2E8F0] text-[#E2E8F0]'
                                                            }`}
                                                        />
                                                    ))}
                                                </span>
                                                <span className="text-[11px] font-medium text-[#64748B]">
                                                    {starCount === 5 ? '(5.0)' : `(${starCount}+)`}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Filter Rentang Harga */}
                            <div className="border-t border-[#E2E8F0] pt-5 space-y-3">
                                <h3 className="text-xs font-bold text-[#334155] uppercase tracking-wider">
                                    Rentang Harga (Rp)
                                </h3>
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="number"
                                        value={minHarga}
                                        onChange={(e) => setMinHarga(e.target.value)}
                                        placeholder="Min"
                                        className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                                    />
                                    <input
                                        type="number"
                                        value={maxHarga}
                                        onChange={(e) => setMaxHarga(e.target.value)}
                                        placeholder="Max"
                                        className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => applyFilters()}
                                    className="w-full py-2 px-3 bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                                >
                                    Terapkan Harga
                                </button>
                            </div>
                        </aside>
                    </StaggerItem>

                    {/* Area Kanan: Toolbar Header & Grid Produk */}
                    <div className="lg:col-span-9 space-y-5">
                        {/* Header Bar: Semua Produk + Urutan + Toggle Grid/List */}
                        <StaggerItem index={2} className="relative z-30">
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:px-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-extrabold text-[#0C2E59]">
                                        {filters.search
                                            ? `Hasil Pencarian "${filters.search}"`
                                            : 'Semua Produk'}
                                    </h2>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        Menampilkan {products.data.length} dari {products.total} produk
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 self-end sm:self-auto">
                                    {/* Dropdown Urutan */}
                                    <div ref={sortDropdownRef} className="relative">
                                        <button
                                            type="button"
                                            onClick={() => setSortDropdownOpen((prev) => !prev)}
                                            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                                                sortDropdownOpen
                                                    ? 'bg-white border-[#006BD6] text-[#006BD6] ring-3 ring-[#006BD6]/10'
                                                    : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#006BD6]'
                                            }`}
                                        >
                                            <span>Urutan: {activeSortLabel}</span>
                                            <ChevronDown
                                                className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${
                                                    sortDropdownOpen
                                                        ? 'rotate-180 text-[#006BD6]'
                                                        : ''
                                                }`}
                                            />
                                        </button>

                                        {sortDropdownOpen && (
                                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl shadow-slate-900/10 py-1.5 z-50">
                                                {SORT_OPTIONS.map((option) => {
                                                    const isSelected = urutkan === option.value;
                                                    return (
                                                        <button
                                                            key={option.value}
                                                            type="button"
                                                            onClick={() => {
                                                                setUrutkan(option.value);
                                                                setSortDropdownOpen(false);
                                                                applyFilters({
                                                                    urutkan: option.value,
                                                                });
                                                            }}
                                                            className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between transition cursor-pointer ${
                                                                isSelected
                                                                    ? 'bg-[#EAF4FF] text-[#006BD6] font-bold'
                                                                    : 'text-[#334155] font-medium hover:bg-[#F5F8FC] hover:text-[#006BD6]'
                                                            }`}
                                                        >
                                                            <span>{option.label}</span>
                                                            {isSelected && (
                                                                <Check className="w-3.5 h-3.5 text-[#006BD6]" />
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>

                                    {/* Tombol Tampilan Grid */}
                                    <button
                                        type="button"
                                        onClick={() => handleChangeViewMode('grid')}
                                        title="Tampilan Grid"
                                        aria-label="Tampilan Grid"
                                        className={`w-9 h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                                            viewMode === 'grid'
                                                ? 'bg-[#EBF3FE] border-[#006BD6]/40 text-[#006BD6]'
                                                : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#006BD6] hover:text-[#006BD6]'
                                        }`}
                                    >
                                        <LayoutGrid className="w-4 h-4" />
                                    </button>

                                    {/* Tombol Tampilan List */}
                                    <button
                                        type="button"
                                        onClick={() => handleChangeViewMode('list')}
                                        title="Tampilan Daftar"
                                        aria-label="Tampilan Daftar"
                                        className={`w-9 h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                                            viewMode === 'list'
                                                ? 'bg-[#EBF3FE] border-[#006BD6]/40 text-[#006BD6]'
                                                : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#006BD6] hover:text-[#006BD6]'
                                        }`}
                                    >
                                        <List className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </StaggerItem>

                        {/* Grid / List Produk */}
                        {products.data.length === 0 ? (
                            <StaggerItem index={3}>
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-14 text-center space-y-3">
                                    <div className="w-14 h-14 rounded-2xl bg-[#F5F8FC] text-[#006BD6] flex items-center justify-center mx-auto">
                                        <PackageOpen className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-base font-extrabold text-[#334155]">
                                        Produk Tidak Ditemukan
                                    </h3>
                                    <p className="text-xs text-[#64748B]">
                                        Coba ubah kata kunci pencarian atau reset filter kategori.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={resetAllFilters}
                                        className="px-5 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold transition cursor-pointer"
                                    >
                                        Reset Semua Filter
                                    </button>
                                </div>
                            </StaggerItem>
                        ) : viewMode === 'list' ? (
                            <div className="space-y-4">
                                {products.data.map((product, idx) => {
                                    const isPreloved = product.condition === 'preloved';
                                    const isWishlisted = wishlistedIds.includes(Number(product.id));
                                    const isCartPending = pendingCartIds.includes(Number(product.id));
                                    const isBuyNowPending = pendingBuyNowIds.includes(
                                        Number(product.id)
                                    );
                                    const isOutOfStock = Number(product.stock ?? 0) <= 0;
                                    const rawRating = Number(
                                        product.real_rating ??
                                            product.avg_rating ??
                                            product.rating ??
                                            0
                                    );
                                    const totalReviews = Number(
                                        product.real_reviews_count ?? product.reviews_count ?? 0
                                    );
                                    const hasReviews = totalReviews > 0 && rawRating > 0;
                                    const hasDiscount =
                                        product.original_price &&
                                        Number(product.original_price) > Number(product.price);
                                    const viewsCount = Number(product.views_count ?? 0);
                                    const CategoryIcon = ICON_MAP[product.category?.icon] || Tag;

                                    return (
                                        <StaggerItem key={product.id} index={idx % 4}>
                                            <div
                                                onClick={(e) => handleProductClick(e, product.slug)}
                                                className="group cursor-pointer bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:shadow-md transition-all duration-300 p-4 flex flex-col sm:flex-row gap-4"
                                            >
                                                {/* Thumbnail */}
                                                <div className="relative w-full sm:w-44 aspect-square sm:aspect-auto sm:h-44 rounded-xl bg-[#F5F8FC] flex items-center justify-center p-4 pb-9 shrink-0 overflow-hidden">
                                                    {product.primary_image ? (
                                                        <img
                                                            src={product.primary_image.image_path}
                                                            alt={product.name}
                                                            className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                                                        />
                                                    ) : (
                                                        <div className="w-16 h-16 rounded-2xl bg-[#006BD6]/10 text-[#006BD6] flex items-center justify-center">
                                                            <PackageOpen className="w-8 h-8" />
                                                        </div>
                                                    )}

                                                    {/* Tombol Wishlist */}
                                                    <button
                                                        type="button"
                                                        onClick={(e) =>
                                                            handleToggleWishlist(e, product.id)
                                                        }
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
                                                            color={
                                                                isWishlisted
                                                                    ? '#EF4444'
                                                                    : 'currentColor'
                                                            }
                                                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                                                isWishlisted ? 'scale-110' : ''
                                                            }`}
                                                        />
                                                    </button>

                                                    <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1.5 pointer-events-none">
                                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#EBF3FE]/95 border border-[#006BD6]/20 text-[#006BD6] text-[10px] font-bold shrink-0">
                                                            <Eye className="w-3 h-3 text-[#006BD6]" />
                                                            <span>{viewsCount}</span>
                                                        </span>
                                                        {product.category?.name && (
                                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#EBF3FE]/95 border border-[#006BD6]/20 text-[#006BD6] text-[10px] font-bold min-w-0">
                                                                <CategoryIcon className="w-3 h-3 text-[#006BD6] shrink-0" />
                                                                <span className="truncate">
                                                                    {product.category.name}
                                                                </span>
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Detail */}
                                                <div className="flex-1 flex flex-col justify-between">
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1.5">
                                                            <span
                                                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold text-white ${
                                                                    isPreloved
                                                                        ? 'bg-[#0C2E59]'
                                                                        : 'bg-[#006BD6]'
                                                                }`}
                                                            >
                                                                {isPreloved ? 'Preloved' : 'Baru'}
                                                            </span>
                                                            <span className="text-[11px] text-[#64748B]">
                                                                Stok: {product.stock}
                                                            </span>
                                                        </div>

                                                        <h3 className="text-sm font-bold text-[#334155] group-hover:text-[#006BD6] transition">
                                                            {product.name}
                                                        </h3>

                                                        {product.short_description && (
                                                            <p className="text-xs text-[#64748B] line-clamp-2 mt-1">
                                                                {product.short_description}
                                                            </p>
                                                        )}

                                                        <div className="mt-2 flex items-baseline gap-2">
                                                            <p className="text-base font-extrabold text-[#000000]">
                                                                {formatRupiah(product.price)}
                                                            </p>
                                                            {hasDiscount && (
                                                                <p className="text-xs text-[#94A3B8] line-through">
                                                                    {formatRupiah(
                                                                        product.original_price
                                                                    )}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center gap-1 mt-1 text-[11px] text-[#64748B]">
                                                            {hasReviews ? (
                                                                <>
                                                                    <Star className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24]" />
                                                                    <span className="font-semibold text-[#334155]">
                                                                        {rawRating.toFixed(1)}
                                                                    </span>
                                                                    <span>({totalReviews})</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Star className="w-3.5 h-3.5 text-[#CBD5E1]" />
                                                                    <span className="text-[#94A3B8]">
                                                                        Belum ada ulasan
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                                        <div className="text-[10px] leading-snug text-[#64748B]">
                                                            <p>Ditambahkan pada</p>
                                                            <p className="font-medium text-[#475569]">
                                                                {formatAddedDateWIB(
                                                                    product.created_at
                                                                )}
                                                            </p>
                                                        </div>

                                                        <div className="flex items-center gap-2 sm:w-52">
                                                            <button
                                                                type="button"
                                                                disabled={isCartPending}
                                                                onClick={(e) =>
                                                                    handleAddToCart(e, product)
                                                                }
                                                                title={
                                                                    isOutOfStock
                                                                        ? 'Stok Habis'
                                                                        : 'Tambah ke Keranjang'
                                                                }
                                                                aria-label={
                                                                    isOutOfStock
                                                                        ? 'Stok Habis'
                                                                        : 'Tambah ke Keranjang'
                                                                }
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
                                                                onClick={(e) =>
                                                                    handleBuyNow(e, product)
                                                                }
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
                                                    </div>
                                                </div>
                                            </div>
                                        </StaggerItem>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {products.data.map((product, idx) => {
                                    const isPreloved = product.condition === 'preloved';
                                    const isWishlisted = wishlistedIds.includes(Number(product.id));
                                    const isCartPending = pendingCartIds.includes(Number(product.id));
                                    const isBuyNowPending = pendingBuyNowIds.includes(
                                        Number(product.id)
                                    );
                                    const isOutOfStock = Number(product.stock ?? 0) <= 0;
                                    const rawRating = Number(
                                        product.real_rating ??
                                            product.avg_rating ??
                                            product.rating ??
                                            0
                                    );
                                    const totalReviews = Number(
                                        product.real_reviews_count ?? product.reviews_count ?? 0
                                    );
                                    const hasReviews = totalReviews > 0 && rawRating > 0;
                                    const hasDiscount =
                                        product.original_price &&
                                        Number(product.original_price) > Number(product.price);
                                    const viewsCount = Number(product.views_count ?? 0);
                                    const CategoryIcon = ICON_MAP[product.category?.icon] || Tag;

                                    return (
                                        <StaggerItem key={product.id} index={idx % 4}>
                                            <div
                                                onClick={(e) => handleProductClick(e, product.slug)}
                                                className="h-full group cursor-pointer bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden"
                                            >
                                                <div>
                                                    {/* Thumbnail Produk */}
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

                                                        {/* Tombol Wishlist */}
                                                        <button
                                                            type="button"
                                                            onClick={(e) =>
                                                                handleToggleWishlist(e, product.id)
                                                            }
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
                                                                color={
                                                                    isWishlisted
                                                                        ? '#EF4444'
                                                                        : 'currentColor'
                                                                }
                                                                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                                                    isWishlisted ? 'scale-110' : ''
                                                                }`}
                                                            />
                                                        </button>

                                                        {/* Bar Badge Bawah Foto: Jumlah Dilihat & Kategori */}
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

                                                    {/* Info Produk */}
                                                    <div className="p-3.5 pb-2">
                                                        <span
                                                            className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold text-white mb-1 ${
                                                                isPreloved
                                                                    ? 'bg-[#0C2E59]'
                                                                    : 'bg-[#006BD6]'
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
                                                                    {formatRupiah(
                                                                        product.original_price
                                                                    )}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center justify-between gap-1.5 mt-1 text-[11px] text-[#64748B]">
                                                            <span className="flex items-center gap-1 min-w-0">
                                                                {hasReviews ? (
                                                                    <>
                                                                        <Star className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24] shrink-0" />
                                                                        <strong className="text-[#334155]">
                                                                            {rawRating.toFixed(1)}
                                                                        </strong>
                                                                        <span>({totalReviews})</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Star className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
                                                                        <span className="text-[#94A3B8] truncate">
                                                                            Belum ada ulasan
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </span>
                                                            <span className="shrink-0">
                                                                Stok: {product.stock}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tombol Ikon Keranjang + Beli Sekarang & Waktu Ditambahkan */}
                                                <div className="p-3.5 pt-1 space-y-2.5">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            disabled={isCartPending}
                                                            onClick={(e) =>
                                                                handleAddToCart(e, product)
                                                            }
                                                            title={
                                                                isOutOfStock
                                                                    ? 'Stok Habis'
                                                                    : 'Tambah ke Keranjang'
                                                            }
                                                            aria-label={
                                                                isOutOfStock
                                                                    ? 'Stok Habis'
                                                                    : 'Tambah ke Keranjang'
                                                            }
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
                                                            onClick={(e) =>
                                                                handleBuyNow(e, product)
                                                            }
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
                                })}
                            </div>
                        )}

                        {/* Pagination dengan ikon < dan > */}
                        {products.links && products.links.length > 3 && (
                            <div className="flex items-center justify-center gap-2 pt-4">
                                {products.links.map((link, idx) => {
                                    const isPrev =
                                        idx === 0 ||
                                        String(link.label).toLowerCase().includes('previous');
                                    const isNext =
                                        idx === products.links.length - 1 ||
                                        String(link.label).toLowerCase().includes('next');

                                    const content = isPrev ? (
                                        <ChevronLeft className="w-4 h-4" />
                                    ) : isNext ? (
                                        <ChevronRight className="w-4 h-4" />
                                    ) : (
                                        <span>{link.label}</span>
                                    );

                                    const baseClass = `${
                                        isPrev || isNext ? 'w-11 h-10' : 'w-10 h-10'
                                    } rounded-xl text-sm font-semibold border flex items-center justify-center transition`;

                                    if (!link.url) {
                                        return (
                                            <span
                                                key={idx}
                                                className={`${baseClass} bg-white text-[#CBD5E1] border-[#E2E8F0] cursor-not-allowed`}
                                            >
                                                {content}
                                            </span>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            preserveScroll
                                            aria-label={
                                                isPrev
                                                    ? 'Halaman Sebelumnya'
                                                    : isNext
                                                      ? 'Halaman Berikutnya'
                                                      : `Halaman ${link.label}`
                                            }
                                            className={`${baseClass} ${
                                                link.active
                                                    ? 'bg-[#006BD6] text-white border-[#006BD6] shadow-xs'
                                                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#006BD6] hover:text-[#006BD6]'
                                            }`}
                                        >
                                            {content}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}