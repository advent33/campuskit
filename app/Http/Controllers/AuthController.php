<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class AuthController extends Controller
{
    public function showLogin()
    {
        return Inertia::render('Auth/Login');
    }

    public function login(Request $request)
    {
        $loginInput = trim((string) ($request->input('login') ?? $request->input('email') ?? ''));
        $password = (string) $request->input('password', '');

        if ($loginInput === '' || $password === '') {
            return back()->withErrors([
                'login' => 'Email/username dan password wajib diisi.',
                'email' => 'Email/username dan password wajib diisi.',
            ]);
        }

        $field = filter_var($loginInput, FILTER_VALIDATE_EMAIL)
            ? 'email'
            : (Schema::hasColumn('users', 'username') ? 'username' : 'email');

        if (Auth::attempt([$field => $loginInput, 'password' => $password], $request->boolean('remember'))) {
            $request->session()->regenerate();

            if (Auth::user()->role === 'admin') {
                return redirect()->intended('/admin/dashboard');
            }

            return redirect()->intended('/');
        }

        return back()->withErrors([
            'login' => 'Email/username atau password salah.',
            'email' => 'Email/username atau password salah.',
        ])->onlyInput('login', 'email');
    }

    public function showAdminLogin()
    {
        return Inertia::render('Auth/AdminLogin');
    }

    public function adminLogin(Request $request)
    {
        $loginInput = trim((string) ($request->input('login') ?? $request->input('email') ?? ''));
        $password = (string) $request->input('password', '');

        $field = filter_var($loginInput, FILTER_VALIDATE_EMAIL)
            ? 'email'
            : (Schema::hasColumn('users', 'username') ? 'username' : 'email');

        if (Auth::attempt([$field => $loginInput, 'password' => $password], $request->boolean('remember'))) {
            if (Auth::user()->role !== 'admin') {
                Auth::logout();
                return back()->withErrors([
                    'login' => 'Akun ini bukan akun administrator.',
                ])->onlyInput('login');
            }

            $request->session()->regenerate();

            return redirect()->intended('/admin/dashboard');
        }

        return back()->withErrors([
            'login' => 'Email admin atau password salah.',
        ])->onlyInput('login');
    }

    public function showRegister()
    {
        return Inertia::render('Auth/Register');
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'customer',
        ]);

        Auth::login($user);

        return redirect('/')->with('success', 'Pendaftaran berhasil! Selamat datang di CampusKit.');
    }

    public function logout(Request $request)
    {
        $wasAdmin = Auth::user()?->role === 'admin';

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect($wasAdmin ? '/admin/login' : '/')
            ->with('success', 'Kamu telah keluar dari akun.');
    }
}