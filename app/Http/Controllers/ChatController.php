<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $conversation = Conversation::firstOrCreate(
            ['user_id' => $user->id],
            ['last_message_at' => now()]
        );

        // Tandai balasan admin sebagai sudah dibaca
        Message::where('conversation_id', $conversation->id)
            ->where('sender_id', '!=', $user->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        $messages = Message::with([
            'sender:id,name,role,avatar',
            'product' => function ($q) {
                $q->select('id', 'name', 'slug', 'price', 'condition')
                    ->with('primaryImage');
            },
        ])
            ->where('conversation_id', $conversation->id)
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json([
            'conversation' => $conversation,
            'messages' => $messages,
            'unreadCount' => 0,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'max:2000'],
            'product_id' => ['nullable', 'integer', 'exists:products,id'],
        ]);

        $user = $request->user();

        $conversation = Conversation::firstOrCreate(
            ['user_id' => $user->id],
            ['last_message_at' => now()]
        );

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $user->id,
            'product_id' => $validated['product_id'] ?? null,
            'message' => trim($validated['message']),
            'is_read' => false,
        ]);

        $conversation->update([
            'last_message_at' => now(),
        ]);

        $message->load([
            'sender:id,name,role,avatar',
            'product' => function ($q) {
                $q->select('id', 'name', 'slug', 'price', 'condition')
                    ->with('primaryImage');
            },
        ]);

        return response()->json([
            'message' => $message,
        ]);
    }

    public function unreadCount(Request $request)
    {
        $user = $request->user();
        $conversation = Conversation::where('user_id', $user->id)->first();

        $unreadCount = $conversation
            ? Message::where('conversation_id', $conversation->id)
                ->where('sender_id', '!=', $user->id)
                ->where('is_read', false)
                ->count()
            : 0;

        return response()->json([
            'unreadCount' => $unreadCount,
        ]);
    }
}