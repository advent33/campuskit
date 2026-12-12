import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { ArrowLeft, Pencil, Bell, Users, Link as LinkIcon, Calendar } from 'lucide-react';

export default function Show({ notification }) {
    return (
        <AdminLayout>
            <Head title={`Detail Notifikasi: ${notification.title} — CampusKit`} />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/notifikasi"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <span className="text-xs font-bold text-[#0066FE]">Detail Notifikasi</span>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">{notification.title}</h1>
                    </div>
                </div>

                <Link
                    href={`/admin/notifikasi/${notification.id}/edit`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs self-start"
                >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Notifikasi</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <Bell className="w-4 h-4" />
                            </span>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">Isi Pesan Notifikasi</h2>
                        </div>
                        <span
                            className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold border ${
                                notification.status === 'terkirim'
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                    : 'bg-red-50 text-red-500 border-red-200'
                            }`}
                        >
                            {notification.status === 'terkirim' ? 'Terkirim' : 'Gagal'}
                        </span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {notification.message}
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4 text-xs">
                    <h3 className="text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                        Informasi Pengiriman
                    </h3>

                    <div className="flex items-start gap-2.5">
                        <Users className="w-4 h-4 text-[#0066FE] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-slate-400">Target Penerima</p>
                            <p className="font-bold text-[#0F172A]">
                                {notification.target_type === 'semua_pelanggan'
                                    ? 'Semua Pelanggan'
                                    : `${notification.user?.name ?? 'Pelanggan Tertentu'}`}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                        <LinkIcon className="w-4 h-4 text-[#0066FE] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-slate-400">Tautan Aksi (Action URL)</p>
                            <p className="font-mono font-semibold text-[#0F172A]">
                                {notification.action_url || '-'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                        <Calendar className="w-4 h-4 text-[#0066FE] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-slate-400">Status Baca</p>
                            <p className="font-bold text-[#0F172A]">
                                {notification.is_read ? 'Sudah Dibaca' : 'Belum Dibaca'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}