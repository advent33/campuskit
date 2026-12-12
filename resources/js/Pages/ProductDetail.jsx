import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    ChevronLeft,
    ChevronRight,
    Star,
    ThumbsUp,
    ShieldCheck,
    PackageCheck,
    Minus,
    Plus,
    ShoppingCart,
    CreditCard,
    Heart,
    PackageOpen,
    Truck,
    Wallet,
    Award,
    CheckCircle2,
    MessageSquarePlus,
    MessageCircle,
    Cpu,
    MemoryStick,
    HardDrive,
    Monitor,
    SlidersHorizontal,
    Zap,
} from 'lucide-react';

const DEFAULT_REVIEW_TEMPLATES = {
    5: 'Produk sangat memuaskan! Kualitas barang sesuai deskripsi, pengemasan rapi, dan pengiriman cepat. Sangat direkomendasikan.',
    4: 'Produk bagus dan berfungsi dengan baik sesuai deskripsi. Pengiriman cukup cepat, secara keseluruhan memuaskan.',
    3: 'Produk cukup baik dan sesuai harga, meski masih ada beberapa hal kecil yang bisa ditingkatkan.',
    2: 'Produk kurang sesuai dengan ekspektasi, kualitas barang masih perlu diperbaiki.',
    1: 'Produk mengecewakan dan tidak sesuai dengan deskripsi yang tertera.',
};

const TEMPLATE_VALUES = Object.values(DEFAULT_REVIEW_TEMPLATES);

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

function getSpecIcon(label = '') {
    const lower = String(label).toLowerCase();
    if (lower.includes('processor') || lower.includes('cpu') || lower.includes('chip')) {
        return Cpu;
    }
    if (lower.includes('ram') || lower.includes('memori') || lower.includes('memory')) {
        return MemoryStick;
    }
    if (lower.includes('storage') || lower.includes('ssd') || lower.includes('hdd') || lower.includes('kapasitas')) {
        return HardDrive;
    }
    if (lower.includes('layar') || lower.includes('display') || lower.includes('screen') || lower.includes('vga') || lower.includes('gpu')) {
        return Monitor;
    }
    return SlidersHorizontal;
}

export default function ProductDetail({
    product,
    relatedProducts = [],
    isWishlisted = false,
    ratingBreakdown = {},
    eligibleOrderId = null,
    userReview = null,
}) {
    const { auth } = usePage().props;

    const imagesList = useMemo(() => {
        return Array.isArray(product.images) ? product.images : [];
    }, [product.images]);

    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [selectedVariant, setSelectedVariant] = useState(
        Array.isArray(product.variants) && product.variants.length > 0 ? product.variants[0] : ''
    );
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('deskripsi');

    useEffect(() => {
        setActiveImageIndex(0);
    }, [product.id]);

    const activeImage =
        imagesList.length > 0
            ? imagesList[Math.min(activeImageIndex, imagesList.length - 1)]?.image_path
            : null;

    const handlePrevImage = () => {
        if (imagesList.length <= 1) return;
        setActiveImageIndex((prev) => (prev === 0 ? imagesList.length - 1 : prev - 1));
    };

    const handleNextImage = () => {
        if (imagesList.length <= 1) return;
        setActiveImageIndex((prev) => (prev === imagesList.length - 1 ? 0 : prev + 1));
    };

    const normalizedSpecs = useMemo(() => {
        const raw = product.specifications;
        if (!raw) return [];

        if (Array.isArray(raw)) {
            return raw
                .filter((item) => item && (item.key || item.label) && item.value)
                .map((item) => ({
                    key: item.key || item.label,
                    value: item.value,
                    featured: Boolean(item.featured),
                }));
        }

        if (typeof raw === 'object') {
            return Object.entries(raw)
                .filter(([k, v]) => k && v !== null && v !== '')
                .map(([key, value], idx) => ({
                    key,
                    value: String(value),
                    featured: idx < 5,
                }));
        }

        return [];
    }, [product.specifications]);

    const featuredSpecs = useMemo(() => {
        const checked = normalizedSpecs.filter((s) => s.featured);
        return checked.length > 0 ? checked : normalizedSpecs.slice(0, 5);
    }, [normalizedSpecs]);

    const descriptionBullets = useMemo(() => {
        if (!product.condition_note) return [];
        return String(product.condition_note)
            .split(/\r?\n/)
            .map((line) => line.replace(/^[-•✓✔]\s*/, '').trim())
            .filter(Boolean);
    }, [product.condition_note]);

    const initialRating = userReview ? Number(userReview.rating) : 5;
    const initialComment = userReview?.comment
        ? userReview.comment
        : DEFAULT_REVIEW_TEMPLATES[initialRating];

    const [isManualComment, setIsManualComment] = useState(
        Boolean(userReview?.comment && !TEMPLATE_VALUES.includes(userReview.comment))
    );

    const reviewForm = useForm({
        product_id: product.id,
        order_id: eligibleOrderId || '',
        rating: initialRating,
        comment: initialComment,
    });

    useEffect(() => {
        const nextRating = userReview ? Number(userReview.rating) : 5;
        const nextComment = userReview?.comment
            ? userReview.comment
            : DEFAULT_REVIEW_TEMPLATES[nextRating];

        setIsManualComment(
            Boolean(userReview?.comment && !TEMPLATE_VALUES.includes(userReview.comment))
        );

        reviewForm.setData({
            product_id: product.id,
            order_id: eligibleOrderId || '',
            rating: nextRating,
            comment: nextComment,
        });
    }, [product.id, eligibleOrderId, userReview]);

    const handleSelectRating = (star) => {
        const currentText = String(reviewForm.data.comment || '').trim();
        const shouldAutoFill = !isManualComment || currentText === '';

        reviewForm.setData({
            ...reviewForm.data,
            rating: star,
            ...(shouldAutoFill ? { comment: DEFAULT_REVIEW_TEMPLATES[star] } : {}),
        });

        if (shouldAutoFill) {
            setIsManualComment(false);
        }
    };

    const handleCommentChange = (value) => {
        reviewForm.setData('comment', value);
        const trimmed = value.trim();
        if (trimmed === '' || TEMPLATE_VALUES.includes(trimmed)) {
            setIsManualComment(false);
        } else {
            setIsManualComment(true);
        }
    };

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const isPreloved = product.condition === 'preloved';
    const reviewsList = product.reviews || [];
    const totalReviews =
        reviewsList.length > 0 ? reviewsList.length : Number(product.reviews_count || 0);
    const computedAvg =
        reviewsList.length > 0
            ? reviewsList.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviewsList.length
            : Number(product.avg_rating || product.rating || 0);
    const avgRating = computedAvg > 0 ? computedAvg.toFixed(1) : '0.0';

    const hasDiscount =
        product.original_price && Number(product.original_price) > Number(product.price);

    const discountPercent = hasDiscount
        ? Math.round(
              ((Number(product.original_price) - Number(product.price)) /
                  Number(product.original_price)) *
                  100
          )
        : 0;

    const handleAddToCart = (buyNow = false) => {
        if (Number(product.stock ?? 0) <= 0) {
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

        router.post(
            '/keranjang',
            {
                product_id: product.id,
                variant: selectedVariant,
                quantity,
                buy_now: buyNow,
            },
            { preserveScroll: !buyNow }
        );
    };

    const handleToggleWishlist = () => {
        router.post('/wishlist/toggle', { product_id: product.id }, { preserveScroll: true });
    };

    const handleChatProduct = () => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        window.dispatchEvent(
            new CustomEvent('campuskit:open-chat', {
                detail: {
                    product: {
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        slug: product.slug,
                        image: activeImage || imagesList[0]?.image_path || null,
                        condition: product.condition,
                    },
                },
            })
        );
    };

    const handleSubmitReview = (e) => {
        e.preventDefault();
        reviewForm.post('/ulasan', {
            preserveScroll: true,
        });
    };

    return (
        <MainLayout>
            <Head title={`${product.name} - CampusKit`} />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-8">
                {/* Breadcrumb */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <Link href="/katalog" className="hover:text-[#006BD6] transition">
                        Katalog
                    </Link>
                    {product.category && (
                        <>
                            <ChevronRight className="w-3.5 h-3.5" />
                            <Link
                                href={`/katalog?kategori=${product.category.slug}`}
                                className="hover:text-[#006BD6] transition"
                            >
                                {product.category.name}
                            </Link>
                        </>
                    )}
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155] truncate max-w-xs">
                        {product.name}
                    </span>
                </div>

                {/* Bagian Atas: Galeri Foto Kiri & Detail Pembelian Kanan */}
                <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Kolom Kiri: Galeri Foto Produk */}
                    <StaggerItem index={0} className="lg:col-span-6 space-y-4">
                        <div className="relative aspect-[4/3] sm:aspect-square rounded-2xl bg-gradient-to-b from-[#DCEAFE] to-[#EBF3FE] flex items-center justify-center p-8 overflow-hidden">
                            {/* Badge Kondisi */}
                            <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full text-xs font-bold text-white bg-[#006BD6] shadow-2xs">
                                {isPreloved ? 'Preloved' : 'Baru'}
                            </span>

                            {/* Tombol Wishlist */}
                            <button
                                type="button"
                                onClick={handleToggleWishlist}
                                title={isWishlisted ? 'Hapus dari Wishlist' : 'Tambah ke Wishlist'}
                                className={`absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 border border-white flex items-center justify-center shadow-xs transition cursor-pointer ${
                                    isWishlisted
                                        ? 'text-red-500'
                                        : 'text-[#64748B] hover:text-red-500'
                                }`}
                            >
                                <Heart
                                    className={`w-4 h-4 ${isWishlisted ? 'fill-red-500' : ''}`}
                                />
                            </button>

                            {/* Panah Geser Kiri */}
                            {imagesList.length > 1 && (
                                <button
                                    type="button"
                                    onClick={handlePrevImage}
                                    aria-label="Foto sebelumnya"
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#334155] hover:text-[#006BD6] flex items-center justify-center shadow-sm transition cursor-pointer"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                            )}

                            {/* Foto Utama */}
                            {activeImage ? (
                                <img
                                    src={activeImage}
                                    alt={product.name}
                                    className="w-full h-full object-contain drop-shadow-sm transition-all duration-300"
                                />
                            ) : (
                                <div className="w-28 h-28 rounded-3xl bg-white/80 text-[#006BD6] flex items-center justify-center">
                                    <PackageOpen className="w-14 h-14" />
                                </div>
                            )}

                            {/* Panah Geser Kanan */}
                            {imagesList.length > 1 && (
                                <button
                                    type="button"
                                    onClick={handleNextImage}
                                    aria-label="Foto berikutnya"
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#334155] hover:text-[#006BD6] flex items-center justify-center shadow-sm transition cursor-pointer"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Thumbnail Gallery */}
                        {imagesList.length > 0 && (
                            <div className="grid grid-cols-4 gap-3">
                                {imagesList.map((img, idx) => (
                                    <button
                                        key={img.id || idx}
                                        type="button"
                                        onClick={() => setActiveImageIndex(idx)}
                                        className={`aspect-[4/3] rounded-xl bg-[#F5F8FC] border-2 p-2 overflow-hidden transition cursor-pointer ${
                                            activeImageIndex === idx
                                                ? 'border-[#006BD6] bg-white shadow-2xs'
                                                : 'border-[#E2E8F0] hover:border-[#006BD6]/50'
                                        }`}
                                    >
                                        <img
                                            src={img.image_path}
                                            alt={product.name}
                                            className="w-full h-full object-contain"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </StaggerItem>

                    {/* Kolom Kanan: Informasi & Aksi Pembelian */}
                    <StaggerItem index={1} className="lg:col-span-6 space-y-4">
                        <div>
                            <div className="flex items-center gap-2 text-[11px] text-[#64748B] mb-1">
                                <span>SKU: {product.sku}</span>
                                {product.category?.name && (
                                    <>
                                        <span>•</span>
                                        <span className="text-[#006BD6] font-semibold">
                                            {product.category.name}
                                        </span>
                                    </>
                                )}
                            </div>

                            <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#0F172A] leading-tight">
                                {product.name}
                            </h1>

                            <button
                                type="button"
                                onClick={() => setActiveTab('ulasan')}
                                className="flex items-center gap-2 mt-2 text-xs cursor-pointer hover:opacity-80 transition"
                            >
                                <div className="flex items-center gap-0.5 text-[#FBBF24]">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`w-4 h-4 ${
                                                star <= Math.round(Number(avgRating))
                                                    ? 'fill-[#FBBF24] text-[#FBBF24]'
                                                    : 'text-[#CBD5E1]'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <span className="font-bold text-[#334155]">{avgRating}</span>
                                <span className="text-[#64748B]">({totalReviews} ulasan)</span>
                            </button>
                        </div>

                        {/* Harga */}
                        <div className="pt-0.5">
                            {hasDiscount && (
                                <p className="text-xs text-[#94A3B8] line-through">
                                    {formatRupiah(product.original_price)}
                                </p>
                            )}
                            <div className="flex items-center gap-3 mt-0.5">
                                <span className="text-2xl sm:text-3xl font-extrabold text-[#006BD6]">
                                    {formatRupiah(product.price)}
                                </span>
                                {discountPercent > 0 && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                                        {discountPercent}% OFF
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Baris Kondisi | Garansi | Stok */}
                        <div className="grid grid-cols-3 py-3 border-y border-[#E2E8F0] text-xs">
                            <div className="flex items-center gap-2.5 pr-3 border-r border-[#E2E8F0]">
                                <span className="w-8 h-8 rounded-full bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                    <ThumbsUp className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-[#64748B]">Kondisi</p>
                                    <p className="font-bold text-[#334155] truncate">
                                        {isPreloved ? 'Preloved Baik' : 'Baru'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 px-3 border-r border-[#E2E8F0]">
                                <span className="w-8 h-8 rounded-full bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                    <ShieldCheck className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-[#64748B]">Garansi</p>
                                    <p className="font-bold text-[#334155] truncate">
                                        {product.warranty || 'Garansi Toko'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 pl-3">
                                <span className="w-8 h-8 rounded-full bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                    <PackageCheck className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-[#64748B]">Stok</p>
                                    <p
                                        className={`font-bold truncate ${
                                            product.stock > 0 ? 'text-[#334155]' : 'text-red-600'
                                        }`}
                                    >
                                        {product.stock > 0
                                            ? `Tersedia (${product.stock})`
                                            : 'Stok Habis'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Deskripsi Singkat */}
                        {(product.short_description || product.description) && (
                            <p className="text-xs text-[#475569] leading-relaxed">
                                {product.short_description || product.description}
                            </p>
                        )}

                        {/* Pilihan Varian (jika ada) */}
                        {Array.isArray(product.variants) && product.variants.length > 0 && (
                            <div>
                                <p className="text-xs font-bold text-[#334155] mb-2">
                                    Pilih Varian:
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map((variant) => (
                                        <button
                                            key={variant}
                                            type="button"
                                            onClick={() => setSelectedVariant(variant)}
                                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                                selectedVariant === variant
                                                    ? 'bg-[#EBF3FE] border-[#006BD6] text-[#006BD6]'
                                                    : 'bg-white border-[#E2E8F0] text-[#334155] hover:border-[#006BD6]'
                                            }`}
                                        >
                                            {variant}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Kotak Ringkasan Spesifikasi Utama */}
                        {featuredSpecs.length > 0 && (
                            <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 space-y-2.5">
                                {featuredSpecs.map((spec, idx) => {
                                    const SpecIcon = getSpecIcon(spec.key);
                                    return (
                                        <div
                                            key={`${spec.key}-${idx}`}
                                            className="grid grid-cols-12 text-xs items-center gap-2"
                                        >
                                            <div className="col-span-5 flex items-center gap-2 text-[#64748B]">
                                                <SpecIcon className="w-3.5 h-3.5 text-[#006BD6] shrink-0" />
                                                <span className="truncate">{spec.key}</span>
                                            </div>
                                            <div className="col-span-7 font-bold text-[#1E293B]">
                                                {spec.value}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Tombol Aksi: Chat Admin + Qty + Keranjang + Beli Sekarang */}
                        <div className="space-y-2.5 pt-1">
                            <div className="flex items-center gap-1.5 sm:gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleChatProduct}
                                    title="Tanya Admin tentang produk ini"
                                    aria-label="Chat Admin"
                                    className="px-2.5 sm:px-3.5 py-2.5 sm:py-3 rounded-xl border border-[#006BD6] bg-[#EBF3FE] hover:bg-[#006BD6] text-[#006BD6] hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    <span className="hidden sm:inline">Chat</span>
                                </button>

                                <div className="inline-flex items-center justify-between border border-[#E2E8F0] rounded-xl px-1.5 sm:px-2.5 py-2 bg-white w-20 sm:w-28 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="p-1 text-[#334155] hover:text-[#006BD6] cursor-pointer"
                                    >
                                        <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                    </button>
                                    <span className="text-xs font-bold text-[#334155]">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setQuantity(
                                                Math.min(Math.max(1, product.stock), quantity + 1)
                                            )
                                        }
                                        className="p-1 text-[#334155] hover:text-[#006BD6] cursor-pointer"
                                    >
                                        <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleAddToCart(false)}
                                    className={`flex-1 min-w-0 py-2.5 sm:py-3 px-2.5 sm:px-4 rounded-xl text-white text-[11px] sm:text-sm font-semibold flex items-center justify-center gap-1.5 sm:gap-2 shadow-xs transition cursor-pointer ${
                                        product.stock <= 0
                                            ? 'bg-[#94A3B8] hover:bg-[#64748B]'
                                            : 'bg-[#006BD6] hover:bg-[#005BB8]'
                                    }`}
                                >
                                    <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                                    <span className="truncate">Tambah ke Keranjang</span>
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleAddToCart(true)}
                                className={`w-full py-3 px-5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                                    product.stock <= 0
                                        ? 'bg-slate-50 border-slate-300 text-slate-500 hover:bg-slate-100'
                                        : 'bg-white hover:bg-[#EBF3FE]/60 border-[#006BD6] text-[#006BD6]'
                                }`}
                            >
                                <CreditCard className="w-4 h-4" />
                                <span>
                                    {product.stock > 0 ? 'Beli Sekarang' : 'Stok Habis'}
                                </span>
                            </button>
                        </div>
                    </StaggerItem>
                </div>

                {/* Bagian Bawah: 2 Kolom (Tab Detail Kiri & Kartu Jaminan Toko Kanan) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Kolom Kiri (8 Kolom): Tab Deskripsi, Spesifikasi, Ulasan, Informasi Pengiriman */}
                    <StaggerItem index={2} className="lg:col-span-8">
                        <div className="bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden">
                            <div className="flex overflow-x-auto border-b border-[#E2E8F0] px-6">
                                {[
                                    { id: 'deskripsi', label: 'Deskripsi' },
                                    { id: 'spesifikasi', label: 'Spesifikasi' },
                                    { id: 'ulasan', label: `Ulasan (${totalReviews})` },
                                    { id: 'pengiriman', label: 'Informasi Pengiriman' },
                                ].map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`px-5 py-4 text-xs font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                                            activeTab === tab.id
                                                ? 'border-[#006BD6] text-[#006BD6]'
                                                : 'border-transparent text-[#64748B] hover:text-[#334155]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <div className="p-6 sm:p-8">
                                {activeTab === 'deskripsi' && (
                                    <div className="space-y-4 text-xs sm:text-sm text-[#334155] leading-relaxed">
                                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                                            Deskripsi Produk
                                        </h3>
                                        <p className="whitespace-pre-line text-[#475569]">
                                            {product.description || product.short_description}
                                        </p>

                                        {descriptionBullets.length > 0 && (
                                            <ul className="space-y-2.5 pt-2">
                                                {descriptionBullets.map((item, idx) => (
                                                    <li
                                                        key={idx}
                                                        className="flex items-start gap-2.5 text-xs text-[#334155]"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4 text-[#006BD6] shrink-0 mt-0.5" />
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'spesifikasi' && (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-sm font-extrabold text-[#0F172A]">
                                                Spesifikasi Lengkap
                                            </h3>
                                            <span className="text-[11px] text-[#64748B]">
                                                {normalizedSpecs.length} parameter teknis
                                            </span>
                                        </div>

                                        {normalizedSpecs.length > 0 ? (
                                            <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-2xl overflow-hidden">
                                                {normalizedSpecs.map((spec, idx) => (
                                                    <div
                                                        key={`${spec.key}-${idx}`}
                                                        className="grid grid-cols-12 px-4 py-3 text-xs bg-white even:bg-[#F8FAFC] items-center gap-2"
                                                    >
                                                        <div className="col-span-5 flex items-center gap-2 font-semibold text-[#64748B]">
                                                            <CheckCircle2
                                                                className={`w-3.5 h-3.5 shrink-0 ${
                                                                    spec.featured
                                                                        ? 'text-[#006BD6]'
                                                                        : 'text-emerald-500'
                                                                }`}
                                                            />
                                                            <span>{spec.key}</span>
                                                        </div>
                                                        <div className="col-span-7 font-bold text-[#1E293B]">
                                                            {spec.value}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="p-4 rounded-2xl bg-[#F5F8FC] text-xs text-[#64748B]">
                                                Spesifikasi detail belum ditambahkan.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'ulasan' && (
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-5 rounded-2xl bg-[#F5F8FC] border border-[#E2E8F0] items-center">
                                            <div className="md:col-span-3 text-center">
                                                <p className="text-4xl font-extrabold text-[#334155]">
                                                    {avgRating}
                                                </p>
                                                <div className="flex items-center justify-center gap-1 my-1.5">
                                                    {[1, 2, 3, 4, 5].map((s) => (
                                                        <Star
                                                            key={s}
                                                            className={`w-4 h-4 ${
                                                                s <= Math.round(Number(avgRating))
                                                                    ? 'fill-[#FBBF24] text-[#FBBF24]'
                                                                    : 'text-[#CBD5E1]'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                                <p className="text-xs text-[#64748B]">
                                                    Dari {totalReviews} ulasan
                                                </p>
                                            </div>

                                            <div className="md:col-span-9 space-y-2">
                                                {[5, 4, 3, 2, 1].map((star) => {
                                                    const count = ratingBreakdown[star] || 0;
                                                    const total = totalReviews || 1;
                                                    const percent = Math.round(
                                                        (count / total) * 100
                                                    );
                                                    return (
                                                        <div
                                                            key={star}
                                                            className="flex items-center gap-3 text-xs"
                                                        >
                                                            <span className="w-8 font-semibold text-[#334155]">
                                                                {star} ★
                                                            </span>
                                                            <div className="flex-1 h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full bg-[#006BD6] rounded-full transition-all duration-500"
                                                                    style={{
                                                                        width: `${percent}%`,
                                                                    }}
                                                                />
                                                            </div>
                                                            <span className="w-10 text-right text-[#64748B]">
                                                                {count}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {eligibleOrderId ? (
                                            <form
                                                onSubmit={handleSubmitReview}
                                                className="p-5 rounded-2xl bg-[#F8FBFF] border border-[#CFE4FF] space-y-4 text-xs"
                                            >
                                                <div className="flex items-center justify-between flex-wrap gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <MessageSquarePlus className="w-4 h-4 text-[#006BD6]" />
                                                        <h3 className="text-sm font-extrabold text-[#0C2E59]">
                                                            {userReview
                                                                ? 'Edit Ulasan Kamu'
                                                                : 'Tulis Ulasan Kamu'}
                                                        </h3>
                                                    </div>
                                                    <span className="text-[11px] text-[#64748B]">
                                                        Teks terisi otomatis sesuai bintang (bisa diedit)
                                                    </span>
                                                </div>

                                                <div>
                                                    <label className="block font-semibold text-[#334155] mb-1.5">
                                                        Beri Rating ({reviewForm.data.rating}/5)
                                                    </label>
                                                    <div className="flex items-center gap-1.5">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <button
                                                                key={star}
                                                                type="button"
                                                                onClick={() =>
                                                                    handleSelectRating(star)
                                                                }
                                                                className="p-1 cursor-pointer transition-transform hover:scale-110"
                                                            >
                                                                <Star
                                                                    className={`w-6 h-6 ${
                                                                        star <=
                                                                        reviewForm.data.rating
                                                                            ? 'fill-[#FBBF24] text-[#FBBF24]'
                                                                            : 'text-[#CBD5E1]'
                                                                    }`}
                                                                />
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block font-semibold text-[#334155] mb-1.5">
                                                        Komentar Ulasan
                                                    </label>
                                                    <textarea
                                                        required
                                                        rows={3}
                                                        value={reviewForm.data.comment}
                                                        onChange={(e) =>
                                                            handleCommentChange(e.target.value)
                                                        }
                                                        placeholder="Bagaimana kualitas produk ini? Ceritakan pengalaman belanjamu..."
                                                        className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#006BD6] transition"
                                                    />
                                                    {reviewForm.errors.comment && (
                                                        <p className="text-red-600 text-[11px] mt-1">
                                                            {reviewForm.errors.comment}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex justify-end">
                                                    <button
                                                        type="submit"
                                                        disabled={reviewForm.processing}
                                                        className="px-5 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] disabled:bg-[#94A3B8] text-white font-bold transition cursor-pointer"
                                                    >
                                                        {reviewForm.processing
                                                            ? 'Menyimpan...'
                                                            : userReview
                                                              ? 'Perbarui Ulasan'
                                                              : 'Kirim Ulasan'}
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <div className="p-4 rounded-2xl bg-[#F5F8FC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                                                <span>
                                                    Ulasan hanya dapat ditulis setelah kamu membeli
                                                    dan menyelesaikan pesanan produk ini.
                                                </span>
                                                <Link
                                                    href="/pesanan-saya"
                                                    className="font-bold text-[#006BD6] hover:underline"
                                                >
                                                    Cek Pesanan Saya →
                                                </Link>
                                            </div>
                                        )}

                                        {product.reviews && product.reviews.length > 0 ? (
                                            <div className="divide-y divide-[#E2E8F0]">
                                                {product.reviews.map((rev) => (
                                                    <div key={rev.id} className="py-4 space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2.5">
                                                                <div className="w-8 h-8 rounded-full bg-[#006BD6]/10 text-[#006BD6] font-bold text-xs flex items-center justify-center">
                                                                    {rev.user?.name?.charAt(0) ||
                                                                        'U'}
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs font-bold text-[#334155]">
                                                                        {rev.user?.name ||
                                                                            'Mahasiswa'}
                                                                    </p>
                                                                    <div className="flex items-center gap-2 text-[11px]">
                                                                        <span className="text-emerald-600 font-semibold">
                                                                            ✓ Pembeli Terverifikasi
                                                                        </span>
                                                                        {rev.variant && (
                                                                            <span className="text-[#64748B]">
                                                                                • Varian:{' '}
                                                                                {rev.variant}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-0.5">
                                                                {[1, 2, 3, 4, 5].map((star) => (
                                                                    <Star
                                                                        key={star}
                                                                        className={`w-3.5 h-3.5 ${
                                                                            star <= rev.rating
                                                                                ? 'fill-[#FBBF24] text-[#FBBF24]'
                                                                                : 'text-[#E2E8F0]'
                                                                        }`}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <p className="text-xs text-[#334155] leading-relaxed">
                                                            {rev.comment}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-[#64748B] text-center py-6">
                                                Belum ada ulasan tertulis untuk produk ini.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'pengiriman' && (
                                    <div className="space-y-3 text-xs text-[#334155]">
                                        <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#F5F8FC] border border-[#E2E8F0]">
                                            <Truck className="w-5 h-5 text-[#006BD6] shrink-0" />
                                            <div>
                                                <p className="font-bold text-[#334155]">
                                                    Pengiriman Reguler (2 - 5 Hari Kerja) — Rp
                                                    15.000
                                                </p>
                                                <p className="text-[#64748B] mt-0.5">
                                                    Gratis Ongkir otomatis untuk total belanja di
                                                    atas Rp 250.000.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#F5F8FC] border border-[#E2E8F0]">
                                            <Zap className="w-5 h-5 text-[#0C2E59] shrink-0" />
                                            <div>
                                                <p className="font-bold text-[#334155]">
                                                    Pengiriman Express (1 - 2 Hari Kerja) — Rp
                                                    35.000
                                                </p>
                                                <p className="text-[#64748B] mt-0.5">
                                                    Prioritas pengemasan di hari yang sama (JNE,
                                                    J&T Express, SiCepat, AnterAja).
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </StaggerItem>

                    {/* Kolom Kanan (4 Kolom): Kartu Keunggulan & Jaminan Kualitas */}
                    <StaggerItem index={3} className="lg:col-span-4">
                        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-5">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3.5">
                                    <span className="w-10 h-10 rounded-full bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                        <Truck className="w-5 h-5" />
                                    </span>
                                    <div>
                                        <p className="text-xs font-extrabold text-[#0F172A]">
                                            Pengiriman Cepat
                                        </p>
                                        <p className="text-[11px] text-[#64748B] mt-0.5">
                                            Estimasi 2–5 hari
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3.5">
                                    <span className="w-10 h-10 rounded-full bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                        <Wallet className="w-5 h-5" />
                                    </span>
                                    <div>
                                        <p className="text-xs font-extrabold text-[#0F172A]">
                                            Pembayaran Aman
                                        </p>
                                        <p className="text-[11px] text-[#64748B] mt-0.5">
                                            Multiple Payment
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3.5">
                                    <span className="w-10 h-10 rounded-full bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                        <Award className="w-5 h-5" />
                                    </span>
                                    <div>
                                        <p className="text-xs font-extrabold text-[#0F172A]">
                                            Produk Original
                                        </p>
                                        <p className="text-[11px] text-[#64748B] mt-0.5">
                                            100% Original
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {isPreloved && (
                                <div className="p-4 rounded-2xl bg-[#F0F7FF] border border-[#CFE4FF] flex items-start gap-3">
                                    <span className="w-9 h-9 rounded-xl bg-[#006BD6] text-white flex items-center justify-center shrink-0 mt-0.5">
                                        <ShieldCheck className="w-5 h-5" />
                                    </span>
                                    <div>
                                        <p className="text-xs font-extrabold text-[#0F172A]">
                                            Produk Preloved, Tetap Berkualitas!
                                        </p>
                                        <p className="text-[11px] text-[#475569] leading-relaxed mt-1">
                                            Semua produk preloved di CampusKit telah melalui
                                            pengecekan kondisi dan fungsi, sehingga tetap aman dan
                                            layak digunakan.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </StaggerItem>
                </div>

                {/* Produk Terkait */}
                {relatedProducts.length > 0 && (
                    <section className="space-y-4">
                        <h2 className="text-lg font-extrabold text-[#334155]">Produk Terkait</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                            {relatedProducts.map((item, idx) => {
                                const itemHasDiscount =
                                    item.original_price &&
                                    Number(item.original_price) > Number(item.price);
                                const itemDiscountPercent = itemHasDiscount
                                    ? Math.round(
                                          ((Number(item.original_price) - Number(item.price)) /
                                              Number(item.original_price)) *
                                              100
                                      )
                                    : 0;

                                return (
                                    <StaggerItem key={item.id} index={idx}>
                                        <Link
                                            href={`/produk/${item.slug}`}
                                            className="h-full block bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1.5 hover:shadow-md p-3.5 transition-all duration-300 space-y-2"
                                        >
                                            <div className="relative aspect-square rounded-xl bg-[#F5F8FC] flex items-center justify-center p-3 overflow-hidden">
                                                {itemDiscountPercent > 0 && (
                                                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                                                        -{itemDiscountPercent}%
                                                    </span>
                                                )}
                                                {item.primary_image ? (
                                                    <img
                                                        src={item.primary_image.image_path}
                                                        alt={item.name}
                                                        className="w-full h-full object-contain"
                                                    />
                                                ) : (
                                                    <PackageOpen className="w-8 h-8 text-[#006BD6]" />
                                                )}
                                            </div>
                                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold text-white bg-[#006BD6]">
                                                {item.condition === 'preloved' ? 'Preloved' : 'Baru'}
                                            </span>
                                            <h3 className="text-xs font-bold text-[#334155] line-clamp-2">
                                                {item.name}
                                            </h3>
                                            <div>
                                                <p className="text-xs font-extrabold text-[#006BD6]">
                                                    {formatRupiah(item.price)}
                                                </p>
                                                {itemHasDiscount && (
                                                    <p className="text-[11px] text-[#94A3B8] line-through mt-0.5">
                                                        {formatRupiah(item.original_price)}
                                                    </p>
                                                )}
                                            </div>
                                        </Link>
                                    </StaggerItem>
                                );
                            })}
                        </div>
                    </section>
                )}
            </div>
        </MainLayout>
    );
}