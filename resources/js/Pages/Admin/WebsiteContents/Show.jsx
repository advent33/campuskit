import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { ArrowLeft, Pencil, FileText, Tag, Link as LinkIcon } from 'lucide-react';

export default function Show({ websiteContent }) {
    const typeLabel =
        websiteContent.type === 'artikel'
            ? 'Artikel / Blog'
            : websiteContent.type === 'faq'
            ? 'FAQ'
            : 'Halaman Statis';

    return (
        <AdminLayout>
            <Head title={`Detail Konten: ${websiteContent.title} — CampusKit`} />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/konten-website"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <span className="text-xs font-bold text-[#0066FE]">Detail Konten Website</span>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">{websiteContent.title}</h1>
                    </div>
                </div>

                <Link
                    href={`/admin/konten-website/${websiteContent.id}/edit`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs self-start"
                >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Konten</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                    {websiteContent.thumbnail && (
                        <div className="rounded-2xl overflow-hidden border border-slate-200/80 max-h-64">
                            <img
                                src={websiteContent.thumbnail}
                                alt={websiteContent.title}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    {websiteContent.excerpt && (
                        <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700 font-medium">
                            {websiteContent.excerpt}
                        </div>
                    )}

                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
                            <FileText className="w-4 h-4 text-[#0066FE]" />
                            <span>Isi Konten</span>
                        </div>
                        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                            {websiteContent.content}
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4 text-xs">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-sm font-extrabold text-[#0F172A]">Metadata Konten</h3>
                        <span
                            className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold border ${
                                websiteContent.status === 'aktif'
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                    : 'bg-amber-50 text-amber-600 border-amber-200'
                            }`}
                        >
                            {websiteContent.status === 'aktif' ? 'Aktif' : 'Draft'}
                        </span>
                    </div>

                    <div className="flex items-start gap-2.5">
                        <Tag className="w-4 h-4 text-[#0066FE] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-slate-400">Tipe &amp; Kategori</p>
                            <p className="font-bold text-[#0F172A]">
                                {typeLabel} — {websiteContent.category || 'Umum'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                        <LinkIcon className="w-4 h-4 text-[#0066FE] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-slate-400">Slug URL</p>
                            <p className="font-mono font-semibold text-[#0F172A]">/{websiteContent.slug}</p>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}