import React, { useEffect, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import {
    ChevronRight,
    GraduationCap,
    ShieldCheck,
    Tag,
    LayoutGrid,
    Truck,
    Rocket,
    Target,
    Gem,
    CheckCircle2,
    BadgeCheck,
    Wallet,
    Headset,
    ArrowRight,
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

function TeamAvatar({ src, name, initials }) {
    const [imgSrc, setImgSrc] = useState(src);
    const [failed, setFailed] = useState(false);

    const handleError = () => {
        if (imgSrc === '/images/adventsen.png') {
            setImgSrc('/images/team/adventsen.png');
        } else {
            setFailed(true);
        }
    };

    if (failed || !imgSrc) {
        return (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#006BD6] to-[#0C2E59] text-white font-extrabold text-xl flex items-center justify-center mx-auto mb-4 shadow-sm group-hover:scale-105 transition-transform duration-300">
                {initials}
            </div>
        );
    }

    return (
        <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-4 bg-[#EBF3FE] ring-2 ring-[#DCE8F8] shadow-sm group-hover:scale-105 transition-transform duration-300">
            <img
                src={imgSrc}
                alt={name}
                onError={handleError}
                className="w-full h-full object-cover object-top"
            />
        </div>
    );
}

export default function About({ aboutContent = null, settings = {} }) {
    const storeName = settings.store_name || 'CampusKit';
    const [heroImgError, setHeroImgError] = useState(false);
    const [studentImgError, setStudentImgError] = useState(false);

    const quickFeatures = [
        { icon: ShieldCheck, label: 'Produk Berkualitas' },
        { icon: Tag, label: 'Harga Terjangkau' },
        { icon: LayoutGrid, label: 'Pilihan Lengkap' },
        { icon: Truck, label: 'Pengiriman Cepat & Aman' },
    ];

    const whyCards = [
        {
            icon: BadgeCheck,
            title: '100% Produk Original',
            desc: 'Jaminan produk asli dan berkualitas.',
        },
        {
            icon: Wallet,
            title: 'Harga Bersaing',
            desc: 'Dapatkan harga terbaik setiap hari.',
        },
        {
            icon: Truck,
            title: 'Pengiriman Cepat',
            desc: 'Proses cepat dan aman ke seluruh Indonesia.',
        },
        {
            icon: Headset,
            title: 'Customer Support',
            desc: 'Siap membantu 24 jam.',
        },
    ];

    const valuesList = [
        'Integritas',
        'Inovasi',
        'Pelayanan Terbaik',
        'Kepuasan Pelanggan',
    ];

    const teamMembers = [
        {
            name: 'Adventsen Panjaitan',
            role: 'Founder & CEO',
            initials: 'AP',
            photo: '/images/adventsen.png',
            socials: {
                linkedin: 'https://www.linkedin.com/in/adventsen-panjaitan-422472383?utm_source=share_via&utm_content=profile&utm_medium=member_android',
                instagram: 'https://www.instagram.com/adventpjtn?igsh=MW9lNTU0emVhMHh3NA==',
                github: 'https://github.com/advent33',
            },
        },
        {
            name: 'Adventsen Panjaitan',
            role: 'COO',
            initials: 'AP',
            photo: '/images/adventsen.png',
            socials: {
                linkedin: 'https://www.linkedin.com/in/adventsen-panjaitan-422472383?utm_source=share_via&utm_content=profile&utm_medium=member_android',
                instagram: 'https://www.instagram.com/adventpjtn?igsh=MW9lNTU0emVhMHh3NA==',
                github: 'https://github.com/advent33',
            },
        },
        {
            name: 'Adventsen Panjaitan',
            role: 'Head of Product',
            initials: 'AP',
            photo: '/images/adventsen.png',
            socials: {
                linkedin: 'https://www.linkedin.com/in/adventsen-panjaitan-422472383?utm_source=share_via&utm_content=profile&utm_medium=member_android',
                instagram: 'https://www.instagram.com/adventpjtn?igsh=MW9lNTU0emVhMHh3NA==',
                github: 'https://github.com/advent33',
            },
        },
        {
            name: 'Adventsen Panjaitan',
            role: 'Head of Marketing',
            initials: 'AP',
            photo: '/images/adventsen.png',
            socials: {
                linkedin: 'https://www.linkedin.com/in/adventsen-panjaitan-422472383?utm_source=share_via&utm_content=profile&utm_medium=member_android',
                instagram: 'https://www.instagram.com/adventpjtn?igsh=MW9lNTU0emVhMHh3NA==',
                github: 'https://github.com/advent33',
            },
        },
    ];

    return (
        <MainLayout>
            <Head title={`Tentang Kami — ${storeName}`} />

            <div className="max-w-7xl mx-auto px-4 pt-5 space-y-10">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#006BD6]">Tentang Kami</span>
                </nav>

                {/* 1. Hero Banner Tentang Kami */}
                <StaggerItem index={0}>
                    <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#F4F9FF] via-[#E8F2FE] to-[#D4E6FD] min-h-[260px] sm:min-h-[320px] lg:aspect-[1376/435] flex items-center">
                        {!heroImgError && (
                            <>
                                <img
                                    src="/images/banners/about-hero.png"
                                    alt={`Tentang ${storeName}`}
                                    onError={() => setHeroImgError(true)}
                                    className="absolute inset-0 w-full h-full object-cover object-[73%_center] sm:object-[76%_center] lg:object-right scale-[1.02] z-0 transition-all duration-500"
                                />
                                <div
                                    aria-hidden="true"
                                    className="lg:hidden absolute inset-0 z-[1] bg-gradient-to-r from-[#F4F9FF] via-[#EFF6FF]/95 to-transparent pointer-events-none"
                                />
                            </>
                        )}

                        {/* Konten Teks Sisi Kiri */}
                        <div className="relative z-10 w-full px-6 py-8 sm:px-10 lg:px-14">
                            <div className="w-full sm:w-[68%] lg:w-[50%] space-y-3.5">
                                <span className="inline-block px-3.5 py-1 rounded-full bg-[#006BD6] text-white text-xs font-bold shadow-2xs">
                                    Tentang Kami
                                </span>
                                <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0C2E59] leading-tight">
                                    <span className="text-[#006BD6]">{storeName}</span>
                                    <br />
                                    Teman Setia Perjalanan
                                    <br />
                                    Mahasiswa
                                </h1>
                                <p className="text-xs sm:text-sm text-[#475569] max-w-md leading-relaxed">
                                    {aboutContent?.excerpt ||
                                        'Kami hadir untuk mendukung kebutuhan mahasiswa dengan menyediakan produk berkualitas, harga terjangkau, dan layanan terbaik.'}
                                </p>
                            </div>
                        </div>
                    </section>
                </StaggerItem>

                {/* 2. Apa Itu CampusKit? */}
                <StaggerItem index={1}>
                    <section className="bg-white rounded-3xl border border-[#E2E8F0] p-7 sm:p-10">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                            <div className="lg:col-span-7 space-y-4">
                                <span className="inline-block px-3.5 py-1 rounded-full bg-[#006BD6] text-white text-[11px] font-bold">
                                    Seputar {storeName}
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C2E59]">
                                    Apa Itu {storeName}?
                                </h2>
                                <div className="text-xs sm:text-sm text-[#475569] leading-relaxed space-y-3 whitespace-pre-line">
                                    {aboutContent?.content ||
                                        `${storeName} adalah platform e-commerce yang berfokus pada penyediaan perlengkapan kampus, mulai dari kebutuhan akademik, perlengkapan elektronik, fashion, hingga barang preloved berkualitas. Kami percaya bahwa setiap mahasiswa berhak mendapatkan produk terbaik dengan harga yang bersahabat.`}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
                                    {quickFeatures.map((item, idx) => {
                                        const Icon = item.icon;
                                        return (
                                            <StaggerItem key={item.label} index={idx}>
                                                <div className="h-full group p-3.5 rounded-2xl bg-[#F5F8FC] border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1 hover:shadow-sm transition-all duration-300 text-center flex flex-col items-center gap-2">
                                                    <div className="w-9 h-9 rounded-xl bg-white text-[#006BD6] flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform duration-300">
                                                        <Icon className="w-4 h-4" />
                                                    </div>
                                                    <span className="text-[11px] font-bold text-[#334155] leading-snug">
                                                        {item.label}
                                                    </span>
                                                </div>
                                            </StaggerItem>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Ilustrasi Mahasiswa (diperkecil proporsional & tanpa garis tepi) */}
                            <div className="lg:col-span-5 flex justify-center lg:justify-end">
                                {!studentImgError ? (
                                    <div className="w-full max-w-[440px] aspect-[566/370] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#EAF3FE]">
                                        <img
                                            src="/images/banners/about-student.png"
                                            alt={`Mahasiswa ${storeName}`}
                                            onError={() => setStudentImgError(true)}
                                            className="w-full h-full object-cover scale-[1.03] hover:scale-[1.06] transition-transform duration-500"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-full max-w-[440px] aspect-[566/370] rounded-3xl bg-gradient-to-br from-[#006BD6] to-[#0C2E59] p-8 text-white flex flex-col justify-center">
                                        <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mb-4">
                                            <GraduationCap className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-xl font-extrabold leading-snug">
                                            Ekosistem Belanja Kampus yang Cerdas &amp; Berkelanjutan
                                        </h3>
                                        <p className="text-xs text-white/80 mt-2 leading-relaxed">
                                            Mendukung mahasiswa menghemat pengeluaran kuliah sekaligus
                                            memperpanjang usia pakai perlengkapan kampus berkualitas.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </StaggerItem>

                {/* 3. Visi, Misi & Nilai Kami (3 Kolom) */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <StaggerItem index={0}>
                        <div className="h-full group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1 hover:shadow-md transition-all duration-300 p-6 space-y-3">
                            <div className="w-11 h-11 rounded-xl bg-[#006BD6] text-white flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <Rocket className="w-5 h-5" />
                            </div>
                            <h3 className="text-base font-extrabold text-[#0C2E59]">Visi</h3>
                            <p className="text-xs text-[#64748B] leading-relaxed">
                                Menjadi platform e-commerce pilihan utama bagi mahasiswa di seluruh
                                Indonesia untuk memenuhi kebutuhan akademik dan gaya hidup kampus.
                            </p>
                        </div>
                    </StaggerItem>

                    <StaggerItem index={1}>
                        <div className="h-full group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1 hover:shadow-md transition-all duration-300 p-6 space-y-3">
                            <div className="w-11 h-11 rounded-xl bg-[#006BD6] text-white flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <Target className="w-5 h-5" />
                            </div>
                            <h3 className="text-base font-extrabold text-[#0C2E59]">Misi</h3>
                            <p className="text-xs text-[#64748B] leading-relaxed">
                                Menyediakan produk berkualitas, layanan terpercaya, proses kurasi ketat,
                                dan pengalaman belanja terbaik untuk mahasiswa.
                            </p>
                        </div>
                    </StaggerItem>

                    <StaggerItem index={2}>
                        <div className="h-full group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1 hover:shadow-md transition-all duration-300 p-6 space-y-3">
                            <div className="w-11 h-11 rounded-xl bg-[#006BD6] text-white flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <Gem className="w-5 h-5" />
                            </div>
                            <h3 className="text-base font-extrabold text-[#0C2E59]">Nilai Kami</h3>
                            <ul className="space-y-2 text-xs text-[#475569]">
                                {valuesList.map((val) => (
                                    <li key={val} className="flex items-center gap-2 font-medium">
                                        <CheckCircle2 className="w-4 h-4 text-[#006BD6] shrink-0" />
                                        <span>{val}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </StaggerItem>
                </section>

                {/* 4. Lebih dari Sekadar Toko Online */}
                <StaggerItem index={0}>
                    <section className="bg-white rounded-3xl border border-[#E2E8F0] p-7 sm:p-10">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                            <div className="lg:col-span-4 space-y-3.5">
                                <span className="inline-block px-3 py-1 rounded-full bg-[#006BD6] text-white text-[11px] font-bold">
                                    Mengapa Memilih {storeName}?
                                </span>
                                <h2 className="text-2xl font-extrabold text-[#0C2E59] leading-snug">
                                    Lebih dari Sekadar Toko Online
                                </h2>
                                <p className="text-xs text-[#64748B] leading-relaxed">
                                    Kami tidak hanya menjual produk, tapi juga memberikan solusi untuk
                                    mendukung gaya hidup mahasiswa yang lebih produktif, hemat, dan nyaman.
                                </p>
                                <div className="pt-1">
                                    <Link
                                        href="/katalog"
                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-bold hover:-translate-y-0.5 transition-all duration-300 shadow-xs"
                                    >
                                        <span>Belanja Sekarang</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>

                            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {whyCards.map((card, idx) => {
                                    const Icon = card.icon;
                                    return (
                                        <StaggerItem key={card.title} index={idx}>
                                            <div className="h-full group rounded-2xl bg-[#F5F8FC] border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1 hover:shadow-md transition-all duration-300 p-5 text-center flex flex-col items-center justify-center gap-2.5">
                                                <div className="w-11 h-11 rounded-xl bg-white text-[#006BD6] flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform duration-300">
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <h4 className="text-xs font-extrabold text-[#0C2E59]">
                                                    {card.title}
                                                </h4>
                                                <p className="text-[11px] text-[#64748B] leading-relaxed">
                                                    {card.desc}
                                                </p>
                                            </div>
                                        </StaggerItem>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                </StaggerItem>

                {/* 5. Orang-Orang di Balik CampusKit */}
                <section className="space-y-5">
                    <StaggerItem index={0}>
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <span className="inline-block px-3 py-1 rounded-full bg-[#006BD6] text-white text-[11px] font-bold mb-2">
                                    Tim Kami
                                </span>
                                <h2 className="text-2xl font-extrabold text-[#0C2E59]">
                                    Orang-Orang di Balik {storeName}
                                </h2>
                                <p className="text-xs text-[#64748B] mt-1">
                                    Kami adalah tim yang berkomitmen untuk memberikan pengalaman belanja terbaik
                                    bagi setiap mahasiswa.
                                </p>
                            </div>
                        </div>
                    </StaggerItem>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {teamMembers.map((member, idx) => (
                            <StaggerItem key={`${member.role}-${idx}`} index={idx}>
                                <div className="h-full group bg-white rounded-2xl border border-[#E2E8F0] p-6 text-center hover:border-[#006BD6] hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 flex flex-col items-center">
                                    <TeamAvatar
                                        src={member.photo}
                                        name={member.name}
                                        initials={member.initials}
                                    />
                                    <h4 className="text-sm font-extrabold text-[#0C2E59] group-hover:text-[#006BD6] transition">
                                        {member.name}
                                    </h4>
                                    <p className="text-xs text-[#64748B] mt-1">{member.role}</p>

                                    <div className="flex items-center justify-center gap-2 mt-3.5 pt-3 border-t border-slate-100 w-full">
                                        <a
                                            href={member.socials.linkedin}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`LinkedIn ${member.name}`}
                                            className="w-7 h-7 rounded-lg bg-[#EBF3FE] text-[#006BD6] hover:bg-[#006BD6] hover:text-white hover:scale-110 transition-all duration-200 flex items-center justify-center cursor-pointer"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                                            </svg>
                                        </a>
                                        <a
                                            href={member.socials.instagram}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`Instagram ${member.name}`}
                                            className="w-7 h-7 rounded-lg bg-[#EBF3FE] text-[#006BD6] hover:bg-[#006BD6] hover:text-white hover:scale-110 transition-all duration-200 flex items-center justify-center cursor-pointer"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M7.8 2H16.2C19.4 2 22 4.6 22 7.8V16.2A5.8 5.8 0 0 1 16.2 22H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2M7.6 4A3.6 3.6 0 0 0 4 7.6V16.4C4 18.39 5.61 20 7.6 20H16.4A3.6 3.6 0 0 0 20 16.4V7.6C20 5.61 18.39 4 16.4 4H7.6M17.25 5.5A1.25 1.25 0 0 1 18.5 6.75A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75A1.25 1.25 0 0 1 17.25 5.5M12 7A5 5 0 0 1 17 12A5 5 0 0 1 12 17A5 5 0 0 1 7 12A5 5 0 0 1 12 7M12 9A3 3 0 0 0 9 12A3 3 0 0 0 12 15A3 3 0 0 0 15 12A3 3 0 0 0 12 9Z" />
                                            </svg>
                                        </a>
                                        <a
                                            href={member.socials.github}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`GitHub ${member.name}`}
                                            className="w-7 h-7 rounded-lg bg-[#EBF3FE] text-[#006BD6] hover:bg-[#006BD6] hover:text-white hover:scale-110 transition-all duration-200 flex items-center justify-center cursor-pointer"
                                        >
                                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                                <path d="M12 2A10 10 0 0 0 2 12C2 16.42 4.87 20.17 8.84 21.5C9.34 21.58 9.5 21.27 9.5 21C9.5 20.77 9.5 20.14 9.5 19.31C6.73 19.91 6.14 17.97 6.14 17.97C5.68 16.81 5.03 16.5 5.03 16.5C4.12 15.88 5.1 15.9 5.1 15.9C6.1 15.97 6.63 16.93 6.63 16.93C7.5 18.45 8.97 18 9.54 17.76C9.63 17.11 9.89 16.67 10.17 16.42C7.95 16.17 5.62 15.31 5.62 11.5C5.62 10.39 6 9.5 6.65 8.79C6.55 8.54 6.2 7.5 6.75 6.15C6.75 6.15 7.59 5.88 9.5 7.17C10.29 6.95 11.15 6.84 12 6.84C12.85 6.84 13.71 6.95 14.5 7.17C16.41 5.88 17.25 6.15 17.25 6.15C17.8 7.5 17.45 8.54 17.35 8.79C18 9.5 18.38 10.39 18.38 11.5C18.38 15.32 16.04 16.16 13.81 16.41C14.17 16.72 14.5 17.33 14.5 18.26C14.5 19.6 14.5 20.68 14.5 21C14.5 21.27 14.66 21.59 15.17 21.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </StaggerItem>
                        ))}
                    </div>
                </section>
            </div>
        </MainLayout>
    );
}