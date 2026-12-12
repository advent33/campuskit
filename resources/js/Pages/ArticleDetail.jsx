import React, { useEffect, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { ChevronRight, Calendar, ArrowLeft, BookOpen } from 'lucide-react';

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

export default function ArticleDetail({ article, relatedArticles = [] }) {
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
            <Head title={`${article.title} — CampusKit`} />

            <div className="max-w-5xl mx-auto px-4 pt-5 space-y-8">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <Link href="/artikel" className="hover:text-[#006BD6] transition">
                        Artikel
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#006BD6] truncate max-w-xs">
                        {article.title}
                    </span>
                </nav>

                <StaggerItem index={0}>
                    <article className="bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden shadow-2xs">
                        {article.thumbnail && (
                            <div className="w-full max-h-[400px] overflow-hidden bg-[#F5F8FC]">
                                <img
                                    src={article.thumbnail}
                                    alt={article.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}

                        <div className="p-6 sm:p-10 space-y-5">
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                                <span className="px-3 py-1 rounded-full bg-blue-50 text-[#006BD6] font-bold">
                                    {article.category || 'Artikel'}
                                </span>
                                <span className="text-[#64748B] flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {formatDate(article.updated_at)}
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2E59] leading-tight">
                                {article.title}
                            </h1>

                            {article.excerpt && (
                                <p className="text-sm font-semibold text-[#475569] bg-[#F5F8FC] border-l-4 border-[#006BD6] p-4 rounded-r-xl">
                                    {article.excerpt}
                                </p>
                            )}

                            <div className="text-sm text-[#334155] leading-relaxed whitespace-pre-line pt-2">
                                {article.content}
                            </div>

                            <div className="pt-6 border-t border-slate-100">
                                <Link
                                    href="/artikel"
                                    className="inline-flex items-center gap-2 text-xs font-bold text-[#006BD6] hover:underline"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    <span>Kembali ke Daftar Artikel</span>
                                </Link>
                            </div>
                        </div>
                    </article>
                </StaggerItem>

                {/* Artikel Terkait */}
                {relatedArticles.length > 0 && (
                    <section className="space-y-4">
                        <h2 className="text-lg font-extrabold text-[#0C2E59]">Artikel Lainnya</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {relatedArticles.map((item, idx) => (
                                <StaggerItem key={item.id} index={idx}>
                                    <Link
                                        href={`/artikel/${item.slug}`}
                                        className="h-full block group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#006BD6] hover:-translate-y-1 hover:shadow-md p-4 transition-all duration-300 space-y-2.5"
                                    >
                                        <div className="aspect-[16/9] rounded-xl bg-[#EBF3FE] overflow-hidden flex items-center justify-center">
                                            {item.thumbnail ? (
                                                <img
                                                    src={item.thumbnail}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                                />
                                            ) : (
                                                <BookOpen className="w-7 h-7 text-[#006BD6]" />
                                            )}
                                        </div>
                                        <h3 className="text-xs font-extrabold text-[#0C2E59] group-hover:text-[#006BD6] transition line-clamp-2">
                                            {item.title}
                                        </h3>
                                    </Link>
                                </StaggerItem>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </MainLayout>
    );
}