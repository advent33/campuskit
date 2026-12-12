import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    Check,
    Copy,
    Clock,
    CreditCard,
    Landmark,
    ShieldCheck,
    ArrowRight,
    ChevronRight,
    PackageOpen,
    CheckCircle2,
    Eye,
    Home,
    ListChecks,
    Truck,
} from 'lucide-react';

export default function Payment({
    order,
    midtransClientKey,
    midtransIsProduction = false,
    autoOpenSnap = false,
}) {
    const isUnpaid = ['belum_dibayar', 'menunggu_pembayaran'].includes(order?.status);
    const snapToken = order?.payment?.snap_token;

    const [snapReady, setSnapReady] = useState(false);
    const [copiedField, setCopiedField] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [paymentMessage, setPaymentMessage] = useState('');
    const [successImgError, setSuccessImgError] = useState(false);
    const [pendingImgError, setPendingImgError] = useState(false);
    const hasAutoOpenedRef = useRef(false);

    const [secondsLeft, setSecondsLeft] = useState(() => {
        if (!order?.created_at) return 23 * 3600 + 59 * 60;
        const deadline = new Date(order.created_at).getTime() + 24 * 60 * 60 * 1000;
        return Math.max(0, Math.floor((deadline - Date.now()) / 1000));
    });

    // Load script Midtrans Snap.js
    useEffect(() => {
        if (!isUnpaid || !midtransClientKey) return;

        const scriptUrl = midtransIsProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';

        const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
        if (existingScript) {
            if (window.snap) setSnapReady(true);
            else existingScript.addEventListener('load', () => setSnapReady(true));
            return;
        }

        const script = document.createElement('script');
        script.src = scriptUrl;
        script.setAttribute('data-client-key', midtransClientKey);
        script.async = true;
        script.onload = () => setSnapReady(true);
        document.body.appendChild(script);
    }, [isUnpaid, midtransClientKey, midtransIsProduction]);

    useEffect(() => {
        if (!isUnpaid) return;
        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [isUnpaid]);

    const syncStatusWithBackend = useCallback(
        (result = {}) => {
            setSubmitting(true);
            router.post(
                `/pembayaran/${order.order_number}/midtrans-sync`,
                {
                    order_id: result.order_id || order?.payment?.midtrans_order_id,
                    transaction_status: result.transaction_status || '',
                },
                {
                    preserveScroll: true,
                    onFinish: () => setSubmitting(false),
                }
            );
        },
        [order.order_number, order?.payment?.midtrans_order_id]
    );

    const openMidtransSnap = useCallback(() => {
        if (!window.snap || !snapToken) {
            setPaymentMessage('Token pembayaran sedang disiapkan, silakan muat ulang halaman.');
            return;
        }

        setPaymentMessage('');
        window.snap.pay(snapToken, {
            onSuccess: (result) => {
                syncStatusWithBackend(result);
            },
            onPending: (result) => {
                setPaymentMessage(
                    'Instruksi pembayaran telah dibuat. Selesaikan pembayaran sesuai channel yang dipilih, lalu klik "Cek Status Pembayaran".'
                );
                syncStatusWithBackend(result);
            },
            onError: () => {
                setPaymentMessage('Terjadi kendala saat memproses pembayaran. Silakan coba lagi.');
            },
            onClose: () => {
                setPaymentMessage(
                    'Jendela pembayaran ditutup. Klik tombol "Bayar Sekarang (Midtrans)" untuk melanjutkan.'
                );
            },
        });
    }, [snapToken, syncStatusWithBackend]);

    // Otomatis buka popup Midtrans saat baru diarahkan dari halaman Checkout
    useEffect(() => {
        if (isUnpaid && autoOpenSnap && snapReady && snapToken && !hasAutoOpenedRef.current) {
            hasAutoOpenedRef.current = true;
            openMidtransSnap();
        }
    }, [isUnpaid, autoOpenSnap, snapReady, snapToken, openMidtransSnap]);

    const formatCountdown = (totalSec) => {
        const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
        const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
        const secs = String(totalSec % 60).padStart(2, '0');
        return `${hrs}:${mins}:${secs}`;
    };

    const formatRupiah = (amount) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));

    const formatDateTime = (dateString, addHours = 0) => {
        const d = dateString ? new Date(dateString) : new Date();
        if (addHours) d.setHours(d.getHours() + addHours);
        return d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleCopy = (text, key) => {
        navigator.clipboard?.writeText(String(text));
        setCopiedField(key);
        setTimeout(() => setCopiedField(''), 1800);
    };

    const paymentChannelLabel = order?.payment?.payment_channel || 'Midtrans Payment Gateway';
    const items = order?.items || [];
    const totalQty = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);

    // =========================================================================
    // TAMPILAN SETELAH PEMBAYARAN BERHASIL
    // =========================================================================
    if (!isUnpaid) {
        return (
            <MainLayout>
                <Head title={`Pesanan Berhasil - ${order.order_number}`} />

                <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                    {/* Hero Card Pesanan Berhasil Dibuat (Rasio 1376 x 546) */}
                    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E2E8F0] bg-gradient-to-r from-[#F4F9FF] via-[#EBF3FE] to-[#DCEAFE] min-h-[380px] sm:min-h-[430px] lg:aspect-[1376/546] flex items-center">
                        {!successImgError && (
                            <>
                                <img
                                    src="/images/banners/payment-success.png"
                                    alt="Pesanan Berhasil Dibuat"
                                    onError={() => setSuccessImgError(true)}
                                    className="absolute inset-0 w-full h-full object-cover object-[62%_center] sm:object-[76%_center] lg:object-right scale-[1.03] z-0 transition-all duration-500"
                                />
                                {/* Gradasi awal yang tebal di sisi kiri agar teks tetap kontras */}
                                <div
                                    aria-hidden="true"
                                    className="lg:hidden absolute inset-0 z-[1] bg-gradient-to-r from-[#F4F9FF] via-[#EFF6FF]/95 to-transparent pointer-events-none"
                                />
                            </>
                        )}

                        {/* Konten Sisi Kiri */}
                        <div className="relative z-10 w-full px-6 py-7 sm:px-10 lg:px-14 lg:py-10">
                            <div className="w-full sm:w-[70%] lg:w-[46%] space-y-5">
                                {/* Ikon Centang Hijau dengan Confetti */}
                                <div className="relative inline-flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 -ml-2">
                                    <span
                                        className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-400/20 animate-ping"
                                        style={{ animationDuration: '2.6s' }}
                                    />

                                    <svg
                                        viewBox="0 0 160 160"
                                        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                                        fill="none"
                                    >
                                        <g className="animate-pulse" style={{ animationDuration: '2s' }}>
                                            <path d="M56 44 L44 20 Q42 16 46 15 Q50 15 51 19 Z" fill="#10B981" />
                                            <path d="M102 43 L117 20 Q119 16 123 18 Q126 20 123 24 Z" fill="#10B981" />
                                            <path d="M112 57 L134 43 Q138 41 140 44 Q141 48 137 49 Z" fill="#3B82F6" />
                                            <path d="M114 94 L137 108 Q141 110 139 114 Q136 117 132 115 Z" fill="#10B981" />
                                            <path d="M100 113 L113 134 Q115 138 112 140 Q108 141 106 137 Z" fill="#3B82F6" />
                                            <path d="M60 114 L49 134 Q47 138 43 136 Q40 134 42 130 Z" fill="#10B981" />
                                            <path d="M46 98 L28 113 Q24 116 22 112 Q20 109 24 106 Z" fill="#10B981" />
                                            <path d="M41 78 L16 78 Q12 78 12 74 Q12 70 16 70 Z" fill="#10B981" />
                                            <path d="M47 58 L27 49 Q23 47 25 43 Q27 40 31 42 Z" fill="#3B82F6" />
                                        </g>
                                    </svg>

                                    <div className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#109E6B] text-white flex items-center justify-center shadow-sm">
                                        <Check className="w-6 h-6 sm:w-7 sm:h-7 stroke-[3.5]" />
                                    </div>
                                </div>

                                {/* Judul & Deskripsi */}
                                <div className="space-y-2">
                                    <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#0C2E59] leading-tight">
                                        Pesanan Berhasil Dibuat!
                                    </h1>
                                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                                        Terima kasih telah berbelanja di CampusKit. Pesanan kamu
                                        telah berhasil diproses dan sedang kami siapkan.
                                    </p>
                                </div>

                                {/* Box Nomor Pesanan */}
                                <div className="w-full max-w-md flex items-center justify-between gap-4 bg-white/95 backdrop-blur-2xs px-4 py-3.5 rounded-2xl border border-[#DCE8F8] shadow-2xs">
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="w-10 h-10 rounded-xl bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center shrink-0">
                                            <ListChecks className="w-5 h-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[11px] text-[#64748B]">Nomor Pesanan</p>
                                            <p className="text-sm font-extrabold text-[#0C2E59] tracking-wide truncate">
                                                {order.order_number}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleCopy(order.order_number, 'order_done')}
                                        className="p-2 rounded-lg hover:bg-[#F5F8FC] text-[#64748B] hover:text-[#006BD6] transition cursor-pointer shrink-0"
                                        title="Salin Nomor Pesanan"
                                    >
                                        {copiedField === 'order_done' ? (
                                            <Check className="w-4 h-4 text-emerald-600" />
                                        ) : (
                                            <Copy className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>

                                {/* Info Total Pembayaran & Metode Pembayaran */}
                                <div className="flex flex-wrap items-center gap-x-10 gap-y-4 pt-1">
                                    <div>
                                        <p className="text-[11px] text-[#64748B]">
                                            Total Pembayaran
                                        </p>
                                        <p className="text-lg sm:text-xl font-extrabold text-[#006BD6] mt-0.5">
                                            {formatRupiah(order.total_amount)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[11px] text-[#64748B]">
                                            Metode Pembayaran
                                        </p>
                                        <p className="text-sm font-extrabold text-[#0C2E59] flex items-center gap-1.5 mt-1">
                                            <Landmark className="w-4 h-4 text-[#006BD6] shrink-0" />
                                            <span>{paymentChannelLabel}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* 2 Tombol Aksi */}
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <Link
                                        href="/pesanan-saya"
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-bold shadow-xs transition"
                                    >
                                        <Eye className="w-4 h-4" />
                                        <span>Lihat Pesanan</span>
                                    </Link>
                                    <Link
                                        href="/"
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#DCE8F8] text-xs font-bold transition"
                                    >
                                        <Home className="w-4 h-4 text-[#006BD6]" />
                                        <span>Kembali ke Beranda</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section Detail Pesanan */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-extrabold text-[#0C2E59]">
                                Detail Pesanan
                            </h2>
                            <Link
                                href="/pesanan-saya"
                                className="text-xs font-semibold text-[#006BD6] hover:underline flex items-center gap-1"
                            >
                                <span>Lihat Semua Pesanan</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
                                <h3 className="text-sm font-extrabold text-[#334155]">
                                    Daftar Produk
                                </h3>

                                <div className="divide-y divide-[#E2E8F0]">
                                    {items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="py-4 first:pt-0 flex items-center gap-4"
                                        >
                                            <div className="w-16 h-16 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] flex items-center justify-center p-2 shrink-0">
                                                {item.product?.primary_image ? (
                                                    <img
                                                        src={item.product.primary_image.image_path}
                                                        alt={item.product_name || item.product?.name}
                                                        className="w-full h-full object-contain"
                                                    />
                                                ) : (
                                                    <PackageOpen className="w-7 h-7 text-[#006BD6]" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs sm:text-sm font-bold text-[#334155] truncate">
                                                    {item.product_name || item.product?.name}
                                                </p>
                                                <p className="text-[11px] text-[#64748B] mt-0.5">
                                                    {item.variant ? `Varian: ${item.variant} • ` : ''}
                                                    Jumlah: x{item.quantity}
                                                </p>
                                                <p className="text-xs font-bold text-[#006BD6] mt-1">
                                                    {formatRupiah(item.price)}
                                                </p>
                                            </div>
                                            <p className="text-xs sm:text-sm font-extrabold text-[#0C2E59]">
                                                {formatRupiah(item.subtotal || item.price * item.quantity)}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                                    <span className="text-xs font-semibold text-[#64748B]">
                                        Total Produk ({totalQty} barang)
                                    </span>
                                    <span className="text-base font-extrabold text-[#006BD6]">
                                        {formatRupiah(order.total_amount)}
                                    </span>
                                </div>
                            </div>

                            <div className="lg:col-span-5 space-y-4">
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
                                    <h3 className="text-sm font-extrabold text-[#334155]">
                                        Informasi Pengiriman
                                    </h3>
                                    <div className="space-y-2 text-[#475569]">
                                        <div className="flex justify-between gap-4">
                                            <span className="text-[#64748B]">Nama Penerima</span>
                                            <span className="font-bold text-[#334155] text-right">
                                                {order.recipient_name}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-[#64748B]">No. HP</span>
                                            <span className="font-semibold text-[#334155]">
                                                {order.recipient_phone}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-[#64748B] shrink-0">Alamat</span>
                                            <span className="text-right text-[#334155] leading-relaxed">
                                                {order.shipping_address}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between">
                                        <span className="text-[#64748B] flex items-center gap-1.5">
                                            <Truck className="w-4 h-4 text-[#006BD6]" />
                                            <span>Estimasi Pengiriman</span>
                                        </span>
                                        <span className="font-bold text-[#0C2E59]">
                                            {order.shipping_method === 'express' ? '1 - 2 hari' : '2 - 5 hari'}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
                                    <h3 className="text-sm font-extrabold text-[#334155]">
                                        Status Pembayaran
                                    </h3>
                                    <div className="p-3.5 rounded-xl bg-[#EAF4FF] border border-[#CFE4FF] flex items-start gap-2.5">
                                        <CheckCircle2 className="w-4 h-4 text-[#006BD6] shrink-0 mt-0.5" />
                                        <div>
                                            <p className="font-bold text-[#0C2E59]">
                                                Terverifikasi via {paymentChannelLabel}
                                            </p>
                                            <p className="text-[11px] text-[#475569] mt-0.5">
                                                Pesanan kamu sedang diproses oleh penjual.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </MainLayout>
        );
    }

    // =========================================================================
    // TAMPILAN SEBELUM PEMBAYARAN SELESAI (MIDTRANS SNAP)
    // =========================================================================
    return (
        <MainLayout>
            <Head title={`Selesaikan Pembayaran - ${order.order_number}`} />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <Link href="/checkout" className="hover:text-[#006BD6] transition">
                        Checkout
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155]">Pembayaran</span>
                </div>

                {/* Banner Header (Rasio 1376 x 210) */}
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#CFE4FF] bg-gradient-to-r from-[#EAF4FF] via-[#F3F8FF] to-[#DCEAFE] min-h-[175px] sm:min-h-[195px] lg:aspect-[1376/210] flex items-center">
                    {!pendingImgError && (
                        <>
                            <img
                                src="/images/banners/payment-pending.png"
                                alt="Selesaikan Pembayaran"
                                onError={() => setPendingImgError(true)}
                                className="absolute inset-0 w-full h-full object-cover object-[78%_center] sm:object-[76%_center] lg:object-right scale-[1.03] z-0 transition-all duration-500"
                            />
                            {/* Gradasi sisi kiri agar teks tetap terbaca di layar kecil */}
                            <div
                                aria-hidden="true"
                                className="lg:hidden absolute inset-0 z-[1] bg-gradient-to-r from-[#F4F9FF] via-[#EFF6FF]/95 to-transparent pointer-events-none"
                            />
                        </>
                    )}

                    {/* Konten Teks Asli */}
                    <div className="relative z-10 w-full px-6 py-6 sm:px-8">
                        <div className="space-y-2.5 max-w-xl">
                            <span className="inline-block px-3 py-1 rounded-full bg-[#006BD6] text-white text-[10px] font-extrabold tracking-wider uppercase">
                                MIDTRANS SECURE PAYMENT
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2E59]">
                                Selesaikan Pembayaran
                            </h1>
                            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                                Pilih metode pembayaran favoritmu (Virtual Account Bank, QRIS, GoPay,
                                OVO, DANA, atau Kartu Kredit) melalui popup Midtrans di bawah ini.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Konten Utama 2 Kolom */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Kolom Kiri */}
                    <div className="lg:col-span-8 space-y-5">
                        {/* Card 1: Detail Pembayaran */}
                        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
                            <h2 className="text-sm font-extrabold text-[#0C2E59] flex items-center gap-2">
                                <ListChecks className="w-4 h-4 text-[#006BD6]" />
                                <span>Detail Pembayaran</span>
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-[11px] text-[#64748B]">No. Pesanan</p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-sm font-extrabold text-[#0C2E59]">
                                                {order.order_number}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleCopy(order.order_number, 'order_no')}
                                                className="text-[#006BD6] hover:text-[#005BB8] cursor-pointer"
                                                title="Salin Nomor Pesanan"
                                            >
                                                {copiedField === 'order_no' ? (
                                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                ) : (
                                                    <Copy className="w-3.5 h-3.5" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[11px] text-[#64748B]">Tanggal Pemesanan</p>
                                        <p className="text-xs font-bold text-[#334155] mt-0.5">
                                            {formatDateTime(order.created_at)}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <p className="text-[11px] text-[#64748B]">Total Pembayaran</p>
                                        <p className="text-xl font-extrabold text-[#006BD6] mt-0.5">
                                            {formatRupiah(order.total_amount)}
                                        </p>
                                    </div>
                                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-100 flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 text-xs text-red-700">
                                            <Clock className="w-4 h-4 shrink-0" />
                                            <div>
                                                <p className="text-[10px] text-red-500">
                                                    Batas Waktu Pembayaran
                                                </p>
                                                <p className="font-bold">
                                                    {formatDateTime(order.created_at, 24)}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-extrabold">
                                            {formatCountdown(secondsLeft)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Card 2: Tombol Aksi Midtrans Snap */}
                        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-5">
                            <div className="space-y-1">
                                <h2 className="text-sm font-extrabold text-[#0C2E59]">
                                    Pembayaran Online via Midtrans
                                </h2>
                                <p className="text-xs text-[#64748B]">
                                    Mendukung Virtual Account (BCA, BNI, BRI, Mandiri, Permata),
                                    QRIS, GoPay, ShopeePay, dan Kartu Kredit/Debit.
                                </p>
                            </div>

                            {paymentMessage && (
                                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                                    {paymentMessage}
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <button
                                    type="button"
                                    disabled={!snapReady || !snapToken || submitting}
                                    onClick={openMidtransSnap}
                                    className="w-full py-3.5 px-5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] disabled:bg-[#94A3B8] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                                >
                                    <CreditCard className="w-4 h-4" />
                                    <span>
                                        {!snapReady
                                            ? 'Memuat Midtrans...'
                                            : 'Bayar Sekarang (Midtrans)'}
                                    </span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>

                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => syncStatusWithBackend()}
                                    className="w-full py-3.5 px-5 rounded-xl border border-[#E2E8F0] hover:border-[#006BD6] text-[#334155] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                                >
                                    <CheckCircle2 className="w-4 h-4 text-[#006BD6]" />
                                    <span>
                                        {submitting
                                            ? 'Memeriksa Status...'
                                            : 'Cek Status Pembayaran'}
                                    </span>
                                </button>
                            </div>

                            <p className="text-[11px] text-center text-[#64748B] flex items-center justify-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5 text-[#006BD6]" />
                                <span>
                                    Transaksi diproses dan dienkripsi secara aman oleh Midtrans.
                                </span>
                            </p>
                        </div>
                    </div>

                    {/* Kolom Kanan: Ringkasan Pesanan */}
                    <div className="lg:col-span-4 space-y-4">
                        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-extrabold text-[#0C2E59]">
                                    Ringkasan Pesanan
                                </h3>
                                <Link
                                    href="/pesanan-saya"
                                    className="text-[11px] font-semibold text-[#006BD6] hover:underline"
                                >
                                    Lihat Detail Pesanan →
                                </Link>
                            </div>

                            <div className="space-y-3 border-b border-[#E2E8F0] pb-4">
                                {items.map((item) => (
                                    <div key={item.id} className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-[#F5F8FC] border border-[#E2E8F0] flex items-center justify-center p-1.5 shrink-0">
                                            {item.product?.primary_image ? (
                                                <img
                                                    src={item.product.primary_image.image_path}
                                                    alt={item.product_name || item.product?.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            ) : (
                                                <PackageOpen className="w-5 h-5 text-[#006BD6]" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-[#334155] truncate">
                                                {item.product_name || item.product?.name}
                                            </p>
                                            <p className="text-[10px] text-[#64748B]">
                                                {item.variant ? `${item.variant} • ` : ''}
                                                Qty: {item.quantity}
                                            </p>
                                            <p className="text-xs font-extrabold text-[#0C2E59] mt-0.5">
                                                {formatRupiah(item.price)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-2 text-xs border-b border-[#E2E8F0] pb-3.5">
                                <div className="flex justify-between text-[#64748B]">
                                    <span>Total Harga ({totalQty} barang)</span>
                                    <span className="font-semibold text-[#334155]">
                                        {formatRupiah(order.subtotal)}
                                    </span>
                                </div>
                                {Number(order.discount_amount || 0) > 0 && (
                                    <div className="flex justify-between text-emerald-600">
                                        <span>Diskon Voucher</span>
                                        <span className="font-bold">
                                            - {formatRupiah(order.discount_amount)}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between text-[#64748B]">
                                    <span>Ongkir</span>
                                    <span className="font-semibold text-[#334155]">
                                        {Number(order.shipping_cost || 0) === 0
                                            ? 'Gratis Ongkir'
                                            : formatRupiah(order.shipping_cost)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#334155]">
                                    Total Pembayaran
                                </span>
                                <span className="text-lg font-extrabold text-[#006BD6]">
                                    {formatRupiah(order.total_amount)}
                                </span>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3.5">
                            <div className="flex items-start gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-[#EAF4FF] text-[#006BD6] flex items-center justify-center shrink-0">
                                    <ShieldCheck className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="text-xs font-extrabold text-[#0C2E59]">
                                        Pembayaran Aman
                                    </h4>
                                    <p className="text-[11px] text-[#64748B] mt-0.5">
                                        Transaksi kamu 100% aman dengan sistem pembayaran Midtrans.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 gap-2 pt-1">
                                {['BCA', 'BRI', 'BNI', 'Mandiri', 'QRIS', 'GoPay', 'ShopeePay', 'Permata'].map(
                                    (logo) => (
                                        <div
                                            key={logo}
                                            className="py-1.5 px-2 rounded-lg bg-[#F5F8FC] border border-[#E2E8F0] text-center text-[10px] font-extrabold text-[#0C2E59]"
                                        >
                                            {logo}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}