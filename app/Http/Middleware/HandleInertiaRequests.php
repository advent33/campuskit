<?php

namespace App\Http\Middleware;

use App\Models\Category;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $hasChatTables = Schema::hasTable('conversations') && Schema::hasTable('messages');

        $unreadChatCount = 0;
        if ($user && !$user->isAdmin() && $hasChatTables) {
            $conversation = Conversation::where('user_id', $user->id)->first();
            if ($conversation) {
                $unreadChatCount = Message::where('conversation_id', $conversation->id)
                    ->where('sender_id', '!=', $user->id)
                    ->where('is_read', false)
                    ->count();
            }
        }

        $adminBadges = [];
        if ($user && $user->isAdmin()) {
            $adminBadges['orders'] = Schema::hasTable('orders')
                ? Order::whereIn('status', ['menunggu_pembayaran', 'diproses'])->count()
                : 0;
            $adminBadges['payments'] = Schema::hasTable('payments')
                ? Payment::where('status', 'menunggu_verifikasi')->count()
                : 0;
            $adminBadges['chats'] = $hasChatTables
                ? Message::join('conversations', 'messages.conversation_id', '=', 'conversations.id')
                    ->whereColumn('messages.sender_id', 'conversations.user_id')
                    ->where('messages.is_read', false)
                    ->count()
                : 0;
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
                'cartCount' => $user ? $user->carts()->count() : 0,
                'orderCount' => $user ? Order::where('user_id', $user->id)->count() : 0,
                'wishlistCount' => $user ? $user->wishlists()->count() : 0,
                'wishlistIds' => $user
                    ? $user->wishlists()->pluck('product_id')->map(fn ($id) => (int) $id)->toArray()
                    : [],
                'unreadNotifCount' => $user ? $user->notifications()->where('is_read', false)->count() : 0,
                'unreadChatCount' => $unreadChatCount,
            ],
            'adminBadges' => $adminBadges,
            'globalCategories' => Schema::hasTable('categories')
                ? Category::where('status', 'aktif')->get(['id', 'name', 'slug', 'icon'])
                : [],
            'storeSettings' => Schema::hasTable('settings')
                ? Setting::pluck('value', 'key')->toArray()
                : [],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}