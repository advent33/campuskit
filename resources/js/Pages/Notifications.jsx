import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import AccountSidebar from '@/Components/AccountSidebar';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    Bell,
    LogOut,
    CheckCheck,
    ChevronLeft,
    ChevronRight,
    CreditCard,
    TicketPercent,
    ShoppingBag,
    ArrowUpRight,
    Clock,
    Trash2,
    Sparkles,
} from 'lucide-react';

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
            { threshold: 0.08 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{
                transitionDelay: `${index * 60}ms`,
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`transition-all duration-700 transform ${
                visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.98]'
            } ${className}`}
        >
            {children}
        </div>
    );
}

export default function Notifications({
    notifications = { data: [] },
    totalAllCount = 0,
    unreadCount = 0,
    activeFilter = 'semua',
    orderCount = 0,
    wishlistCount = 0,
}) {
    const { auth } = usePage().props;
    const [confirmModal, setConfirmModal] = useState({ open: false, type: null, item: null });
    const [processingModal, setProcessingModal] = useState(false);

    const notificationList = Array.isArray(notifications)
        ? notifications
        : notifications?.data || [];

    const getCategoryMeta = (notif) => {
        const type = (notif.type || '').toLowerCase();
        const text = `${notif.title || ''} ${notif.message || ''}`.toLowerCase();

        if (
            type.includes('pembayaran') ||
            text.includes('pembayaran dikonfirmasi') ||
            text.includes('terverifikasi')
        ) {
            return {
                key: 'pembayaran',
                label: 'Pembayaran',
                icon: CreditCard,
                iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
                badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            };
        }
        if (
            type.includes('promo') ||
            type.includes('voucher') ||
            text.includes('promo') ||
            text.includes('voucher') ||
            text.includes('diskon')
        ) {
            return {
                key: 'promo',
                label: 'Promo',
                icon: TicketPercent,
                iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
                badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
            };
        }
        return {
            key: 'pesanan',
            label: 'Pesanan',
            icon: ShoppingBag,
            iconBg: 'bg-[#EAF4FF] text-[#006BD6] border-[#CFE4FF]',
            badgeClass: 'bg-[#EAF4FF] text-[#006BD6] border-[#CFE4FF]',
        };
    };

    const formatRelativeTime = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);

        if (diffSec < 60) return 'Baru saja';
        if (diffSec < 3600) return `${Math.floor(diffSec / 60)} menit lalu`;
        if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} jam lalu`;
        if (diffSec < 604800) return `${Math.floor(diffSec / 86400)} hari lalu`;

        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const filterTabs = [
        { id: 'semua', label: 'Semua', count: totalAllCount },
        { id: 'belum_dibaca', label: 'Belum Dibaca', count: unreadCount, isAlert: true },
        { id: 'pesanan', label: 'Pesanan' },
        { id: 'pembayaran', label: 'Pembayaran' },
        { id: 'promo', label: 'Promo' },
    ];

    const handleChangeFilter = (filterId) => {
        router.get(
            '/notifikasi',
            filterId === 'semua' ? {} : { filter: filterId },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handlePageVisit = (url) => {
        if (!url) return;
        router.visit(url, { preserveState: true, preserveScroll: false });
    };

    const handleOpenNotification = (notif) => {
        router.post(`/notifikasi/${notif.id}/buka`);
    };

    const handleDeleteNotification = (e, notif) => {
        e.stopPropagation();
        setConfirmModal({ open: true, type: 'delete_notif', item: notif });
    };

    const executeConfirmModal = () => {
        setProcessingModal(true);
        if (confirmModal.type === 'logout') {
            router.post(
                '/logout',
                {},
                {
                    onFinish: () => {
                        setProcessingModal(false);
                        setConfirmModal({ open: false, type: null, item: null });
                    },
                }
            );
        } else if (confirmModal.type === 'delete_notif' && confirmModal.item) {
            router.delete(`/notifikasi/${confirmModal.item.id}`, {
                preserveScroll: true,
                onSuccess: () => setConfirmModal({ open: false, type: null, item: null }),
                onFinish: () => setProcessingModal(false),
            });
        }
    };

    return (
        <MainLayout>
            <Head title="Notifikasi - CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155]">Notifikasi</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <StaggerItem index={0} className="lg:col-span-3">
                        <AccountSidebar
                            activeMenu="notifications"
                            orderCount={orderCount}
                            wishlistCount={wishlistCount}
                            unreadNotificationsCount={unreadCount}
                            onLogoutClick={() =>
                                setConfirmModal({ open: true, type: 'logout', item: null })
                            }
                        />
                    </StaggerItem>

                    <div className="lg:col-span-9 space-y-5">
                        <StaggerItem index={1}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-11 h-11 rounded-2xl bg-[#EAF4FF] text-[#006BD6] flex items-center justify-center shrink-0">
                                        <Bell className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h1 className="text-xl font-extrabold text-[#0C2E59]">
                                                Pusat <span className="text-[#006BD6]">Notifikasi</span>
                                            </h1>
                                            {unreadCount > 0 && (
                                                <span className="px-2.5 py-0.5 rounded-full bg-red-50 border border-red-200 text-red-600 text-[11px] font-extrabold">
                                                    {unreadCount} Belum Dibaca
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-[#64748B] mt-0.5">
                                            Klik notifikasi untuk langsung membuka detail pesanan,
                                            pembayaran, atau promo terkait.
                                        </p>
                                    </div>
                                </div>

                                {unreadCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.post(
                                                '/notifikasi/baca-semua',
                                                {},
                                                { preserveScroll: true }
                                            )
                                        }
                                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F5F8FC] border border-[#CFE4FF] hover:bg-[#006BD6] hover:text-white text-xs font-bold text-[#006BD6] transition cursor-pointer"
                                    >
                                        <CheckCheck className="w-4 h-4" />
                                        <span>Tandai Semua Dibaca</span>
                                    </button>
                                )}
                            </div>
                        </StaggerItem>

                        <StaggerItem index={2}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-2 flex overflow-x-auto gap-1.5">
                                {filterTabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => handleChangeFilter(tab.id)}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                                            activeFilter === tab.id
                                                ? 'bg-[#006BD6] text-white shadow-2xs'
                                                : 'text-[#64748B] hover:bg-[#F5F8FC] hover:text-[#334155]'
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        {typeof tab.count === 'number' && tab.count > 0 && (
                                            <span
                                                className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                                                    tab.isAlert
                                                        ? 'bg-red-500 text-white'
                                                        : activeFilter === tab.id
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-[#F1F5F9] text-[#475569]'
                                                }`}
                                            >
                                                {tab.count}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </StaggerItem>

                        {notificationList.length === 0 ? (
                            <StaggerItem index={3}>
                                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-14 text-center space-y-3">
                                    <div className="w-14 h-14 rounded-2xl bg-[#F5F8FC] text-[#006BD6] flex items-center justify-center mx-auto">
                                        <Sparkles className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-base font-extrabold text-[#334155]">
                                        Tidak Ada Notifikasi di Kategori Ini
                                    </h3>
                                    <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                                        Semua pembaruan status pesanan, pembayaran, dan promo akan
                                        muncul di sini.
                                    </p>
                                </div>
                            </StaggerItem>
                        ) : (
                            <div className="space-y-3">
                                {notificationList.map((notif, idx) => {
                                    const meta = getCategoryMeta(notif);
                                    const Icon = meta.icon;

                                    return (
                                        <StaggerItem key={notif.id} index={idx}>
                                            <div
                                                onClick={() => handleOpenNotification(notif)}
                                                className={`group relative rounded-2xl border p-4 sm:p-5 flex items-start gap-4 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-md ${
                                                    notif.is_read
                                                        ? 'bg-white border-[#E2E8F0] hover:border-[#006BD6]/50'
                                                        : 'bg-gradient-to-r from-[#FFF8F8] via-[#F8FBFF] to-white border-red-200/80 shadow-2xs'
                                                }`}
                                            >
                                                {!notif.is_read && (
                                                    <span className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-red-500" />
                                                )}

                                                <div
                                                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${meta.iconBg}`}
                                                >
                                                    <Icon className="w-5 h-5" />
                                                </div>

                                                <div className="flex-1 min-w-0 space-y-1.5">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span
                                                                className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${meta.badgeClass}`}
                                                            >
                                                                {meta.label}
                                                            </span>
                                                            {notif.order_number && (
                                                                <span className="px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#0C2E59] font-mono text-[10px] font-bold">
                                                                    {notif.order_number}
                                                                </span>
                                                            )}
                                                            {!notif.is_read && (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                                                    Baru
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                                                                <Clock className="w-3 h-3" />
                                                                {formatRelativeTime(
                                                                    notif.created_at
                                                                )}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={(e) =>
                                                                    handleDeleteNotification(
                                                                        e,
                                                                        notif
                                                                    )
                                                                }
                                                                title="Hapus notifikasi"
                                                                className="p-1 rounded-lg text-[#94A3B8] hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <h3 className="text-sm font-extrabold text-[#0C2E59] group-hover:text-[#006BD6] transition">
                                                        {notif.title}
                                                    </h3>

                                                    <p className="text-xs text-[#475569] leading-relaxed">
                                                        {notif.message}
                                                    </p>

                                                    <div className="pt-1 flex items-center justify-between">
                                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#006BD6] group-hover:translate-x-0.5 transition-transform">
                                                            <span>
                                                                {notif.action_label ||
                                                                    'Lihat Detail'}
                                                            </span>
                                                            <ArrowUpRight className="w-3.5 h-3.5" />
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </StaggerItem>
                                    );
                                })}

                                {notifications?.last_page > 1 && (
                                    <div className="bg-white rounded-2xl border border-[#E2E8F0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-xs text-[#64748B]">
                                            Menampilkan{' '}
                                            <span className="font-bold text-[#334155]">
                                                {notifications.from}–{notifications.to}
                                            </span>{' '}
                                            dari{' '}
                                            <span className="font-bold text-[#334155]">
                                                {notifications.total}
                                            </span>{' '}
                                            notifikasi
                                        </p>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                aria-label="Halaman Sebelumnya"
                                                disabled={!notifications.prev_page_url}
                                                onClick={() =>
                                                    handlePageVisit(notifications.prev_page_url)
                                                }
                                                className="w-9 h-9 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#334155] hover:border-[#006BD6] hover:text-[#006BD6] disabled:text-[#CBD5E1] disabled:pointer-events-none transition cursor-pointer"
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                            </button>

                                            <span className="px-3.5 py-1.5 rounded-full bg-[#EAF4FF] text-[#006BD6] text-xs font-extrabold">
                                                {notifications.current_page} / {notifications.last_page}
                                            </span>

                                            <button
                                                type="button"
                                                aria-label="Halaman Berikutnya"
                                                disabled={!notifications.next_page_url}
                                                onClick={() =>
                                                    handlePageVisit(notifications.next_page_url)
                                                }
                                                className="w-9 h-9 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#334155] hover:border-[#006BD6] hover:text-[#006BD6] disabled:text-[#CBD5E1] disabled:pointer-events-none transition cursor-pointer"
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmModal
                open={confirmModal.open}
                icon={confirmModal.type === 'logout' ? LogOut : Trash2}
                title={confirmModal.type === 'logout' ? 'Konfirmasi Keluar' : 'Hapus Notifikasi'}
                message={
                    confirmModal.type === 'logout'
                        ? 'Apakah kamu yakin ingin keluar dari akun CampusKit?'
                        : 'Apakah kamu yakin ingin menghapus notifikasi ini?'
                }
                itemName={
                    confirmModal.type === 'logout'
                        ? auth?.user?.name
                        : confirmModal.item?.title
                }
                confirmText={confirmModal.type === 'logout' ? 'Ya, Keluar' : 'Ya, Hapus'}
                processingText={confirmModal.type === 'logout' ? 'Keluar...' : 'Menghapus...'}
                processing={processingModal}
                onConfirm={executeConfirmModal}
                onClose={() =>
                    !processingModal && setConfirmModal({ open: false, type: null, item: null })
                }
            />
        </MainLayout>
    );
}