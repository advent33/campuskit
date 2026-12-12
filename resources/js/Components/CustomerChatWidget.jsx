import React, { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    MessageCircle,
    X,
    Send,
    Headset,
    PackageOpen,
    ChevronDown,
    CheckCheck,
    Loader2,
} from 'lucide-react';

const QUICK_PRODUCT_QUESTIONS = [
    'Halo Admin, apakah stok produk ini masih tersedia?',
    'Kak, produk ini bisa dikirim hari ini?',
    'Boleh info detail kondisi produk ini?',
];

export default function CustomerChatWidget() {
    const { auth, storeSettings = {} } = usePage().props;
    const storeName = storeSettings.store_name || 'CampusKit';

    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [inputText, setInputText] = useState('');
    const [attachedProduct, setAttachedProduct] = useState(null);
    const [unreadCount, setUnreadCount] = useState(Number(auth?.unreadChatCount || 0));

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        setUnreadCount(Number(auth?.unreadChatCount || 0));
    }, [auth?.unreadChatCount]);

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(amount || 0));
    };

    const formatTimeWIB = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '';
        return new Intl.DateTimeFormat('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Asia/Jakarta',
        }).format(date);
    };

    const scrollToBottom = (smooth = true) => {
        requestAnimationFrame(() => {
            messagesEndRef.current?.scrollIntoView({
                behavior: smooth ? 'smooth' : 'auto',
            });
        });
    };

    const fetchMessages = async (showSpinner = false) => {
        if (!auth?.user) return;
        if (showSpinner) setLoading(true);
        try {
            const res = await axios.get('/pesan-bantuan/messages');
            setMessages(res.data.messages || []);
            setUnreadCount(0);
            if (showSpinner) {
                scrollToBottom(false);
            }
        } catch {
            // Abaikan error sementara saat polling
        } finally {
            if (showSpinner) setLoading(false);
        }
    };

    // Dengarkan event global dari ProductDetail, Navbar, atau Profile
    useEffect(() => {
        const handleOpenChatEvent = (event) => {
            const productPayload = event?.detail?.product || null;
            if (productPayload) {
                setAttachedProduct(productPayload);
            }
            setIsOpen(true);
            setTimeout(() => {
                inputRef.current?.focus();
            }, 120);
        };

        window.addEventListener('campuskit:open-chat', handleOpenChatEvent);
        return () => window.removeEventListener('campuskit:open-chat', handleOpenChatEvent);
    }, []);

    // Muat pesan & polling saat jendela chat terbuka
    useEffect(() => {
        if (!auth?.user || !isOpen) return;

        fetchMessages(true);
        const interval = setInterval(() => {
            fetchMessages(false);
        }, 3500);

        return () => clearInterval(interval);
    }, [isOpen, auth?.user?.id]);

    // Polling ringan jumlah pesan belum dibaca saat chat tertutup
    useEffect(() => {
        if (!auth?.user || isOpen) return;

        const interval = setInterval(async () => {
            try {
                const res = await axios.get('/pesan-bantuan/unread-count');
                setUnreadCount(Number(res.data.unreadCount || 0));
            } catch {
                // Abaikan error sementara
            }
        }, 12000);

        return () => clearInterval(interval);
    }, [isOpen, auth?.user?.id]);

    // Auto-scroll tiap kali ada pesan baru
    useEffect(() => {
        if (isOpen && messages.length > 0) {
            scrollToBottom(true);
        }
    }, [messages.length, isOpen]);

    if (!auth?.user || auth.user.role === 'admin') {
        return null;
    }

    const handleSendMessage = async (e, customText = null) => {
        if (e) e.preventDefault();
        const textToSend = (customText !== null ? customText : inputText).trim();
        if (!textToSend || sending) return;

        setSending(true);
        const productIdToSend = attachedProduct?.id || null;

        try {
            const res = await axios.post('/pesan-bantuan/messages', {
                message: textToSend,
                product_id: productIdToSend,
            });

            if (res.data?.message) {
                setMessages((prev) => [...prev, res.data.message]);
            }
            setInputText('');
            // Hapus kartu pratinjau produk setelah terkirim agar pesan berikutnya berupa teks biasa
            setAttachedProduct(null);
            scrollToBottom(true);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
            {/* Jendela Pop-up Chat */}
            {isOpen && (
                <div className="mb-3 w-[340px] sm:w-[385px] h-[510px] max-h-[80vh] bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl shadow-slate-900/15 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
                    {/* Header Chat */}
                    <div className="bg-gradient-to-r from-[#0C2E59] to-[#006BD6] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                                <Headset className="w-4 h-4 text-white" />
                                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0C2E59]" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-xs sm:text-sm font-extrabold truncate">
                                    Admin {storeName}
                                </h3>
                                <p className="text-[11px] text-white/80 truncate">
                                    Online • Siap membantu pertanyaanmu
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            title="Tutup Chat"
                            className="p-1.5 rounded-full hover:bg-white/15 text-white/90 hover:text-white transition cursor-pointer"
                        >
                            <ChevronDown className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Area Riwayat Pesan */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F5F8FC]">
                        {loading ? (
                            <div className="h-full flex flex-col items-center justify-center text-[#64748B] gap-2">
                                <Loader2 className="w-6 h-6 animate-spin text-[#006BD6]" />
                                <span className="text-xs">Memuat percakapan...</span>
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-2">
                                <div className="w-12 h-12 rounded-2xl bg-[#EBF3FE] text-[#006BD6] flex items-center justify-center">
                                    <MessageCircle className="w-6 h-6" />
                                </div>
                                <p className="text-xs font-extrabold text-[#334155]">
                                    Halo, {auth.user.name}!
                                </p>
                                <p className="text-[11px] text-[#64748B] leading-relaxed">
                                    Ada yang ingin ditanyakan seputar produk, stok, atau pengiriman?
                                    Tulis pesanmu di bawah ini.
                                </p>
                            </div>
                        ) : (
                            messages.map((msg) => {
                                const isMine = Number(msg.sender_id) === Number(auth.user.id);
                                const productImg =
                                    msg.product?.primary_image?.image_path ||
                                    msg.product?.image ||
                                    null;

                                return (
                                    <div
                                        key={msg.id}
                                        className={`flex flex-col ${
                                            isMine ? 'items-end' : 'items-start'
                                        }`}
                                    >
                                        <div
                                            className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs space-y-2 ${
                                                isMine
                                                    ? 'bg-[#006BD6] text-white rounded-br-sm'
                                                    : 'bg-white border border-[#E2E8F0] text-[#334155] rounded-bl-sm'
                                            }`}
                                        >
                                            {/* Kartu Produk yang Dilampirkan pada Pesan */}
                                            {msg.product && (
                                                <Link
                                                    href={`/produk/${msg.product.slug}`}
                                                    className={`flex items-center gap-2.5 p-2 rounded-xl border transition ${
                                                        isMine
                                                            ? 'bg-white/15 border-white/25 hover:bg-white/20 text-white'
                                                            : 'bg-[#F5F8FC] border-[#E2E8F0] hover:border-[#006BD6] text-[#334155]'
                                                    }`}
                                                >
                                                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center p-1 shrink-0 overflow-hidden">
                                                        {productImg ? (
                                                            <img
                                                                src={productImg}
                                                                alt={msg.product.name}
                                                                className="w-full h-full object-contain"
                                                            />
                                                        ) : (
                                                            <PackageOpen className="w-5 h-5 text-[#006BD6]" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-[11px] font-bold truncate">
                                                            {msg.product.name}
                                                        </p>
                                                        <p
                                                            className={`text-[11px] font-extrabold mt-0.5 ${
                                                                isMine
                                                                    ? 'text-[#7BEEFF]'
                                                                    : 'text-[#006BD6]'
                                                            }`}
                                                        >
                                                            {formatRupiah(msg.product.price)}
                                                        </p>
                                                    </div>
                                                </Link>
                                            )}

                                            <p className="whitespace-pre-line leading-relaxed break-words">
                                                {msg.message}
                                            </p>

                                            <div
                                                className={`flex items-center justify-end gap-1 text-[10px] ${
                                                    isMine ? 'text-white/75' : 'text-[#94A3B8]'
                                                }`}
                                            >
                                                <span>{formatTimeWIB(msg.created_at)}</span>
                                                {isMine && (
                                                    <CheckCheck
                                                        className={`w-3.5 h-3.5 ${
                                                            msg.is_read
                                                                ? 'text-[#7BEEFF]'
                                                                : 'text-white/60'
                                                        }`}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Konteks Produk yang Sedang Ditanyakan (Jika Klik Chat dari Halaman Produk) */}
                    {attachedProduct && (
                        <div className="px-3.5 pt-2.5 pb-2 bg-[#EBF3FE] border-t border-[#CFE4FF] shrink-0 space-y-2">
                            <div className="flex items-center justify-between gap-2 bg-white rounded-xl p-2 border border-[#CFE4FF]">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-10 h-10 rounded-lg bg-[#F5F8FC] flex items-center justify-center p-1 shrink-0 overflow-hidden">
                                        {attachedProduct.image ? (
                                            <img
                                                src={attachedProduct.image}
                                                alt={attachedProduct.name}
                                                className="w-full h-full object-contain"
                                            />
                                        ) : (
                                            <PackageOpen className="w-5 h-5 text-[#006BD6]" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-[#006BD6]">
                                            Menanyakan Produk
                                        </span>
                                        <p className="text-xs font-bold text-[#0C2E59] truncate">
                                            {attachedProduct.name}
                                        </p>
                                        <p className="text-[11px] font-extrabold text-[#006BD6]">
                                            {formatRupiah(attachedProduct.price)}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setAttachedProduct(null)}
                                    title="Hapus lampiran produk"
                                    className="p-1 rounded-lg text-[#94A3B8] hover:text-red-500 hover:bg-red-50 transition cursor-pointer shrink-0"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Pilihan Pertanyaan Cepat */}
                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                                {QUICK_PRODUCT_QUESTIONS.map((qText) => (
                                    <button
                                        key={qText}
                                        type="button"
                                        disabled={sending}
                                        onClick={() => handleSendMessage(null, qText)}
                                        className="px-2.5 py-1 rounded-full bg-white hover:bg-[#006BD6] text-[#006BD6] hover:text-white border border-[#CFE4FF] text-[10px] font-semibold whitespace-nowrap transition cursor-pointer shrink-0"
                                    >
                                        {qText}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Form Input Pesan */}
                    <form
                        onSubmit={handleSendMessage}
                        className="p-3 bg-white border-t border-[#E2E8F0] flex items-center gap-2 shrink-0"
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder={
                                attachedProduct
                                    ? `Tanyakan tentang ${attachedProduct.name}...`
                                    : 'Tulis pesan untuk Admin...'
                            }
                            className="flex-1 px-3.5 py-2.5 text-xs bg-[#F5F8FC] border border-[#E2E8F0] rounded-full text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#006BD6] focus:bg-white transition"
                        />
                        <button
                            type="submit"
                            disabled={!inputText.trim() || sending}
                            title="Kirim Pesan"
                            className="w-9 h-9 rounded-full bg-[#006BD6] hover:bg-[#005BB8] disabled:bg-[#CBD5E1] text-white flex items-center justify-center shrink-0 transition cursor-pointer"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            )}

            {/* Tombol Melayang Pojok Kanan Bawah */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                title="Chat Admin"
                className="relative flex items-center gap-2 px-4 py-3 rounded-full bg-[#006BD6] hover:bg-[#005BB8] text-white text-xs font-bold shadow-lg shadow-[#006BD6]/30 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
                <MessageCircle className="w-5 h-5" />
                <span className="hidden sm:inline">Chat Admin</span>
                {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white">
                        {unreadCount}
                    </span>
                )}
            </button>
        </div>
    );
}