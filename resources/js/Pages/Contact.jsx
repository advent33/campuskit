import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    ChevronRight,
    Clock,
    CheckCircle2,
    HeartHandshake,
    Mail,
    Phone,
    MapPin,
    AtSign,
    Send,
    MessageSquareText,
    ExternalLink,
    Maximize2,
    Minimize2,
    Navigation,
    Truck,
    ShieldCheck,
    CreditCard,
    Headset,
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

export default function Contact({ contactContent = null, settings = {} }) {
    const storeName = settings.store_name || 'CampusKit';
    const contactEmail = settings.contact_email || 'support@campuskit.id';
    const contactPhone = settings.contact_phone || '0812 3456 7890';
    const companyAddress = 'Jl. Almamater No. 1, Kampus USU, Kota Medan, Sumatera Utara';

    const [heroSrc, setHeroSrc] = useState('/images/contact/HeroBanner.png');
    const [heroError, setHeroError] = useState(false);

    const [laptopSrc, setLaptopSrc] = useState('/images/contact/laptop.png');
    const [laptopError, setLaptopError] = useState(false);

    const [mapExpanded, setMapExpanded] = useState(false);

    const handleHeroError = () => {
        if (heroSrc === '/images/contact/HeroBanner.png') {
            setHeroSrc('/images/HeroBanner.png');
        } else {
            setHeroError(true);
        }
    };

    const handleLaptopError = () => {
        if (laptopSrc === '/images/contact/laptop.png') {
            setLaptopSrc('/images/laptop.png');
        } else {
            setLaptopError(true);
        }
    };

    const form = useForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        agree: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post('/kontak', {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    const advantages = [
        { icon: Truck, title: 'Pengiriman Cepat', desc: 'Pesanan sampai dalam 2-5 hari' },
        { icon: ShieldCheck, title: 'Produk Original', desc: '100% original dan berkualitas' },
        { icon: CreditCard, title: 'Pembayaran Aman', desc: 'Banyak metode pembayaran' },
        { icon: Headset, title: 'Customer Support', desc: 'Siap membantu 24 jam' },
    ];

    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `Politeknik Negeri Medan, ${companyAddress}`
    )}`;

    return (
        <MainLayout>
            <Head title={`Hubungi Kami — ${storeName}`} />

            <div className="max-w-7xl mx-auto px-4 pt-5 space-y-8">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#006BD6]">Kontak</span>
                </nav>

                {/* 1. Hero Banner Kontak (PNG Proporsional Tanpa Terpotong & Tanpa Garis Bawah) */}
                <StaggerItem index={0}>
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#DCEAFE] via-[#E8F1FF] to-[#D4E6FF] min-h-[240px] sm:min-h-[270px] flex items-center">
                        {/* Background Image HeroBanner.png (Desktop & Tablet) */}
                        {!heroError && (
                            <img
                                src={heroSrc}
                                alt="Customer Care CampusKit"
                                onError={handleHeroError}
                                className="hidden md:block absolute right-0 bottom-0 h-[94%] lg:h-[96%] w-auto max-w-none object-contain object-right-bottom z-0 pointer-events-none select-none"
                            />
                        )}

                        <div className="relative z-10 w-full px-6 py-7 sm:px-10 sm:py-9 lg:px-12">
                            <div className="max-w-lg space-y-3.5">
                                <span className="inline-block px-3.5 py-1 rounded-full bg-[#0066FE] text-white text-xs font-bold shadow-2xs">
                                    Hubungi Kami
                                </span>
                                <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0F172A] leading-tight">
                                    Kami Siap <span className="text-[#0066FE]">Membantu</span>
                                    <br />
                                    Kebutuhanmu!
                                </h1>
                                <p className="text-xs sm:text-[13px] text-[#475569] max-w-md leading-relaxed">
                                    {contactContent?.excerpt ||
                                        `Punya pertanyaan, saran, atau kendala? Tim ${storeName} siap melayani kamu dengan sepenuh hati.`}
                                </p>

                                {/* 3 Badge Keunggulan (Rapi di Mobile & Desktop) */}
                                <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 pt-1.5">
                                    <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/95 shadow-2xs hover:-translate-y-0.5 transition-all duration-300">
                                        <div className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#0066FE] flex items-center justify-center shrink-0">
                                            <Clock className="w-4 h-4" />
                                        </div>
                                        <div className="leading-tight">
                                            <p className="text-[11px] font-extrabold text-[#0F172A]">
                                                Respon Cepat
                                            </p>
                                            <p className="text-[10px] text-[#64748B]">1 x 24 jam</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/95 shadow-2xs hover:-translate-y-0.5 transition-all duration-300">
                                        <div className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#0066FE] flex items-center justify-center shrink-0">
                                            <CheckCircle2 className="w-4 h-4" />
                                        </div>
                                        <div className="leading-tight">
                                            <p className="text-[11px] font-extrabold text-[#0F172A]">
                                                Solusi Terbaik
                                            </p>
                                            <p className="text-[10px] text-[#64748B]">untuk kamu</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/95 shadow-2xs hover:-translate-y-0.5 transition-all duration-300">
                                        <div className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#0066FE] flex items-center justify-center shrink-0">
                                            <HeartHandshake className="w-4 h-4" />
                                        </div>
                                        <div className="leading-tight">
                                            <p className="text-[11px] font-extrabold text-[#0F172A]">
                                                Layanan Ramah
                                            </p>
                                            <p className="text-[10px] text-[#64748B]">
                                                dan profesional
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </StaggerItem>

                {/* 2. Grid Informasi Kontak (Kiri) & Form Kirim Pesan (Kanan) */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Kolom Kiri: Informasi Kontak */}
                    <StaggerItem index={0} className="lg:col-span-5 flex">
                        <div className="w-full h-full bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-7 flex flex-col justify-between space-y-5">
                            <div>
                                <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                                    <div className="w-10 h-10 rounded-xl bg-[#0066FE] text-white flex items-center justify-center shrink-0">
                                        <Phone className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-extrabold text-[#0F172A]">
                                            Informasi Kontak
                                        </h2>
                                        <p className="text-xs text-[#64748B]">
                                            Hubungi kami melalui salah satu cara di bawah ini
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-3.5">
                                    {/* Email */}
                                    <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#0066FE] hover:-translate-y-0.5 transition-all duration-300">
                                        <div className="w-9 h-9 rounded-xl bg-[#0066FE] text-white flex items-center justify-center shrink-0">
                                            <Mail className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-[#64748B] font-semibold">
                                                Email
                                            </p>
                                            <p className="text-xs font-extrabold text-[#0F172A] mt-0.5">
                                                {contactEmail}
                                            </p>
                                            <p className="text-[11px] text-[#64748B] mt-0.5">
                                                Kami akan membalas dalam 1x24 jam
                                            </p>
                                        </div>
                                    </div>

                                    {/* Telepon */}
                                    <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#0066FE] hover:-translate-y-0.5 transition-all duration-300">
                                        <div className="w-9 h-9 rounded-xl bg-[#0066FE] text-white flex items-center justify-center shrink-0">
                                            <Phone className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-[#64748B] font-semibold">
                                                Telepon / WhatsApp
                                            </p>
                                            <p className="text-xs font-extrabold text-[#0F172A] mt-0.5">
                                                {contactPhone}
                                            </p>
                                            <p className="text-[11px] text-[#64748B] mt-0.5">
                                                Senin – Minggu, 08.00 – 22.00 WIB
                                            </p>
                                        </div>
                                    </div>

                                    {/* Alamat */}
                                    <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#0066FE] hover:-translate-y-0.5 transition-all duration-300">
                                        <div className="w-9 h-9 rounded-xl bg-[#0066FE] text-white flex items-center justify-center shrink-0">
                                            <MapPin className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-[#64748B] font-semibold">
                                                Alamat
                                            </p>
                                            <p className="text-xs font-extrabold text-[#0F172A] mt-0.5 leading-relaxed">
                                                {companyAddress}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Media Sosial */}
                                    <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#0066FE] hover:-translate-y-0.5 transition-all duration-300">
                                        <div className="w-9 h-9 rounded-xl bg-[#0066FE] text-white flex items-center justify-center shrink-0">
                                            <AtSign className="w-4 h-4" />
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[11px] text-[#64748B] font-semibold">
                                                Media Sosial
                                            </p>

                                            <ul className="space-y-2 text-xs font-bold text-[#0F172A] select-text">
                                                <li className="flex items-center gap-2">
                                                    <svg
                                                        className="w-4 h-4 text-[#0066FE] shrink-0"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    >
                                                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                                                    </svg>
                                                    <span>@campuskit.id</span>
                                                </li>

                                                <li className="flex items-center gap-2">
                                                    <svg
                                                        className="w-4 h-4 text-[#0066FE] shrink-0"
                                                        viewBox="0 0 24 24"
                                                        fill="currentColor"
                                                    >
                                                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                                                    </svg>
                                                    <span>@campuskit.id</span>
                                                </li>

                                                <li className="flex items-center gap-2">
                                                    <svg
                                                        className="w-4 h-4 text-[#0066FE] shrink-0"
                                                        viewBox="0 0 24 24"
                                                        fill="currentColor"
                                                    >
                                                        <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
                                                    </svg>
                                                    <span>{storeName} Official</span>
                                                </li>

                                                <li className="flex items-center gap-2">
                                                    <svg
                                                        className="w-4 h-4 text-[#0066FE] shrink-0"
                                                        viewBox="0 0 24 24"
                                                        fill="currentColor"
                                                    >
                                                        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                                                    </svg>
                                                    <span>{storeName}</span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </StaggerItem>

                    {/* Kolom Kanan: Form Kirim Pesan */}
                    <StaggerItem index={1} className="lg:col-span-7 flex">
                        <form
                            onSubmit={handleSubmit}
                            className="w-full h-full bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-7 flex flex-col justify-between space-y-4"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                    <div className="w-10 h-10 rounded-xl bg-[#0066FE] text-white flex items-center justify-center shrink-0">
                                        <MessageSquareText className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-extrabold text-[#0F172A]">
                                            Kirim Pesan
                                        </h2>
                                        <p className="text-xs text-[#64748B]">
                                            Isi form di bawah ini, kami akan segera menghubungimu
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#334155] mb-1.5">
                                        Nama Lengkap <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        placeholder="Masukkan nama lengkap"
                                        className="w-full px-4 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                    />
                                    {form.errors.name && (
                                        <p className="text-[11px] text-red-600 mt-1">
                                            {form.errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-[#334155] mb-1.5">
                                            Email <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={form.data.email}
                                            onChange={(e) => form.setData('email', e.target.value)}
                                            placeholder="Masukkan email kamu"
                                            className="w-full px-4 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                        />
                                        {form.errors.email && (
                                            <p className="text-[11px] text-red-600 mt-1">
                                                {form.errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-[#334155] mb-1.5">
                                            Nomor HP
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.phone}
                                            onChange={(e) => form.setData('phone', e.target.value)}
                                            placeholder="Masukkan nomor HP"
                                            className="w-full px-4 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#334155] mb-1.5">
                                        Subjek <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        required
                                        value={form.data.subject}
                                        onChange={(e) => form.setData('subject', e.target.value)}
                                        className="w-full px-4 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                    >
                                        <option value="">Pilih subjek</option>
                                        <option value="Pertanyaan Produk & Kurasi Preloved">
                                            Pertanyaan Produk &amp; Kurasi Preloved
                                        </option>
                                        <option value="Status Pesanan & Pengiriman">
                                            Status Pesanan &amp; Pengiriman
                                        </option>
                                        <option value="Pembayaran & Voucher">
                                            Pembayaran &amp; Voucher
                                        </option>
                                        <option value="Saran & Kerja Sama Kampus">
                                            Saran &amp; Kerja Sama Kampus
                                        </option>
                                    </select>
                                    {form.errors.subject && (
                                        <p className="text-[11px] text-red-600 mt-1">
                                            {form.errors.subject}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#334155] mb-1.5">
                                        Pesan <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        rows="5"
                                        required
                                        value={form.data.message}
                                        onChange={(e) => form.setData('message', e.target.value)}
                                        placeholder="Tulis pesan kamu di sini..."
                                        className="w-full px-4 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                    />
                                    {form.errors.message && (
                                        <p className="text-[11px] text-red-600 mt-1">
                                            {form.errors.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3 pt-1">
                                <label className="flex items-center gap-2.5 text-xs text-[#64748B] cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.data.agree}
                                        onChange={(e) => form.setData('agree', e.target.checked)}
                                        className="rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                    />
                                    <span>
                                        Saya setuju dengan{' '}
                                        <Link
                                            href="/halaman/kebijakan-privasi"
                                            className="text-[#0066FE] font-semibold hover:underline"
                                        >
                                            Kebijakan Privasi
                                        </Link>{' '}
                                        dan{' '}
                                        <Link
                                            href="/halaman/syarat-dan-ketentuan"
                                            className="text-[#0066FE] font-semibold hover:underline"
                                        >
                                            Syarat &amp; Ketentuan
                                        </Link>{' '}
                                        yang berlaku.
                                    </span>
                                </label>
                                {form.errors.agree && (
                                    <p className="text-[11px] text-red-600">{form.errors.agree}</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="w-full py-3 rounded-xl bg-[#0066FE] hover:bg-[#005BB8] text-white text-xs font-bold flex items-center justify-center gap-2 hover:-translate-y-0.5 transition-all duration-300 shadow-xs disabled:opacity-60 cursor-pointer"
                                >
                                    <Send className="w-4 h-4" />
                                    <span>
                                        {form.processing ? 'Mengirim Pesan...' : 'Kirim Pesan'}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </StaggerItem>
                </section>

                {/* 3. Lokasi Kami (Peta + Kartu Biru Gradasi Gelap dengan Laptop di Desktop & Mobile) */}
                <StaggerItem index={0}>
                    <section className="bg-white rounded-3xl border border-[#E2E8F0] p-4 sm:p-6 shadow-2xs">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                            {/* Kolom Kiri: Peta Modern */}
                            <div
                                className={`${
                                    mapExpanded ? 'lg:col-span-12 min-h-[380px]' : 'lg:col-span-7 min-h-[260px]'
                                } relative rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#EEF5FF] group transition-all duration-500`}
                            >
                                <iframe
                                    title="Lokasi CampusKit Medan"
                                    src="https://www.openstreetmap.org/export/embed.html?bbox=98.6505%2C3.5585%2C98.6615%2C3.5665&layer=mapnik"
                                    className="w-full h-full min-h-[260px] border-0 saturate-[1.08] contrast-[1.02]"
                                    loading="lazy"
                                />

                                <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5 rounded-2xl" />

                                {/* Tombol Perbesar Peta */}
                                <button
                                    type="button"
                                    onClick={() => setMapExpanded(!mapExpanded)}
                                    title={mapExpanded ? 'Perkecil Peta' : 'Perbesar Peta'}
                                    className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-xl bg-white/95 hover:bg-white text-[#334155] hover:text-[#0066FE] shadow-md border border-[#E2E8F0] flex items-center justify-center transition cursor-pointer"
                                >
                                    {mapExpanded ? (
                                        <Minimize2 className="w-4 h-4" />
                                    ) : (
                                        <Maximize2 className="w-4 h-4" />
                                    )}
                                </button>

                                {/* Floating Callout Card + Pin Biru */}
                                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pb-4">
                                    <div className="pointer-events-auto relative bg-white/95 backdrop-blur-md rounded-2xl shadow-[0_12px_32px_rgba(15,23,42,0.14)] border border-white px-4 py-3 max-w-[245px] sm:max-w-[260px] transition-transform duration-300 group-hover:-translate-y-1">
                                        <div className="flex items-start gap-2.5">
                                            <div className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#0066FE] flex items-center justify-center shrink-0 mt-0.5">
                                                <MapPin className="w-4 h-4 fill-[#0066FE] text-white" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <p className="text-xs font-extrabold text-[#0F172A]">
                                                        {storeName}
                                                    </p>
                                                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                </div>
                                                <p className="text-[11px] text-[#475569] leading-snug mt-0.5">
                                                    {companyAddress}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="w-3 h-3 bg-white rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2 border-r border-b border-slate-100" />
                                    </div>

                                    <div className="relative mt-3 flex items-center justify-center">
                                        <span className="absolute w-9 h-9 rounded-full bg-[#0066FE]/25 animate-ping" />
                                        <div className="relative w-8 h-8 rounded-full bg-[#0066FE] text-white shadow-lg border-2 border-white flex items-center justify-center">
                                            <MapPin className="w-4 h-4" />
                                        </div>
                                    </div>
                                </div>

                                <a
                                    href={googleMapsUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="absolute bottom-3 left-3.5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[11px] font-bold text-[#0F172A] hover:text-[#0066FE] shadow-sm border border-[#E2E8F0] transition"
                                >
                                    <Navigation className="w-3.5 h-3.5 text-[#0066FE]" />
                                    <span>Petunjuk Arah • Medan</span>
                                </a>
                            </div>

                            {/* Kolom Kanan: Kartu Biru Tua + Ilustrasi Laptop (Responsif Mobile & Desktop) */}
                            <div
                                className={`${
                                    mapExpanded ? 'lg:col-span-12' : 'lg:col-span-5'
                                } relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#006BD6] to-[#0C2E59] p-6 sm:p-7 text-white flex flex-col justify-between min-h-[260px]`}
                            >
                                {/* Teks & Alamat Polos (#7BEEFF) */}
                                <div className="relative z-10 max-w-[235px] sm:max-w-[260px] space-y-3">
                                    <h3 className="text-2xl font-extrabold tracking-tight">
                                        Lokasi Kami
                                    </h3>
                                    <p className="text-xs text-white/85 leading-relaxed">
                                        Kamu bisa langsung datang ke kantor atau titik pengambilan
                                        kampus kami pada jam operasional.
                                    </p>
                                    <p className="text-xs font-semibold text-[#7BEEFF] leading-relaxed">
                                        {companyAddress}
                                    </p>
                                </div>

                                {/* Tombol Lihat di Google Maps */}
                                <div className="relative z-10 pt-5">
                                    <a
                                        href={googleMapsUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#006BD6] hover:bg-blue-50 text-xs font-bold hover:-translate-y-0.5 transition-all duration-300 shadow-xs"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                        <span>Lihat di Google Maps</span>
                                    </a>
                                </div>

                                {/* Ilustrasi Laptop (Tampil di Mobile maupun Desktop) */}
                                {!laptopError && (
                                    <img
                                        src={laptopSrc}
                                        alt="Ilustrasi Kantor CampusKit"
                                        onError={handleLaptopError}
                                        className="block absolute right-1 sm:right-2 bottom-0 w-36 sm:w-44 xl:w-52 h-auto object-contain object-bottom pointer-events-none select-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.25)]"
                                    />
                                )}
                            </div>
                        </div>
                    </section>
                </StaggerItem>

                {/* 4. Bar Keunggulan 4 Kolom */}
                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
            </div>
        </MainLayout>
    );
}