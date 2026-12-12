import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    ShoppingCart,
    Trash2,
    Minus,
    Plus,
    TicketPercent,
    ArrowRight,
    PackageOpen,
    ChevronRight,
    X,
    CheckCircle2,
    Lock,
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

export default function Cart({
    cartItems = [],
    availablePromos = [],
    appliedPromo = null,
    usedPromoIds = [],
}) {
    const [promoInput, setPromoInput] = useState('');
    const [applyingPromo, setApplyingPromo] = useState(false);

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const allSelected = cartItems.length > 0 && cartItems.every((item) => item.is_selected);
    const selectedItems = cartItems.filter((item) => item.is_selected);

    const subtotal = selectedItems.reduce((sum, item) => {
        return sum + Number(item.product?.price || 0) * item.quantity;
    }, 0);

    const isFreeShippingPromo =
        appliedPromo &&
        subtotal >= Number(appliedPromo.min_purchase || 0) &&
        (appliedPromo.type === 'gratis_ongkir' || appliedPromo.discount_type === 'free_shipping');

    let discountAmount = 0;
    if (appliedPromo && subtotal >= Number(appliedPromo.min_purchase || 0) && !isFreeShippingPromo) {
        if (['fixed', 'nominal'].includes(appliedPromo.discount_type)) {
            discountAmount = Number(appliedPromo.discount_value);
        } else {
            discountAmount = (subtotal * Number(appliedPromo.discount_value)) / 100;
            if (appliedPromo.max_discount) {
                discountAmount = Math.min(discountAmount, Number(appliedPromo.max_discount));
            }
        }
    }

    const shippingCost =
        subtotal === 0 ? 0 : isFreeShippingPromo || subtotal >= 250000 ? 0 : 15000;
    const totalPayment = Math.max(0, subtotal - discountAmount + shippingCost);

    const getPromoLabel = (promo) => {
        if (promo.type === 'gratis_ongkir' || promo.discount_type === 'free_shipping') {
            return 'Gratis Ongkir';
        }
        if (['fixed', 'nominal'].includes(promo.discount_type)) {
            return `Potongan ${formatRupiah(promo.discount_value)}`;
        }
        return `Diskon ${Number(promo.discount_value)}%`;
    };

    const handleToggleAll = (checked) => {
        router.patch('/keranjang/toggle-all', { is_selected: checked }, { preserveScroll: true });
    };

    const handleUpdateItem = (cartId, payload) => {
        router.patch(`/keranjang/${cartId}`, payload, { preserveScroll: true });
    };

    const handleDeleteItem = (cartId) => {
        router.delete(`/keranjang/${cartId}`, { preserveScroll: true });
    };

    const handleApplyPromo = (code) => {
        const cleanCode = (code || '').trim().toUpperCase();
        if (!cleanCode || applyingPromo) return;

        setApplyingPromo(true);
        router.post(
            '/keranjang/promo',
            { code: cleanCode },
            {
                preserveScroll: true,
                onSuccess: () => setPromoInput(''),
                onFinish: () => setApplyingPromo(false),
            }
        );
    };

    const handleRemovePromo = () => {
        if (applyingPromo) return;
        setApplyingPromo(true);
        router.delete('/keranjang/promo', {
            preserveScroll: true,
            onFinish: () => setApplyingPromo(false),
        });
    };

    return (
        <MainLayout>
            <Head title="Keranjang Belanja - CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155]">Keranjang Belanja</span>
                </div>

                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-extrabold text-[#0C2E59]">
                        Keranjang <span className="text-[#006BD6]">Belanja</span>
                    </h1>
                    <span className="text-xs text-[#64748B]">
                        {cartItems.length} item di keranjang
                    </span>
                </div>

                {cartItems.length === 0 ? (
                    <StaggerItem index={0}>
                        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-14 text-center space-y-4">
                            <div className="w-16 h-16 rounded-2xl bg-[#F5F8FC] text-[#006BD6] flex items-center justify-center mx-auto">
                                <ShoppingCart className="w-8 h-8" />
                            </div>
                            <h2 className="text-lg font-extrabold text-[#334155]">
                                Keranjang Belanja Kamu Masih Kosong
                            </h2>
                            <p className="text-xs text-[#64748B] max-w-md mx-auto">
                                Yuk jelajahi katalog produk baru dan preloved pilihan untuk menunjang
                                aktivitas kuliahmu!
                            </p>
                            <Link
                                href="/katalog"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-semibold transition"
                            >
                                <span>Mulai Belanja</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </StaggerItem>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Kolom Kiri: Daftar Item Keranjang */}
                        <div className="lg:col-span-8 space-y-4">
                            <StaggerItem index={0}>
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] px-5 py-3.5 flex items-center justify-between">
                                    <label className="flex items-center gap-2.5 text-xs font-bold text-[#334155] cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={(e) => handleToggleAll(e.target.checked)}
                                            className="rounded border-[#E2E8F0] text-[#006BD6] focus:ring-[#006BD6]"
                                        />
                                        <span>Pilih Semua Produk ({cartItems.length})</span>
                                    </label>
                                    <span className="text-xs text-[#64748B]">
                                        {selectedItems.length} dipilih untuk checkout
                                    </span>
                                </div>
                            </StaggerItem>

                            {cartItems.map((item, idx) => {
                                const prod = item.product;
                                if (!prod) return null;

                                return (
                                    <StaggerItem key={item.id} index={idx + 1}>
                                        <div className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6]/50 p-4 sm:p-5 flex items-center gap-4 transition-all duration-300">
                                            <input
                                                type="checkbox"
                                                checked={item.is_selected}
                                                onChange={(e) =>
                                                    handleUpdateItem(item.id, {
                                                        is_selected: e.target.checked,
                                                    })
                                                }
                                                className="rounded border-[#E2E8F0] text-[#006BD6] focus:ring-[#006BD6]"
                                            />

                                            <div className="w-20 h-20 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] flex items-center justify-center p-2 shrink-0">
                                                {prod.primary_image ? (
                                                    <img
                                                        src={prod.primary_image.image_path}
                                                        alt={prod.name}
                                                        className="w-full h-full object-contain"
                                                    />
                                                ) : (
                                                    <PackageOpen className="w-8 h-8 text-[#006BD6]" />
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0 space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${
                                                            prod.condition === 'preloved'
                                                                ? 'bg-[#0C2E59]'
                                                                : 'bg-[#006BD6]'
                                                        }`}
                                                    >
                                                        {prod.condition === 'preloved'
                                                            ? 'Preloved'
                                                            : 'Baru'}
                                                    </span>
                                                    {item.variant && (
                                                        <span className="text-[11px] text-[#64748B]">
                                                            Varian: {item.variant}
                                                        </span>
                                                    )}
                                                </div>

                                                <Link
                                                    href={`/produk/${prod.slug}`}
                                                    className="text-sm font-bold text-[#334155] hover:text-[#006BD6] line-clamp-1 block transition"
                                                >
                                                    {prod.name}
                                                </Link>

                                                <p className="text-sm font-extrabold text-[#000000]">
                                                    {formatRupiah(prod.price)}
                                                </p>
                                            </div>

                                            <div className="flex flex-col items-end gap-2.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteItem(item.id)}
                                                    className="text-[#94A3B8] hover:text-red-500 transition cursor-pointer"
                                                    title="Hapus item"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>

                                                <div className="inline-flex items-center border border-[#E2E8F0] rounded-xl bg-[#F5F8FC]">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleUpdateItem(item.id, {
                                                                quantity: Math.max(
                                                                    1,
                                                                    item.quantity - 1
                                                                ),
                                                            })
                                                        }
                                                        className="p-1.5 text-[#334155] hover:text-[#006BD6] cursor-pointer"
                                                    >
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="px-2.5 text-xs font-bold text-[#334155]">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleUpdateItem(item.id, {
                                                                quantity: item.quantity + 1,
                                                            })
                                                        }
                                                        className="p-1.5 text-[#334155] hover:text-[#006BD6] cursor-pointer"
                                                    >
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </StaggerItem>
                                );
                            })}
                        </div>

                        {/* Kolom Kanan: Voucher & Ringkasan Belanja */}
                        <div className="lg:col-span-4 space-y-4">
                            <StaggerItem index={1}>
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3.5">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#334155]">
                                            <TicketPercent className="w-4 h-4 text-[#006BD6]" />
                                            <span>Gunakan Kode Promo / Voucher</span>
                                        </div>
                                        <Link
                                            href="/promo"
                                            className="text-[11px] font-semibold text-[#006BD6] hover:underline"
                                        >
                                            Lihat Promo
                                        </Link>
                                    </div>

                                    {appliedPromo && (
                                        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 text-xs text-emerald-900">
                                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                                <div>
                                                    <p className="font-extrabold">
                                                        {appliedPromo.code} —{' '}
                                                        {getPromoLabel(appliedPromo)}
                                                    </p>
                                                    <p className="text-[11px] text-emerald-700">
                                                        {subtotal >= Number(appliedPromo.min_purchase || 0)
                                                            ? 'Potongan aktif diterapkan'
                                                            : `Min. belanja ${formatRupiah(
                                                                  appliedPromo.min_purchase
                                                              )}`}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                disabled={applyingPromo}
                                                onClick={handleRemovePromo}
                                                title="Lepas voucher"
                                                className="p-1.5 rounded-lg text-emerald-700 hover:bg-red-100 hover:text-red-600 transition cursor-pointer"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}

                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            handleApplyPromo(promoInput);
                                        }}
                                        className="flex gap-2"
                                    >
                                        <input
                                            type="text"
                                            value={promoInput}
                                            onChange={(e) => setPromoInput(e.target.value)}
                                            placeholder={
                                                appliedPromo
                                                    ? 'Ganti kode voucher lain...'
                                                    : 'Masukkan kode voucher'
                                            }
                                            className="flex-1 px-3.5 py-2.5 text-xs bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl uppercase font-semibold text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!promoInput.trim() || applyingPromo}
                                            className="px-4 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] disabled:bg-[#94A3B8] text-white text-xs font-bold transition cursor-pointer"
                                        >
                                            {applyingPromo ? '...' : appliedPromo ? 'Ganti' : 'Pakai'}
                                        </button>
                                    </form>

                                    {availablePromos.length > 0 && (
                                        <div className="pt-1 space-y-2">
                                            <p className="text-[11px] font-medium text-[#64748B]">
                                                Pilih atau ganti voucher:
                                            </p>
                                            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                                                {availablePromos.map((p) => {
                                                    const isUsed = usedPromoIds.includes(p.id);
                                                    const isCurrent = appliedPromo?.id === p.id;
                                                    const minNotMet =
                                                        subtotal < Number(p.min_purchase || 0);

                                                    return (
                                                        <div
                                                            key={p.id}
                                                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition ${
                                                                isCurrent
                                                                    ? 'bg-emerald-50/70 border-emerald-300'
                                                                    : isUsed
                                                                    ? 'bg-slate-50 border-slate-200 opacity-65'
                                                                    : 'bg-[#F5F8FC] border-[#E2E8F0] hover:border-[#006BD6]'
                                                            }`}
                                                        >
                                                            <div className="min-w-0">
                                                                <p className="text-[11px] font-extrabold text-[#0C2E59] truncate">
                                                                    {p.code} •{' '}
                                                                    <span className="text-[#006BD6]">
                                                                        {getPromoLabel(p)}
                                                                    </span>
                                                                </p>
                                                                <p className="text-[10px] text-[#64748B]">
                                                                    Min. belanja{' '}
                                                                    {formatRupiah(p.min_purchase)}
                                                                </p>
                                                            </div>

                                                            {isCurrent ? (
                                                                <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold shrink-0">
                                                                    Dipakai
                                                                </span>
                                                            ) : isUsed ? (
                                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 text-slate-600 text-[10px] font-bold shrink-0">
                                                                    <Lock className="w-3 h-3" />
                                                                    Telah Digunakan
                                                                </span>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    disabled={minNotMet || applyingPromo}
                                                                    onClick={() =>
                                                                        handleApplyPromo(p.code)
                                                                    }
                                                                    className="px-3 py-1.5 rounded-lg bg-[#006BD6] hover:bg-[#005BB8] disabled:bg-slate-300 text-white text-[11px] font-bold transition shrink-0 cursor-pointer disabled:cursor-not-allowed"
                                                                >
                                                                    {minNotMet
                                                                        ? 'Min. Kurang'
                                                                        : appliedPromo
                                                                        ? 'Ganti'
                                                                        : 'Pakai'}
                                                                </button>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </StaggerItem>

                            {/* Box Ringkasan Pembayaran */}
                            <StaggerItem index={2}>
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
                                    <h3 className="text-sm font-extrabold text-[#334155]">
                                        Ringkasan Belanja
                                    </h3>

                                    <div className="space-y-2.5 text-xs border-b border-[#E2E8F0] pb-4">
                                        <div className="flex justify-between text-[#64748B]">
                                            <span>Total Harga ({selectedItems.length} barang)</span>
                                            <span className="font-semibold text-[#334155]">
                                                {formatRupiah(subtotal)}
                                            </span>
                                        </div>

                                        {discountAmount > 0 && (
                                            <div className="flex justify-between text-emerald-600">
                                                <span>Diskon Voucher ({appliedPromo?.code})</span>
                                                <span className="font-bold">
                                                    - {formatRupiah(discountAmount)}
                                                </span>
                                            </div>
                                        )}

                                        <div className="flex justify-between text-[#64748B]">
                                            <span>Estimasi Ongkir</span>
                                            <span className="font-semibold text-[#334155]">
                                                {shippingCost === 0 && subtotal > 0
                                                    ? 'Gratis Ongkir'
                                                    : formatRupiah(shippingCost)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-[#334155]">
                                            Total Tagihan
                                        </span>
                                        <span className="text-lg font-extrabold text-[#006BD6]">
                                            {formatRupiah(totalPayment)}
                                        </span>
                                    </div>

                                    <Link
                                        href={selectedItems.length > 0 ? '/checkout' : '#'}
                                        className={`w-full py-3 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                                            selectedItems.length > 0
                                                ? 'bg-[#006BD6] hover:bg-[#005BB8] text-white shadow-sm'
                                                : 'bg-[#E2E8F0] text-[#94A3B8] pointer-events-none'
                                        }`}
                                    >
                                        <span>Lanjut ke Checkout ({selectedItems.length})</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </StaggerItem>
                        </div>
                    </div>
                )}
            </div>
        </MainLayout>
    );
}