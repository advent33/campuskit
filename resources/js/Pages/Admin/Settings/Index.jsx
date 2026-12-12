import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Settings,
    ShoppingCart,
    Shield,
    Link2,
    Bell,
    Calendar,
    ChevronRight,
    Upload,
    Save,
    Truck,
    CreditCard,
    PlusSquare,
    TicketPercent,
    KeyRound,
    ShieldCheck,
    Monitor,
    Globe,
    Mail,
    MessageSquare,
    GraduationCap,
} from 'lucide-react';

function ToggleSwitch({ checked, onChange }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={(e) => {
                e.stopPropagation();
                onChange(!checked);
            }}
            className={`smooth-toggle ${checked ? 'is-on' : 'is-off'}`}
        >
            <span className="smooth-toggle-thumb" />
        </button>
    );
}

export default function Index({ settings = {} }) {
    const [logoPreview, setLogoPreview] = useState(null);
    const [activeEcomPanel, setActiveEcomPanel] = useState(null);
    const [activeSecurityPanel, setActiveSecurityPanel] = useState(null);
    const [activeIntegrationPanel, setActiveIntegrationPanel] = useState(null);

    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    // 1. Form Pengaturan Website
    const websiteForm = useForm({
        store_name: settings.store_name || 'CampusKit',
        store_description:
            settings.store_description ||
            'Toko perlengkapan kampus dengan produk berkualitas untuk mendukung aktivitas belajar kamu.',
        website_url: settings.website_url || 'https://campuskit.id',
        contact_email: settings.contact_email || 'info@campuskit.id',
        contact_phone: settings.contact_phone || '0812 3456 7890',
        company_address:
            settings.company_address || 'Jl. Pendidikan No. 123, Kota Bandung, Jawa Barat',
        logo_file: null,
    });

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            websiteForm.setData('logo_file', file);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const submitWebsite = (e) => {
        e.preventDefault();
        websiteForm.post('/admin/pengaturan/website', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    // 2. State Pengaturan E-commerce
    const [ecomData, setEcomData] = useState({
        shipping_base_fee: settings.shipping_base_fee || '15000',
        shipping_free_min: settings.shipping_free_min || '250000',
        shipping_couriers: settings.shipping_couriers || 'JNE, J&T Express, SiCepat, AnterAja',
        payment_methods: settings.payment_methods || 'Transfer Bank, E-Wallet, Virtual Account, COD',
        tax_enabled: settings.tax_enabled === '1',
        tax_percentage: settings.tax_percentage || '11',
        auto_promo_enabled: settings.auto_promo_enabled === '1',
    });

    const saveGroupSettings = (group, items) => {
        router.post(
            '/admin/pengaturan/grup',
            { group, items },
            { preserveScroll: true }
        );
    };

    // 3. State Keamanan & Form Ubah Password
    const [securityData, setSecurityData] = useState({
        two_factor_enabled: settings.two_factor_enabled === '1',
        session_lifetime: settings.session_lifetime || '120',
        max_login_attempts: settings.max_login_attempts || '5',
        ip_whitelist_enabled: settings.ip_whitelist_enabled === '1',
        ip_whitelist_list: settings.ip_whitelist_list || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.put('/admin/pengaturan/password', {
            preserveScroll: true,
            onSuccess: () => {
                passwordForm.reset();
                setActiveSecurityPanel(null);
            },
        });
    };

    // 4. State Integrasi
    const [integrationData, setIntegrationData] = useState({
        rajaongkir_active: settings.rajaongkir_active === '1',
        rajaongkir_api_key: settings.rajaongkir_api_key || '',
        rajaongkir_type: settings.rajaongkir_type || 'starter',
        payment_gw_active: settings.payment_gw_active === '1',
        payment_gw_provider: settings.payment_gw_provider || 'Midtrans',
        payment_gw_client: settings.payment_gw_client || '',
        payment_gw_server: settings.payment_gw_server || '',
    });

    // 5. State Notifikasi
    const [notifData, setNotifData] = useState({
        notify_email: settings.notify_email === '1',
        notify_whatsapp: settings.notify_whatsapp === '1',
    });

    const scrollToSection = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const quickNavCards = [
        {
            title: 'Pengaturan Website',
            desc: 'Konfigurasi dasar website dan informasi toko',
            icon: Settings,
            target: 'section-website',
        },
        {
            title: 'Pengaturan E-commerce',
            desc: 'Ongkir, metode pembayaran dan pajak',
            icon: ShoppingCart,
            target: 'section-ecommerce',
        },
        {
            title: 'Keamanan',
            desc: 'Password, login dan keamanan sistem',
            icon: Shield,
            target: 'section-security',
        },
        {
            title: 'Integrasi',
            desc: 'API dan layanan pihak ketiga',
            icon: Link2,
            target: 'section-integration',
        },
    ];

    const currentLogo = logoPreview || settings.store_logo;

    return (
        <AdminLayout>
            <Head title="Kelola Pengaturan — CampusKit" />

            <style>{`
                .settings-four-grid {
                    display: grid;
                    grid-template-columns: repeat(1, minmax(0, 1fr));
                    gap: 1rem;
                    width: 100%;
                }
                @media (min-width: 640px) {
                    .settings-four-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }
                @media (min-width: 1024px) {
                    .settings-four-grid {
                        grid-template-columns: repeat(4, minmax(0, 1fr));
                    }
                }

                .settings-two-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr);
                    gap: 1.25rem;
                    width: 100%;
                }
                @media (min-width: 1024px) {
                    .settings-two-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                /* Smooth Toggle Switch (iOS / Spring feel) */
                .smooth-toggle {
                    position: relative;
                    display: inline-flex;
                    align-items: center;
                    width: 46px;
                    height: 26px;
                    padding: 3px;
                    border-radius: 9999px;
                    border: none;
                    cursor: pointer;
                    flex-shrink: 0;
                    outline: none;
                    transition: background-color 0.35s cubic-bezier(0.22, 1, 0.36, 1),
                                box-shadow 0.25s ease,
                                transform 0.15s ease;
                }
                .smooth-toggle:hover {
                    box-shadow: 0 0 0 4px rgba(0, 102, 254, 0.12);
                }
                .smooth-toggle:active {
                    transform: scale(0.94);
                }
                .smooth-toggle.is-off {
                    background-color: #CBD5E1;
                }
                .smooth-toggle.is-on {
                    background-color: #0066FE;
                }
                .smooth-toggle-thumb {
                    width: 20px;
                    height: 20px;
                    border-radius: 9999px;
                    background-color: #FFFFFF;
                    box-shadow: 0 2px 5px rgba(15, 23, 42, 0.2);
                    transform: translateX(0px);
                    transition: transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1),
                                width 0.2s ease;
                }
                .smooth-toggle:active .smooth-toggle-thumb {
                    width: 23px;
                }
                .smooth-toggle.is-on .smooth-toggle-thumb {
                    transform: translateX(20px);
                }
                .smooth-toggle.is-on:active .smooth-toggle-thumb {
                    transform: translateX(17px);
                }

                /* Smooth Button Micro-interactions */
                .smooth-btn {
                    transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
                }
                .smooth-btn:hover {
                    transform: translateY(-1px);
                }
                .smooth-btn:active {
                    transform: scale(0.97) translateY(0px);
                }

                /* Smooth Accordion Panel */
                .smooth-panel {
                    display: grid;
                    grid-template-rows: 0fr;
                    opacity: 0;
                    transition: grid-template-rows 0.35s cubic-bezier(0.22, 1, 0.36, 1),
                                opacity 0.28s ease,
                                margin-top 0.35s cubic-bezier(0.22, 1, 0.36, 1);
                }
                .smooth-panel.is-open {
                    grid-template-rows: 1fr;
                    opacity: 1;
                    margin-top: 0.875rem;
                }
                .smooth-panel-inner {
                    overflow: hidden;
                }

                .smooth-chevron {
                    transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease;
                }
                .smooth-chevron.is-rotated {
                    transform: rotate(90deg);
                    color: #0066FE;
                }
            `}</style>

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#0F172A]">Kelola Pengaturan</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Kelola pengaturan utama sistem dan website
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{todayFormatted}</span>
                </div>
            </div>

            {/* 4 Kartu Navigasi Cepat */}
            <div className="settings-four-grid mb-6">
                {quickNavCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <button
                            key={card.title}
                            type="button"
                            onClick={() => scrollToSection(card.target)}
                            className="smooth-btn bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-[#0066FE] shadow-2xs hover:shadow-sm text-left flex items-start justify-between gap-3 cursor-pointer group"
                        >
                            <div>
                                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FE] flex items-center justify-center mb-3.5 group-hover:bg-[#0066FE] group-hover:text-white transition-colors duration-300">
                                    <Icon className="w-4 h-4" />
                                </div>
                                <h3 className="text-sm font-extrabold text-[#0F172A] leading-snug">
                                    {card.title}
                                </h3>
                                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                                    {card.desc}
                                </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0066FE] group-hover:translate-x-0.5 shrink-0 mt-1 transition-all duration-300" />
                        </button>
                    );
                })}
            </div>

            <div className="space-y-6">
                {/* 1. Pengaturan Website */}
                <form
                    id="section-website"
                    onSubmit={submitWebsite}
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs scroll-mt-20"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FE] flex items-center justify-center shrink-0">
                                <Settings className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">
                                    Pengaturan Website
                                </h2>
                                <p className="text-[11px] text-slate-400">
                                    Atur informasi dasar website, identitas toko, dan tampilan umum.
                                </p>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={websiteForm.processing}
                            className="smooth-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold shadow-xs disabled:opacity-60 cursor-pointer"
                        >
                            <Save className="w-3.5 h-3.5" />
                            <span>
                                {websiteForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </span>
                        </button>
                    </div>

                    <div className="settings-two-grid">
                        {/* Kolom Kiri */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Nama Toko
                                </label>
                                <input
                                    type="text"
                                    value={websiteForm.data.store_name}
                                    onChange={(e) =>
                                        websiteForm.setData('store_name', e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition-all duration-200"
                                />
                                {websiteForm.errors.store_name && (
                                    <p className="text-[11px] text-red-600 mt-1">
                                        {websiteForm.errors.store_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Deskripsi Singkat
                                </label>
                                <textarea
                                    rows="3"
                                    value={websiteForm.data.store_description}
                                    onChange={(e) =>
                                        websiteForm.setData('store_description', e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition-all duration-200"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Logo Website
                                </label>
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center gap-2">
                                        {currentLogo ? (
                                            <img
                                                src={currentLogo}
                                                alt="Logo Website"
                                                className="h-6 w-auto object-contain"
                                            />
                                        ) : (
                                            <>
                                                <GraduationCap className="w-5 h-5 text-[#0066FE]" />
                                                <span className="text-xs font-extrabold text-[#092C56]">
                                                    Campus<span className="text-[#0066FE]">Kit</span>
                                                </span>
                                            </>
                                        )}
                                    </div>

                                    <label className="smooth-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-blue-50/50 hover:border-[#0066FE] text-xs font-bold text-[#0066FE] cursor-pointer">
                                        <Upload className="w-3.5 h-3.5" />
                                        <span>Ubah Logo</span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp,image/svg+xml"
                                            onChange={handleLogoChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                                {websiteForm.errors.logo_file && (
                                    <p className="text-[11px] text-red-600 mt-1">
                                        {websiteForm.errors.logo_file}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Kolom Kanan */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Alamat Website
                                </label>
                                <input
                                    type="text"
                                    value={websiteForm.data.website_url}
                                    onChange={(e) =>
                                        websiteForm.setData('website_url', e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition-all duration-200"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Email Kontak
                                </label>
                                <input
                                    type="email"
                                    value={websiteForm.data.contact_email}
                                    onChange={(e) =>
                                        websiteForm.setData('contact_email', e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition-all duration-200"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    No. Telepon
                                </label>
                                <input
                                    type="text"
                                    value={websiteForm.data.contact_phone}
                                    onChange={(e) =>
                                        websiteForm.setData('contact_phone', e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition-all duration-200"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Alamat Perusahaan
                                </label>
                                <textarea
                                    rows="2"
                                    value={websiteForm.data.company_address}
                                    onChange={(e) =>
                                        websiteForm.setData('company_address', e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition-all duration-200"
                                />
                            </div>
                        </div>
                    </div>
                </form>

                {/* 2. Pengaturan E-commerce */}
                <section
                    id="section-ecommerce"
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs scroll-mt-20"
                >
                    <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-100">
                        <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FE] flex items-center justify-center shrink-0">
                            <ShoppingCart className="w-4 h-4" />
                        </span>
                        <div>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">
                                Pengaturan E-commerce
                            </h2>
                            <p className="text-[11px] text-slate-400">
                                Kelola pengaturan terkait penjualan, ongkir, dan pembayaran.
                            </p>
                        </div>
                    </div>

                    <div className="settings-two-grid">
                        {/* Kiri: Kartu Besar Ongkos Kirim */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-5 flex flex-col justify-between">
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveEcomPanel(
                                        activeEcomPanel === 'shipping' ? null : 'shipping'
                                    )
                                }
                                className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                            >
                                <div className="flex items-center gap-3.5">
                                    <span className="w-10 h-10 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                        <Truck className="w-5 h-5" />
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-extrabold text-[#0F172A]">
                                            Ongkos Kirim
                                        </h3>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            Atur biaya pengiriman, kurir, dan wilayah pengiriman.
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight
                                    className={`smooth-chevron w-4 h-4 text-slate-400 shrink-0 ${
                                        activeEcomPanel === 'shipping' ? 'is-rotated' : ''
                                    }`}
                                />
                            </button>

                            <div
                                className={`smooth-panel ${
                                    activeEcomPanel === 'shipping' ? 'is-open' : ''
                                }`}
                            >
                                <div className="smooth-panel-inner">
                                    <div className="pt-4 border-t border-slate-200/80 space-y-3 text-xs">
                                        <div>
                                            <label className="block font-bold text-slate-700 mb-1">
                                                Tarif Ongkir Flat Default (Rp)
                                            </label>
                                            <input
                                                type="number"
                                                value={ecomData.shipping_base_fee}
                                                onChange={(e) =>
                                                    setEcomData({
                                                        ...ecomData,
                                                        shipping_base_fee: e.target.value,
                                                    })
                                                }
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-bold text-slate-700 mb-1">
                                                Minimal Belanja Gratis Ongkir (Rp)
                                            </label>
                                            <input
                                                type="number"
                                                value={ecomData.shipping_free_min}
                                                onChange={(e) =>
                                                    setEcomData({
                                                        ...ecomData,
                                                        shipping_free_min: e.target.value,
                                                    })
                                                }
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-bold text-slate-700 mb-1">
                                                Daftar Kurir Aktif
                                            </label>
                                            <input
                                                type="text"
                                                value={ecomData.shipping_couriers}
                                                onChange={(e) =>
                                                    setEcomData({
                                                        ...ecomData,
                                                        shipping_couriers: e.target.value,
                                                    })
                                                }
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                saveGroupSettings('ecommerce', {
                                                    shipping_base_fee: ecomData.shipping_base_fee,
                                                    shipping_free_min: ecomData.shipping_free_min,
                                                    shipping_couriers: ecomData.shipping_couriers,
                                                });
                                                setActiveEcomPanel(null);
                                            }}
                                            className="smooth-btn px-4 py-2 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white font-bold cursor-pointer"
                                        >
                                            Simpan Ongkos Kirim
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Kanan: 3 Item Tersusun */}
                        <div className="space-y-3">
                            {/* Metode Pembayaran */}
                            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveEcomPanel(
                                            activeEcomPanel === 'payment' ? null : 'payment'
                                        )
                                    }
                                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                            <CreditCard className="w-4 h-4" />
                                        </span>
                                        <div>
                                            <h4 className="text-xs font-extrabold text-[#0F172A]">
                                                Metode Pembayaran
                                            </h4>
                                            <p className="text-[11px] text-slate-400">
                                                Aktifkan dan atur metode pembayaran yang tersedia
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight
                                        className={`smooth-chevron w-4 h-4 text-slate-400 shrink-0 ${
                                            activeEcomPanel === 'payment' ? 'is-rotated' : ''
                                        }`}
                                    />
                                </button>

                                <div
                                    className={`smooth-panel ${
                                        activeEcomPanel === 'payment' ? 'is-open' : ''
                                    }`}
                                >
                                    <div className="smooth-panel-inner">
                                        <div className="pt-3 border-t border-slate-200/80 space-y-2.5 text-xs">
                                            <input
                                                type="text"
                                                value={ecomData.payment_methods}
                                                onChange={(e) =>
                                                    setEcomData({
                                                        ...ecomData,
                                                        payment_methods: e.target.value,
                                                    })
                                                }
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    saveGroupSettings('ecommerce', {
                                                        payment_methods: ecomData.payment_methods,
                                                    });
                                                    setActiveEcomPanel(null);
                                                }}
                                                className="smooth-btn px-3.5 py-1.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white font-bold cursor-pointer"
                                            >
                                                Simpan Metode
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Pajak & PPN */}
                            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveEcomPanel(
                                            activeEcomPanel === 'tax' ? null : 'tax'
                                        )
                                    }
                                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                            <PlusSquare className="w-4 h-4" />
                                        </span>
                                        <div>
                                            <h4 className="text-xs font-extrabold text-[#0F172A]">
                                                Pajak &amp; PPN
                                            </h4>
                                            <p className="text-[11px] text-slate-400">
                                                Atur tarif pajak dan PPN untuk setiap transaksi
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight
                                        className={`smooth-chevron w-4 h-4 text-slate-400 shrink-0 ${
                                            activeEcomPanel === 'tax' ? 'is-rotated' : ''
                                        }`}
                                    />
                                </button>

                                <div
                                    className={`smooth-panel ${
                                        activeEcomPanel === 'tax' ? 'is-open' : ''
                                    }`}
                                >
                                    <div className="smooth-panel-inner">
                                        <div className="pt-3 border-t border-slate-200/80 space-y-2.5 text-xs">
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold text-slate-700">
                                                    Aktifkan PPN Transaksi
                                                </span>
                                                <ToggleSwitch
                                                    checked={ecomData.tax_enabled}
                                                    onChange={(val) =>
                                                        setEcomData({ ...ecomData, tax_enabled: val })
                                                    }
                                                />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    value={ecomData.tax_percentage}
                                                    onChange={(e) =>
                                                        setEcomData({
                                                            ...ecomData,
                                                            tax_percentage: e.target.value,
                                                        })
                                                    }
                                                    className="w-24 px-3 py-1.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                                />
                                                <span className="text-slate-500">% PPN</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    saveGroupSettings('ecommerce', {
                                                        tax_enabled: ecomData.tax_enabled,
                                                        tax_percentage: ecomData.tax_percentage,
                                                    });
                                                    setActiveEcomPanel(null);
                                                }}
                                                className="smooth-btn px-3.5 py-1.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white font-bold cursor-pointer"
                                            >
                                                Simpan Pajak
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Voucher & Promo */}
                            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveEcomPanel(
                                            activeEcomPanel === 'promo' ? null : 'promo'
                                        )
                                    }
                                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                            <TicketPercent className="w-4 h-4" />
                                        </span>
                                        <div>
                                            <h4 className="text-xs font-extrabold text-[#0F172A]">
                                                Voucher &amp; Promo
                                            </h4>
                                            <p className="text-[11px] text-slate-400">
                                                Kelola aturan voucher dan promo otomatis
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight
                                        className={`smooth-chevron w-4 h-4 text-slate-400 shrink-0 ${
                                            activeEcomPanel === 'promo' ? 'is-rotated' : ''
                                        }`}
                                    />
                                </button>

                                <div
                                    className={`smooth-panel ${
                                        activeEcomPanel === 'promo' ? 'is-open' : ''
                                    }`}
                                >
                                    <div className="smooth-panel-inner">
                                        <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                                            <span className="font-semibold text-slate-700">
                                                Izinkan Kode Voucher di Halaman Checkout
                                            </span>
                                            <ToggleSwitch
                                                checked={ecomData.auto_promo_enabled}
                                                onChange={(val) => {
                                                    setEcomData({
                                                        ...ecomData,
                                                        auto_promo_enabled: val,
                                                    });
                                                    saveGroupSettings('ecommerce', {
                                                        auto_promo_enabled: val,
                                                    });
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Keamanan */}
                <section
                    id="section-security"
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs scroll-mt-20"
                >
                    <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-100">
                        <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FE] flex items-center justify-center shrink-0">
                            <Shield className="w-4 h-4" />
                        </span>
                        <div>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">Keamanan</h2>
                            <p className="text-[11px] text-slate-400">
                                Atur keamanan akun dan sistem untuk menjaga data tetap aman.
                            </p>
                        </div>
                    </div>

                    <div className="settings-two-grid">
                        {/* Ubah Password */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4">
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveSecurityPanel(
                                        activeSecurityPanel === 'password' ? null : 'password'
                                    )
                                }
                                className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                        <KeyRound className="w-4 h-4" />
                                    </span>
                                    <div>
                                        <h4 className="text-xs font-extrabold text-[#0F172A]">
                                            Ubah Password
                                        </h4>
                                        <p className="text-[11px] text-slate-400">
                                            Ganti password akun admin
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight
                                    className={`smooth-chevron w-4 h-4 text-slate-400 shrink-0 ${
                                        activeSecurityPanel === 'password' ? 'is-rotated' : ''
                                    }`}
                                />
                            </button>

                            <div
                                className={`smooth-panel ${
                                    activeSecurityPanel === 'password' ? 'is-open' : ''
                                }`}
                            >
                                <div className="smooth-panel-inner">
                                    <form
                                        onSubmit={submitPassword}
                                        className="pt-4 border-t border-slate-200/80 space-y-2.5 text-xs"
                                    >
                                        <input
                                            type="password"
                                            placeholder="Password Saat Ini"
                                            value={passwordForm.data.current_password}
                                            onChange={(e) =>
                                                passwordForm.setData('current_password', e.target.value)
                                            }
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                        />
                                        {passwordForm.errors.current_password && (
                                            <p className="text-[11px] text-red-600">
                                                {passwordForm.errors.current_password}
                                            </p>
                                        )}
                                        <input
                                            type="password"
                                            placeholder="Password Baru (minimal 8 karakter)"
                                            value={passwordForm.data.password}
                                            onChange={(e) =>
                                                passwordForm.setData('password', e.target.value)
                                            }
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                        />
                                        <input
                                            type="password"
                                            placeholder="Konfirmasi Password Baru"
                                            value={passwordForm.data.password_confirmation}
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'password_confirmation',
                                                    e.target.value
                                                )
                                            }
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                        />
                                        {passwordForm.errors.password && (
                                            <p className="text-[11px] text-red-600">
                                                {passwordForm.errors.password}
                                            </p>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={passwordForm.processing}
                                            className="smooth-btn px-4 py-2 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white font-bold cursor-pointer"
                                        >
                                            Simpan Password Baru
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>

                        {/* Two Factor Authentication */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                    <ShieldCheck className="w-4 h-4" />
                                </span>
                                <div>
                                    <h4 className="text-xs font-extrabold text-[#0F172A]">
                                        Two Factor Authentication
                                    </h4>
                                    <p className="text-[11px] text-slate-400">
                                        Aktifkan 2FA untuk keamanan ekstra
                                    </p>
                                </div>
                            </div>
                            <ToggleSwitch
                                checked={securityData.two_factor_enabled}
                                onChange={(val) => {
                                    setSecurityData({ ...securityData, two_factor_enabled: val });
                                    saveGroupSettings('security', { two_factor_enabled: val });
                                }}
                            />
                        </div>

                        {/* Login & Session */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4">
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveSecurityPanel(
                                        activeSecurityPanel === 'session' ? null : 'session'
                                    )
                                }
                                className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                        <Monitor className="w-4 h-4" />
                                    </span>
                                    <div>
                                        <h4 className="text-xs font-extrabold text-[#0F172A]">
                                            Login &amp; Session
                                        </h4>
                                        <p className="text-[11px] text-slate-400">
                                            Atur batas sesi dan perangkat yang diizinkan
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight
                                    className={`smooth-chevron w-4 h-4 text-slate-400 shrink-0 ${
                                        activeSecurityPanel === 'session' ? 'is-rotated' : ''
                                    }`}
                                />
                            </button>

                            <div
                                className={`smooth-panel ${
                                    activeSecurityPanel === 'session' ? 'is-open' : ''
                                }`}
                            >
                                <div className="smooth-panel-inner">
                                    <div className="pt-4 border-t border-slate-200/80 space-y-2.5 text-xs">
                                        <div>
                                            <label className="block font-bold text-slate-700 mb-1">
                                                Durasi Sesi Login (Menit)
                                            </label>
                                            <input
                                                type="number"
                                                value={securityData.session_lifetime}
                                                onChange={(e) =>
                                                    setSecurityData({
                                                        ...securityData,
                                                        session_lifetime: e.target.value,
                                                    })
                                                }
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                saveGroupSettings('security', {
                                                    session_lifetime: securityData.session_lifetime,
                                                });
                                                setActiveSecurityPanel(null);
                                            }}
                                            className="smooth-btn px-4 py-2 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white font-bold cursor-pointer"
                                        >
                                            Simpan Sesi
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* IP Whitelist */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                    <Globe className="w-4 h-4" />
                                </span>
                                <div>
                                    <h4 className="text-xs font-extrabold text-[#0F172A]">
                                        IP Whitelist
                                    </h4>
                                    <p className="text-[11px] text-slate-400">
                                        Batasi akses berdasarkan alamat IP
                                    </p>
                                </div>
                            </div>
                            <ToggleSwitch
                                checked={securityData.ip_whitelist_enabled}
                                onChange={(val) => {
                                    setSecurityData({
                                        ...securityData,
                                        ip_whitelist_enabled: val,
                                    });
                                    saveGroupSettings('security', {
                                        ip_whitelist_enabled: val,
                                    });
                                }}
                            />
                        </div>
                    </div>
                </section>

                {/* 4. Integrasi */}
                <section
                    id="section-integration"
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs scroll-mt-20"
                >
                    <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-100">
                        <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FE] flex items-center justify-center shrink-0">
                            <Link2 className="w-4 h-4" />
                        </span>
                        <div>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">Integrasi</h2>
                            <p className="text-[11px] text-slate-400">
                                Hubungkan sistem dengan layanan pihak ketiga.
                            </p>
                        </div>
                    </div>

                    <div className="settings-two-grid">
                        {/* RajaOngkir */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4">
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveIntegrationPanel(
                                        activeIntegrationPanel === 'rajaongkir'
                                            ? null
                                            : 'rajaongkir'
                                    )
                                }
                                className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                        <Truck className="w-4 h-4" />
                                    </span>
                                    <div>
                                        <h4 className="text-xs font-extrabold text-[#0F172A]">
                                            RajaOngkir
                                        </h4>
                                        <p className="text-[11px] text-slate-400">
                                            Integrasi cek ongkir dan kurir
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <span
                                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors duration-300 ${
                                            integrationData.rajaongkir_active
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                : 'bg-slate-100 text-slate-500 border-slate-200'
                                        }`}
                                    >
                                        {integrationData.rajaongkir_active ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                    <ChevronRight
                                        className={`smooth-chevron w-4 h-4 text-slate-400 ${
                                            activeIntegrationPanel === 'rajaongkir'
                                                ? 'is-rotated'
                                                : ''
                                        }`}
                                    />
                                </div>
                            </button>

                            <div
                                className={`smooth-panel ${
                                    activeIntegrationPanel === 'rajaongkir' ? 'is-open' : ''
                                }`}
                            >
                                <div className="smooth-panel-inner">
                                    <div className="pt-4 border-t border-slate-200/80 space-y-2.5 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-700">
                                                Status Integrasi
                                            </span>
                                            <ToggleSwitch
                                                checked={integrationData.rajaongkir_active}
                                                onChange={(val) =>
                                                    setIntegrationData({
                                                        ...integrationData,
                                                        rajaongkir_active: val,
                                                    })
                                                }
                                            />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="API Key RajaOngkir"
                                            value={integrationData.rajaongkir_api_key}
                                            onChange={(e) =>
                                                setIntegrationData({
                                                    ...integrationData,
                                                    rajaongkir_api_key: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono focus:outline-none focus:border-[#0066FE]"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                saveGroupSettings('integration', {
                                                    rajaongkir_active:
                                                        integrationData.rajaongkir_active,
                                                    rajaongkir_api_key:
                                                        integrationData.rajaongkir_api_key,
                                                });
                                                setActiveIntegrationPanel(null);
                                            }}
                                            className="smooth-btn px-4 py-2 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white font-bold cursor-pointer"
                                        >
                                            Simpan RajaOngkir
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Gateway */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4">
                            <button
                                type="button"
                                onClick={() =>
                                    setActiveIntegrationPanel(
                                        activeIntegrationPanel === 'payment_gw'
                                            ? null
                                            : 'payment_gw'
                                    )
                                }
                                className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                        <ShieldCheck className="w-4 h-4" />
                                    </span>
                                    <div>
                                        <h4 className="text-xs font-extrabold text-[#0F172A]">
                                            Payment Gateway
                                        </h4>
                                        <p className="text-[11px] text-slate-400">
                                            Integrasi dengan Midtrans, Xendit, dll.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <span
                                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors duration-300 ${
                                            integrationData.payment_gw_active
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                : 'bg-slate-100 text-slate-500 border-slate-200'
                                        }`}
                                    >
                                        {integrationData.payment_gw_active ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                    <ChevronRight
                                        className={`smooth-chevron w-4 h-4 text-slate-400 ${
                                            activeIntegrationPanel === 'payment_gw'
                                                ? 'is-rotated'
                                                : ''
                                        }`}
                                    />
                                </div>
                            </button>

                            <div
                                className={`smooth-panel ${
                                    activeIntegrationPanel === 'payment_gw' ? 'is-open' : ''
                                }`}
                            >
                                <div className="smooth-panel-inner">
                                    <div className="pt-4 border-t border-slate-200/80 space-y-2.5 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-700">
                                                Status Payment Gateway
                                            </span>
                                            <ToggleSwitch
                                                checked={integrationData.payment_gw_active}
                                                onChange={(val) =>
                                                    setIntegrationData({
                                                        ...integrationData,
                                                        payment_gw_active: val,
                                                    })
                                                }
                                            />
                                        </div>
                                        <select
                                            value={integrationData.payment_gw_provider}
                                            onChange={(e) =>
                                                setIntegrationData({
                                                    ...integrationData,
                                                    payment_gw_provider: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE]"
                                        >
                                            <option value="Midtrans">Midtrans</option>
                                            <option value="Xendit">Xendit</option>
                                            <option value="Tripay">Tripay</option>
                                        </select>
                                        <input
                                            type="text"
                                            placeholder="Server Key / Secret Key"
                                            value={integrationData.payment_gw_server}
                                            onChange={(e) =>
                                                setIntegrationData({
                                                    ...integrationData,
                                                    payment_gw_server: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono focus:outline-none focus:border-[#0066FE]"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                saveGroupSettings('integration', {
                                                    payment_gw_active:
                                                        integrationData.payment_gw_active,
                                                    payment_gw_provider:
                                                        integrationData.payment_gw_provider,
                                                    payment_gw_server:
                                                        integrationData.payment_gw_server,
                                                });
                                                setActiveIntegrationPanel(null);
                                            }}
                                            className="smooth-btn px-4 py-2 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white font-bold cursor-pointer"
                                        >
                                            Simpan Payment Gateway
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 5. Pengaturan Notifikasi */}
                <section
                    id="section-notification"
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs scroll-mt-20"
                >
                    <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-100">
                        <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FE] flex items-center justify-center shrink-0">
                            <Bell className="w-4 h-4" />
                        </span>
                        <div>
                            <h2 className="text-sm font-extrabold text-[#0F172A]">
                                Pengaturan Notifikasi
                            </h2>
                            <p className="text-[11px] text-slate-400">
                                Atur notifikasi yang akan diterima oleh admin dan pelanggan.
                            </p>
                        </div>
                    </div>

                    <div className="settings-two-grid">
                        {/* Notifikasi Email */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                    <Mail className="w-4 h-4" />
                                </span>
                                <div>
                                    <h4 className="text-xs font-extrabold text-[#0F172A]">
                                        Notifikasi Email
                                    </h4>
                                    <p className="text-[11px] text-slate-400">
                                        Aktifkan notifikasi melalui email
                                    </p>
                                </div>
                            </div>
                            <ToggleSwitch
                                checked={notifData.notify_email}
                                onChange={(val) => {
                                    setNotifData({ ...notifData, notify_email: val });
                                    saveGroupSettings('notification', { notify_email: val });
                                }}
                            />
                        </div>

                        {/* Notifikasi WhatsApp */}
                        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 hover:border-blue-200 transition-colors duration-200 p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#0066FE] flex items-center justify-center shrink-0">
                                    <MessageSquare className="w-4 h-4" />
                                </span>
                                <div>
                                    <h4 className="text-xs font-extrabold text-[#0F172A]">
                                        Notifikasi WhatsApp
                                    </h4>
                                    <p className="text-[11px] text-slate-400">
                                        Aktifkan notifikasi melalui WhatsApp
                                    </p>
                                </div>
                            </div>
                            <ToggleSwitch
                                checked={notifData.notify_whatsapp}
                                onChange={(val) => {
                                    setNotifData({ ...notifData, notify_whatsapp: val });
                                    saveGroupSettings('notification', { notify_whatsapp: val });
                                }}
                            />
                        </div>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}