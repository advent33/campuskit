<?php

use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->validateCsrfTokens(except: [
            'midtrans/callback',
        ]);

        $middleware->alias([
            'admin' => EnsureUserIsAdmin::class,
        ]);

        // Simpan halaman terakhir saat guest mengakses halaman/aksi wajib login
        $middleware->redirectGuestsTo(function (Request $request) {
            if ($request->is('admin') || $request->is('admin/*')) {
                return route('admin.login');
            }

            if ($request->isMethod('GET') && ! $request->expectsJson()) {
                $request->session()->put('url.intended', $request->fullUrl());
            } else {
                $referer = $request->headers->get('referer');
                if ($referer && str_starts_with($referer, $request->getSchemeAndHttpHost())) {
                    $path = parse_url($referer, PHP_URL_PATH) ?? '/';
                    if (! in_array($path, ['/login', '/register', '/forgot-password', '/reset-password'], true)) {
                        $request->session()->put('url.intended', $referer);
                    }
                }
            }

            return route('login');
        });

        $middleware->redirectUsersTo(fn () => auth()->user()?->isAdmin()
            ? route('admin.dashboard')
            : route('home')
        );
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();