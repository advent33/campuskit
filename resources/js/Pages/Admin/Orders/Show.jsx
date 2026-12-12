import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    ArrowLeft,
    Save,
    Package,
    User,
    MapPin,
    CreditCard,
    Truck,
    Clock,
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

export default function Show({ order }) {
    const orderNumber = (
        order.order_number || `CK${String(order.id).padStart(10, '0')}`
    ).replace(/^#+/, '');

    const { data, setData, put, processing, errors } = useForm({
        status: order.status || 'menunggu_pembayaran',
        payment_status: order.payment?.status || order.payment_status || 'menunggu',
        courier_name: order.courier_name || order.shipping_courier || '',
        tracking_number: order.tracking_number || order.resi_number || '',
        tracking_note: '',
    });

    const handleUpdate = (e) => {
        e.preventDefault();
        put(`/admin/pesanan/${order.id}`, {
            preserveScroll: true,
            onSuccess: () => setData('tracking_note', ''),
        });
    };

    const customerName = order.recipient_name || order.user?.name || 'Pelanggan';
    const customerPhone = order.recipient_phone || order.phone || order.user?.phone || '-';
    const shippingAddress =
        order.shipping_address || order.address || 'Alamat pengambilan / pengiriman kampus';

    return (
        <AdminLayout>
            <Head title={`Pesanan #${orderNumber} — CampusKit`} />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/pesanan"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#0066FE]">#{orderNumber}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-xs text-slate-500">
                                {formatDateTime(order.created_at)}
                            </span>
                        </div>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">Detail Pesanan</h1>
                    </div>
                </div>

                <Link
                    href="/admin/pesanan"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition self-start"
                >
                    <span>Kembali ke Daftar</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Kolom Kiri (2 Kolom): Rincian Item, Informasi Pelanggan & Riwayat Pengiriman */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Daftar Item Pesanan */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <Package className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">
                                    Item Produk Dipesan ({order.items?.length || 0})
                                </h2>
                                <p className="text-[11px] text-slate-400">
                                    Rincian produk, jumlah, dan ringkasan pembayaran
                                </p>
                            </div>
                        </div>

                        <div className="divide-y divide-slate-100 my-2">
                            {order.items?.map((item) => {
                                const thumb = item.product?.primary_image?.image_path;
                                return (
                                    <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200/60 overflow-hidden flex items-center justify-center shrink-0">
                                                {thumb ? (
                                                    <img
                                                        src={thumb}
                                                        alt={item.product_name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <Package className="w-5 h-5 text-slate-400" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-[#0F172A] truncate">
                                                    {item.product_name}
                                                </p>
                                                <p className="text-[11px] text-slate-400 mt-0.5">
                                                    {formatRupiah(item.price)} × {item.quantity} unit
                                                    {item.variant ? ` • Varian: ${item.variant}` : ''}
                                                    {item.product_condition === 'preloved' ? ' • Preloved' : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="text-xs font-extrabold text-[#0F172A] whitespace-nowrap">
                                            {formatRupiah(item.subtotal)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Ringkasan Biaya */}
                        <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
                            <div className="flex justify-between text-slate-500">
                                <span>Subtotal Produk</span>
                                <span className="font-semibold text-slate-700">
                                    {formatRupiah(order.subtotal)}
                                </span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Ongkos Kirim</span>
                                <span className="font-semibold text-slate-700">
                                    {formatRupiah(order.shipping_cost)}
                                </span>
                            </div>
                            {Number(order.discount_amount) > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                    <span>Diskon Promo {order.promo?.code ? `(${order.promo.code})` : ''}</span>
                                    <span className="font-bold">
                                        - {formatRupiah(order.discount_amount)}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between pt-2 border-t border-slate-100 text-sm font-extrabold text-[#0F172A]">
                                <span>Total Pembayaran</span>
                                <span className="text-[#0066FE]">{formatRupiah(order.total_amount)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Informasi Pelanggan & Alamat */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-3">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] pb-2 border-b border-slate-100">
                                <User className="w-4 h-4 text-[#0066FE]" />
                                <span>Informasi Pembeli</span>
                            </div>
                            <div className="text-xs space-y-1.5">
                                <p className="font-bold text-[#0F172A]">{customerName}</p>
                                <p className="text-slate-500">{order.user?.email || '-'}</p>
                                <p className="text-slate-500">{customerPhone}</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-3">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] pb-2 border-b border-slate-100">
                                <MapPin className="w-4 h-4 text-[#0066FE]" />
                                <span>Alamat & Catatan Pengiriman</span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">{shippingAddress}</p>
                            {order.notes && (
                                <p className="text-[11px] text-amber-700 bg-amber-50 px-3 py-2 rounded-xl">
                                    Catatan: {order.notes}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Riwayat Tracking */}
                    {order.trackings?.length > 0 && (
                        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] pb-3 border-b border-slate-100 mb-4">
                                <Clock className="w-4 h-4 text-[#0066FE]" />
                                <span>Riwayat Status Pesanan</span>
                            </div>
                            <div className="space-y-3">
                                {order.trackings.map((track) => (
                                    <div key={track.id} className="flex items-start gap-3 text-xs">
                                        <span className="w-2 h-2 rounded-full bg-[#0066FE] mt-1.5 shrink-0" />
                                        <div>
                                            <p className="font-bold text-[#0F172A]">
                                                {track.status || track.title}
                                            </p>
                                            <p className="text-slate-500 text-[11px]">
                                                {track.description || track.note}
                                            </p>
                                            <span className="text-[10px] text-slate-400">
                                                {formatDateTime(track.tracked_at || track.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Kolom Kanan: Form Update Status, Pembayaran & Resi */}
                <form
                    onSubmit={handleUpdate}
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4"
                >
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                        <Truck className="w-4 h-4 text-[#0066FE]" />
                        <span>Proses & Pengiriman</span>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Status Pesanan
                        </label>
                        <select
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        >
                            <option value="menunggu_pembayaran">Menunggu Pembayaran</option>
                            <option value="diproses">Diproses</option>
                            <option value="dikirim">Dikirim</option>
                            <option value="selesai">Selesai</option>
                            <option value="dibatalkan">Dibatalkan</option>
                        </select>
                        {errors.status && <p className="text-[11px] text-red-600 mt-1">{errors.status}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Status Pembayaran
                        </label>
                        <select
                            value={data.payment_status}
                            onChange={(e) => setData('payment_status', e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        >
                            <option value="menunggu">Menunggu</option>
                            <option value="terverifikasi">Terverifikasi</option>
                            <option value="ditolak">Ditolak</option>
                        </select>
                    </div>

                    {order.payment?.proof_path && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 mb-2">
                                <CreditCard className="w-3.5 h-3.5 text-[#0066FE]" />
                                <span>Bukti Pembayaran</span>
                            </div>
                            <a
                                href={order.payment.proof_path}
                                target="_blank"
                                rel="noreferrer"
                                className="block overflow-hidden rounded-lg border border-slate-200"
                            >
                                <img
                                    src={order.payment.proof_path}
                                    alt="Bukti Transfer"
                                    className="w-full h-36 object-cover hover:opacity-90 transition"
                                />
                            </a>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Kurir Pengiriman
                        </label>
                        <input
                            type="text"
                            value={data.courier_name}
                            onChange={(e) => setData('courier_name', e.target.value)}
                            placeholder="Contoh: JNE, J&T Express, SiCepat, COD Kampus"
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Nomor Resi
                        </label>
                        <input
                            type="text"
                            value={data.tracking_number}
                            onChange={(e) => setData('tracking_number', e.target.value)}
                            placeholder="Contoh: JN123456789"
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Catatan Tracking (Opsional)
                        </label>
                        <textarea
                            rows="2"
                            value={data.tracking_note}
                            onChange={(e) => setData('tracking_note', e.target.value)}
                            placeholder="Contoh: Paket telah diserahkan ke kurir JNE Medan..."
                            className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs disabled:opacity-60 cursor-pointer"
                    >
                        <Save className="w-4 h-4" />
                        <span>{processing ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}