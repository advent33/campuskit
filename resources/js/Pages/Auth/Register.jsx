import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    Truck,
    Wallet,
} from 'lucide-react';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [bgError, setBgError] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
        terms: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Daftar Akun CampusKit" />

            <style>{`
                @keyframes waveSlideInLeft {
                    0% {
                        opacity: 0;
                        transform: translateX(-60px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                @keyframes panelSlideInRight {
                    0% {
                        opacity: 0;
                        transform: translateX(32px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                @keyframes promoFadeLeft {
                    0% {
                        opacity: 0;
                        transform: translateX(-28px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                .animate-wave-left {
                    animation: waveSlideInLeft 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
                .animate-form-right {
                    animation: panelSlideInRight 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
                .animate-promo-left {
                    animation: promoFadeLeft 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
                }
            `}</style>

            <div className="min-h-screen relative bg-white overflow-x-hidden">
                {/* Background Gelombang Biru Transparan (Proporsional & Terkunci di Kiri) */}
                {!bgError ? (
                    <img
                        src="/images/auth/register-bg.png"
                        alt="CampusKit Register Background"
                        onError={() => setBgError(true)}
                        className="hidden lg:block fixed inset-y-0 left-0 w-[54%] h-full object-cover object-right z-0 pointer-events-none select-none animate-wave-left"
                    />
                ) : (
                    <div
                        aria-hidden="true"
                        className="hidden lg:block fixed inset-y-0 left-0 w-1/2 bg-gradient-to-br from-[#0066FE] via-[#006BD6] to-[#0C2E59] z-0 pointer-events-none animate-wave-left"
                    />
                )}

                <div className="relative z-10 min-h-screen flex flex-col lg:flex-row">
                    {/* Sisi Kiri: Teks Promo di Dalam Area Gelombang Biru */}
                    <div className="hidden lg:flex lg:w-[54%] flex-col justify-start text-white pl-[8%] pr-[18%] pt-10 xl:pt-12 animate-promo-left">
                        <div className="max-w-[390px]">
                            <h2 className="text-3xl xl:text-[34px] font-extrabold leading-tight">
                                Bergabung Bersama
                                <br />
                                <span className="text-[#7BEEFF]">CampusKit</span> Sekarang!
                            </h2>
                            <p className="text-xs xl:text-[13px] text-white/90 mt-3 leading-relaxed">
                                Dapatkan akses ke berbagai produk kebutuhan mahasiswa dengan harga
                                terbaik, serta nikmati pengalaman belanja yang mudah, aman, dan
                                terpercaya.
                            </p>

                            <div className="mt-5 space-y-3.5">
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

                    {/* Sisi Kanan: Form Daftar Akun (Tanpa Logo Sesuai Desain) */}
                    <div className="w-full lg:w-[46%] flex flex-col justify-center px-6 sm:px-14 lg:pr-24 xl:pr-36 lg:pl-2 py-10 animate-form-right">
                        <div className="max-w-md w-full mx-auto lg:mx-0 lg:ml-auto">
                            <h1 className="text-3xl sm:text-[36px] font-extrabold text-[#0F172A] leading-tight">
                                Daftar <span className="text-[#0066FE]">Akun</span>
                            </h1>
                            <p className="text-xs text-[#64748B] mt-1.5 mb-6">
                                Lengkapi data diri kamu untuk mulai bergabung dengan CampusKit.
                            </p>

                            <form onSubmit={submit} className="space-y-3.5">
                                {/* Nama Lengkap */}
                                <div>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            placeholder="Nama lengkap"
                                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                            required
                                        />
                                    </div>
                                    {errors.name && (
                                        <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <div className="relative">
                                        <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="Email"
                                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                            required
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                                    )}
                                </div>

                                {/* Nomor HP */}
                                <div>
                                    <div className="relative">
                                        <Phone className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            placeholder="Nomor HP (contoh: 081234567890)"
                                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                            required
                                        />
                                    </div>
                                    {errors.phone && (
                                        <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <div className="relative">
                                        <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Password (minimal 6 karakter)"
                                            className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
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

                                {/* Konfirmasi Password */}
                                <div>
                                    <div className="relative">
                                        <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            type={showConfirm ? 'text' : 'password'}
                                            value={data.password_confirmation}
                                            onChange={(e) =>
                                                setData('password_confirmation', e.target.value)
                                            }
                                            placeholder="Konfirmasi password"
                                            className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirm(!showConfirm)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                                        >
                                            {showConfirm ? (
                                                <EyeOff className="w-4 h-4" />
                                            ) : (
                                                <Eye className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Terms Checkbox */}
                                <div>
                                    <label className="flex items-start gap-2 text-xs text-[#64748B] cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.terms}
                                            onChange={(e) => setData('terms', e.target.checked)}
                                            className="mt-0.5 rounded border-[#E2E8F0] text-[#0066FE] focus:ring-0 focus:ring-offset-0 focus:outline-none cursor-pointer"
                                        />
                                        <span>
                                            Saya menyetujui{' '}
                                            <span className="text-[#0066FE] font-semibold">
                                                Syarat &amp; Ketentuan
                                            </span>{' '}
                                            dan{' '}
                                            <span className="text-[#0066FE] font-semibold">
                                                Kebijakan Privasi
                                            </span>{' '}
                                            yang berlaku di CampusKit.
                                        </span>
                                    </label>
                                    {errors.terms && (
                                        <p className="text-xs text-red-600 mt-1">{errors.terms}</p>
                                    )}
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-3 px-4 bg-[#0066FE] hover:bg-[#006BD6] text-white font-semibold text-sm rounded-xl shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                                >
                                    <span>{processing ? 'Mendaftarkan...' : 'Daftar'}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </form>

                            {/* Divider */}
                            <div className="relative my-4">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-[#E2E8F0]" />
                                </div>
                                <div className="relative flex justify-center text-xs">
                                    <span className="px-3 bg-white text-[#94A3B8]">atau</span>
                                </div>
                            </div>

                            {/* Google Button (UI Only) */}
                            <button
                                type="button"
                                onClick={() =>
                                    alert(
                                        'Fitur Daftar dengan Google akan segera aktif setelah konfigurasi OAuth.'
                                    )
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
                                <span>Daftar dengan Google</span>
                            </button>

                            <p className="text-center text-xs text-[#64748B] mt-5">
                                Sudah punya akun?{' '}
                                <Link className="font-bold text-[#0066FE] hover:underline" href="/login">
                                    Masuk sekarang
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}