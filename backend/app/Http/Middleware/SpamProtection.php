<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class SpamProtection
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $ip = $request->ip();
        
        // Check if IP is already blocked
        if (Cache::has('blocked_' . $ip)) {
            return response()->json([
                'message' => 'Terlalu banyak permintaan. IP Anda diblokir sementara karena aktivitas mencurigakan.',
                'errors' => ['spam' => ['IP Anda diblokir selama 15 menit.']]
            ], 429);
        }

        // Anomaly detection: 10 requests in 5 seconds
        $key = 'spam_detect_' . $ip;
        $hits = Cache::increment($key);
        
        if ($hits === 1) {
            // Store the first hit for 5 seconds
            Cache::put($key, 1, 5); 
        }

        if ($hits > 10) {
            // Block this IP for 15 minutes
            Cache::put('blocked_' . $ip, true, now()->addMinutes(15));
            Log::warning('IP Blocked due to anomaly (Spam bot detected): ' . $ip);
            
            return response()->json([
                'message' => 'Terlalu banyak permintaan. Aktivitas mencurigakan terdeteksi.',
                'errors' => ['spam' => ['IP Anda diblokir selama 15 menit.']]
            ], 429);
        }

        return $next($request);
    }
}
