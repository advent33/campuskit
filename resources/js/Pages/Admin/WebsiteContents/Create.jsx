import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { ArrowLeft, Save, FileText, Image as ImageIcon, UploadCloud, ShieldCheck } from 'lucide-react';

export default function Create() {
    const [previewUrl, setPreviewUrl] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        title: '',
        slug: '',
        type: 'halaman_statis',
        category: 'Informasi',
        thumbnail_file: null,
        thumbnail_url: '',
        excerpt: '',
        content: '',
        sort_order: 0,
        status: 'aktif',
    });

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('thumbnail_file', file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/konten-website', {
            forceFormData: true,
        });
    };

    const activePreview = previewUrl || data.thumbnail_url;

    return (
        <AdminLayout>
            <Head title="Tambah Konten Website — CampusKit" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/konten-website"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <span className="text-xs font-bold text-[#0066FE]">CMS &amp; Halaman Informasi</span>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">Tambah Konten Website</h1>
                    </div>
                </div>

                <Link
                    href="/admin/konten-website"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition self-start"
                >
                    <span>Batal</span>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Kolom Kiri */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <FileText className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Detail &amp; Isi Konten</h2>
                                <p className="text-[11px] text-slate-400">
                                    Isi judul, ringkasan singkat, dan isi lengkap halaman atau artikel
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Judul Konten <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="Contoh: Tips Memilih Laptop untuk Kuliah"
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.title && <p className="text-[11px] text-red-600 mt-1">{errors.title}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Slug URL (Opsional — otomatis dibuat dari judul jika kosong)
                                </label>
                                <input
                                    type="text"
                                    value={data.slug}
                                    onChange={(e) => setData('slug', e.target.value)}
                                    placeholder="tips-memilih-laptop-untuk-kuliah"
                                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Ringkasan Singkat (Excerpt)
                                </label>
                                <textarea
                                    rows="2"
                                    value={data.excerpt}
                                    onChange={(e) => setData('excerpt', e.target.value)}
                                    placeholder="Ringkasan singkat yang ditampilkan di daftar konten..."
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Isi Konten Lengkap <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    rows="8"
                                    value={data.content}
                                    onChange={(e) => setData('content', e.target.value)}
                                    placeholder="Tulis isi halaman, jawaban FAQ, atau artikel lengkap di sini..."
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.content && <p className="text-[11px] text-red-600 mt-1">{errors.content}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Thumbnail */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <ImageIcon className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Gambar Thumbnail (Opsional)</h2>
                                <p className="text-[11px] text-slate-400">
                                    Unggah ilustrasi thumbnail untuk kartu konten atau artikel
                                </p>
                            </div>
                        </div>

                        <label className="block border-2 border-dashed border-slate-200 hover:border-[#0066FE] rounded-2xl p-5 text-center cursor-pointer transition bg-[#F8FAFC]">
                            {activePreview ? (
                                <img
                                    src={activePreview}
                                    alt="Preview Thumbnail"
                                    className="max-h-44 mx-auto rounded-xl object-cover shadow-xs"
                                />
                            ) : (
                                <div className="py-4 flex flex-col items-center">
                                    <UploadCloud className="w-8 h-8 text-[#0066FE] mb-2" />
                                    <p className="text-xs font-bold text-slate-700">
                                        Klik untuk memilih file gambar (JPG, PNG, WEBP)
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
                        {errors.thumbnail_file && (
                            <p className="text-[11px] font-semibold text-red-600">{errors.thumbnail_file}</p>
                        )}
                    </div>
                </div>

                {/* Kolom Kanan */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                        <ShieldCheck className="w-4 h-4 text-[#0066FE]" />
                        <span>Klasifikasi &amp; Publikasi</span>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Tipe Konten <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={data.type}
                            onChange={(e) => setData('type', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        >
                            <option value="halaman_statis">Halaman Statis</option>
                            <option value="artikel">Artikel / Blog</option>
                            <option value="faq">FAQ</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Kategori Konten
                        </label>
                        <select
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        >
                            <option value="Tentang Kami">Tentang Kami</option>
                            <option value="Bantuan">Bantuan</option>
                            <option value="Informasi">Informasi</option>
                            <option value="Tips & Edukasi">Tips &amp; Edukasi</option>
                            <option value="Promo">Promo</option>
                            <option value="Berita">Berita</option>
                            <option value="Kontak">Kontak</option>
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
                            <option value="draft">Draft</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs disabled:opacity-60 cursor-pointer"
                    >
                        <Save className="w-4 h-4" />
                        <span>{processing ? 'Menyimpan...' : 'Simpan Konten'}</span>
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}