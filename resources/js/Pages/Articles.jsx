import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { ChevronRight, Calendar, ArrowRight, BookOpen } from 'lucide-react';

function StaggerItem({ children, index = 0, className = '' }) {
    const [visible, setVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{
                transitionDelay: `${index * 75}ms`,
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`transition-all duration-700 transform ${
                visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-7 scale-[0.97]'
            } ${className}`}
        >
            {children}
        </div>
    );
}

export default function Articles({ articles = { data: [] }, categories = [], filters = {} }) {
    const handleCategory = (cat) => {
        router.get(
            '/artikel',
            {
                ...(filters.search ? { search: filters.search } : {}),
                kategori: cat,
            },
            { preserveState: true }
        );
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <MainLayout>
            <Head title="Artikel & Tips Kampus — CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-5 space-y-8">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#006BD6]">Artikel &amp; Edukasi</span>
                </nav>

                {/* Header */}
                <StaggerItem index={0}>
                    <div className="bg-gradient-to-r from-[#EBF3FE] via-[#DCEAFE] to-[#CFE2FC] rounded-3xl border border-[#E2E8F0] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="space-y-2.5 max-w-xl">
                            <span className="inline-block px-3.5 py-1 rounded-full bg-[#006BD6] text-white text-xs font-bold">
                                Blog &amp; Panduan Mahasiswa
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2E59]">
                                Artikel, Tips Kuliah &amp; Info Promo
                            </h1>
                            <p className="text-xs sm:text-sm text-[#475569]">
                                Baca panduan memilih perlengkapan kuliah, tips hemat mahasiswa, serta
                                berita terbaru dari CampusKit.
                            </p>
                        </div>

                        <div className="w-full lg:w-72 shrink-0 flex justify-center">
                            <img
                                src="/images/contact/laptop.png"
                                alt="Artikel & Tips Kuliah CampusKit"
                                className="w-full max-w-[260px] h-auto object-contain drop-shadow-sm"
                            />
                        </div>
                    </div>
                </StaggerItem>

                {/* Filter Kategori */}
                <StaggerItem index={1}>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => handleCategory('semua')}
                            className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                                !filters.kategori || filters.kategori === 'semua'
                                    ? 'bg-[#006BD6] text-white shadow-xs'
                                    : 'bg-white border border-[#E2E8F0] text-[#334155] hover:border-[#006BD6]'
                            }`}
                        >
                            Semua Artikel
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => handleCategory(cat)}
                                className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                                    filters.kategori === cat
                                        ? 'bg-[#006BD6] text-white shadow-xs'
                                        : 'bg-white border border-[#E2E8F0] text-[#334155] hover:border-[#006BD6]'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </StaggerItem>

                {/* Grid Daftar Artikel (4 Kolom per Baris) */}
                {articles.data.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-12 text-center">
                        <p className="text-sm font-bold text-[#0C2E59]">
                            Belum ada artikel yang ditemukan
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {articles.data.map((article, idx) => (
                            <StaggerItem key={article.id} index={idx % 4}>
                                <Link
                                    href={`/artikel/${article.slug}`}
                                    className="h-full group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1.5 overflow-hidden shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="aspect-[16/9] bg-[#EBF3FE] overflow-hidden flex items-center justify-center">
                                            {article.thumbnail ? (
                                                <img
                                                    src={article.thumbnail}
                                                    alt={article.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center gap-1.5 text-[#006BD6] group-hover:scale-105 transition duration-300">
                                                    <BookOpen className="w-8 h-8" />
                                                    <span className="text-[10px] font-bold">
                                                        {article.category || 'Artikel CampusKit'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-4 space-y-2">
                                            <div className="flex items-center justify-between gap-2 text-[10px]">
                                                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#006BD6] font-bold truncate">
                                                    {article.category || 'Artikel'}
                                                </span>
                                                <span className="text-[#64748B] flex items-center gap-1 shrink-0">
                                                    <Calendar className="w-3 h-3" />
                                                    {formatDate(article.updated_at)}
                                                </span>
                                            </div>

                                            <h3 className="text-sm font-extrabold text-[#0C2E59] group-hover:text-[#006BD6] transition line-clamp-2 leading-snug">
                                                {article.title}
                                            </h3>

                                            <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                                                {article.excerpt || article.content}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="px-4 pb-4 pt-1">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#006BD6] group-hover:translate-x-1 transition-transform">
                                            <span>Baca Selengkapnya</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </Link>
                            </StaggerItem>
                        ))}
                    </div>
                )}
            </div>
        </MainLayout>
    );
}