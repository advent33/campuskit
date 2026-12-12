<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AdminSettingController extends Controller
{
    public function index()
    {
        $saved = Setting::all()->pluck('value', 'key')->toArray();

        $defaults = [
            // Group: website
            'store_name'          => 'CampusKit',
            'store_description'   => 'Toko perlengkapan kampus dengan produk berkualitas untuk mendukung aktivitas belajar kamu.',
            'store_logo'          => '',
            'website_url'         => 'https://campuskit.id',
            'contact_email'       => 'info@campuskit.id',
            'contact_phone'       => '0812 3456 7890',
            'company_address'     => 'Jl. Pendidikan No. 123, Kota Bandung, Jawa Barat',

            // Group: ecommerce
            'shipping_base_fee'   => '15000',
            'shipping_free_min'   => '250000',
            'shipping_couriers'   => 'JNE, J&T Express, SiCepat, AnterAja',
            'payment_methods'     => 'Transfer Bank, E-Wallet, Virtual Account, COD',
            'tax_enabled'         => '1',
            'tax_percentage'      => '11',
            'auto_promo_enabled'  => '1',

            // Group: security
            'two_factor_enabled'  => '0',
            'session_lifetime'    => '120',
            'max_login_attempts'  => '5',
            'ip_whitelist_enabled'=> '0',
            'ip_whitelist_list'   => '',

            // Group: integration
            'rajaongkir_active'   => '1',
            'rajaongkir_api_key'  => '',
            'rajaongkir_type'     => 'starter',
            'payment_gw_active'   => '1',
            'payment_gw_provider' => 'Midtrans',
            'payment_gw_client'   => '',
            'payment_gw_server'   => '',

            // Group: notification
            'notify_email'        => '1',
            'notify_whatsapp'     => '0',
        ];

        $settings = array_merge($defaults, $saved);

        return Inertia::render('Admin/Settings/Index', [
            'settings' => $settings,
        ]);
    }

    public function updateWebsite(Request $request)
    {
        if ($uploadError = $this->checkPhpUploadError('logo_file')) {
            return back()->withErrors(['logo_file' => $uploadError]);
        }

        $validated = $request->validate([
            'store_name'        => ['required', 'string', 'max:150'],
            'store_description' => ['nullable', 'string', 'max:500'],
            'website_url'       => ['nullable', 'string', 'max:255'],
            'contact_email'     => ['nullable', 'email', 'max:150'],
            'contact_phone'     => ['nullable', 'string', 'max:50'],
            'company_address'   => ['nullable', 'string', 'max:500'],
            'logo_file'         => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:3072'],
        ]);

        if ($request->hasFile('logo_file')) {
            $oldLogo = Setting::where('key', 'store_logo')->value('value');
            $this->deleteOldLogo($oldLogo);

            Storage::disk('public')->makeDirectory('settings');
            $stored = $request->file('logo_file')->store('settings', 'public');

            $publicStorage = public_path('storage');
            if (!file_exists($publicStorage)) {
                @symlink(storage_path('app/public'), $publicStorage);
            }

            $this->saveSetting('store_logo', '/storage/' . $stored, 'website');
        }

        $fields = [
            'store_name',
            'store_description',
            'website_url',
            'contact_email',
            'contact_phone',
            'company_address',
        ];

        foreach ($fields as $key) {
            $this->saveSetting($key, $validated[$key] ?? '', 'website');
        }

        return back()->with('success', 'Pengaturan website berhasil disimpan.');
    }

    public function updateGroup(Request $request)
    {
        $validated = $request->validate([
            'group' => ['required', 'in:website,ecommerce,security,integration,notification'],
            'items' => ['required', 'array'],
        ]);

        foreach ($validated['items'] as $key => $value) {
            $stringVal = is_bool($value) ? ($value ? '1' : '0') : (string) ($value ?? '');
            $this->saveSetting((string) $key, $stringVal, $validated['group']);
        }

        return back()->with('success', 'Pengaturan berhasil diperbarui.');
    }

    public function updatePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password'         => ['required', 'confirmed', Password::min(8)],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', 'Password akun administrator berhasil diperbarui.');
    }

    private function saveSetting(string $key, ?string $value, string $group): void
    {
        Setting::updateOrCreate(
            ['key' => $key],
            [
                'value' => $value,
                'group' => $group,
            ]
        );
    }

    private function deleteOldLogo(?string $path): void
    {
        if ($path && str_starts_with($path, '/storage/')) {
            $rel = str_replace('/storage/', '', $path);
            Storage::disk('public')->delete($rel);
        } elseif ($path && str_starts_with($path, '/uploads/')) {
            $fullPath = public_path(ltrim($path, '/'));
            if (File::exists($fullPath)) {
                File::delete($fullPath);
            }
        }
    }

    private function checkPhpUploadError(string $field): ?string
    {
        if (!isset($_FILES[$field])) {
            return null;
        }

        return match ($_FILES[$field]['error']) {
            UPLOAD_ERR_OK, UPLOAD_ERR_NO_FILE => null,
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Ukuran file logo melebihi batas maksimal server (' . ini_get('upload_max_filesize') . ').',
            default => 'Gagal mengunggah file logo.',
        };
    }
}