import React, { useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { User, Package, Heart, Bell, LogOut, Pencil } from 'lucide-react';

export default function AccountSidebar({
    activeMenu = 'profile',
    orderCount,
    wishlistCount,
    unreadNotificationsCount,
    onLogoutClick,
}) {
    const { auth } = usePage().props;
    const fileInputRef = useRef(null);
    const [avatarPreview, setAvatarPreview] = useState(null);

    const totalOrders = Number(auth?.orderCount ?? orderCount ?? 0);
    const totalWishlist = Number(auth?.wishlistCount ?? wishlistCount ?? 0);
    const totalUnreadNotif = Number(auth?.unreadNotifCount ?? unreadNotificationsCount ?? 0);

    const resolveAvatarUrl = () => {
        if (avatarPreview) return avatarPreview;
        if (auth?.user?.avatar_url) return auth.user.avatar_url;
        if (auth?.user?.avatar) {
            return auth.user.avatar.startsWith('http')
                ? auth.user.avatar
                : `/storage/${auth.user.avatar}`;
        }
        return null;
    };

    const currentAvatarUrl = resolveAvatarUrl();

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setAvatarPreview(URL.createObjectURL(file));

        router.post(
            '/profil',
            {
                _method: 'patch',
                name: auth?.user?.name || '',
                email: auth?.user?.email || '',
                phone: auth?.user?.phone || '',
                university: auth?.user?.university || auth?.user?.institution || '',
                avatar: file,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setAvatarPreview(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                },
            }
        );
    };

    const handleRemoveAvatar = () => {
        router.delete('/profil/avatar', {
            preserveScroll: true,
            onSuccess: () => {
                setAvatarPreview(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    const handleLogout = () => {
        if (onLogoutClick) {
            onLogoutClick();
        } else {
            router.post('/logout');
        }
    };

    const navItemClass = (menuKey) =>
        activeMenu === menuKey
            ? 'flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F5F8FC] text-[#006BD6] border border-[#E2E8F0]'
            : 'flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[#334155] hover:bg-[#F5F8FC] transition';

    return (
        <aside className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-5">
            <div className="flex items-center gap-3.5 pb-4 border-b border-[#E2E8F0]">
                <div className="relative w-12 h-12 shrink-0">
                    {currentAvatarUrl ? (
                        <img
                            src={currentAvatarUrl}
                            alt={auth?.user?.name}
                            className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0]"
                        />
                    ) : (
                        <div className="w-12 h-12 rounded-full bg-[#006BD6] text-white font-bold text-base flex items-center justify-center">
                            {auth?.user?.name?.charAt(0).toUpperCase()}
                        </div>
                    )}

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleAvatarChange}
                        className="hidden"
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        title="Ganti Foto Profil"
                        className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#006BD6] hover:bg-[#005BB8] text-white flex items-center justify-center border-2 border-white shadow-xs transition cursor-pointer"
                    >
                        <Pencil className="w-2.5 h-2.5" />
                    </button>
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-[#334155] truncate">
                        {auth?.user?.name}
                    </p>
                    <p className="text-xs text-[#64748B] truncate">{auth?.user?.email}</p>
                    {currentAvatarUrl && (
                        <button
                            type="button"
                            onClick={handleRemoveAvatar}
                            className="mt-1 text-[10px] font-semibold text-red-500 hover:underline cursor-pointer"
                        >
                            Hapus foto
                        </button>
                    )}
                </div>
            </div>

            <nav className="space-y-1 text-xs font-semibold">
                <Link href="/profil" className={navItemClass('profile')}>
                    <span className="flex items-center gap-2.5">
                        <User className="w-4 h-4" />
                        <span>Profil Saya</span>
                    </span>
                </Link>

                <Link href="/pesanan-saya" className={navItemClass('orders')}>
                    <span className="flex items-center gap-2.5">
                        <Package className="w-4 h-4" />
                        <span>Pesanan Saya</span>
                    </span>
                    {totalOrders > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                            {totalOrders}
                        </span>
                    )}
                </Link>

                <Link href="/wishlist" className={navItemClass('wishlist')}>
                    <span className="flex items-center gap-2.5">
                        <Heart className="w-4 h-4" />
                        <span>Wishlist</span>
                    </span>
                    {totalWishlist > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                            {totalWishlist}
                        </span>
                    )}
                </Link>

                <Link href="/notifikasi" className={navItemClass('notifications')}>
                    <span className="flex items-center gap-2.5">
                        <Bell className="w-4 h-4" />
                        <span>Notifikasi</span>
                    </span>
                    {totalUnreadNotif > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                            {totalUnreadNotif}
                        </span>
                    )}
                </Link>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                </button>
            </nav>
        </aside>
    );
}