import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ArrowLeft,
    Save,
    FolderTree,
    Shirt,
    Backpack,
    BookOpen,
    Laptop,
    GraduationCap,
    LampDesk,
    Dumbbell,
    HeartPulse,
    Headphones,
    Package,
} from 'lucide-react';

const ICON_OPTIONS = [
    { name: 'Shirt', label: 'Pakaian & Jaket', Icon: Shirt },
    { name: 'Backpack', label: 'Tas & Sepatu', Icon: Backpack },
    { name: 'BookOpen', label: 'Buku & Alat Tulis', Icon: BookOpen },
    { name: 'Laptop', label: 'Elektronik & Gadget', Icon: Laptop },
    { name: 'GraduationCap', label: 'Perlengkapan Kampus', Icon: GraduationCap },
    { name: 'LampDesk', label: 'Kebutuhan Kos', Icon: LampDesk },
    { name: 'Dumbbell', label: 'Olahraga & Hobi', Icon: Dumbbell },
    { name: 'HeartPulse', label: 'Kesehatan & Perawatan', Icon: HeartPulse },
    { name: 'Headphones', label: 'Aksesoris', Icon: Headphones },
    { name: 'Package', label: 'Umum / Lainnya', Icon: Package },
];

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        icon: 'Shirt',
        description: '',
        status: 'aktif',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/admin/kategori');
    };

    return (
        <AdminLayout>
            <Head title="Tambah Kategori — CampusKit" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/kategori"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">Tambah Kategori Baru</h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Buat kategori produk baru untuk katalog CampusKit.
                        </p>
                    </div>
                </div>
            </div>

            <form
                onSubmit={submit}
                className="w-full bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-5"
            >
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                    <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                        <FolderTree className="w-4 h-4" />
                    </span>
                    <h2 className="text-sm font-extrabold text-[#0F172A]">Informasi Kategori</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Nama Kategori *
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Contoh: Pakaian & Jaket"
                            className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white"
                            required
                        />
                        {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Status Tampil
                        </label>
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white"
                        >
                            <option value="aktif">Aktif</option>
                            <option value="nonaktif">Nonaktif</option>
                        </select>
                    </div>
                </div>

                {/* Pilihan Ikon Kategori */}
                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                        Pilih Ikon Kategori
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        {ICON_OPTIONS.map(({ name, label, Icon }) => {
                            const selected = data.icon === name;
                            return (
                                <button
                                    key={name}
                                    type="button"
                                    onClick={() => setData('icon', name)}
                                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
                                        selected
                                            ? 'bg-blue-50/80 border-[#0066FE] text-[#0066FE] font-bold shadow-2xs'
                                            : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-white'
                                    }`}
                                >
                                    <span
                                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                            selected
                                                ? 'bg-[#0066FE] text-white'
                                                : 'bg-white text-slate-500 border border-slate-200/70'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-[11px] truncate">{label}</p>
                                        <p className="text-[10px] opacity-60 font-mono">{name}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Deskripsi Singkat
                    </label>
                    <textarea
                        rows="4"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Keterangan singkat kategori..."
                        className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white"
                    />
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <Link
                        href="/admin/kategori"
                        className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition disabled:opacity-60"
                    >
                        <Save className="w-4 h-4" />
                        <span>{processing ? 'Menyimpan...' : 'Simpan Kategori'}</span>
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}