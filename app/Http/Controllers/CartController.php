<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Models\Promo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class CartController extends Controller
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

    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $cartItems = Cart::with(['product.primaryImage'])
            ->where('user_id', $userId)
            ->latest()
            ->get();

        $usedPromoIds = $this->getUsedPromoIds($userId);

        $availablePromos = $this->activePromoQuery()
            ->latest()
            ->get()
            ->filter(function ($promo) {
                return is_null($promo->quota) || $promo->used_count < $promo->quota;
            })
            ->values();

        $appliedPromo = null;
        if ($request->session()->has('applied_promo_code')) {
            $candidate = $this->activePromoQuery()
                ->where('code', $request->session()->get('applied_promo_code'))
                ->first();

            if ($candidate && !in_array($candidate->id, $usedPromoIds)) {
                $appliedPromo = $candidate;
            } else {
                $request->session()->forget('applied_promo_code');
            }
        }

        return Inertia::render('Cart', [
            'cartItems' => $cartItems,
            'availablePromos' => $availablePromos,
            'appliedPromo' => $appliedPromo,
            'usedPromoIds' => $usedPromoIds,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'variant' => ['nullable', 'string', 'max:100'],
            'quantity' => ['nullable', 'integer', 'min:1'],
            'buy_now' => ['nullable', 'boolean'],
        ]);

        $userId = $request->user()->id;
        $product = Product::findOrFail($validated['product_id']);
        $qty = $validated['quantity'] ?? 1;
        $variant = $validated['variant'] ?? null;
        $isBuyNow = !empty($validated['buy_now']);

        if (!is_null($product->stock) && $product->stock < $qty) {
            return back()->with('error', 'Stok produk tidak mencukupi.');
        }

        $maxStock = !is_null($product->stock) ? (int) $product->stock : 99;

        // Jika Beli Sekarang, hanya produk ini yang dipilih untuk checkout
        if ($isBuyNow) {
            Cart::where('user_id', $userId)->update(['is_selected' => false]);
        }

        $existingQuery = Cart::where('user_id', $userId)
            ->where('product_id', $product->id);

        if (is_null($variant)) {
            $existingQuery->whereNull('variant');
        } else {
            $existingQuery->where('variant', $variant);
        }

        $existing = $existingQuery->first();

        if ($existing) {
            $existing->update([
                'quantity' => $isBuyNow
                    ? min($maxStock, $qty)
                    : min($maxStock, $existing->quantity + $qty),
                'is_selected' => true,
            ]);
        } else {
            Cart::create([
                'user_id' => $userId,
                'product_id' => $product->id,
                'variant' => $variant,
                'quantity' => min($maxStock, $qty),
                'is_selected' => true,
            ]);
        }

        if ($isBuyNow) {
            return redirect('/checkout');
        }

        return back()->with('success', 'Produk berhasil ditambahkan ke keranjang!');
    }

    public function toggleAll(Request $request)
    {
        $request->validate([
            'is_selected' => ['required', 'boolean'],
        ]);

        Cart::where('user_id', $request->user()->id)
            ->update(['is_selected' => $request->boolean('is_selected')]);

        return back();
    }

    public function update(Request $request, $id)
    {
        $cartItem = Cart::with('product')
            ->where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        if ($request->has('is_selected')) {
            $cartItem->update(['is_selected' => $request->boolean('is_selected')]);
        }

        if ($request->has('quantity')) {
            $maxStock = $cartItem->product && !is_null($cartItem->product->stock)
                ? (int) $cartItem->product->stock
                : 99;
            $qty = max(1, min($maxStock, (int) $request->input('quantity')));
            $cartItem->update(['quantity' => $qty]);
        }

        return back();
    }

    public function destroy(Request $request, $id)
    {
        Cart::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->delete();

        return back()->with('success', 'Produk dihapus dari keranjang.');
    }

    public function applyPromo(Request $request)
    {
        $request->validate([
            'code' => ['required', 'string'],
        ]);

        $userId = $request->user()->id;
        $code = strtoupper(trim($request->input('code')));
        $promo = $this->activePromoQuery()->where('code', $code)->first();

        if (!$promo) {
            return back()->with('error', 'Kode voucher tidak valid atau sudah tidak aktif.');
        }

        if (!is_null($promo->quota) && $promo->used_count >= $promo->quota) {
            return back()->with('error', 'Kuota penggunaan voucher ini sudah habis.');
        }

        $alreadyUsed = Order::where('user_id', $userId)
            ->where('promo_id', $promo->id)
            ->where('status', '!=', 'dibatalkan')
            ->exists();

        if ($alreadyUsed) {
            return back()->with('error', "Voucher {$promo->code} sudah pernah kamu gunakan sebelumnya.");
        }

        $selectedSubtotal = Cart::with('product')
            ->where('user_id', $userId)
            ->where('is_selected', true)
            ->get()
            ->sum(fn ($item) => ($item->product->price ?? 0) * $item->quantity);

        if ($selectedSubtotal < (float) $promo->min_purchase) {
            $minFormatted = 'Rp ' . number_format((float) $promo->min_purchase, 0, ',', '.');
            return back()->with('error', "Minimal belanja untuk voucher {$promo->code} adalah {$minFormatted}.");
        }

        $request->session()->put('applied_promo_code', $promo->code);

        return back()->with('success', "Voucher {$promo->code} berhasil diterapkan!");
    }

    public function removePromo(Request $request)
    {
        $request->session()->forget('applied_promo_code');

        return back()->with('success', 'Voucher dilepas.');
    }
}