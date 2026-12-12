import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import axios from 'axios';
import {
    MessageCircle,
    Search,
    Send,
    PackageOpen,
    ExternalLink,
    CheckCheck,
    Loader2,
    Mail,
    Phone,
    GraduationCap,
    Calendar,
    Trash2,
} from 'lucide-react';

export default function AdminChatIndex({
    conversations: initialConversations = [],
    initialSelectedId = null,
    initialMessages = [],
}) {
    const { auth } = usePage().props;

    const [conversations, setConversations] = useState(initialConversations);
    const [selectedId, setSelectedId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [replyText, setReplyText] = useState('');
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);

    // State modal hapus percakapan
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const messagesContainerRef = useRef(null);
    const inputRef = useRef(null);

    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const selectedConversation = useMemo(() => {
        return conversations.find((c) => Number(c.id) === Number(selectedId)) || null;
    }, [conversations, selectedId]);

    const filteredConversations = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();
        if (!keyword) return conversations;
        return conversations.filter((conv) => {
            const name = conv.user?.name?.toLowerCase() || '';
            const email = conv.user?.email?.toLowerCase() || '';
            return name.includes(keyword) || email.includes(keyword);
        });
    }, [conversations, searchTerm]);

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

    const formatDateShort = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '';
        return new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Asia/Jakarta',
        }).format(date);
    };

    const scrollToBottom = (smooth = true) => {
        requestAnimationFrame(() => {
            const container = messagesContainerRef.current;
            if (!container) return;
            container.scrollTo({
                top: container.scrollHeight,
                behavior: smooth ? 'smooth' : 'auto',
            });
        });
    };

    const handleSelectConversation = async (convId) => {
        if (Number(convId) === Number(selectedId)) return;
        setSelectedId(convId);
        setLoadingMessages(true);

        try {
            const res = await axios.get(`/admin/pesan-bantuan/${convId}/messages`);
            setMessages(res.data.messages || []);
            setConversations((prev) =>
                prev.map((c) => (Number(c.id) === Number(convId) ? { ...c, unread_count: 0 } : c))
            );
            scrollToBottom(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        } finally {
            setLoadingMessages(false);
        }
    };

    // Smart polling untuk daftar percakapan & pesan aktif setiap 3.5 detik
    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const convRes = await axios.get('/admin/pesan-bantuan/conversations');
                if (Array.isArray(convRes.data.conversations)) {
                    setConversations(
                        convRes.data.conversations.map((c) =>
                            Number(c.id) === Number(selectedId) ? { ...c, unread_count: 0 } : c
                        )
                    );
                }

                if (selectedId) {
                    const msgRes = await axios.get(`/admin/pesan-bantuan/${selectedId}/messages`);
                    if (Array.isArray(msgRes.data.messages)) {
                        setMessages(msgRes.data.messages);
                    }
                }
            } catch {
                // Abaikan error sementara saat polling
            }
        }, 3500);

        return () => clearInterval(interval);
    }, [selectedId]);

    useEffect(() => {
        if (messages.length > 0) {
            scrollToBottom(true);
        }
    }, [messages.length]);

    const handleSendReply = async (e) => {
        e.preventDefault();
        const trimmed = replyText.trim();
        if (!trimmed || !selectedId || sending) return;

        setSending(true);
        try {
            const res = await axios.post(`/admin/pesan-bantuan/${selectedId}/reply`, {
                message: trimmed,
            });

            if (res.data?.message) {
                const sentMsg = res.data.message;
                setMessages((prev) => [...prev, sentMsg]);
                setConversations((prev) =>
                    prev.map((c) =>
                        Number(c.id) === Number(selectedId)
                            ? {
                                  ...c,
                                  latest_message: sentMsg,
                                  last_message_at: sentMsg.created_at,
                                  unread_count: 0,
                              }
                            : c
                    )
                );
            }
            setReplyText('');
            scrollToBottom(true);
        } finally {
            setSending(false);
        }
    };

    const handleOpenDeleteModal = (e, conv) => {
        if (e) e.stopPropagation();
        setDeleteTarget(conv);
    };

    const executeDeleteConversation = async () => {
        if (!deleteTarget || deleting) return;
        setDeleting(true);

        try {
            await axios.delete(`/admin/pesan-bantuan/${deleteTarget.id}`);
            setConversations((prev) =>
                prev.filter((c) => Number(c.id) !== Number(deleteTarget.id))
            );
            if (Number(selectedId) === Number(deleteTarget.id)) {
                setSelectedId(null);
                setMessages([]);
            }
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <AdminLayout>
            <Head title="Chat Pelanggan - Admin CampusKit" />

            <div className="space-y-4">
                {/* Header Halaman */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-extrabold text-[#0F172A]">Chat Pelanggan</h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Balas pertanyaan mahasiswa mengenai produk, stok, dan pengiriman secara
                            langsung.
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-600 self-start">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span>{todayFormatted}</span>
                    </div>
                </div>

                {/* Split View Container */}
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-175px)] min-h-[520px]">
                    {/* Panel Kiri: Daftar Pelanggan */}
                    <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col h-full min-h-0 overflow-hidden bg-white">
                        <div className="p-4 border-b border-slate-100 shrink-0">
                            <div className="relative">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Cari nama atau email pelanggan..."
                                    className="w-full pl-9 pr-4 py-2 text-xs bg-[#F5F8FC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                />
                            </div>
                        </div>

                        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
                            {filteredConversations.length === 0 ? (
                                <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                                    <MessageCircle className="w-8 h-8 mx-auto text-slate-300" />
                                    <p>Belum ada percakapan masuk dari pelanggan.</p>
                                </div>
                            ) : (
                                filteredConversations.map((conv) => {
                                    const active = Number(conv.id) === Number(selectedId);
                                    const unread = Number(conv.unread_count || 0);
                                    const customer = conv.user || {};

                                    return (
                                        <div
                                            key={conv.id}
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => handleSelectConversation(conv.id)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    handleSelectConversation(conv.id);
                                                }
                                            }}
                                            className={`group w-full p-4 text-left flex items-start gap-3 transition cursor-pointer ${
                                                active
                                                    ? 'bg-[#EBF3FE]/80 border-l-4 border-l-[#0066FE]'
                                                    : 'hover:bg-slate-50'
                                            }`}
                                        >
                                            {customer.avatar_url ? (
                                                <img
                                                    src={customer.avatar_url}
                                                    alt={customer.name}
                                                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-[#0066FE]/10 text-[#0066FE] font-extrabold text-xs flex items-center justify-center shrink-0">
                                                    {(customer.name || 'M').charAt(0).toUpperCase()}
                                                </div>
                                            )}

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="text-xs font-extrabold text-slate-800 truncate">
                                                        {customer.name || 'Mahasiswa'}
                                                    </p>
                                                    <span className="text-[10px] text-slate-400 shrink-0">
                                                        {formatDateShort(conv.last_message_at)}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 mt-1">
                                                    <p
                                                        className={`text-[11px] truncate ${
                                                            unread > 0
                                                                ? 'font-bold text-slate-800'
                                                                : 'text-slate-500'
                                                        }`}
                                                    >
                                                        {conv.latest_message?.product
                                                            ? `[Produk] ${conv.latest_message.message}`
                                                            : conv.latest_message?.message ||
                                                              'Mulai percakapan'}
                                                    </p>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        {unread > 0 && (
                                                            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                                                                {unread}
                                                            </span>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={(e) =>
                                                                handleOpenDeleteModal(e, conv)
                                                            }
                                                            title="Hapus percakapan pelanggan ini"
                                                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Panel Kanan: Area Obrolan */}
                    <div className="lg:col-span-8 flex flex-col h-full min-h-0 overflow-hidden bg-[#F8FAFC]">
                        {!selectedConversation ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 space-y-3">
                                <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 text-[#0066FE] flex items-center justify-center shadow-2xs">
                                    <MessageCircle className="w-7 h-7" />
                                </div>
                                <div>
                                    <p className="text-sm font-extrabold text-slate-700">
                                        Pilih Percakapan Pelanggan
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Klik nama pelanggan di sebelah kiri untuk melihat dan membalas
                                        pesan.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Header Info Pelanggan + Tombol Hapus Chat */}
                                <div className="bg-white px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
                                    <div className="flex items-center gap-3 min-w-0">
                                        {selectedConversation.user?.avatar_url ? (
                                            <img
                                                src={selectedConversation.user.avatar_url}
                                                alt={selectedConversation.user.name}
                                                className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                                            />
                                        ) : (
                                            <div className="w-10 h-10 rounded-full bg-[#0066FE] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                                                {(selectedConversation.user?.name || 'M')
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <h2 className="text-sm font-extrabold text-slate-800 truncate">
                                                {selectedConversation.user?.name}
                                            </h2>
                                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                                                {selectedConversation.user?.email && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <Mail className="w-3 h-3 text-[#0066FE]" />
                                                        {selectedConversation.user.email}
                                                    </span>
                                                )}
                                                {selectedConversation.user?.phone && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <Phone className="w-3 h-3 text-[#0066FE]" />
                                                        {selectedConversation.user.phone}
                                                    </span>
                                                )}
                                                {selectedConversation.user?.institution && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <GraduationCap className="w-3 h-3 text-[#0066FE]" />
                                                        {selectedConversation.user.institution}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={(e) =>
                                            handleOpenDeleteModal(e, selectedConversation)
                                        }
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-600 text-red-600 hover:text-white text-xs font-semibold transition cursor-pointer shrink-0"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Hapus Chat</span>
                                    </button>
                                </div>

                                {/* Daftar Bubble Chat */}
                                <div
                                    ref={messagesContainerRef}
                                    className="flex-1 min-h-0 overflow-y-auto p-5 space-y-3"
                                >
                                    {loadingMessages ? (
                                        <div className="h-full flex items-center justify-center text-slate-400 gap-2 text-xs">
                                            <Loader2 className="w-5 h-5 animate-spin text-[#0066FE]" />
                                            <span>Memuat riwayat obrolan...</span>
                                        </div>
                                    ) : (
                                        messages.map((msg) => {
                                            const isAdminMsg =
                                                Number(msg.sender_id) !==
                                                Number(selectedConversation.user_id);
                                            const productImg =
                                                msg.product?.primary_image?.image_path || null;

                                            return (
                                                <div
                                                    key={msg.id}
                                                    className={`flex flex-col ${
                                                        isAdminMsg ? 'items-end' : 'items-start'
                                                    }`}
                                                >
                                                    <div
                                                        className={`max-w-[75%] rounded-2xl px-4 py-3 text-xs shadow-2xs space-y-2 ${
                                                            isAdminMsg
                                                                ? 'bg-[#0066FE] text-white rounded-br-sm'
                                                                : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm'
                                                        }`}
                                                    >
                                                        {msg.product && (
                                                            <div
                                                                className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 ${
                                                                    isAdminMsg
                                                                        ? 'bg-white/15 border-white/25'
                                                                        : 'bg-[#F5F8FC] border-slate-200'
                                                                }`}
                                                            >
                                                                <div className="flex items-center gap-2.5 min-w-0">
                                                                    <div className="w-11 h-11 rounded-lg bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden">
                                                                        {productImg ? (
                                                                            <img
                                                                                src={productImg}
                                                                                alt={
                                                                                    msg.product.name
                                                                                }
                                                                                className="w-full h-full object-contain"
                                                                            />
                                                                        ) : (
                                                                            <PackageOpen className="w-5 h-5 text-[#0066FE]" />
                                                                        )}
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0066FE] block">
                                                                            Produk Ditanyakan
                                                                        </span>
                                                                        <p className="text-xs font-extrabold text-slate-800 truncate">
                                                                            {msg.product.name}
                                                                        </p>
                                                                        <div className="flex items-center gap-2 text-[11px] mt-0.5">
                                                                            <span className="font-bold text-[#0066FE]">
                                                                                {formatRupiah(
                                                                                    msg.product
                                                                                        .price
                                                                                )}
                                                                            </span>
                                                                            <span className="text-slate-400">
                                                                                - Stok:{' '}
                                                                                {msg.product.stock}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <Link
                                                                    href={`/admin/produk/${msg.product.id}/edit`}
                                                                    title="Lihat / Edit Produk"
                                                                    className="p-1.5 rounded-lg bg-white hover:bg-[#0066FE] text-[#0066FE] hover:text-white border border-slate-200 transition shrink-0"
                                                                >
                                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                                </Link>
                                                            </div>
                                                        )}

                                                        <p className="whitespace-pre-line leading-relaxed break-words">
                                                            {msg.message}
                                                        </p>

                                                        <div
                                                            className={`flex items-center justify-end gap-1 text-[10px] ${
                                                                isAdminMsg
                                                                    ? 'text-white/75'
                                                                    : 'text-slate-400'
                                                            }`}
                                                        >
                                                            <span>
                                                                {formatTimeWIB(msg.created_at)}
                                                            </span>
                                                            {isAdminMsg && (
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
                                </div>

                                {/* Form Balas Pesan */}
                                <form
                                    onSubmit={handleSendReply}
                                    className="bg-white p-4 border-t border-slate-200 flex items-center gap-3 shrink-0"
                                >
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder={`Balas pesan ${selectedConversation.user?.name || 'pelanggan'}...`}
                                        className="flex-1 px-4 py-2.5 text-xs bg-[#F5F8FC] border border-slate-200 rounded-xl focus:outline-none focus:border-[#0066FE] focus:bg-white transition"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!replyText.trim() || sending}
                                        className="px-5 py-2.5 rounded-xl bg-[#0066FE] hover:bg-[#0055D4] disabled:bg-slate-300 text-white text-xs font-bold flex items-center gap-2 transition cursor-pointer shrink-0"
                                    >
                                        <Send className="w-4 h-4" />
                                        <span>Kirim Balasan</span>
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Konfirmasi Hapus Percakapan */}
            <ConfirmModal
                open={Boolean(deleteTarget)}
                icon={Trash2}
                title="Hapus Riwayat Chat"
                message="Semua pesan dalam percakapan dengan pelanggan ini akan dihapus secara permanen."
                itemName={deleteTarget?.user?.name || 'Pelanggan'}
                confirmText="Ya, Hapus Chat"
                processingText="Menghapus..."
                processing={deleting}
                onConfirm={executeDeleteConversation}
                onClose={() => !deleting && setDeleteTarget(null)}
            />
        </AdminLayout>
    );
}