import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    MapPin,
    Plus,
    Truck,
    Zap,
    Building2,
    QrCode,
    Wallet,
    ChevronRight,
    ShieldCheck,
    PackageOpen,
    TicketPercent,
    CheckCircle2,
    X,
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

export default function Checkout({
    checkoutItems = [],
    addresses = [],
    availablePromos = [],
    appliedPromo = null,
    usedPromoIds = [],
}) {
    const defaultAddress = addresses.find((a) => a.is_default) || addresses[0] || null;
    const [showAddressModal, setShowAddressModal] = useState(addresses.length === 0);
    const [promoInput, setPromoInput] = useState('');
    const [applyingPromo, setApplyingPromo] = useState(false);

    const checkoutForm = useForm({
        address_id: defaultAddress ? defaultAddress.id : '',
        shipping_method: 'reguler',
        payment_method: 'transfer_bank',
        notes: '',
    });

    const addressForm = useForm({
        label: 'Kos / Rumah',
        recipient_name: '',
        phone: '',
        address_line: '',
        district: '',
        city: 'Medan',
        postal_code: '',
        is_default: true,
    });

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const subtotal = checkoutItems.reduce((sum, item) => {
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

    const baseShippingCost =
        checkoutForm.data.shipping_method === 'express'
            ? 35000
            : subtotal >= 250000
            ? 0
            : 15000;

    const shippingCost = isFreeShippingPromo ? 0 : baseShippingCost;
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

    const handleSaveNewAddress = (e) => {
        e.preventDefault();
        addressForm.post('/profil/alamat', {
            preserveScroll: true,
            onSuccess: () => {
                addressForm.reset();
                setShowAddressModal(false);
            },
        });
    };

    const handleSubmitOrder = (e) => {
        e.preventDefault();
        checkoutForm.post('/checkout');
    };

    return (
        <MainLayout>
            <Head title="Checkout Pesanan - CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <Link href="/keranjang" className="hover:text-[#006BD6] transition">
                        Keranjang
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155]">Checkout</span>
                </div>

                <h1 className="text-2xl font-extrabold text-[#0C2E59]">
                    Checkout <span className="text-[#006BD6]">Pesanan</span>
                </h1>

                <form
                    onSubmit={handleSubmitOrder}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                    {/* Kolom Kiri */}
                    <div className="lg:col-span-8 space-y-5">
                        {/* 1. Alamat Pengiriman */}
                        <StaggerItem index={0}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#334155]">
                                        <MapPin className="w-4 h-4 text-[#006BD6]" />
                                        <span>Alamat Pengiriman</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddressModal(true)}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#006BD6] hover:underline cursor-pointer"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Tambah Alamat Baru</span>
                                    </button>
                                </div>

                                {addresses.length === 0 ? (
                                    <div className="p-5 rounded-xl bg-[#F5F8FC] border border-dashed border-[#006BD6]/40 text-center space-y-2">
                                        <p className="text-xs text-[#64748B]">
                                            Kamu belum memiliki alamat pengiriman tersimpan.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setShowAddressModal(true)}
                                            className="px-4 py-2 rounded-xl bg-[#006BD6] text-white text-xs font-semibold cursor-pointer"
                                        >
                                            + Tambah Alamat Sekarang
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {addresses.map((addr) => {
                                            const selected =
                                                Number(checkoutForm.data.address_id) === addr.id;
                                            return (
                                                <div
                                                    key={addr.id}
                                                    onClick={() =>
                                                        checkoutForm.setData('address_id', addr.id)
                                                    }
                                                    className={`cursor-pointer p-4 rounded-xl border transition-all ${
                                                        selected
                                                            ? 'border-[#006BD6] bg-[#F5F8FC] ring-2 ring-[#006BD6]/15'
                                                            : 'border-[#E2E8F0] hover:border-[#006BD6]/50'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between mb-1.5">
                                                        <span className="px-2 py-0.5 rounded bg-[#006BD6]/10 text-[#006BD6] text-[10px] font-bold">
                                                            {addr.label}
                                                        </span>
                                                        {addr.is_default && (
                                                            <span className="text-[10px] font-bold text-[#0C2E59]">
                                                                Utama
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs font-extrabold text-[#334155]">
                                                        {addr.recipient_name} • {addr.phone}
                                                    </p>
                                                    <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                                                        {addr.address_line}, {addr.district},{' '}
                                                        {addr.city} {addr.postal_code}
                                                    </p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                {checkoutForm.errors.address_id && (
                                    <p className="text-xs text-red-600">
                                        Pilih alamat pengiriman terlebih dahulu.
                                    </p>
                                )}
                            </div>
                        </StaggerItem>

                        {/* 2. Daftar Produk Dipesan */}
                        <StaggerItem index={1}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
                                <h2 className="text-sm font-extrabold text-[#334155]">
                                    Produk Dipesan ({checkoutItems.length})
                                </h2>
                                <div className="divide-y divide-[#E2E8F0]">
                                    {checkoutItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-3.5"
                                        >
                                            <div className="w-14 h-14 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] flex items-center justify-center p-1.5 shrink-0">
                                                {item.product?.primary_image ? (
                                                    <img
                                                        src={item.product.primary_image.image_path}
                                                        alt={item.product.name}
                                                        className="w-full h-full object-contain"
                                                    />
                                                ) : (
                                                    <PackageOpen className="w-6 h-6 text-[#006BD6]" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-[#334155] truncate">
                                                    {item.product?.name}
                                                </p>
                                                <p className="text-[11px] text-[#64748B]">
                                                    {item.variant
                                                        ? `Varian: ${item.variant} • `
                                                        : ''}
                                                    {item.quantity} x{' '}
                                                    {formatRupiah(item.product?.price || 0)}
                                                </p>
                                            </div>
                                            <p className="text-xs font-extrabold text-[#000000]">
                                                {formatRupiah(
                                                    (item.product?.price || 0) * item.quantity
                                                )}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-2">
                                    <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                                        Catatan untuk Penjual (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        value={checkoutForm.data.notes}
                                        onChange={(e) =>
                                            checkoutForm.setData('notes', e.target.value)
                                        }
                                        placeholder="Contoh: Titip di pos satpam gerbang kampus..."
                                        className="w-full px-3.5 py-2 text-xs bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                                    />
                                </div>
                            </div>
                        </StaggerItem>

                        {/* 3. Metode Pengiriman & Pembayaran */}
                        <StaggerItem index={2}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
                                    <h3 className="text-sm font-extrabold text-[#334155]">
                                        Metode Pengiriman
                                    </h3>

                                    <div
                                        onClick={() =>
                                            checkoutForm.setData('shipping_method', 'reguler')
                                        }
                                        className={`cursor-pointer p-3.5 rounded-xl border flex items-center justify-between transition ${
                                            checkoutForm.data.shipping_method === 'reguler'
                                                ? 'border-[#006BD6] bg-[#F5F8FC]'
                                                : 'border-[#E2E8F0]'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <Truck className="w-4 h-4 text-[#006BD6]" />
                                            <div>
                                                <p className="text-xs font-bold text-[#334155]">
                                                    Reguler (2-5 Hari)
                                                </p>
                                                <p className="text-[10px] text-[#64748B]">
                                                    Gratis min. belanja Rp 250rb
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-extrabold text-[#006BD6]">
                                            {subtotal >= 250000 ? 'GRATIS' : 'Rp 15.000'}
                                        </span>
                                    </div>

                                    <div
                                        onClick={() =>
                                            checkoutForm.setData('shipping_method', 'express')
                                        }
                                        className={`cursor-pointer p-3.5 rounded-xl border flex items-center justify-between transition ${
                                            checkoutForm.data.shipping_method === 'express'
                                                ? 'border-[#006BD6] bg-[#F5F8FC]'
                                                : 'border-[#E2E8F0]'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <Zap className="w-4 h-4 text-[#0C2E59]" />
                                            <div>
                                                <p className="text-xs font-bold text-[#334155]">
                                                    Express (1-2 Hari)
                                                </p>
                                                <p className="text-[10px] text-[#64748B]">
                                                    Prioritas pengemasan cepat
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-extrabold text-[#334155]">
                                            Rp 35.000
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
                                    <h3 className="text-sm font-extrabold text-[#334155]">
                                        Metode Pembayaran
                                    </h3>

                                    {[
                                        {
                                            id: 'transfer_bank',
                                            label: 'Transfer Bank (Virtual Account)',
                                            desc: 'BCA, BNI, BRI, Mandiri',
                                            icon: Building2,
                                        },
                                        {
                                            id: 'qris',
                                            label: 'QRIS Instan',
                                            desc: 'Scan QR semua aplikasi',
                                            icon: QrCode,
                                        },
                                        {
                                            id: 'e_wallet',
                                            label: 'E-Wallet',
                                            desc: 'GoPay, OVO, DANA, ShopeePay',
                                            icon: Wallet,
                                        },
                                    ].map((method) => {
                                        const Icon = method.icon;
                                        const active =
                                            checkoutForm.data.payment_method === method.id;
                                        return (
                                            <div
                                                key={method.id}
                                                onClick={() =>
                                                    checkoutForm.setData(
                                                        'payment_method',
                                                        method.id
                                                    )
                                                }
                                                className={`cursor-pointer p-3 rounded-xl border flex items-center gap-3 transition ${
                                                    active
                                                        ? 'border-[#006BD6] bg-[#F5F8FC]'
                                                        : 'border-[#E2E8F0]'
                                                }`}
                                            >
                                                <Icon className="w-4 h-4 text-[#006BD6] shrink-0" />
                                                <div>
                                                    <p className="text-xs font-bold text-[#334155]">
                                                        {method.label}
                                                    </p>
                                                    <p className="text-[10px] text-[#64748B]">
                                                        {method.desc}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </StaggerItem>
                    </div>

                    {/* Kolom Kanan: Voucher & Ringkasan Pembayaran */}
                    <div className="lg:col-span-4 space-y-4">
                        <StaggerItem index={1}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3.5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#334155]">
                                        <TicketPercent className="w-4 h-4 text-[#006BD6]" />
                                        <span>Kode Promo / Voucher</span>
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

                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={promoInput}
                                        onChange={(e) => setPromoInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleApplyPromo(promoInput);
                                            }
                                        }}
                                        placeholder={
                                            appliedPromo
                                                ? 'Ganti kode voucher lain...'
                                                : 'Masukkan kode voucher'
                                        }
                                        className="flex-1 px-3.5 py-2.5 text-xs bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl uppercase font-semibold text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                                    />
                                    <button
                                        type="button"
                                        disabled={!promoInput.trim() || applyingPromo}
                                        onClick={() => handleApplyPromo(promoInput)}
                                        className="px-4 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] disabled:bg-[#94A3B8] text-white text-xs font-bold transition cursor-pointer"
                                    >
                                        {applyingPromo ? '...' : appliedPromo ? 'Ganti' : 'Pakai'}
                                    </button>
                                </div>

                                {availablePromos.length > 0 && (
                                    <div className="pt-1 space-y-2">
                                        <p className="text-[11px] font-medium text-[#64748B]">
                                            Pilih atau ganti voucher:
                                        </p>
                                        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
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

                        {/* Ringkasan Pembayaran */}
                        <StaggerItem index={2}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
                                <h3 className="text-sm font-extrabold text-[#334155]">
                                    Ringkasan Pembayaran
                                </h3>

                                <div className="space-y-2.5 text-xs border-b border-[#E2E8F0] pb-4">
                                    <div className="flex justify-between text-[#64748B]">
                                        <span>Subtotal Produk</span>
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
                                        <span>Biaya Pengiriman</span>
                                        <span className="font-semibold text-[#334155]">
                                            {shippingCost === 0
                                                ? 'Gratis Ongkir'
                                                : formatRupiah(shippingCost)}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-[#334155]">
                                        Total Pembayaran
                                    </span>
                                    <span className="text-xl font-extrabold text-[#006BD6]">
                                        {formatRupiah(totalPayment)}
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    disabled={checkoutForm.processing || addresses.length === 0}
                                    className="w-full py-3.5 px-4 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] disabled:bg-[#94A3B8] text-white text-sm font-semibold transition shadow-sm cursor-pointer"
                                >
                                    {checkoutForm.processing
                                        ? 'Memproses...'
                                        : 'Buat Pesanan Sekarang'}
                                </button>

                                <div className="flex items-center gap-2 text-[11px] text-[#64748B] pt-1">
                                    <ShieldCheck className="w-4 h-4 text-[#006BD6] shrink-0" />
                                    <span>
                                        Transaksi aman & dilindungi jaminan kualitas CampusKit.
                                    </span>
                                </div>
                            </div>
                        </StaggerItem>
                    </div>
                </form>
            </div>

            {/* Modal Tambah Alamat */}
            {showAddressModal && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl border border-[#E2E8F0] max-w-md w-full p-6 space-y-4 shadow-xl">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-extrabold text-[#0C2E59]">
                                Tambah Alamat Pengiriman
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowAddressModal(false)}
                                className="text-[#94A3B8] hover:text-[#334155]"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveNewAddress} className="space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="font-semibold text-[#334155] block mb-1">
                                        Label Alamat
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={addressForm.data.label}
                                        onChange={(e) =>
                                            addressForm.setData('label', e.target.value)
                                        }
                                        placeholder="Kos / Rumah / Kampus"
                                        className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="font-semibold text-[#334155] block mb-1">
                                        Nama Penerima
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={addressForm.data.recipient_name}
                                        onChange={(e) =>
                                            addressForm.setData('recipient_name', e.target.value)
                                        }
                                        placeholder="Nama lengkap"
                                        className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="font-semibold text-[#334155] block mb-1">
                                    Nomor WhatsApp / HP
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={addressForm.data.phone}
                                    onChange={(e) => addressForm.setData('phone', e.target.value)}
                                    placeholder="0812xxxxxxxx"
                                    className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                />
                            </div>

                            <div>
                                <label className="font-semibold text-[#334155] block mb-1">
                                    Alamat Lengkap
                                </label>
                                <textarea
                                    required
                                    rows={2}
                                    value={addressForm.data.address_line}
                                    onChange={(e) =>
                                        addressForm.setData('address_line', e.target.value)
                                    }
                                    placeholder="Nama jalan, nomor rumah/kos, patokan..."
                                    className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                                <div>
                                    <label className="font-semibold text-[#334155] block mb-1">
                                        Kecamatan
                                    </label>
                                    <input
                                        type="text"
                                        value={addressForm.data.district}
                                        onChange={(e) =>
                                            addressForm.setData('district', e.target.value)
                                        }
                                        placeholder="Medan Baru"
                                        className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="font-semibold text-[#334155] block mb-1">
                                        Kota
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={addressForm.data.city}
                                        onChange={(e) =>
                                            addressForm.setData('city', e.target.value)
                                        }
                                        className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="font-semibold text-[#334155] block mb-1">
                                        Kode Pos
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={addressForm.data.postal_code}
                                        onChange={(e) =>
                                            addressForm.setData('postal_code', e.target.value)
                                        }
                                        placeholder="20155"
                                        className="w-full px-3 py-2 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                    />
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowAddressModal(false)}
                                    className="px-4 py-2 rounded-xl border border-[#E2E8F0] text-[#64748B] font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={addressForm.processing}
                                    className="px-5 py-2 rounded-xl bg-[#006BD6] text-white font-semibold"
                                >
                                    Simpan Alamat
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </MainLayout>
    );
}