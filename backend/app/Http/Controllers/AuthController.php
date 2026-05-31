<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        \Illuminate\Support\Facades\Log::info('Login Attempt Headers', [
            'referer' => $request->headers->get('referer'),
            'origin' => $request->headers->get('origin'),
            'sanctum_stateful' => config('sanctum.stateful'),
            'from_frontend' => \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::fromFrontend($request),
        ]);

        if (Auth::attempt($request->only('email', 'password'))) {
            // Wajib regenerate session saat login menggunakan cookie-based session
            $request->session()->regenerate();
            return response()->json(['message' => 'Login berhasil!', 'user' => Auth::user()]);
        }

        throw ValidationException::withMessages([
            'email' => ['Kredensial yang diberikan salah.'],
        ]);
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Berhasil logout.']);
    }
}
