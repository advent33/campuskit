import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ArrowLeft,
    Save,
    Tag,
    Percent,
    CalendarClock,
    ShieldCheck,
} from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        code: '',
        description: '',
        type: 'voucher',
        discount_type: 'nominal',
        discount_value: '',
        max_discount: '',
        min_purchase: '0',
        start_date: '',
        end_date: '',
        quota: '',
        status: 'aktif',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/promo');
    };

    return (
        <AdminLayout>
            <Head title="Tambah Promo / Voucher — CampusKit" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/promo"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <span className="text-xs font-bold text-[#0066FE]">Promo &amp; Voucher Baru</span>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">Tambah Promo / Voucher</h1>
                    </div>
                </div>

                <Link
                    href="/admin/promo"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition self-start"
                >
                    <span>Batal</span>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Kolom Kiri (2 Kolom) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Identitas Promo */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <Tag className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Informasi Promo / Voucher</h2>
                                <p className="text-[11px] text-slate-400">
                                    Tentukan nama program promosi, tipe, dan kode unik untuk diklaim pelanggan
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Nama Promo / Voucher <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Contoh: Voucher Belanja Rp 50.000"
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Kode Promo / Voucher <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.code}
                                    onChange={(e) => setData('code', e.target.value.toUpperCase())}
                                    placeholder="Contoh: VK50K"
                                    className="w-full px-3.5 py-2.5 text-xs font-mono font-bold uppercase bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.code && <p className="text-[11px] text-red-600 mt-1">{errors.code}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Tipe Program <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                >
                                    <option value="voucher">Voucher</option>
                                    <option value="promo">Promo</option>
                                    <option value="flash_sale">Flash Sale</option>
                                </select>
                                {errors.type && <p className="text-[11px] text-red-600 mt-1">{errors.type}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Deskripsi Singkat
                                </label>
                                <textarea
                                    rows="3"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Syarat dan ketentuan singkat promo atau voucher..."
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.description && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.description}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Pengaturan Diskon & Syarat */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <Percent className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Nilai Diskon &amp; Ketentuan</h2>
                                <p className="text-[11px] text-slate-400">
                                    Atur potongan harga, minimal transaksi, dan batas kuota penggunaan
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Jenis Potongan <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={data.discount_type}
                                    onChange={(e) => setData('discount_type', e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                >
                                    <option value="nominal">Nominal (Rp)</option>
                                    <option value="persen">Persentase (%)</option>
                                    <option value="gratis_ongkir">Gratis Ongkir</option>
                                </select>
                                {errors.discount_type && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.discount_type}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Nilai Diskon {data.discount_type === 'persen' ? '(%)' : '(Rp)'}
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    disabled={data.discount_type === 'gratis_ongkir'}
                                    value={data.discount_type === 'gratis_ongkir' ? 0 : data.discount_value}
                                    onChange={(e) => setData('discount_value', e.target.value)}
                                    placeholder={data.discount_type === 'persen' ? 'Contoh: 20' : 'Contoh: 50000'}
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition disabled:opacity-50"
                                />
                                {errors.discount_value && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.discount_value}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Minimal Belanja (Rp)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.min_purchase}
                                    onChange={(e) => setData('min_purchase', e.target.value)}
                                    placeholder="0"
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.min_purchase && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.min_purchase}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Maksimal Potongan (Opsional)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.max_discount}
                                    onChange={(e) => setData('max_discount', e.target.value)}
                                    placeholder="Kosongkan jika tanpa batas"
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.max_discount && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.max_discount}</p>
                                )}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Kuota Penggunaan (Opsional)
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={data.quota}
                                    onChange={(e) => setData('quota', e.target.value)}
                                    placeholder="Kosongkan jika kuota tidak dibatasi"
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.quota && <p className="text-[11px] text-red-600 mt-1">{errors.quota}</p>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Periode & Status */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                            <CalendarClock className="w-4 h-4 text-[#0066FE]" />
                            <span>Periode Berlaku</span>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Tanggal Mulai <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="datetime-local"
                                value={data.start_date}
                                onChange={(e) => setData('start_date', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.start_date && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.start_date}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Tanggal Berakhir <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="datetime-local"
                                value={data.end_date}
                                onChange={(e) => setData('end_date', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.end_date && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.end_date}</p>
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                            <ShieldCheck className="w-4 h-4 text-[#0066FE]" />
                            <span>Status Publikasi</span>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Status
                            </label>
                            <select
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            >
                                <option value="aktif">Aktif</option>
                                <option value="nonaktif">Nonaktif</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs disabled:opacity-60 cursor-pointer"
                        >
                            <Save className="w-4 h-4" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan Promo / Voucher'}</span>
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}