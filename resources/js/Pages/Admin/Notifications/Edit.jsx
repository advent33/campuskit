import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { ArrowLeft, Save, Bell, Users } from 'lucide-react';

export default function Edit({ notification, customers = [] }) {
    const { data, setData, put, processing, errors } = useForm({
        title: notification.title || '',
        message: notification.message || '',
        type: notification.type || 'sistem',
        target_type: notification.target_type || 'pelanggan_tertentu',
        user_id: notification.user_id || '',
        action_url: notification.action_url || '',
        is_read: Boolean(notification.is_read),
        status: notification.status || 'terkirim',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/admin/notifikasi/${notification.id}`);
    };

    return (
        <AdminLayout>
            <Head title={`Edit Notifikasi: ${notification.title} — CampusKit`} />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/notifikasi"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <span className="text-xs font-bold text-[#0066FE]">Edit Notifikasi</span>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">{notification.title}</h1>
                    </div>
                </div>

                <Link
                    href="/admin/notifikasi"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition self-start"
                >
                    <span>Batal</span>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                    <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                        <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                            <Bell className="w-4 h-4" />
                        </span>
                        <div>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">Konten Pesan Notifikasi</h2>
                            <p className="text-[11px] text-slate-400">
                                Perbarui judul, tipe notifikasi, atau isi pesan
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Judul Notifikasi <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.title && <p className="text-[11px] text-red-600 mt-1">{errors.title}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Tipe Notifikasi <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.type}
                                onChange={(e) => setData('type', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            >
                                <option value="promo">Promo</option>
                                <option value="pesanan">Pesanan</option>
                                <option value="pembayaran">Pembayaran</option>
                                <option value="stok">Stok</option>
                                <option value="pengiriman">Pengiriman</option>
                                <option value="sistem">Sistem</option>
                                <option value="event">Event</option>
                                <option value="ulasan">Ulasan</option>
                                <option value="voucher">Voucher</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Tautan Aksi (Action URL)
                            </label>
                            <input
                                type="text"
                                value={data.action_url}
                                onChange={(e) => setData('action_url', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Isi Pesan Lengkap <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                rows="4"
                                value={data.message}
                                onChange={(e) => setData('message', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.message && <p className="text-[11px] text-red-600 mt-1">{errors.message}</p>}
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                        <Users className="w-4 h-4 text-[#0066FE]" />
                        <span>Target Penerima &amp; Status</span>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Target Penerima <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={data.target_type}
                            onChange={(e) => setData('target_type', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        >
                            <option value="semua_pelanggan">Semua Pelanggan</option>
                            <option value="pelanggan_tertentu">Pelanggan Tertentu</option>
                        </select>
                    </div>

                    {data.target_type === 'pelanggan_tertentu' && (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Pilih Pelanggan <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.user_id}
                                onChange={(e) => setData('user_id', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            >
                                <option value="">-- Pilih Akun Pelanggan --</option>
                                {customers.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({c.email})
                                    </option>
                                ))}
                            </select>
                            {errors.user_id && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.user_id}</p>
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Status Pengiriman
                        </label>
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        >
                            <option value="terkirim">Terkirim</option>
                            <option value="gagal">Gagal</option>
                        </select>
                    </div>

                    <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={data.is_read}
                            onChange={(e) => setData('is_read', e.target.checked)}
                            style={{ boxShadow: 'none', outline: 'none' }}
                            className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 focus:ring-offset-0"
                        />
                        <span className="text-xs font-semibold text-slate-700">Tandai sudah dibaca</span>
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs disabled:opacity-60 cursor-pointer"
                    >
                        <Save className="w-4 h-4" />
                        <span>{processing ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}