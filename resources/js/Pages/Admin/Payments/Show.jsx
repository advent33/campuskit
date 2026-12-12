import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ArrowLeft,
    Save,
    CreditCard,
    User,
    Package,
    CheckCircle2,
    FileImage,
    ExternalLink,
} from 'lucide-react';

const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);

const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    return (
        d.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).replace('.', ':') + ' WIB'
    );
};

export default function Show({ payment }) {
    const trxNo = (
        payment.transaction_number || `TRX${String(payment.id).padStart(10, '0')}`
    ).replace(/^#+/, '');

    const orderNo = (
        payment.order?.order_number || `KC${String(payment.order_id).padStart(10, '0')}`
    ).replace(/^#+/, '');

    const { data, setData, put, processing, errors } = useForm({
        status: payment.status || 'menunggu_verifikasi',
        admin_note: payment.admin_note || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/admin/pembayaran/${payment.id}`, {
            preserveScroll: true,
        });
    };

    const proofUrl = payment.proof_image
        ? payment.proof_image.startsWith('http') || payment.proof_image.startsWith('/storage/')
            ? payment.proof_image
            : `/storage/${payment.proof_image}`
        : null;

    const customerName =
        payment.order?.recipient_name || payment.order?.user?.name || 'Pelanggan';
    const customerEmail = payment.order?.user?.email || '-';
    const customerPhone =
        payment.order?.recipient_phone || payment.order?.user?.phone || '-';

    return (
        <AdminLayout>
            <Head title={`Transaksi #${trxNo} — CampusKit`} />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/pembayaran"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#0066FE]">#{trxNo}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-xs text-slate-500">
                                {formatDateTime(payment.created_at)}
                            </span>
                        </div>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">Detail Pembayaran</h1>
                    </div>
                </div>

                <Link
                    href="/admin/pembayaran"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition self-start"
                >
                    <span>Kembali ke Daftar</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Kolom Kiri (2 Kolom): Rincian Transaksi, Bukti Transfer & Item Pesanan */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Rincian Transaksi */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <div className="flex items-center gap-2.5">
                                <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                    <CreditCard className="w-4 h-4" />
                                </span>
                                <div>
                                    <h2 className="text-sm font-extrabold text-[#0F172A]">
                                        Informasi Transaksi
                                    </h2>
                                    <p className="text-[11px] text-slate-400">
                                        Detail metode pembayaran dan nominal transfer
                                    </p>
                                </div>
                            </div>

                            {payment.order_id && (
                                <Link
                                    href={`/admin/pesanan/${payment.order_id}`}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0066FE] hover:underline"
                                >
                                    <span>Pesanan #{orderNo}</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </Link>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
                                <span className="block text-[11px] text-slate-400 mb-1">
                                    Metode & Channel
                                </span>
                                <p className="font-extrabold text-[#0F172A]">
                                    {payment.payment_channel || payment.payment_method}
                                </p>
                                <span className="text-[11px] text-slate-500">
                                    {payment.payment_method}
                                </span>
                            </div>

                            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
                                <span className="block text-[11px] text-slate-400 mb-1">
                                    Total Nominal Pembayaran
                                </span>
                                <p className="text-base font-extrabold text-[#0066FE]">
                                    {formatRupiah(payment.amount)}
                                </p>
                            </div>

                            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
                                <span className="block text-[11px] text-slate-400 mb-1">
                                    Nomor Virtual Account / Referensi
                                </span>
                                <p className="font-mono font-bold text-[#0F172A]">
                                    {payment.virtual_account_number || '-'}
                                </p>
                            </div>

                            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
                                <span className="block text-[11px] text-slate-400 mb-1">
                                    Waktu Dibayar / Diverifikasi
                                </span>
                                <p className="font-semibold text-slate-700">
                                    Bayar: {formatDateTime(payment.paid_at)}
                                </p>
                                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                                    Verifikasi: {formatDateTime(payment.verified_at)}
                                </p>
                            </div>
                        </div>

                        {/* Bukti Pembayaran */}
                        <div className="pt-2 border-t border-slate-100">
                            <h3 className="text-xs font-bold text-slate-700 mb-2.5 flex items-center gap-1.5">
                                <FileImage className="w-4 h-4 text-[#0066FE]" />
                                <span>Bukti Pembayaran Pelanggan</span>
                            </h3>

                            {proofUrl ? (
                                <a
                                    href={proofUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 max-w-md"
                                >
                                    <img
                                        src={proofUrl}
                                        alt={`Bukti ${trxNo}`}
                                        className="w-full max-h-80 object-contain mx-auto"
                                    />
                                </a>
                            ) : (
                                <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-dashed border-slate-200 text-center text-xs text-slate-400">
                                    Belum ada bukti transfer yang diunggah oleh pelanggan.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Informasi Pelanggan & Item */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                            <User className="w-4 h-4 text-[#0066FE]" />
                            <span>Informasi Pelanggan</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <div>
                                <span className="text-[11px] text-slate-400 block">Nama</span>
                                <strong className="text-[#0F172A]">{customerName}</strong>
                            </div>
                            <div>
                                <span className="text-[11px] text-slate-400 block">Email</span>
                                <strong className="text-slate-700">{customerEmail}</strong>
                            </div>
                            <div>
                                <span className="text-[11px] text-slate-400 block">No. WhatsApp</span>
                                <strong className="text-slate-700">{customerPhone}</strong>
                            </div>
                        </div>

                        {payment.order?.items?.length > 0 && (
                            <div className="pt-3 border-t border-slate-100">
                                <p className="text-[11px] font-bold uppercase text-slate-400 mb-2 flex items-center gap-1.5">
                                    <Package className="w-3.5 h-3.5" />
                                    <span>Ringkasan Produk Pesanan</span>
                                </p>
                                <div className="divide-y divide-slate-100">
                                    {payment.order.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="py-2 flex items-center justify-between text-xs"
                                        >
                                            <span className="text-slate-700 font-medium">
                                                {item.product_name}{' '}
                                                <strong className="text-slate-500">
                                                    ×{item.quantity}
                                                </strong>
                                            </span>
                                            <span className="font-bold text-[#0F172A]">
                                                {formatRupiah(item.subtotal)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Kolom Kanan: Form Verifikasi Pembayaran */}
                <form
                    onSubmit={handleSubmit}
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4"
                >
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                        <CheckCircle2 className="w-4 h-4 text-[#0066FE]" />
                        <span>Verifikasi Pembayaran</span>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Status Pembayaran
                        </label>
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        >
                            <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                            <option value="terverifikasi">Terverifikasi</option>
                            <option value="ditolak">Ditolak</option>
                            <option value="kedaluwarsa">Kedaluwarsa</option>
                            <option value="refund">Refund</option>
                        </select>
                        {errors.status && <p className="text-[11px] text-red-600 mt-1">{errors.status}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Catatan Admin (Opsional)
                        </label>
                        <textarea
                            rows="4"
                            value={data.admin_note}
                            onChange={(e) => setData('admin_note', e.target.value)}
                            placeholder="Contoh: Mutasi BCA sesuai nominal tagihan, pesanan siap diproses..."
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        />
                        {errors.admin_note && (
                            <p className="text-[11px] text-red-600 mt-1">{errors.admin_note}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs disabled:opacity-60 cursor-pointer"
                    >
                        <Save className="w-4 h-4" />
                        <span>{processing ? 'Menyimpan...' : 'Simpan Verifikasi'}</span>
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}