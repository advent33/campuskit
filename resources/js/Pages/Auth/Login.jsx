import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    GraduationCap,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    Truck,
    Wallet,
} from 'lucide-react';

export default function Login({ status, canResetPassword }) {
    const [showPassword, setShowPassword] = useState(false);
    const [bgError, setBgError] = useState(false);
    const [logoError, setLogoError] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        login: '',
        password: '',
        remember: false,
        login_as: 'customer',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Masuk ke CampusKit" />

            <style>{`
                @keyframes waveSlideInRight {
                    0% {
                        opacity: 0;
                        transform: translateX(60px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                @keyframes panelSlideInLeft {
                    0% {
                        opacity: 0;
                        transform: translateX(-32px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                @keyframes promoFadeRight {
                    0% {
                        opacity: 0;
                        transform: translateX(28px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                .animate-wave-right {
                    animation: waveSlideInRight 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
                .animate-form-left {
                    animation: panelSlideInLeft 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
                .animate-promo-right {
                    animation: promoFadeRight 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
                }
            `}</style>

            <div className="min-h-screen relative bg-white overflow-x-hidden">
                {/* Background Gelombang Biru (Proporsional & Terkunci di Kanan) */}
                {!bgError ? (
                    <img
                        src="/images/auth/login-bg.png"
                        alt="CampusKit Login Background"
                        onError={() => setBgError(true)}
                        className="hidden lg:block fixed inset-y-0 right-0 w-[54%] h-full object-cover object-left z-0 pointer-events-none select-none animate-wave-right"
                    />
                ) : (
                    <div
                        aria-hidden="true"
                        className="hidden lg:block fixed inset-y-0 right-0 w-1/2 bg-gradient-to-br from-[#0066FE] via-[#006BD6] to-[#0C2E59] z-0 pointer-events-none animate-wave-right"
                    />
                )}

                <div className="relative z-10 min-h-screen flex flex-col lg:flex-row">
                    {/* Sisi Kiri: Form Login */}
                    <div className="w-full lg:w-[46%] flex flex-col justify-center px-6 sm:px-14 lg:pl-24 xl:pl-36 lg:pr-2 py-10 animate-form-left">
                        <div className="max-w-md w-full mx-auto lg:mx-0">
                            {/* Brand Logo (Ikon logo.png + Teks CampusKit) */}
                            <Link className="inline-flex items-center gap-3.5 mb-2" href="/">
                                {!logoError ? (
                                    <img
                                        src="/images/auth/logo.png"
                                        alt="CampusKit Logo"
                                        onError={() => setLogoError(true)}
                                        className="w-20 h-20 sm:w-24 sm:h-24 object-contain shrink-0"
                                    />
                                ) : (
                                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#0066FE] flex items-center justify-center text-white shadow-sm shrink-0">
                                        <GraduationCap className="w-11 h-11" />
                                    </div>
                                )}
                                <div>
                                    <span className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-[#0F172A] block leading-none">
                                        Campus<span className="text-[#0066FE]">Kit</span>
                                    </span>
                                    <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[11px] font-semibold text-[#0066FE]">
                                        Belajar • Berkarya • Lebih Mudah
                                    </span>
                                </div>
                            </Link>

                            <div className="mt-6 mb-6">
                                <p className="text-sm font-medium text-[#64748B]">Selamat Datang,</p>
                                <h1 className="text-3xl sm:text-[36px] font-extrabold text-[#0F172A] mt-0.5 leading-tight">
                                    Masuk ke <span className="text-[#0066FE]">CampusKit</span>
                                </h1>
                                <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
                                    Akses semua kebutuhan kampusmu dalam satu platform. Yuk, login sekarang!
                                </p>
                            </div>

                            {status && (
                                <div className="mb-4 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl">
                                    {status}
                                </div>
                            )}

                            <form onSubmit={submit} className="space-y-4">
                                {/* Email atau Nomor HP */}
                                <div>
                                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                                        Email atau Nomor HP
                                    </label>
                                    <div className="relative">
                                        <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            value={data.login}
                                            onChange={(e) => setData('login', e.target.value)}
                                            placeholder="Masukkan email atau nomor HP"
                                            className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                            required
                                        />
                                    </div>
                                    {errors.login && (
                                        <p className="text-xs text-red-600 mt-1">{errors.login}</p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Masukkan password"
                                            className="w-full pl-10 pr-10 py-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="w-4 h-4" />
                                            ) : (
                                                <Eye className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-xs text-red-600 mt-1">{errors.password}</p>
                                    )}
                                </div>

                                {/* Remember & Forgot Password */}
                                <div className="flex items-center justify-between text-xs">
                                    <label className="inline-flex items-center gap-2 cursor-pointer text-[#64748B]">
                                        <input
                                            type="checkbox"
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                            className="rounded border-[#E2E8F0] text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                        />
                                        <span>Ingat saya</span>
                                    </label>

                                    {canResetPassword && (
                                        <Link
                                            className="font-semibold text-[#0066FE] hover:underline"
                                            href="/forgot-password"
                                        >
                                            Lupa password?
                                        </Link>
                                    )}
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-3 px-4 bg-[#0066FE] hover:bg-[#006BD6] text-white font-semibold text-sm rounded-xl shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                                >
                                    <span>{processing ? 'Memproses...' : 'Masuk'}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </form>

                            {/* Divider */}
                            <div className="relative my-5">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-[#E2E8F0]" />
                                </div>
                                <div className="relative flex justify-center text-xs">
                                    <span className="px-3 bg-white text-[#94A3B8]">ATAU</span>
                                </div>
                            </div>

                            {/* Google Button (UI Only) */}
                            <button
                                type="button"
                                onClick={() =>
                                    alert('Fitur Masuk dengan Google akan segera aktif setelah konfigurasi OAuth.')
                                }
                                className="w-full py-2.5 px-4 bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm font-semibold text-[#334155] flex items-center justify-center gap-2.5 transition cursor-pointer"
                            >
                                <svg className="w-4 h-4" viewBox="0 0 24 24">
                                    <path
                                        fill="#4285F4"
                                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                                    />
                                </svg>
                                <span>Masuk dengan Google</span>
                            </button>

                            <p className="text-center text-xs text-[#64748B] mt-6">
                                Belum punya akun?{' '}
                                <Link className="font-bold text-[#0066FE] hover:underline" href="/register">
                                    Daftar sekarang
                                </Link>
                            </p>
                        </div>
                    </div>

                    {/* Sisi Kanan: Teks Promo Tepat di Dalam Area Gelombang Biru */}
                    <div className="hidden lg:flex lg:w-[54%] flex-col justify-start text-white pl-[17%] pr-[8%] pt-12 xl:pt-14 animate-promo-right">
                        <div className="max-w-[420px]">
                            <h2 className="text-3xl xl:text-[34px] font-extrabold leading-tight">
                                Semua Kebutuhan
                                <br />
                                Kampus dalam{' '}
                                <span className="text-[#7BEEFF]">Satu Tempat</span>
                            </h2>
                            <p className="text-xs xl:text-[13px] text-white/90 mt-3.5 leading-relaxed">
                                CampusKit menyediakan berbagai produk kebutuhan mahasiswa, mulai dari
                                buku, elektronik, fashion, hingga perlengkapan kampus dengan harga
                                terbaik dan kualitas terjamin.
                            </p>

                            <div className="mt-6 space-y-4">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-full bg-white text-[#0066FE] flex items-center justify-center shrink-0 shadow-xs">
                                        <ShieldCheck className="w-5 h-5" />
                                    </div>
                                    <p className="text-xs xl:text-sm font-bold leading-snug">
                                        Produk Original
                                        <br />
                                        &amp; Berkualitas
                                    </p>
                                </div>

                                <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-full bg-white text-[#0066FE] flex items-center justify-center shrink-0 shadow-xs">
                                        <Truck className="w-5 h-5" />
                                    </div>
                                    <p className="text-xs xl:text-sm font-bold leading-snug">
                                        Pengiriman Cepat
                                        <br />
                                        ke Seluruh Indonesia
                                    </p>
                                </div>

                                <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-full bg-white text-[#0066FE] flex items-center justify-center shrink-0 shadow-xs">
                                        <Wallet className="w-5 h-5" />
                                    </div>
                                    <p className="text-xs xl:text-sm font-bold leading-snug">
                                        Harga Terjangkau
                                        <br />
                                        untuk Mahasiswa
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}