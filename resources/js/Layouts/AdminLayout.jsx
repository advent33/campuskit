import React, { useState, useEffect } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import ConfirmModal from '@/Components/ConfirmModal';
import {
    GraduationCap,
    LayoutDashboard,
    Package,
    FolderTree,
    ClipboardList,
    CreditCard,
    Truck,
    Users,
    Star,
    TicketPercent,
    Image,
    Bell,
    BarChart3,
    Globe,
    Settings,
    LogOut,
    Menu,
    Search,
    CheckCircle2,
    AlertCircle,
    X,
    MessageCircle,
} from 'lucide-react';

export default function AdminLayout({ children, showTopSearch = false }) {
    const { url, props } = usePage();
    const { auth, flash, adminBadges = {} } = props;
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [logoutModalOpen, setLogoutModalOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const [flashMessage, setFlashMessage] = useState(null);
    const [isFlashVisible, setIsFlashVisible] = useState(false);

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setFlashMessage({
                type: flash.error ? 'error' : 'success',
                text: flash.error || flash.success,
            });

            const enterTimer = setTimeout(() => {
                setIsFlashVisible(true);
            }, 10);

            const exitTimer = setTimeout(() => {
                setIsFlashVisible(false);
            }, 2000);

            const cleanupTimer = setTimeout(() => {
                setFlashMessage(null);
            }, 2350);

            return () => {
                clearTimeout(enterTimer);
                clearTimeout(exitTimer);
                clearTimeout(cleanupTimer);
            };
        }
    }, [flash]);

    const closeFlash = () => {
        setIsFlashVisible(false);
        setTimeout(() => setFlashMessage(null), 350);
    };

    const navigation = [
        { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Produk', href: '/admin/produk', icon: Package },
        { name: 'Kategori', href: '/admin/kategori', icon: FolderTree },
        {
            name: 'Pesanan',
            href: '/admin/pesanan',
            icon: ClipboardList,
            badge: adminBadges.orders || null,
        },
        {
            name: 'Pembayaran',
            href: '/admin/pembayaran',
            icon: CreditCard,
            badge: adminBadges.payments || null,
        },
        { name: 'Pengiriman', href: '/admin/pengiriman', icon: Truck },
        { name: 'Pelanggan', href: '/admin/pelanggan', icon: Users },
        {
            name: 'Chat Pelanggan',
            href: '/admin/pesan-bantuan',
            icon: MessageCircle,
            badge: adminBadges.chats || null,
        },
        { name: 'Ulasan Produk', href: '/admin/ulasan', icon: Star },
        { name: 'Promo & Voucher', href: '/admin/promo', icon: TicketPercent },
        { name: 'Banner / Slider', href: '/admin/banner', icon: Image },
        { name: 'Notifikasi', href: '/admin/notifikasi', icon: Bell },
        { name: 'Laporan', href: '/admin/laporan', icon: BarChart3 },
        { name: 'Konten Website', href: '/admin/konten-website', icon: Globe },
        { name: 'Pengaturan', href: '/admin/pengaturan', icon: Settings },
    ];

    const isActive = (href) => url.startsWith(href);

    const handleLogoutClick = (e) => {
        e.preventDefault();
        setMobileOpen(false);
        setLogoutModalOpen(true);
    };

    const executeLogout = () => {
        setLoggingOut(true);
        router.post(
            '/logout',
            {},
            {
                onFinish: () => {
                    setLoggingOut(false);
                    setLogoutModalOpen(false);
                },
            }
        );
    };

    const userInitials = (auth?.user?.name || 'AS')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const SidebarBody = ({ isCollapsed = false }) => (
        <div className="flex flex-col h-full bg-[#092C56] text-white select-none">
            {/* Logo Brand */}
            <div className={`h-16 flex items-center border-b border-white/10 ${isCollapsed ? 'justify-center px-2' : 'px-5'}`}>
                <Link href="/admin/dashboard" className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#0066FE] flex items-center justify-center text-white shrink-0 shadow-sm">
                        <GraduationCap className="w-5 h-5" />
                    </div>
                    {!isCollapsed && (
                        <div>
                            <span className="text-lg font-extrabold tracking-tight block leading-none">
                                Campus <span className="text-[#38BDF8]">Kit</span>
                            </span>
                            <span className="text-[10px] font-medium text-white/60 block mt-0.5">
                                Admin Workspace
                            </span>
                        </div>
                    )}
                </Link>
            </div>

            {/* Menu Navigasi */}
            <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto no-scrollbar">
                {navigation.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            title={isCollapsed ? item.name : undefined}
                            className={`flex items-center ${
                                isCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                            } py-2.5 rounded-xl text-[13px] font-medium transition ${
                                active
                                    ? 'bg-[#0066FE] text-white font-semibold shadow-sm'
                                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <Icon className="w-4 h-4 shrink-0" />
                                {!isCollapsed && <span className="truncate">{item.name}</span>}
                            </div>
                            {!isCollapsed && item.badge > 0 && (
                                <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white leading-none">
                                    {item.badge}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer Logout */}
            <div className="p-3 border-t border-white/10">
                <button
                    type="button"
                    onClick={handleLogoutClick}
                    title="Keluar (Logout)"
                    className={`w-full flex items-center ${
                        isCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                    } py-2.5 rounded-xl border border-white/15 text-xs font-semibold text-white/85 hover:bg-red-500/20 hover:border-red-400/40 hover:text-white transition cursor-pointer`}
                >
                    <LogOut className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span>Keluar (Logout)</span>}
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F5F8FC] flex">
            {/* Desktop Sidebar */}
            <aside
                className={`hidden lg:block shrink-0 fixed inset-y-0 left-0 z-30 transition-all duration-200 ${
                    collapsed ? 'w-[72px]' : 'w-60'
                }`}
            >
                <SidebarBody isCollapsed={collapsed} />
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="relative w-60 h-full z-10">
                        <SidebarBody isCollapsed={false} />
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div
                className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
                    collapsed ? 'lg:pl-[72px]' : 'lg:pl-60'
                }`}
            >
                {/* Top Navbar */}
                <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20">
                    <div className="flex items-center gap-4 flex-1">
                        {/* Toggle Collapse Desktop */}
                        <button
                            type="button"
                            onClick={() => setCollapsed(!collapsed)}
                            className="hidden lg:inline-flex p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0C2E59] transition cursor-pointer"
                            title="Perkecil / Perbesar Sidebar"
                        >
                            <Menu className="w-5 h-5" />
                        </button>

                        {/* Toggle Mobile */}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                            <Menu className="w-5 h-5" />
                        </button>

                        {showTopSearch && (
                            <div className="relative hidden md:block w-80">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Cari produk, pesanan, pelanggan..."
                                    className="w-full pl-10 pr-4 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-full focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-3.5">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0066FE] transition"
                        >
                            <Globe className="w-3.5 h-3.5" />
                            <span>Lihat Website</span>
                        </Link>

                        <div className="flex items-center gap-2.5 pl-3.5 border-l border-slate-200">
                            <div className="w-9 h-9 rounded-full bg-[#0066FE] text-white font-bold text-xs flex items-center justify-center shrink-0">
                                {userInitials}
                            </div>
                            <div className="hidden sm:block text-left">
                                <p className="text-xs font-bold text-slate-800 leading-tight">
                                    {auth?.user?.name || 'Administrator'}
                                </p>
                                <p className="text-[11px] text-slate-400">CampusKit</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Flash Notification */}
                {flashMessage && (
                    <div
                        className={`px-4 sm:px-8 overflow-hidden transition-all duration-300 ease-in-out ${
                            isFlashVisible
                                ? 'max-h-28 pt-4 opacity-100 translate-y-0'
                                : 'max-h-0 pt-0 opacity-0 -translate-y-3 pointer-events-none'
                        }`}
                    >
                        <div
                            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs font-semibold shadow-2xs ${
                                flashMessage.type === 'error'
                                    ? 'bg-red-50 border-red-200 text-red-800'
                                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            }`}
                        >
                            <div className="flex items-center gap-2.5">
                                {flashMessage.type === 'error' ? (
                                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                                ) : (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                                <span>{flashMessage.text}</span>
                            </div>

                            <button
                                type="button"
                                onClick={closeFlash}
                                className="p-1 rounded-lg opacity-60 hover:opacity-100 transition cursor-pointer"
                                title="Tutup"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Page Content */}
                <main className="flex-1 px-4 sm:px-8 py-5">{children}</main>
            </div>

            {/* Modal Konfirmasi Logout */}
            <ConfirmModal
                open={logoutModalOpen}
                icon={LogOut}
                title="Konfirmasi Keluar"
                message="Apakah kamu yakin ingin keluar dari sesi Admin CampusKit?"
                itemName={auth?.user?.name || 'Administrator'}
                confirmText="Ya, Keluar"
                processingText="Keluar..."
                processing={loggingOut}
                onConfirm={executeLogout}
                onClose={() => !loggingOut && setLogoutModalOpen(false)}
            />
        </div>
    );
}