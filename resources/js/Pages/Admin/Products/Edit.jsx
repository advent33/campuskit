import React, { useState, useRef } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { ArrowLeft, Save, Package, X, Plus, Trash2, CheckSquare, ListChecks } from 'lucide-react';

function buildInitialSpecs(rawSpecs) {
    if (!rawSpecs) {
        return [{ key: '', value: '', featured: true }];
    }
    if (Array.isArray(rawSpecs)) {
        const mapped = rawSpecs
            .filter((item) => item && (item.key || item.value))
            .map((item) => ({
                key: item.key || '',
                value: item.value || '',
                featured: Boolean(item.featured),
            }));
        return mapped.length > 0 ? mapped : [{ key: '', value: '', featured: true }];
    }
    if (typeof rawSpecs === 'object') {
        const entries = Object.entries(rawSpecs).map(([key, value], idx) => ({
            key,
            value: String(value ?? ''),
            featured: idx < 5,
        }));
        return entries.length > 0 ? entries : [{ key: '', value: '', featured: true }];
    }
    return [{ key: '', value: '', featured: true }];
}

export default function Edit({ categories = [], product }) {
    const cleanSku = (product.sku || `CKP${String(product.id).padStart(3, '0')}`).replace(/^#+/, '');
    const fileInputRef = useRef(null);

    const [existingImages, setExistingImages] = useState(product.images || []);
    const [newPreviews, setNewPreviews] = useState([]);

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        name: product.name || '',
        category_id: product.category_id || categories[0]?.id || '',
        sku: cleanSku,
        condition: product.condition || 'baru',
        warranty: product.warranty || 'Garansi Toko',
        price:
            product.price !== null && product.price !== undefined
                ? String(Math.round(Number(product.price)))
                : '',
        original_price:
            product.original_price !== null && product.original_price !== undefined
                ? String(Math.round(Number(product.original_price)))
                : '',
        stock: product.stock ?? 0,
        status: product.status || 'aktif',
        short_description: product.short_description || '',
        description: product.description || '',
        condition_note: product.condition_note || '',
        specifications: buildInitialSpecs(product.specifications),
        images: [],
        deleted_image_ids: [],
    });

    const handleImagesChange = (e) => {
        const selectedFiles = Array.from(e.target.files || []);
        if (selectedFiles.length === 0) return;

        setData('images', [...data.images, ...selectedFiles]);

        const nextPreviews = selectedFiles.map((file) => ({
            name: file.name,
            url: URL.createObjectURL(file),
        }));
        setNewPreviews((prev) => [...prev, ...nextPreviews]);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const removeExistingImage = (imageId) => {
        setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
        setData('deleted_image_ids', [...data.deleted_image_ids, imageId]);
    };

    const removeNewImage = (indexToRemove) => {
        URL.revokeObjectURL(newPreviews[indexToRemove]?.url);
        setNewPreviews((prev) => prev.filter((_, idx) => idx !== indexToRemove));
        setData(
            'images',
            data.images.filter((_, idx) => idx !== indexToRemove)
        );
    };

    const addSpecRow = () => {
        setData('specifications', [
            ...data.specifications,
            { key: '', value: '', featured: true },
        ]);
    };

    const updateSpecRow = (index, field, val) => {
        const updated = data.specifications.map((row, idx) =>
            idx === index ? { ...row, [field]: val } : row
        );
        setData('specifications', updated);
    };

    const removeSpecRow = (index) => {
        if (data.specifications.length === 1) {
            setData('specifications', [{ key: '', value: '', featured: true }]);
            return;
        }
        setData(
            'specifications',
            data.specifications.filter((_, idx) => idx !== index)
        );
    };

    const submit = (e) => {
        e.preventDefault();
        post(`/admin/produk/${product.id}`, {
            forceFormData: true,
        });
    };

    const totalImagesCount = existingImages.length + newPreviews.length;

    const discountPercent =
        Number(data.original_price) > Number(data.price) && Number(data.price) > 0
            ? Math.round(
                  ((Number(data.original_price) - Number(data.price)) /
                      Number(data.original_price)) *
                      100
              )
            : 0;

    return (
        <AdminLayout>
            <Head title={`Edit ${product.name} — CampusKit`} />

            {/* Header Halaman */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/produk"
                        className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#0066FE] transition"
                        title="Kembali ke Daftar Produk"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">Edit Produk</h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Perbarui informasi dan stok produk <strong>#{cleanSku}</strong>.
                        </p>
                    </div>
                </div>

                <Link
                    href="/admin/produk"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition self-start"
                >
                    <span>Kembali ke Daftar</span>
                </Link>
            </div>

            {/* Form 2 Kolom Seimbang */}
            <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Kolom Kiri: Informasi Utama, Spesifikasi Bercentang & Foto Produk */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
                        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                <Package className="w-4 h-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">
                                    Informasi Produk
                                </h2>
                                <p className="text-[11px] text-slate-400">
                                    Nama, kategori, kode SKU, deskripsi, dan foto produk
                                </p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Nama Produk *
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                required
                            />
                            {errors.name && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.name}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Kategori *
                                </label>
                                <select
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', e.target.value)}
                                    className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                    required
                                >
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.category_id && (
                                    <p className="text-[11px] text-red-600 mt-1">
                                        {errors.category_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Kode SKU
                                </label>
                                <input
                                    type="text"
                                    value={data.sku}
                                    onChange={(e) => setData('sku', e.target.value)}
                                    className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                                {errors.sku && (
                                    <p className="text-[11px] text-red-600 mt-1">{errors.sku}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Ringkasan Singkat (Tampil di bawah stok halaman detail)
                            </label>
                            <textarea
                                rows="2"
                                value={data.short_description}
                                onChange={(e) => setData('short_description', e.target.value)}
                                placeholder="Tuliskan ringkasan singkat kondisi dan keunggulan utama produk..."
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Deskripsi Lengkap Produk
                            </label>
                            <textarea
                                rows="4"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Tuliskan penjelasan lengkap mengenai produk..."
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {errors.description && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.description}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Poin Keunggulan (Tampil dengan ikon centang biru di tab Deskripsi — 1 poin per baris)
                            </label>
                            <textarea
                                rows="3"
                                value={data.condition_note}
                                onChange={(e) => setData('condition_note', e.target.value)}
                                placeholder={
                                    "Desain gaming yang tangguh dan modern\nPerforma cepat dan stabil untuk multitasking\nCocok untuk kebutuhan kampus"
                                }
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                        </div>

                        {/* Foto Produk Multi-Upload */}
                        <div className="pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-xs font-bold text-slate-700">
                                    Foto Produk (Bisa tambah atau hapus beberapa gambar)
                                </label>
                                <span className="text-[11px] text-slate-400">
                                    JPG, PNG, WEBP • Maks. 3MB
                                </span>
                            </div>

                            <div className="flex items-center gap-3">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImagesChange}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-4 py-2 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0066FE] text-xs font-bold transition cursor-pointer"
                                >
                                    Choose files
                                </button>
                                <span className="text-xs text-slate-500">
                                    {newPreviews.length > 0
                                        ? `${newPreviews.length} gambar baru dipilih`
                                        : existingImages.length > 0
                                          ? `${existingImages.length} gambar tersimpan`
                                          : 'No file chosen'}
                                </span>
                            </div>
                            {(errors.images || errors['images.0']) && (
                                <p className="text-[11px] text-red-600 mt-1">
                                    {errors.images || errors['images.0']}
                                </p>
                            )}

                            {totalImagesCount > 0 && (
                                <div className="flex flex-wrap items-center gap-3.5 mt-4">
                                    {existingImages.map((img, idx) => (
                                        <div
                                            key={`existing-${img.id}`}
                                            className="relative inline-block w-20 h-20 rounded-xl border border-slate-200 bg-slate-50"
                                        >
                                            <img
                                                src={img.image_path}
                                                alt={product.name}
                                                className="w-full h-full object-cover rounded-xl block"
                                            />
                                            {(img.is_primary || idx === 0) && (
                                                <span
                                                    style={{ bottom: '4px', left: '4px' }}
                                                    className="absolute px-1.5 py-0.5 rounded bg-[#0066FE]/90 text-white text-[9px] font-bold leading-none"
                                                >
                                                    Utama
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeExistingImage(img.id)}
                                                title="Hapus gambar ini"
                                                style={{ top: '-7px', right: '-7px' }}
                                                className="absolute z-10 w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-sm border border-white transition cursor-pointer"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}

                                    {newPreviews.map((item, idx) => (
                                        <div
                                            key={`new-${item.name}-${idx}`}
                                            className="relative inline-block w-20 h-20 rounded-xl border border-blue-300 bg-blue-50/30"
                                        >
                                            <img
                                                src={item.url}
                                                alt={item.name}
                                                className="w-full h-full object-cover rounded-xl block"
                                            />
                                            <span
                                                style={{ bottom: '4px', left: '4px' }}
                                                className="absolute px-1.5 py-0.5 rounded bg-emerald-600/90 text-white text-[9px] font-bold leading-none"
                                            >
                                                Baru
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => removeNewImage(idx)}
                                                title="Batalkan gambar ini"
                                                style={{ top: '-7px', right: '-7px' }}
                                                className="absolute z-10 w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-sm border border-white transition cursor-pointer"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Kartu Spesifikasi Produk dengan Tanda Centang */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2.5">
                                <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FE] flex items-center justify-center">
                                    <ListChecks className="w-4 h-4" />
                                </span>
                                <div>
                                    <h2 className="text-sm font-extrabold text-[#0F172A]">
                                        Spesifikasi Produk
                                    </h2>
                                    <p className="text-[11px] text-slate-400">
                                        Centang kolom sebelah kiri untuk menampilkan spesifikasi di
                                        kotak ringkasan atas
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={addSpecRow}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0066FE] text-xs font-bold transition cursor-pointer self-start sm:self-auto"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Tambah Baris</span>
                            </button>
                        </div>

                        <div className="space-y-2.5">
                            {data.specifications.map((spec, idx) => (
                                <div
                                    key={idx}
                                    className="grid grid-cols-12 gap-2.5 items-center bg-[#F8FAFC] p-2.5 rounded-xl border border-slate-200/70"
                                >
                                    <label
                                        title="Centang untuk tampil di ringkasan atas"
                                        className="col-span-1 flex items-center justify-center cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={Boolean(spec.featured)}
                                            onChange={(e) =>
                                                updateSpecRow(idx, 'featured', e.target.checked)
                                            }
                                            className="w-4 h-4 rounded border-slate-300 text-[#0066FE] focus:ring-0 cursor-pointer"
                                        />
                                    </label>

                                    <input
                                        type="text"
                                        value={spec.key}
                                        onChange={(e) =>
                                            updateSpecRow(idx, 'key', e.target.value)
                                        }
                                        placeholder="Nama (Contoh: Processor)"
                                        className="col-span-5 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FE]"
                                    />

                                    <input
                                        type="text"
                                        value={spec.value}
                                        onChange={(e) =>
                                            updateSpecRow(idx, 'value', e.target.value)
                                        }
                                        placeholder="Nilai (Contoh: AMD Ryzen 7 4800H)"
                                        className="col-span-5 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FE]"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => removeSpecRow(idx)}
                                        title="Hapus baris"
                                        className="col-span-1 flex items-center justify-center text-slate-400 hover:text-red-500 transition cursor-pointer"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                            <CheckSquare className="w-3.5 h-3.5 text-[#0066FE]" />
                            <span>
                                Baris yang dicentang akan muncul dengan ikon di kotak spesifikasi
                                utama halaman detail produk.
                            </span>
                        </p>
                    </div>
                </div>

                {/* Kolom Kanan: Harga, Stok, Garansi, Kondisi, Status & Tombol Simpan */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
                        <h2 className="text-sm font-extrabold text-[#0F172A] pb-3 border-b border-slate-100">
                            Harga, Stok & Status
                        </h2>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Harga Jual (Rp) *
                            </label>
                            <input
                                type="text"
                                inputMode="numeric"
                                value={data.price}
                                onChange={(e) =>
                                    setData('price', e.target.value.replace(/\D/g, ''))
                                }
                                placeholder="Contoh: 150000"
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                required
                            />
                            {errors.price && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.price}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Harga Coret / Sebelum Diskon (Opsional)
                            </label>
                            <input
                                type="text"
                                inputMode="numeric"
                                value={data.original_price}
                                onChange={(e) =>
                                    setData('original_price', e.target.value.replace(/\D/g, ''))
                                }
                                placeholder="Kosongkan jika tidak diskon"
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                            {discountPercent > 0 && (
                                <p className="text-[11px] font-semibold text-emerald-600 mt-1">
                                    Potongan diskon tampil: {discountPercent}% OFF
                                </p>
                            )}
                            {errors.original_price && (
                                <p className="text-[11px] text-red-600 mt-1">
                                    {errors.original_price}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Jumlah Stok *
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={data.stock}
                                onChange={(e) => setData('stock', e.target.value)}
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                required
                            />
                            {errors.stock && (
                                <p className="text-[11px] text-red-600 mt-1">{errors.stock}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Garansi Produk
                            </label>
                            <input
                                type="text"
                                value={data.warranty}
                                onChange={(e) => setData('warranty', e.target.value)}
                                placeholder="Contoh: 3 Bulan / Garansi Toko / Resmi 1 Tahun"
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Kondisi Barang
                            </label>
                            <select
                                value={data.condition}
                                onChange={(e) => setData('condition', e.target.value)}
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            >
                                <option value="baru">Baru</option>
                                <option value="preloved">Preloved (Second Berkualitas)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                Status Tampil
                            </label>
                            <select
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="w-full px-4 py-3 text-xs bg-[#F8FAFC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                            >
                                <option value="aktif">Aktif</option>
                                <option value="nonaktif">Nonaktif</option>
                            </select>
                        </div>
                    </div>

                    {/* Tombol Simpan */}
                    <div className="flex items-center gap-3">
                        <Link
                            href="/admin/produk"
                            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-center text-xs font-bold text-slate-600 transition"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0066FE] hover:bg-[#092C56] text-white text-xs font-bold transition shadow-xs disabled:opacity-60"
                        >
                            <Save className="w-4 h-4" />
                            <span>{processing ? 'Menyimpan...' : 'Perbarui Produk'}</span>
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}