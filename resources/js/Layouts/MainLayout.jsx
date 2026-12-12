import React, { useEffect, useRef, useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import CustomerChatWidget from '@/Components/CustomerChatWidget';
import {
    MapPin,
    Tag,
    GraduationCap,
    Search,
    User,
    Bell,
    Heart,
    ShoppingCart,
    ChevronDown,
    Send,
    CheckCircle2,
    AlertCircle,
    X,
    Menu,
} from 'lucide-react';

export default function MainLayout({ children }) {
    const { url, props } = usePage();
    const { auth, globalCategories = [], storeSettings = {}, flash = {} } = props;
    const searchInputRef = useRef(null);

    const getUrlParam = (currentUrl, key) => {
        try {
            const queryString = currentUrl.split('?')[1] || '';
            const params = new URLSearchParams(queryString);
            return params.get(key) || '';
        } catch {
            return '';
        }
    };

    const basePath = url.split('?')[0];
    const [searchQuery, setSearchQuery] = useState(() => getUrlParam(url, 'search'));
    const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [mobileCategoryOpen, setMobileCategoryOpen] = useState(false);

    // State untuk animasi alert naik-turun yang halus
    const [flashBanner, setFlashBanner] = useState(null);
    const [flashVisible, setFlashVisible] = useState(false);
    const hideTimerRef = useRef(null);
    const clearTimerRef = useRef(null);

    useEffect(() => {
        setSearchQuery(getUrlParam(url, 'search'));
        setMobileMenuOpen(false);
    }, [url]);

    const triggerFlashClose = () => {
        setFlashVisible(false);
        clearTimeout(clearTimerRef.current);
        clearTimerRef.current = setTimeout(() => {
            setFlashBanner(null);
        }, 320);
    };

    const showToastBanner = (type, message) => {
        if (!message) return;

        clearTimeout(hideTimerRef.current);
        clearTimeout(clearTimerRef.current);

        setFlashBanner({ type, message });

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setFlashVisible(true);
            });
        });

        hideTimerRef.current = setTimeout(() => {
            triggerFlashClose();
        }, 2500);
    };

    useEffect(() => {
        const handleCustomToast = (event) => {
            const { type = 'error', message } = event.detail || {};
            showToastBanner(type, message);
        };

        window.addEventListener('campuskit:toast', handleCustomToast);
        return () => window.removeEventListener('campuskit:toast', handleCustomToast);
    }, []);

    useEffect(() => {
        clearTimeout(hideTimerRef.current);
        clearTimeout(clearTimerRef.current);

        if (flash?.success || flash?.error) {
            showToastBanner(
                flash?.error ? 'error' : 'success',
                flash?.error || flash?.success
            );
        } else {
            setFlashVisible(false);
        }

        return () => {
            clearTimeout(hideTimerRef.current);
            clearTimeout(clearTimerRef.current);
        };
    }, [flash]);

    const storeName = storeSettings.store_name || 'CampusKit';
    const storeLogo = storeSettings.store_logo || '';
    const storeDescription =
        storeSettings.store_description ||
        'CampusKit adalah platform e-commerce khusus untuk kebutuhan mahasiswa. Temukan produk baru dan preloved terkurasi dengan mudah, aman, dan terpercaya.';
    const contactEmail = storeSettings.contact_email || storeSettings.store_email || 'info@campuskit.id';
    const contactPhone = storeSettings.contact_phone || storeSettings.store_phone || '0812 3456 7890';
    const companyAddress = storeSettings.company_address || 'Kampus Politeknik Negeri Medan';
    const freeShippingMin = Number(storeSettings.shipping_free_min || 250000);

    const newsletterForm = useForm({
        email: '',
    });

    const scrollToProductsSection = () => {
        requestAnimationFrame(() => {
            const target = document.getElementById('produk-terbaru');
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        const currentBasePath = url.split('?')[0];
        const currentKategori = getUrlParam(url, 'kategori');

        setMobileMenuOpen(false);

        if (!trimmed) {
            if (
                (currentBasePath === '/' ||
                    currentBasePath === '/katalog' ||
                    currentBasePath === '/artikel') &&
                getUrlParam(url, 'search')
            ) {
                router.get(
                    currentBasePath,
                    currentKategori ? { kategori: currentKategori } : {},
                    { preserveState: true, preserveScroll: true, replace: true }
                );
                return;
            }
            searchInputRef.current?.focus();
            return;
        }

        if (currentBasePath === '/artikel') {
            router.get(
                '/artikel',
                {
                    ...(currentKategori ? { kategori: currentKategori } : {}),
                    search: trimmed,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                }
            );
            return;
        }

        if (currentBasePath === '/katalog') {
            router.get(
                '/katalog',
                {
                    ...(currentKategori ? { kategori: currentKategori } : {}),
                    search: trimmed,
                },
                {
                    preserveState: true,
                    replace: true,
                }
            );
            return;
        }

        router.get(
            '/',
            { search: trimmed },
            {
                preserveState: true,
                preserveScroll: currentBasePath === '/',
                replace: currentBasePath === '/',
                onSuccess: () => scrollToProductsSection(),
            }
        );
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        const currentBasePath = url.split('?')[0];
        const currentKategori = getUrlParam(url, 'kategori');

        if (
            (currentBasePath === '/' ||
                currentBasePath === '/katalog' ||
                currentBasePath === '/artikel') &&
            getUrlParam(url, 'search')
        ) {
            router.get(
                currentBasePath,
                currentKategori ? { kategori: currentKategori } : {},
                { preserveState: true, preserveScroll: true, replace: true }
            );
        }
        searchInputRef.current?.focus();
    };

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        newsletterForm.post('/newsletter', {
            preserveScroll: true,
            onSuccess: () => newsletterForm.reset(),
        });
    };

    const renderBrandName = (accentClass = 'text-[#006BD6]', baseClass = 'text-[#0C2E59]') => {
        if (storeName.toLowerCase() === 'campuskit') {
            return (
                <span className={`text-lg sm:text-xl font-extrabold tracking-tight ${baseClass}`}>
                    Campus<span className={accentClass}>Kit</span>
                </span>
            );
        }
        return (
            <span className={`text-lg sm:text-xl font-extrabold tracking-tight ${baseClass}`}>
                {storeName}
            </span>
        );
    };

    const navLinkClass = (active) =>
        active
            ? 'text-[#006BD6] font-semibold border-b-2 border-[#006BD6] py-1 transition'
            : 'text-[#334155] hover:text-[#006BD6] py-1 transition';

    const mobileNavLinkClass = (active) =>
        active
            ? 'block px-3 py-2.5 rounded-xl bg-[#006BD6]/10 text-[#006BD6] font-semibold text-sm transition'
            : 'block px-3 py-2.5 rounded-xl text-[#334155] hover:bg-[#F5F8FC] hover:text-[#006BD6] font-medium text-sm transition';

    return (
        <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#334155] font-sans antialiased">
            {/* Top Bar Biru Utama (#006BD6) */}
            <div className="bg-[#006BD6] text-white text-xs py-2 px-4">
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-white/95">
                        <MapPin className="w-3.5 h-3.5 text-white shrink-0" />
                        <span className="truncate max-w-[260px] sm:max-w-md">{companyAddress}</span>
                    </div>
                    <div className="hidden md:flex items-center gap-1.5 font-medium text-white">
                        <Tag className="w-3.5 h-3.5 text-white" />
                        <span>
                            Gratis Ongkir untuk pembelian di atas{' '}
                            {new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: 'IDR',
                                minimumFractionDigits: 0,
                            }).format(freeShippingMin)}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 text-white/95">
                        <Link href="/#faq-section" className="hover:text-white transition">
                            Bantuan
                        </Link>
                        <span className="text-white/40">|</span>
                        <Link href="/tentang-kami" className="hover:text-white transition">
                            Tentang Kami
                        </Link>
                    </div>
                </div>
            </div>

            {/* Main Navbar */}
            <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0] shadow-2xs">
                <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between gap-2 sm:gap-4">
                    {/* Logo + Nama Brand */}
                    <Link className="flex items-center gap-2 sm:gap-2.5 shrink-0" href="/">
                        {storeLogo ? (
                            <img
                                src={storeLogo}
                                alt={storeName}
                                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-contain shrink-0"
                            />
                        ) : (
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#006BD6] flex items-center justify-center text-white shadow-sm shrink-0">
                                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
                            </div>
                        )}
                        {renderBrandName('text-[#006BD6]', 'text-[#0C2E59]')}
                    </Link>

                    {/* Navigation Links (Desktop) */}
                    <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
                        <Link className={navLinkClass(basePath === '/')} href="/">
                            Beranda
                        </Link>

                        {/* Kategori Dropdown */}
                        <div
                            className="relative"
                            onMouseEnter={() => setCategoryDropdownOpen(true)}
                            onMouseLeave={() => setCategoryDropdownOpen(false)}
                        >
                            <button
                                type="button"
                                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                                className={`flex items-center gap-1 py-1 transition cursor-pointer ${
                                    url.startsWith('/katalog')
                                        ? 'text-[#006BD6] font-semibold'
                                        : 'text-[#334155] hover:text-[#006BD6]'
                                }`}
                            >
                                <span>Kategori</span>
                                <ChevronDown className="w-4 h-4" />
                            </button>

                            {categoryDropdownOpen && (
                                <div className="absolute left-0 top-full pt-2 w-64 z-50">
                                    <div className="bg-white rounded-xl shadow-lg border border-[#E2E8F0] py-2">
                                        {globalCategories.map((cat) => (
                                            <Link
                                                key={cat.id}
                                                href={`/katalog?kategori=${cat.slug}`}
                                                className="block px-4 py-2 text-sm text-[#334155] hover:bg-[#F5F8FC] hover:text-[#006BD6] transition whitespace-nowrap"
                                            >
                                                {cat.name}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <Link
                            href="/tentang-kami"
                            className={navLinkClass(url.startsWith('/tentang-kami'))}
                        >
                            Tentang Kami
                        </Link>
                        <Link
                            href="/artikel"
                            className={navLinkClass(url.startsWith('/artikel'))}
                        >
                            Artikel
                        </Link>
                        <Link
                            href="/kontak"
                            className={navLinkClass(url.startsWith('/kontak'))}
                        >
                            Kontak
                        </Link>
                    </nav>

                    {/* Search Bar (Tablet & Desktop) */}
                    <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:block">
                        <div className="relative">
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={
                                    basePath === '/artikel'
                                        ? 'Cari artikel...'
                                        : 'Cari produk, kategori...'
                                }
                                className="w-full pl-4 pr-16 py-2 text-sm bg-[#F5F8FC] border border-[#E2E8F0] rounded-full text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    title="Hapus pencarian"
                                    className="absolute right-9 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#334155] p-0.5 cursor-pointer"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                            <button
                                type="submit"
                                title={basePath === '/artikel' ? 'Cari Artikel' : 'Cari Produk'}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#006BD6] cursor-pointer"
                            >
                                <Search className="w-4 h-4" />
                            </button>
                        </div>
                    </form>

                    {/* Right Action Icons */}
                    <div className="flex items-center gap-1 sm:gap-2.5">
                        {auth?.user ? (
                            <Link
                                href="/profil"
                                title="Profil Saya"
                                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-[#F5F8FC] text-[#334155] transition"
                            >
                                {auth.user.avatar_url ? (
                                    <img
                                        src={auth.user.avatar_url}
                                        alt={auth.user.name}
                                        className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                                    />
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-[#006BD6]/10 text-[#006BD6] font-bold text-xs flex items-center justify-center shrink-0">
                                        {auth.user.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <span className="hidden xl:block text-xs font-semibold text-[#334155] max-w-[100px] truncate">
                                    {auth.user.name}
                                </span>
                            </Link>
                        ) : (
                            <Link
                                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-[#E2E8F0] hover:border-[#006BD6] text-xs font-semibold text-[#334155] hover:text-[#006BD6] transition shrink-0"
                                href="/login"
                                title="Masuk / Daftar"
                            >
                                <User className="w-4 h-4" />
                                <span className="hidden xs:inline sm:inline">Masuk</span>
                            </Link>
                        )}

                        {/* Notifikasi */}
                        <Link
                            href={auth?.user ? '/notifikasi' : '/login'}
                            className="relative p-1.5 sm:p-2 rounded-full hover:bg-[#F5F8FC] text-[#334155] hover:text-[#006BD6] transition"
                        >
                            <Bell className="w-5 h-5" />
                            {auth?.unreadNotifCount > 0 && (
                                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                                    {auth.unreadNotifCount}
                                </span>
                            )}
                        </Link>

                        {/* Wishlist */}
                        <Link
                            href={auth?.user ? '/wishlist' : '/login'}
                            className="relative p-1.5 sm:p-2 rounded-full hover:bg-[#F5F8FC] text-[#334155] hover:text-[#006BD6] transition"
                        >
                            <Heart className="w-5 h-5" />
                            {auth?.wishlistCount > 0 && (
                                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                                    {auth.wishlistCount}
                                </span>
                            )}
                        </Link>

                        {/* Keranjang */}
                        <Link
                            href={auth?.user ? '/keranjang' : '/login'}
                            className="relative p-1.5 sm:p-2 rounded-full hover:bg-[#F5F8FC] text-[#334155] hover:text-[#006BD6] transition"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                                {auth?.cartCount || 0}
                            </span>
                        </Link>

                        {/* Tombol Hamburger Menu (Mobile & Tablet) */}
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-label="Buka menu navigasi"
                            className="lg:hidden p-1.5 sm:p-2 rounded-xl border border-[#E2E8F0] hover:border-[#006BD6] text-[#334155] hover:text-[#006BD6] transition cursor-pointer ml-0.5"
                        >
                            {mobileMenuOpen ? (
                                <X className="w-5 h-5" />
                            ) : (
                                <Menu className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Drawer / Dropdown Menu Mobile & Tablet */}
                {mobileMenuOpen && (
                    <div className="lg:hidden bg-white border-t border-[#E2E8F0] px-4 py-4 space-y-3 shadow-lg">
                        {/* Search Bar Khusus Mobile (< 640px) */}
                        <form onSubmit={handleSearch} className="sm:hidden">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={
                                        basePath === '/artikel'
                                            ? 'Cari artikel...'
                                            : 'Cari produk, kategori...'
                                    }
                                    className="w-full pl-4 pr-16 py-2.5 text-sm bg-[#F5F8FC] border border-[#E2E8F0] rounded-full text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={handleClearSearch}
                                        className="absolute right-10 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#334155] p-0.5 cursor-pointer"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#006BD6] cursor-pointer"
                                >
                                    <Search className="w-4 h-4" />
                                </button>
                            </div>
                        </form>

                        {/* Daftar Link Navigasi Mobile */}
                        <nav className="space-y-1">
                            <Link
                                href="/"
                                onClick={() => setMobileMenuOpen(false)}
                                className={mobileNavLinkClass(basePath === '/')}
                            >
                                Beranda
                            </Link>

                            {/* Accordion Kategori */}
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setMobileCategoryOpen(!mobileCategoryOpen)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                                        url.startsWith('/katalog')
                                            ? 'bg-[#006BD6]/10 text-[#006BD6] font-semibold'
                                            : 'text-[#334155] hover:bg-[#F5F8FC] hover:text-[#006BD6]'
                                    }`}
                                >
                                    <span>Kategori</span>
                                    <ChevronDown
                                        className={`w-4 h-4 transition-transform duration-200 ${
                                            mobileCategoryOpen ? 'rotate-180' : ''
                                        }`}
                                    />
                                </button>

                                {mobileCategoryOpen && (
                                    <div className="mt-1 ml-3 pl-3 border-l-2 border-[#E2E8F0] space-y-1">
                                        {globalCategories.map((cat) => (
                                            <Link
                                                key={cat.id}
                                                href={`/katalog?kategori=${cat.slug}`}
                                                onClick={() => setMobileMenuOpen(false)}
                                                className="block px-3 py-2 rounded-lg text-sm text-[#64748B] hover:bg-[#F5F8FC] hover:text-[#006BD6] transition"
                                            >
                                                {cat.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <Link
                                href="/tentang-kami"
                                onClick={() => setMobileMenuOpen(false)}
                                className={mobileNavLinkClass(url.startsWith('/tentang-kami'))}
                            >
                                Tentang Kami
                            </Link>
                            <Link
                                href="/artikel"
                                onClick={() => setMobileMenuOpen(false)}
                                className={mobileNavLinkClass(url.startsWith('/artikel'))}
                            >
                                Artikel
                            </Link>
                            <Link
                                href="/kontak"
                                onClick={() => setMobileMenuOpen(false)}
                                className={mobileNavLinkClass(url.startsWith('/kontak'))}
                            >
                                Kontak
                            </Link>
                        </nav>
                    </div>
                )}
            </header>

            {/* Flash Alert dengan animasi turun-naik halus */}
            {flashBanner && (
                <div className="fixed top-[74px] inset-x-0 z-50 pointer-events-none px-4">
                    <div className="max-w-7xl mx-auto flex justify-end">
                        <div
                            style={{
                                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                            }}
                            className={`pointer-events-auto w-full sm:w-auto sm:min-w-[320px] sm:max-w-md px-4 py-3 rounded-2xl text-sm flex items-center justify-between gap-3 border shadow-lg backdrop-blur-xs transition-all duration-300 transform ${
                                flashVisible
                                    ? 'opacity-100 translate-y-0 scale-100'
                                    : 'opacity-0 -translate-y-4 scale-[0.98]'
                            } ${
                                flashBanner.type === 'error'
                                    ? 'bg-red-50/95 border-red-200 text-red-800'
                                    : 'bg-emerald-50/95 border-emerald-200 text-emerald-800'
                            }`}
                        >
                            <div className="flex items-center gap-2.5">
                                {flashBanner.type === 'error' ? (
                                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                                ) : (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                                <span className="font-medium leading-snug">
                                    {flashBanner.message}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={triggerFlashClose}
                                className="opacity-60 hover:opacity-100 transition cursor-pointer p-0.5 shrink-0"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1">{children}</main>

            {/* Floating Chat Widget Pembeli */}
            <CustomerChatWidget />

            {/* Footer Navy (#0C2E59) */}
            <footer id="footer-kontak" className="bg-[#0C2E59] text-white mt-16">
                <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div>
                        <div className="flex items-center gap-2.5 mb-4">
                            {storeLogo ? (
                                <img
                                    src={storeLogo}
                                    alt={storeName}
                                    className="w-9 h-9 rounded-lg object-contain shrink-0"
                                />
                            ) : (
                                <div className="w-9 h-9 rounded-lg bg-[#006BD6] flex items-center justify-center text-white shrink-0">
                                    <GraduationCap className="w-5 h-5" />
                                </div>
                            )}
                            {renderBrandName('text-[#7BEEFF]', 'text-white')}
                        </div>
                        <p className="text-xs text-white/80 leading-relaxed mb-5">
                            {storeDescription}
                        </p>
                        <div className="text-xs text-white/70 space-y-1">
                            <p>{contactEmail}</p>
                            <p>{contactPhone}</p>
                            <p>{companyAddress}</p>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-white mb-4">Tautan Cepat</h4>
                        <ul className="space-y-2.5 text-xs text-white/80">
                            <li>
                                <Link className="hover:text-[#7BEEFF] transition" href="/">
                                    Beranda
                                </Link>
                            </li>
                            <li>
                                <Link className="hover:text-[#7BEEFF] transition" href="/katalog">
                                    Katalog Produk
                                </Link>
                            </li>
                            <li>
                                <Link className="hover:text-[#7BEEFF] transition" href="/tentang-kami">
                                    Tentang Kami
                                </Link>
                            </li>
                            <li>
                                <Link className="hover:text-[#7BEEFF] transition" href="/artikel">
                                    Artikel &amp; Edukasi
                                </Link>
                            </li>
                            <li>
                                <Link className="hover:text-[#7BEEFF] transition" href="/kontak">
                                    Kontak Kami
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-white mb-4">Kategori</h4>
                        <ul className="space-y-2 text-xs text-white/80">
                            {globalCategories.map((cat) => (
                                <li key={cat.id}>
                                    <Link
                                        href={`/katalog?kategori=${cat.slug}`}
                                        className="hover:text-[#7BEEFF] transition"
                                    >
                                        {cat.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-white mb-4">Newsletter</h4>
                        <p className="text-xs text-white/80 leading-relaxed mb-4">
                            Dapatkan informasi terbaru tentang promo, voucher mahasiswa, dan produk
                            preloved pilihan dari {storeName}.
                        </p>
                        <form onSubmit={handleNewsletterSubmit} className="flex items-center">
                            <input
                                type="email"
                                required
                                value={newsletterForm.data.email}
                                onChange={(e) => newsletterForm.setData('email', e.target.value)}
                                placeholder="Masukkan email kamu"
                                className="w-full px-3.5 py-2.5 text-xs bg-white text-[#334155] placeholder-[#94A3B8] rounded-l-lg focus:outline-none"
                            />
                            <button
                                type="submit"
                                disabled={newsletterForm.processing}
                                className="px-3.5 py-2.5 bg-[#006BD6] hover:bg-[#005BB8] text-white rounded-r-lg transition flex items-center justify-center"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>

                <div className="border-t border-white/10">
                    <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/70">
                        <p>© 2026 {storeName}. All rights reserved.</p>
                        <div className="flex items-center gap-4">
                            <Link
                                href="/halaman/syarat-dan-ketentuan"
                                className="hover:text-white transition"
                            >
                                Syarat &amp; Ketentuan
                            </Link>
                            <span>|</span>
                            <Link
                                href="/halaman/kebijakan-privasi"
                                className="hover:text-white transition"
                            >
                                Kebijakan Privasi
                            </Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}