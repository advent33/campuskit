<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminChatController extends Controller
{
    private function getConversationList()
    {
        return Conversation::with([
            'user:id,name,email,phone,institution,avatar',
            'latestMessage' => function ($q) {
                $q->with('product:id,name,slug');
            },
        ])
            ->withCount([
                'messages as unread_count' => function ($q) {
                    $q->whereColumn('messages.sender_id', 'conversations.user_id')
                        ->where('messages.is_read', false);
                },
            ])
            ->whereHas('messages')
            ->orderByDesc('last_message_at')
            ->orderByDesc('updated_at')
            ->get();
    }

    public function index(Request $request)
    {
        $conversations = $this->getConversationList();
        $selectedConversationId = $request->integer('conversation_id') ?: null;

        $initialMessages = [];
        if ($selectedConversationId) {
            $selected = Conversation::find($selectedConversationId);
            if ($selected) {
                Message::where('conversation_id', $selected->id)
                    ->where('sender_id', $selected->user_id)
                    ->where('is_read', false)
                    ->update(['is_read' => true]);

                $initialMessages = Message::with([
                    'sender:id,name,role,avatar',
                    'product' => function ($q) {
                        $q->select('id', 'name', 'slug', 'price', 'stock', 'condition')
                            ->with('primaryImage');
                    },
                ])
                    ->where('conversation_id', $selected->id)
                    ->orderBy('created_at', 'asc')
                    ->get();

                $conversations = $this->getConversationList();
            }
        }

        return Inertia::render('Admin/Chat/Index', [
            'conversations' => $conversations,
            'initialSelectedId' => $selectedConversationId,
            'initialMessages' => $initialMessages,
        ]);
    }

    public function conversations()
    {
        $conversations = $this->getConversationList();
        $totalUnread = $conversations->sum('unread_count');

        return response()->json([
            'conversations' => $conversations,
            'totalUnread' => $totalUnread,
        ]);
    }

    public function messages(Conversation $conversation)
    {
        // Tandai pesan dari pelanggan sebagai sudah dibaca admin
        Message::where('conversation_id', $conversation->id)
            ->where('sender_id', $conversation->user_id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        $conversation->load('user:id,name,email,phone,institution,avatar');

        $messages = Message::with([
            'sender:id,name,role,avatar',
            'product' => function ($q) {
                $q->select('id', 'name', 'slug', 'price', 'stock', 'condition')
                    ->with('primaryImage');
            },
        ])
            ->where('conversation_id', $conversation->id)
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json([
            'conversation' => $conversation,
            'messages' => $messages,
        ]);
    }

    public function reply(Request $request, Conversation $conversation)
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $admin = $request->user();

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $admin->id,
            'product_id' => null,
            'message' => trim($validated['message']),
            'is_read' => false,
        ]);

        $conversation->update([
            'last_message_at' => now(),
        ]);

        $message->load([
            'sender:id,name,role,avatar',
            'product' => function ($q) {
                $q->select('id', 'name', 'slug', 'price', 'stock', 'condition')
                    ->with('primaryImage');
            },
        ]);

        return response()->json([
            'message' => $message,
        ]);
    }

    public function destroy(Conversation $conversation)
    {
        $conversation->messages()->delete();
        $conversation->delete();

        return response()->json([
            'success' => true,
            'message' => 'Riwayat percakapan pelanggan berhasil dihapus.',
        ]);
    }
}