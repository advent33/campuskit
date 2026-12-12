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
} from 'lucide-react';

export default function AdminLogin({ status, canResetPassword }) {
    const [showPassword, setShowPassword] = useState(false);
    const [bgSrc, setBgSrc] = useState('/images/auth/admin-bg.png');
    const [bgError, setBgError] = useState(false);
    const [logoError, setLogoError] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        login: '',
        password: '',
        remember: false,
        login_as: 'admin',
    });

    const handleBgError = () => {
        if (bgSrc.endsWith('.png')) {
            setBgSrc('/images/auth/admin-bg.jpg');
        } else {
            setBgError(true);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post('/admin/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Login Admin - CampusKit" />

            <div className="min-h-screen relative bg-gradient-to-br from-[#EBF3FE] via-[#F5F8FC] to-[#DCEAFE] overflow-x-hidden">
                {/* Background Full-Screen Ilustrasi Admin */}
                {!bgError && (
                    <img
                        src={bgSrc}
                        alt="CampusKit Admin Background"
                        onError={handleBgError}
                        className="hidden lg:block fixed inset-0 w-full h-full object-cover object-left-bottom z-0 pointer-events-none select-none"
                    />
                )}

                {/* Logo Pojok Kiri Atas (Diperbesar) */}
                <div className="hidden lg:block fixed top-7 left-10 xl:left-14 z-20">
                    <Link className="inline-flex items-center gap-4" href="/">
                        {!logoError ? (
                            <img
                                src="/images/auth/logo.png"
                                alt="CampusKit Logo"
                                onError={() => setLogoError(true)}
                                className="w-24 h-24 xl:w-28 xl:h-28 object-contain shrink-0"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-2xl bg-[#0066FE] flex items-center justify-center text-white shadow-md shrink-0">
                                <GraduationCap className="w-11 h-11" />
                            </div>
                        )}
                        <div>
                            <span className="text-4xl xl:text-[42px] font-extrabold tracking-tight text-[#0F172A] block leading-none">
                                Campus<span className="text-[#0066FE]">Kit</span>
                            </span>
                            <span className="inline-block mt-2 px-3.5 py-1 rounded-full bg-white/95 text-[#0066FE] text-xs font-semibold shadow-2xs">
                                Admin Workspace
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Kontainer Utama: Card Login Admin di Kanan (Lebih Lebar) */}
                <div className="relative z-10 min-h-screen flex items-center justify-center lg:justify-end px-6 sm:px-12 lg:pr-16 xl:pr-24 py-10">
                    <div className="bg-white rounded-[28px] shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-white/80 p-8 sm:p-11 max-w-[490px] w-full">
                        {/* Header Card */}
                        <div className="text-center mb-7">
                            {!logoError ? (
                                <img
                                    src="/images/auth/logo.png"
                                    alt="CampusKit Admin"
                                    onError={() => setLogoError(true)}
                                    className="w-20 h-20 sm:w-22 sm:h-22 object-contain mx-auto mb-2"
                                />
                            ) : (
                                <div className="w-16 h-16 rounded-2xl bg-[#0066FE] text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
                                    <GraduationCap className="w-8 h-8" />
                                </div>
                            )}

                            <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#0F172A] leading-tight">
                                Login Admin
                            </h1>
                            <p className="text-sm font-extrabold text-[#0F172A] mt-0.5">
                                Campus<span className="text-[#0066FE]">Kit</span>
                            </p>
                            <p className="text-xs text-[#64748B] mt-2 leading-relaxed max-w-sm mx-auto">
                                Masuk ke akun administrator untuk mengakses dashboard dan fitur
                                manajemen sistem.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-4 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            {/* Email Admin */}
                            <div>
                                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                                    Email Admin
                                </label>
                                <div className="relative">
                                    <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="email"
                                        value={data.login}
                                        onChange={(e) => setData('login', e.target.value)}
                                        placeholder="Masukkan email admin"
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

                            {/* Remember & Lupa Password */}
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

                                {canResetPassword ? (
                                    <Link
                                        className="text-[#0066FE] font-semibold hover:underline"
                                        href="/forgot-password"
                                    >
                                        Lupa password?
                                    </Link>
                                ) : (
                                    <Link
                                        className="text-[#0066FE] font-semibold hover:underline"
                                        href="/login"
                                    >
                                        Login Pelanggan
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

                        {/* Footer Card */}
                        <div className="mt-6 pt-5 border-t border-[#F1F5F9] flex items-center gap-3 text-left">
                            <div className="w-7 h-7 rounded-full bg-[#0066FE] text-white flex items-center justify-center shrink-0">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                            <div className="leading-tight">
                                <p className="text-[11px] font-semibold text-[#334155]">
                                    Akses terbatas untuk administrator
                                </p>
                                <p className="text-[10px] text-[#94A3B8] mt-0.5">
                                    CampusKit © 2026
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}