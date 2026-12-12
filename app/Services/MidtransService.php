<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class MidtransService
{
    protected string $serverKey;
    protected bool $isProduction;
    protected string $snapBaseUrl;
    protected string $apiBaseUrl;

    public function __construct()
    {
        $this->serverKey = (string) config('services.midtrans.server_key');
        $this->isProduction = (bool) config('services.midtrans.is_production', false);

        $this->snapBaseUrl = $this->isProduction
            ? 'https://app.midtrans.com/snap/v1'
            : 'https://app.sandbox.midtrans.com/snap/v1';

        $this->apiBaseUrl = $this->isProduction
            ? 'https://api.midtrans.com/v2'
            : 'https://api.sandbox.midtrans.com/v2';
    }

    protected function client()
    {
        return Http::withBasicAuth($this->serverKey, '')
            ->acceptJson()
            ->connectTimeout(15)
            ->timeout(30)
            ->withOptions([
                'force_ip_resolve' => 'v4',
            ]);
    }

    public function createSnapToken(Order $order): array
    {
        $order->loadMissing(['items', 'user']);

        $midtransOrderId = $order->order_number . '-' . strtoupper(Str::random(4));
        $itemDetails = [];

        foreach ($order->items as $item) {
            $itemDetails[] = [
                'id' => 'PROD-' . $item->product_id,
                'price' => (int) round($item->price),
                'quantity' => (int) $item->quantity,
                'name' => Str::limit($item->product_name, 50, ''),
            ];
        }

        if ((float) $order->shipping_cost > 0) {
            $itemDetails[] = [
                'id' => 'SHIPPING',
                'price' => (int) round($order->shipping_cost),
                'quantity' => 1,
                'name' => 'Biaya Pengiriman (' . strtoupper($order->shipping_method) . ')',
            ];
        }

        if ((float) $order->discount_amount > 0) {
            $itemDetails[] = [
                'id' => 'DISCOUNT',
                'price' => -1 * (int) round($order->discount_amount),
                'quantity' => 1,
                'name' => 'Diskon Voucher',
            ];
        }

        $grossAmount = (int) round($order->total_amount);

        $calculatedTotal = collect($itemDetails)->sum(fn ($i) => $i['price'] * $i['quantity']);
        if ($calculatedTotal !== $grossAmount) {
            $itemDetails = [[
                'id' => $order->order_number,
                'price' => $grossAmount,
                'quantity' => 1,
                'name' => 'Pembayaran Pesanan ' . $order->order_number,
            ]];
        }

        $payload = [
            'transaction_details' => [
                'order_id' => $midtransOrderId,
                'gross_amount' => $grossAmount,
            ],
            'item_details' => $itemDetails,
            'customer_details' => [
                'first_name' => $order->recipient_name,
                'email' => $order->recipient_email ?? $order->user?->email ?? 'customer@campuskit.id',
                'phone' => $order->recipient_phone,
            ],
            'callbacks' => [
                'finish' => url("/pembayaran/{$order->order_number}"),
            ],
        ];

        $response = $this->client()->post("{$this->snapBaseUrl}/transactions", $payload);

        if (!$response->successful()) {
            throw new \RuntimeException('Gagal membuat transaksi Midtrans: ' . $response->body());
        }

        return [
            'midtrans_order_id' => $midtransOrderId,
            'snap_token' => $response->json('token'),
            'redirect_url' => $response->json('redirect_url'),
        ];
    }

    public function getTransactionStatus(string $midtransOrderId): ?array
    {
        try {
            $response = $this->client()->get("{$this->apiBaseUrl}/{$midtransOrderId}/status");

            return $response->successful() ? $response->json() : null;
        } catch (\Throwable $e) {
            Log::warning("Midtrans status check timeout/error ({$midtransOrderId}): " . $e->getMessage());
            return null;
        }
    }

    public function isValidSignature(array $payload): bool
    {
        $orderId = $payload['order_id'] ?? '';
        $statusCode = $payload['status_code'] ?? '';
        $grossAmount = $payload['gross_amount'] ?? '';
        $signatureKey = $payload['signature_key'] ?? '';

        $expected = hash('sha512', $orderId . $statusCode . $grossAmount . $this->serverKey);

        return hash_equals($expected, $signatureKey);
    }
}