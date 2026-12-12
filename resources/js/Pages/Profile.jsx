import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import AccountSidebar from '@/Components/AccountSidebar';
import ConfirmModal from '@/Components/ConfirmModal';
import { LogOut, ChevronRight, Plus, Trash2, Lock } from 'lucide-react';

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

export default function Profile({
    addresses = [],
    orderCount = 0,
    wishlistCount = 0,
    unreadNotificationsCount = 0,
}) {
    const { auth } = usePage().props;
    const [showNewAddress, setShowNewAddress] = useState(false);
    const [confirmModal, setConfirmModal] = useState({ open: false, type: null, item: null });
    const [processingModal, setProcessingModal] = useState(false);

    const profileForm = useForm({
        _method: 'patch',
        name: auth?.user?.name || '',
        email: auth?.user?.email || '',
        phone: auth?.user?.phone || '',
        university: auth?.user?.university || auth?.user?.institution || 'Politeknik Negeri Medan',
        avatar: null,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const addressForm = useForm({
        label: 'Kos / Rumah',
        recipient_name: auth?.user?.name || '',
        phone: auth?.user?.phone || '',
        address_line: '',
        district: '',
        city: 'Medan',
        postal_code: '',
        is_default: false,
    });

    const handleUpdateProfile = (e) => {
        e.preventDefault();
        profileForm.post('/profil', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const handleUpdatePassword = (e) => {
        e.preventDefault();
        passwordForm.patch('/profil/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const handleAddAddress = (e) => {
        e.preventDefault();
        addressForm.post('/profil/alamat', {
            preserveScroll: true,
            onSuccess: () => {
                addressForm.reset();
                setShowNewAddress(false);
            },
        });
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
        } else if (confirmModal.type === 'delete_address' && confirmModal.item) {
            router.delete(`/profil/alamat/${confirmModal.item.id}`, {
                preserveScroll: true,
                onSuccess: () => setConfirmModal({ open: false, type: null, item: null }),
                onFinish: () => setProcessingModal(false),
            });
        }
    };

    return (
        <MainLayout>
            <Head title="Profil & Alamat Saya - CampusKit" />

            <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Link href="/" className="hover:text-[#006BD6] transition">
                        Beranda
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#334155]">Profil Saya</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <StaggerItem index={0} className="lg:col-span-3">
                        <AccountSidebar
                            activeMenu="profile"
                            orderCount={orderCount}
                            wishlistCount={wishlistCount}
                            unreadNotificationsCount={unreadNotificationsCount}
                            onLogoutClick={() =>
                                setConfirmModal({ open: true, type: 'logout', item: null })
                            }
                        />
                    </StaggerItem>

                    <div className="lg:col-span-9 space-y-6">
                        <StaggerItem index={1}>
                            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
                                <h2 className="text-base font-extrabold text-[#0C2E59]">
                                    Informasi Profil Mahasiswa
                                </h2>
                                <form
                                    onSubmit={handleUpdateProfile}
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs"
                                >
                                    <div>
                                        <label className="font-semibold text-[#334155] block mb-1">
                                            Nama Lengkap
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={profileForm.data.name}
                                            onChange={(e) =>
                                                profileForm.setData('name', e.target.value)
                                            }
                                            className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#006BD6]"
                                        />
                                        {profileForm.errors.name && (
                                            <p className="text-[11px] text-red-600 mt-1">
                                                {profileForm.errors.name}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="font-semibold text-[#334155] block mb-1">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={profileForm.data.email}
                                            onChange={(e) =>
                                                profileForm.setData('email', e.target.value)
                                            }
                                            className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#006BD6]"
                                        />
                                        {profileForm.errors.email && (
                                            <p className="text-[11px] text-red-600 mt-1">
                                                {profileForm.errors.email}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="font-semibold text-[#334155] block mb-1">
                                            Nomor WhatsApp / HP
                                        </label>
                                        <input
                                            type="text"
                                            value={profileForm.data.phone}
                                            onChange={(e) =>
                                                profileForm.setData('phone', e.target.value)
                                            }
                                            placeholder="0812xxxxxxxx"
                                            className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#006BD6]"
                                        />
                                    </div>
                                    <div>
                                        <label className="font-semibold text-[#334155] block mb-1">
                                            Asal Kampus / Politeknik
                                        </label>
                                        <input
                                            type="text"
                                            value={profileForm.data.university}
                                            onChange={(e) =>
                                                profileForm.setData('university', e.target.value)
                                            }
                                            className="w-full px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#006BD6]"
                                        />
                                    </div>
                                    <div className="sm:col-span-2 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={profileForm.processing}
                                            className="px-5 py-2.5 rounded-xl bg-[#006BD6] hover:bg-[#005BB8] text-white font-semibold transition cursor-pointer disabled:opacity-60"
                                        >
                                            Simpan Perubahan Profil
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </StaggerItem>

                        <StaggerItem index={2}>
                            <div
                                id="alamat-section"
                                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4"
                            >
                                <div className="flex items-center justify-between">
                                    <h2 className="text-base font-extrabold text-[#0C2E59]">
                                        Daftar Alamat Pengiriman
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={() => setShowNewAddress(!showNewAddress)}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#006BD6] text-white text-xs font-semibold cursor-pointer"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Tambah Alamat</span>
                                    </button>
                                </div>

                                {showNewAddress && (
                                    <form
                                        onSubmit={handleAddAddress}
                                        className="p-4 rounded-2xl bg-[#F5F8FC] border border-[#E2E8F0] space-y-3 text-xs"
                                    >
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <input
                                                type="text"
                                                required
                                                value={addressForm.data.label}
                                                onChange={(e) =>
                                                    addressForm.setData('label', e.target.value)
                                                }
                                                placeholder="Label (Kos/Rumah)"
                                                className="px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl"
                                            />
                                            <input
                                                type="text"
                                                required
                                                value={addressForm.data.recipient_name}
                                                onChange={(e) =>
                                                    addressForm.setData(
                                                        'recipient_name',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Nama Penerima"
                                                className="px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl"
                                            />
                                            <input
                                                type="text"
                                                required
                                                value={addressForm.data.phone}
                                                onChange={(e) =>
                                                    addressForm.setData('phone', e.target.value)
                                                }
                                                placeholder="No. HP"
                                                className="px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl"
                                            />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            value={addressForm.data.address_line}
                                            onChange={(e) =>
                                                addressForm.setData('address_line', e.target.value)
                                            }
                                            placeholder="Alamat Lengkap (Jalan, Nomor Rumah/Kos)"
                                            className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl"
                                        />
                                        <div className="grid grid-cols-3 gap-3">
                                            <input
                                                type="text"
                                                value={addressForm.data.district}
                                                onChange={(e) =>
                                                    addressForm.setData('district', e.target.value)
                                                }
                                                placeholder="Kecamatan"
                                                className="px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl"
                                            />
                                            <input
                                                type="text"
                                                required
                                                value={addressForm.data.city}
                                                onChange={(e) =>
                                                    addressForm.setData('city', e.target.value)
                                                }
                                                placeholder="Kota"
                                                className="px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl"
                                            />
                                            <input
                                                type="text"
                                                required
                                                value={addressForm.data.postal_code}
                                                onChange={(e) =>
                                                    addressForm.setData(
                                                        'postal_code',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Kode Pos"
                                                className="px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl"
                                            />
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setShowNewAddress(false)}
                                                className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#64748B] font-semibold cursor-pointer"
                                            >
                                                Batal
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-4 py-2 rounded-xl bg-[#006BD6] text-white font-semibold cursor-pointer"
                                            >
                                                Simpan Alamat
                                            </button>
                                        </div>
                                    </form>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {addresses.map((addr) => (
                                        <div
                                            key={addr.id}
                                            className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F5F8FC]/60 flex flex-col justify-between gap-3"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="px-2 py-0.5 rounded bg-[#006BD6]/10 text-[#006BD6] text-[10px] font-bold">
                                                        {addr.label}
                                                    </span>
                                                    {addr.is_default && (
                                                        <span className="text-[10px] font-bold text-[#0C2E59]">
                                                            ✓ Alamat Utama
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs font-extrabold text-[#334155]">
                                                    {addr.recipient_name} • {addr.phone}
                                                </p>
                                                <p className="text-[11px] text-[#64748B] mt-1">
                                                    {addr.address_line}, {addr.district},{' '}
                                                    {addr.city} {addr.postal_code}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-[11px]">
                                                {!addr.is_default ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.patch(
                                                                `/profil/alamat/${addr.id}/utama`
                                                            )
                                                        }
                                                        className="font-semibold text-[#006BD6] hover:underline cursor-pointer"
                                                    >
                                                        Jadikan Utama
                                                    </button>
                                                ) : (
                                                    <span className="text-[#94A3B8]">
                                                        Dipakai saat checkout
                                                    </span>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setConfirmModal({
                                                            open: true,
                                                            type: 'delete_address',
                                                            item: addr,
                                                        })
                                                    }
                                                    className="text-red-500 hover:text-red-700 cursor-pointer"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </StaggerItem>

                        <StaggerItem index={3}>
                            <div
                                id="keamanan-section"
                                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4"
                            >
                                <div className="flex items-center gap-2 text-base font-extrabold text-[#0C2E59]">
                                    <Lock className="w-4 h-4 text-[#006BD6]" />
                                    <span>Keamanan Akun</span>
                                </div>
                                <form
                                    onSubmit={handleUpdatePassword}
                                    className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
                                >
                                    <input
                                        type="password"
                                        required
                                        value={passwordForm.data.current_password}
                                        onChange={(e) =>
                                            passwordForm.setData('current_password', e.target.value)
                                        }
                                        placeholder="Kata sandi saat ini"
                                        className="px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                    />
                                    <input
                                        type="password"
                                        required
                                        value={passwordForm.data.password}
                                        onChange={(e) =>
                                            passwordForm.setData('password', e.target.value)
                                        }
                                        placeholder="Kata sandi baru (min. 8 karakter)"
                                        className="px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                    />
                                    <input
                                        type="password"
                                        required
                                        value={passwordForm.data.password_confirmation}
                                        onChange={(e) =>
                                            passwordForm.setData(
                                                'password_confirmation',
                                                e.target.value
                                            )
                                        }
                                        placeholder="Konfirmasi kata sandi baru"
                                        className="px-3.5 py-2.5 bg-[#F5F8FC] border border-[#E2E8F0] rounded-xl"
                                    />
                                    <div className="sm:col-span-3 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={passwordForm.processing}
                                            className="px-5 py-2.5 rounded-xl bg-[#0C2E59] hover:bg-[#006BD6] text-white font-semibold transition cursor-pointer"
                                        >
                                            Perbarui Kata Sandi
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </StaggerItem>
                    </div>
                </div>
            </div>

            <ConfirmModal
                open={confirmModal.open}
                icon={confirmModal.type === 'logout' ? LogOut : Trash2}
                title={confirmModal.type === 'logout' ? 'Konfirmasi Keluar' : 'Hapus Alamat'}
                message={
                    confirmModal.type === 'logout'
                        ? 'Apakah kamu yakin ingin keluar dari akun CampusKit?'
                        : 'Apakah kamu yakin ingin menghapus alamat pengiriman ini?'
                }
                itemName={
                    confirmModal.type === 'logout'
                        ? auth?.user?.name
                        : confirmModal.item
                        ? `${confirmModal.item.label} • ${confirmModal.item.recipient_name}`
                        : ''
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