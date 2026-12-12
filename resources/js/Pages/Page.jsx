import React, { useEffect, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { ChevronRight, Calendar, FileText } from 'lucide-react';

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

export default function Page({ page, otherPages = [] }) {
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
            <Head title={`${page.title} — CampusKit`} />

            <div className="max-w-7xl mx-auto px-4 pt-5 space-y-8">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#006BD6]">{page.title}</span>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Sidebar Navigasi Halaman Informasi */}
                    <StaggerItem index={0} className="lg:col-span-4">
                        <aside className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
                            <h3 className="text-xs font-extrabold text-[#0C2E59] uppercase tracking-wider">
                                Informasi Website
                            </h3>
                            <div className="space-y-1.5">
                                <Link
                                    href="/tentang-kami"
                                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#334155] hover:bg-[#F5F8FC] hover:text-[#006BD6] transition"
                                >
                                    <FileText className="w-4 h-4" />
                                    <span>Tentang Kami</span>
                                </Link>
                                {otherPages
                                    .filter((p) => !['tentang-kami', 'hubungi-kami'].includes(p.slug))
                                    .map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`/halaman/${item.slug}`}
                                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                                                item.slug === page.slug
                                                    ? 'bg-[#006BD6] text-white'
                                                    : 'text-[#334155] hover:bg-[#F5F8FC] hover:text-[#006BD6]'
                                            }`}
                                        >
                                            <FileText className="w-4 h-4" />
                                            <span>{item.title}</span>
                                        </Link>
                                    ))}
                                <Link
                                    href="/kontak"
                                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#334155] hover:bg-[#F5F8FC] hover:text-[#006BD6] transition"
                                >
                                    <FileText className="w-4 h-4" />
                                    <span>Hubungi Kami</span>
                                </Link>
                            </div>
                        </aside>
                    </StaggerItem>

                    {/* Konten Halaman */}
                    <StaggerItem index={1} className="lg:col-span-8">
                        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-9 space-y-5">
                            {page.thumbnail && (
                                <img
                                    src={page.thumbnail}
                                    alt={page.title}
                                    className="w-full max-h-64 object-cover rounded-2xl border border-[#E2E8F0]"
                                />
                            )}

                            <div className="space-y-2 border-b border-slate-100 pb-4">
                                <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#006BD6] text-[11px] font-bold">
                                    {page.category || 'Informasi'}
                                </span>
                                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2E59]">
                                    {page.title}
                                </h1>
                                <p className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>Terakhir diperbarui: {formatDate(page.updated_at)}</span>
                                </p>
                            </div>

                            {page.excerpt && (
                                <p className="text-xs sm:text-sm font-medium text-[#475569] bg-[#F5F8FC] p-4 rounded-xl border border-[#E2E8F0]">
                                    {page.excerpt}
                                </p>
                            )}

                            <div className="text-xs sm:text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                                {page.content}
                            </div>
                        </div>
                    </StaggerItem>
                </div>
            </div>
        </MainLayout>
    );
}