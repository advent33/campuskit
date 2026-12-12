import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ArrowLeft,
    Save,
    User,
    ShieldCheck,
    ShoppingBag,
} from 'lucide-react';

const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);

const getAvatarUrl = (customer) => {
    if (customer?.avatar_url) return customer.avatar_url;
    if (!customer?.avatar) return null;
    if (customer.avatar.startsWith('http://') || customer.avatar.startsWith('https://')) {
        return customer.avatar;
    }
    return `/storage/${customer.avatar.replace(/^\/?storage\//, '')}`;
};

const getInitials = (name = '') => {
    const str = String(name || '').trim();
    const parts = str.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return str.slice(0, 2).toUpperCase() || 'PL';
};

export default function Edit({ customer }) {
    const avatarUrl = getAvatarUrl(customer);

    const { data, setData, put, processing, errors } = useForm({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        institution: customer.institution || '',
        status: customer.status || 'aktif',
        password: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/admin/pelanggan/${customer.id}`);
    };

    return (
        <AdminLayout>
            <Head title={`Edit Pelanggan: ${customer.name} — CampusKit`} />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/pelanggan"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>

                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt={customer.name}
                            className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                    ) : (
                        <div className="w-11 h-11 rounded-full bg-[#0066FE] text-white text-sm font-bold flex items-center justify-center shrink-0">
                            {getInitials(customer.name)}
                        </div>
                    )}

                    <div>
                        <span className="text-xs font-bold text-[#0066FE]">Edit Data Pelanggan</span>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">{customer.name}</h1>
                    </div>
                </div>

                <Link
                    href="/admin/pelanggan"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition self-start"
                >
                    <span>Batal</span>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Kolom Kiri (2 Kolom): Identitas & Kontak */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                    <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                        <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                            <User className="w-4 h-4" />
                        </span>
                        <div>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">Informasi Akun Pelanggan</h2>
                            <p className="text-[11px] text-slate-400">
                                Perbarui nama lengkap, kontak, dan asal kampus mahasiswa
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Nama Lengkap <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Alamat Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Nomor HP / WhatsApp
                            </label>
                            <input
                                type="text"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                placeholder="+62 812 xxxx xxxx"
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>}
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Institusi / Kampus
                            </label>
                            <input
                                type="text"
                                value={data.institution}
                                onChange={(e) => setData('institution', e.target.value)}
                                placeholder="Contoh: Politeknik Negeri Medan"
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.institution && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.institution}</p>
                            )}
                        </div>

                        <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Reset Password Baru (Opsional)
                            </label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Kosongkan jika tidak ingin mengganti password pelanggan"
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.password && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.password}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Status & Ringkasan Transaksi */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                            <ShieldCheck className="w-4 h-4 text-[#0066FE]" />
                            <span>Status Akun</span>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Status Pelanggan
                            </label>
                            <select
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            >
                                <option value="aktif">Aktif</option>
                                <option value="pending">Pending</option>
                                <option value="nonaktif">Nonaktif</option>
                            </select>
                            {errors.status && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.status}</p>
                            )}
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-100 space-y-2 text-xs">
                            <div className="flex items-center gap-1.5 font-bold text-slate-600">
                                <ShoppingBag className="w-3.5 h-3.5 text-[#0066FE]" />
                                <span>Ringkasan Aktivitas</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Total Pesanan</span>
                                <strong className="text-[#0F172A]">{customer.orders_count ?? 0} pesanan</strong>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Total Belanja</span>
                                <strong className="text-[#0066FE]">
                                    {formatRupiah(customer.total_spent ?? 0)}
                                </strong>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs disabled:opacity-60 cursor-pointer"
                        >
                            <Save className="w-4 h-4" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}