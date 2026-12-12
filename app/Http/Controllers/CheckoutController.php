<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Notification;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Promo;
use App\Models\UserAddress;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CheckoutController extends Controller
{
    private function activePromoQuery()
    {
        $query = Promo::query();

        if (Schema::hasColumn('promos', 'status')) {
            $query->where('status', 'aktif');
        } elseif (Schema::hasColumn('promos', 'is_active')) {
            $query->where('is_active', true);
        }

        $query->where(function ($q) {
            $q->whereNull('start_date')->orWhere('start_date', '<=', now());
        })->where(function ($q) {
            $q->whereNull('end_date')->orWhere('end_date', '>=', now());
        });

        return $query;
    }

    private function findActivePromo(?string $code, int $userId)
    {
        if (!$code) {
            return null;
        }

        $promo = $this->activePromoQuery()->where('code', $code)->first();
        if (!$promo) {
            return null;
        }

        if (!is_null($promo->quota) && $promo->used_count >= $promo->quota) {
            return null;
        }

        $alreadyUsed = Order::where('user_id', $userId)
            ->where('promo_id', $promo->id)
            ->where('status', '!=', 'dibatalkan')
            ->exists();

        return $alreadyUsed ? null : $promo;
    }

    private function getUsedPromoIds(int $userId): array
    {
        return Order::where('user_id', $userId)
            ->whereNotNull('promo_id')
            ->where('status', '!=', 'dibatalkan')
            ->pluck('promo_id')
            ->unique()
            ->values()
            ->toArray();
    }

    private function getDefaultColumn(): ?string
    {
        if (Schema::hasColumn('user_addresses', 'is_default')) {
            return 'is_default';
        }
        if (Schema::hasColumn('user_addresses', 'is_primary')) {
            return 'is_primary';
        }
        return null;
    }

    public function index(Request $request)
    {
        $user = $request->user();

        $selectedItems = Cart::with(['product.primaryImage'])
            ->where('user_id', $user->id)
            ->where('is_selected', true)
            ->get();

        if ($selectedItems->isEmpty()) {
            return redirect('/keranjang')->with('error', 'Pilih minimal 1 produk di keranjang terlebih dahulu.');
        }

        $defaultCol = $this->getDefaultColumn();
        $addresses = UserAddress::where('user_id', $user->id)
            ->when($defaultCol, fn ($q) => $q->orderByDesc($defaultCol))
            ->latest()
            ->get()
            ->map(function ($addr) use ($defaultCol) {
                $addr->is_default = $defaultCol ? (bool) $addr->{$defaultCol} : false;
                $addr->address_line = $addr->address ?? $addr->address_line ?? '';
                return $addr;
            });

        $usedPromoIds = $this->getUsedPromoIds($user->id);

        $availablePromos = $this->activePromoQuery()
            ->latest()
            ->get()
            ->filter(function ($promo) {
                return is_null($promo->quota) || $promo->used_count < $promo->quota;
            })
            ->values();

        $appliedPromo = $this->findActivePromo(
            $request->session()->get('applied_promo_code'),
            $user->id
        );

        if (!$appliedPromo && $request->session()->has('applied_promo_code')) {
            $request->session()->forget('applied_promo_code');
        }

        return Inertia::render('Checkout', [
            'checkoutItems' => $selectedItems,
            'addresses' => $addresses,
            'availablePromos' => $availablePromos,
            'appliedPromo' => $appliedPromo,
            'usedPromoIds' => $usedPromoIds,
        ]);
    }

    public function store(Request $request, MidtransService $midtrans)
    {
        $validated = $request->validate([
            'address_id' => ['required', 'exists:user_addresses,id'],
            'shipping_method' => ['required', 'in:reguler,express'],
            'payment_method' => ['nullable', 'in:transfer_bank,qris,e_wallet,midtrans'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $user = $request->user();
        $address = UserAddress::where('user_id', $user->id)
            ->where('id', $validated['address_id'])
            ->firstOrFail();

        $selectedItems = Cart::with('product')
            ->where('user_id', $user->id)
            ->where('is_selected', true)
            ->get();

        if ($selectedItems->isEmpty()) {
            return redirect('/keranjang')->with('error', 'Tidak ada produk yang dipilih.');
        }

        $subtotal = $selectedItems->sum(function ($item) {
            return ($item->product->price ?? 0) * $item->quantity;
        });

        if ($validated['shipping_method'] === 'express') {
            $shippingCost = 35000;
        } else {
            $shippingCost = $subtotal >= 250000 ? 0 : 15000;
        }

        $discountAmount = 0;
        $appliedPromoId = null;
        $promoCode = $request->session()->get('applied_promo_code');
        $promo = $this->findActivePromo($promoCode, $user->id);

        if ($promo && $subtotal >= (float) $promo->min_purchase) {
            $appliedPromoId = $promo->id;

            if ($promo->type === 'gratis_ongkir' || $promo->discount_type === 'free_shipping') {
                $shippingCost = 0;
            } elseif (in_array($promo->discount_type, ['fixed', 'nominal'])) {
                $discountAmount = (float) $promo->discount_value;
            } else {
                $discountAmount = ($subtotal * (float) $promo->discount_value) / 100;
                if ($promo->max_discount) {
                    $discountAmount = min($discountAmount, (float) $promo->max_discount);
                }
            }
        }

        $totalAmount = max(0, $subtotal - $discountAmount + $shippingCost);
        $orderNumber = 'CK-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5));

        $order = DB::transaction(function () use (
            $user,
            $address,
            $selectedItems,
            $validated,
            $subtotal,
            $discountAmount,
            $shippingCost,
            $totalAmount,
            $orderNumber,
            $promo,
            $appliedPromoId
        ) {
            $streetAddress = $address->address ?? $address->address_line ?? '';
            $formattedAddress = sprintf(
                '%s (%s) — %s, %s, %s %s',
                $address->recipient_name,
                $address->phone,
                $streetAddress,
                $address->district ?? '',
                $address->city,
                $address->postal_code
            );

            $order = Order::create([
                'user_id' => $user->id,
                'promo_id' => $appliedPromoId,
                'order_number' => $orderNumber,
                'status' => 'belum_dibayar',
                'recipient_name' => $address->recipient_name,
                'recipient_email' => $user->email,
                'recipient_phone' => $address->phone,
                'shipping_address' => $formattedAddress,
                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'shipping_cost' => $shippingCost,
                'total_amount' => $totalAmount,
                'shipping_method' => $validated['shipping_method'],
                'notes' => $validated['notes'] ?? null,
            ]);

            Payment::create([
                'order_id' => $order->id,
                'transaction_number' => 'TRX-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                'payment_method' => $validated['payment_method'] ?? 'midtrans',
                'payment_channel' => 'Midtrans Snap',
                'amount' => $totalAmount,
                'status' => 'pending',
            ]);

            if ($promo && $appliedPromoId) {
                $promo->increment('used_count');
            }

            foreach ($selectedItems as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product->name,
                    'product_condition' => $item->product->condition ?? 'baru',
                    'variant' => $item->variant,
                    'price' => $item->product->price,
                    'quantity' => $item->quantity,
                    'subtotal' => $item->product->price * $item->quantity,
                ]);

                if ($item->product->stock >= $item->quantity) {
                    $item->product->decrement('stock', $item->quantity);
                }
            }

            Cart::whereIn('id', $selectedItems->pluck('id'))->delete();

            Notification::create([
                'user_id' => $user->id,
                'title' => 'Pesanan Berhasil Dibuat',
                'message' => "Pesanan {$orderNumber} menunggu pembayaran sebesar Rp " . number_format($totalAmount, 0, ',', '.'),
                'type' => 'pesanan',
                'is_read' => false,
            ]);

            return $order;
        });

        // Generate Midtrans Snap Token langsung setelah pesanan terbuat
        try {
            $snap = $midtrans->createSnapToken($order);
            $order->payment()->update([
                'midtrans_order_id' => $snap['midtrans_order_id'],
                'snap_token' => $snap['snap_token'],
            ]);
        } catch (\Throwable $e) {
            Log::error('Midtrans Snap Token Error: ' . $e->getMessage());
        }

        $request->session()->forget('applied_promo_code');

        return redirect("/pembayaran/{$order->order_number}?autopay=1")
            ->with('success', 'Pesanan berhasil dibuat! Silakan selesaikan pembayaran melalui Midtrans.');
    }

    public function payment(Request $request, $orderNumber, MidtransService $midtrans)
    {
        $order = Order::with(['items.product.primaryImage', 'payment'])
            ->where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $isUnpaid = in_array($order->status, ['belum_dibayar', 'menunggu_pembayaran']);

        // Pastikan record payment & snap_token selalu tersedia untuk order yang belum dibayar
        if ($isUnpaid) {
            $payment = $order->payment ?? Payment::create([
                'order_id' => $order->id,
                'transaction_number' => 'TRX-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                'payment_method' => 'midtrans',
                'payment_channel' => 'Midtrans Snap',
                'amount' => $order->total_amount,
                'status' => 'pending',
            ]);

            if (empty($payment->snap_token)) {
                try {
                    $snap = $midtrans->createSnapToken($order);
                    $payment->update([
                        'midtrans_order_id' => $snap['midtrans_order_id'],
                        'snap_token' => $snap['snap_token'],
                    ]);
                    $order->load('payment');
                } catch (\Throwable $e) {
                    Log::error('Midtrans Snap Token Retry Error: ' . $e->getMessage());
                }
            }
        }

        return Inertia::render('Payment', [
            'order' => $order,
            'midtransClientKey' => config('services.midtrans.client_key'),
            'midtransIsProduction' => (bool) config('services.midtrans.is_production', false),
            'autoOpenSnap' => $request->boolean('autopay'),
        ]);
    }

    /**
     * Dipanggil frontend setelah popup Midtrans selesai (onSuccess / onPending)
     * untuk memverifikasi status langsung ke server Midtrans.
     */
    public function syncMidtransStatus(Request $request, $orderNumber, MidtransService $midtrans)
    {
        $order = Order::with('payment')
            ->where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $midtransOrderId = $request->input('order_id') ?? $order->payment?->midtrans_order_id;
        $statusData = $midtransOrderId ? $midtrans->getTransactionStatus($midtransOrderId) : null;

        if ($statusData) {
            $this->applyMidtransStatus($order, $statusData);
        } elseif ($request->filled('transaction_status')) {
            // Fallback jika koneksi server-to-server ke Midtrans lambat/timeout
            $this->applyMidtransStatus($order, [
                'transaction_status' => $request->input('transaction_status'),
                'fraud_status' => 'accept',
                'payment_type' => $request->input('payment_type', 'midtrans'),
            ]);
        }

        return redirect()->route('payment.show', $order->order_number);
    }

    /**
     * Webhook Notification dari server Midtrans (asynchronous)
     */
    public function handleMidtransWebhook(Request $request, MidtransService $midtrans)
    {
        $payload = $request->all();

        if (!$midtrans->isValidSignature($payload)) {
            return response()->json(['message' => 'Invalid signature'], 403);
        }

        $midtransOrderId = $payload['order_id'] ?? null;
        if (!$midtransOrderId) {
            return response()->json(['message' => 'Missing order_id'], 400);
        }

        $payment = Payment::with('order')->where('midtrans_order_id', $midtransOrderId)->first();
        if (!$payment || !$payment->order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        $this->applyMidtransStatus($payment->order, $payload);

        return response()->json(['message' => 'OK']);
    }

    private function applyMidtransStatus(Order $order, array $data): void
    {
        $transactionStatus = $data['transaction_status'] ?? '';
        $fraudStatus = $data['fraud_status'] ?? 'accept';
        $paymentType = $data['payment_type'] ?? null;

        $channel = strtoupper(str_replace('_', ' ', (string) $paymentType));
        $vaNumber = null;

        if (!empty($data['va_numbers'][0])) {
            $channel = strtoupper($data['va_numbers'][0]['bank'] ?? 'VA');
            $vaNumber = $data['va_numbers'][0]['va_number'] ?? null;
        } elseif (!empty($data['permata_va_number'])) {
            $channel = 'PERMATA VA';
            $vaNumber = $data['permata_va_number'];
        }

        $isPaid = ($transactionStatus === 'capture' && $fraudStatus === 'accept')
            || $transactionStatus === 'settlement';

        $isCancelled = in_array($transactionStatus, ['cancel', 'deny', 'expire']);

        if ($isPaid && in_array($order->status, ['belum_dibayar', 'menunggu_pembayaran'])) {
            $orderUpdate = ['status' => 'diproses'];
            if (Schema::hasColumn('orders', 'paid_at')) {
                $orderUpdate['paid_at'] = now();
            }
            $order->update($orderUpdate);

            if ($order->payment) {
                $order->payment->update([
                    'payment_channel' => $channel ?: 'Midtrans',
                    'payment_type' => $paymentType,
                    'virtual_account_number' => $vaNumber,
                    'status' => 'terverifikasi',
                    'paid_at' => now(),
                    'verified_at' => now(),
                ]);
            }

            Notification::create([
                'user_id' => $order->user_id,
                'title' => 'Pembayaran Berhasil',
                'message' => "Pembayaran pesanan {$order->order_number} via {$channel} berhasil diterima dan sedang diproses.",
                'type' => 'pembayaran',
                'is_read' => false,
            ]);
        } elseif ($transactionStatus === 'pending') {
            if ($order->payment) {
                $order->payment->update([
                    'payment_channel' => $channel ?: 'Midtrans',
                    'payment_type' => $paymentType,
                    'virtual_account_number' => $vaNumber,
                    'status' => 'pending',
                ]);
            }
        } elseif ($isCancelled && in_array($order->status, ['belum_dibayar', 'menunggu_pembayaran'])) {
            $order->update(['status' => 'dibatalkan']);
            if ($order->payment) {
                $order->payment->update(['status' => 'gagal']);
            }
        }
    }

    public function confirmPayment(Request $request, $orderNumber)
    {
        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if (in_array($order->status, ['belum_dibayar', 'menunggu_pembayaran'])) {
            $orderUpdateData = ['status' => 'diproses'];
            if (Schema::hasColumn('orders', 'paid_at')) {
                $orderUpdateData['paid_at'] = now();
            }
            $order->update($orderUpdateData);

            if ($order->payment) {
                $order->payment->update([
                    'status' => 'menunggu_verifikasi',
                    'paid_at' => now(),
                ]);
            }

            Notification::create([
                'user_id' => $request->user()->id,
                'title' => 'Pembayaran Dikonfirmasi',
                'message' => "Pembayaran untuk pesanan {$order->order_number} telah diterima dan sedang diproses.",
                'type' => 'pembayaran',
                'is_read' => false,
            ]);
        }

        return redirect()
            ->route('payment.show', $order->order_number)
            ->with('success', "Pembayaran pesanan {$order->order_number} berhasil dikonfirmasi!");
    }
}