import React, { useEffect, useState } from 'react';
import { Trash2, X, Loader2 } from 'lucide-react';

export default function ConfirmModal({
    open,
    title = 'Konfirmasi Hapus',
    message = 'Apakah kamu yakin ingin menghapus data ini?',
    itemName = '',
    confirmText = 'Ya, Hapus',
    cancelText = 'Batal',
    processing = false,
    onConfirm,
    onClose,
}) {
    const [shouldRender, setShouldRender] = useState(open);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (open) {
            setShouldRender(true);
            const raf = requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setVisible(true);
                });
            });
            return () => cancelAnimationFrame(raf);
        } else {
            setVisible(false);
            const timer = setTimeout(() => {
                setShouldRender(false);
            }, 220);
            return () => clearTimeout(timer);
        }
    }, [open]);

    useEffect(() => {
        if (!shouldRender) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !processing) {
                onClose?.();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [shouldRender, processing, onClose]);

    if (!shouldRender) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
        >
            {/* Backdrop */}
            <div
                onClick={() => !processing && onClose?.()}
                style={{
                    transition: 'opacity 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className={`fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] ${
                    visible ? 'opacity-100' : 'opacity-0'
                }`}
            />

            {/* Compact Modal Card */}
            <div
                style={{
                    transition:
                        'opacity 220ms cubic-bezier(0.16, 1, 0.3, 1), transform 250ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className={`relative z-10 w-full max-w-[340px] rounded-2xl bg-white border border-slate-200/80 shadow-[0_20px_45px_-12px_rgba(15,23,42,0.22)] p-5 ${
                    visible
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-2'
                }`}
            >
                {/* Tombol tutup */}
                <button
                    type="button"
                    disabled={processing}
                    onClick={onClose}
                    aria-label="Tutup"
                    className="absolute top-3.5 right-3.5 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer disabled:opacity-40"
                >
                    <X className="w-3.5 h-3.5" />
                </button>

                {/* Ikon */}
                <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center mx-auto mb-3.5">
                    <Trash2 className="w-5 h-5" />
                </div>

                {/* Konten Teks */}
                <div className="text-center">
                    <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                        {title}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                        {message}
                    </p>

                    {itemName && (
                        <div className="mt-2.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200/70 inline-block max-w-full">
                            <span className="text-[11px] font-bold text-[#0F172A] block truncate">
                                {itemName}
                            </span>
                        </div>
                    )}
                </div>

                {/* Tombol Aksi */}
                <div className="mt-5 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        disabled={processing}
                        onClick={onClose}
                        className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] text-xs font-semibold text-slate-600 transition cursor-pointer disabled:opacity-50"
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        disabled={processing}
                        onClick={onConfirm}
                        className="w-full py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white text-xs font-bold transition inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Menghapus...</span>
                            </>
                        ) : (
                            <span>{confirmText}</span>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}