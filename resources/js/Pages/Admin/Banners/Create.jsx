import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ArrowLeft,
    Save,
    Image as ImageIcon,
    UploadCloud,
    LayoutTemplate,
    ShieldCheck,
} from 'lucide-react';

export default function Create() {
    const [previewUrl, setPreviewUrl] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        badge_text: 'Promo Spesial CampusKit',
        title: '',
        subtitle: '',
        button_text: 'Belanja Sekarang',
        image_file: null,
        image_url: '',
        position: 'homepage_slider',
        link_url: '/katalog',
        sort_order: 0,
        status: 'aktif',
    });

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('image_file', file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/banner', {
            forceFormData: true,
        });
    };

    const activePreview = previewUrl || data.image_url;

    return (
        <AdminLayout>
            <Head title="Tambah Banner / Slider — CampusKit" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/banner"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <span className="text-xs font-bold text-[#0066FE]">Banner &amp; Slider Baru</span>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">Tambah Banner</h1>
                    </div>
                </div>

                <Link
                    href="/admin/banner"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition self-start"
                >
                    <span>Batal</span>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Kolom Kiri (2 Kolom) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Konten Teks Banner */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <LayoutTemplate className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Konten Teks &amp; Tautan Banner</h2>
                                <p className="text-[11px] text-slate-400">
                                    Atur judul utama, badge highlight, subjudul, dan tombol aksi pada banner
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Teks Badge (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={data.badge_text}
                                    onChange={(e) => setData('badge_text', e.target.value)}
                                    placeholder="Contoh: Selamat Datang di CampusKit"
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.badge_text && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.badge_text}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Teks Tombol CTA <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.button_text}
                                    onChange={(e) => setData('button_text', e.target.value)}
                                    placeholder="Belanja Sekarang"
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.button_text && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.button_text}</p>
                                )}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Judul Utama Banner <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="Contoh: Banner Utama (Back to School)"
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.title && <p className="text-[11px] text-red-600 mt-1">{errors.title}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Subjudul / Deskripsi Singkat
                                </label>
                                <textarea
                                    rows="3"
                                    value={data.subtitle}
                                    onChange={(e) => setData('subtitle', e.target.value)}
                                    placeholder="Promo perlengkapan kuliah dengan kualitas terbaik..."
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.subtitle && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.subtitle}</p>
                                )}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Tautan Tujuan (Link URL) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.link_url}
                                    onChange={(e) => setData('link_url', e.target.value)}
                                    placeholder="/katalog atau /kategori/elektronik"
                                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.link_url && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.link_url}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Upload Gambar Banner */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <ImageIcon className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Gambar Visual Banner</h2>
                                <p className="text-[11px] text-slate-400">
                                    Unggah file gambar (JPG, PNG, WEBP maks. 3MB) atau tempel URL gambar
                                </p>
                            </div>
                        </div>

                        <label className="block border-2 border-dashed border-slate-200 hover:border-[#0066FE] rounded-2xl p-5 text-center cursor-pointer transition bg-[#F8FAFC]">
                            {activePreview ? (
                                <img
                                    src={activePreview}
                                    alt="Preview Banner"
                                    className="max-h-48 mx-auto rounded-xl object-cover shadow-xs"
                                />
                            ) : (
                                <div className="py-4 flex flex-col items-center">
                                    <UploadCloud className="w-8 h-8 text-[#0066FE] mb-2" />
                                    <p className="text-xs font-bold text-slate-700">
                                        Klik untuk memilih file gambar banner
                                    </p>
                                    <p className="text-[11px] text-slate-400 mt-0.5">
                                        Rekomendasi rasio melebar (contoh: 1200 × 450 px)
                                    </p>
                                </div>
                            )}
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>
                        {errors.image_file && (
                            <p className="text-[11px] text-red-600">{errors.image_file}</p>
                        )}

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Atau Gunakan URL Gambar Eksternal (Opsional)
                            </label>
                            <input
                                type="text"
                                value={data.image_url}
                                onChange={(e) => setData('image_url', e.target.value)}
                                placeholder="https://..."
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Posisi, Urutan & Status */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                            <ShieldCheck className="w-4 h-4 text-[#0066FE]" />
                            <span>Penempatan &amp; Publikasi</span>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Posisi Tampil <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.position}
                                onChange={(e) => setData('position', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            >
                                <option value="homepage_slider">Homepage Slider</option>
                                <option value="promo_card">Promo Card</option>
                                <option value="kategori_slider">Kategori Slider</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Urutan Tampil (Sort Order)
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={data.sort_order}
                                onChange={(e) => setData('sort_order', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Status Publikasi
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
                            <span>{processing ? 'Menyimpan...' : 'Simpan Banner'}</span>
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}