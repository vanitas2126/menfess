<?php

namespace App\Http\Controllers;

use App\Models\Menfess;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MenfessController extends Controller
{
    // Public: Tampilkan yang hanya di approve
    public function indexPublic()
    {
        $menfesses = Menfess::where('status', 'approved')->latest()->get();
        return response()->json($menfesses);
    }

    // Public: Tambah menfess
    public function store(Request $request)
    {
        // 1. Honeypot Check
        if ($request->filled('_username_hidden')) {
            Log::warning('Honeypot filled by bot. IP: ' . $request->ip());
            return response()->json(['message' => 'Spam detected.'], 422);
        }

        // 2. Turnstile Captcha Check
        $turnstileToken = $request->input('cf-turnstile-response');
        if (!$turnstileToken) {
            return response()->json(['message' => 'Captcha wajib diisi.'], 422);
        }

        $verify = Http::asForm()->post('https://challenges.cloudflare.com/turnstile/v0/siteverify', [
            'secret' => env('TURNSTILE_SECRET_KEY', '1x0000000000000000000000000000000AA'),
            'response' => $turnstileToken,
            'remoteip' => $request->ip()
        ]);

        if (!$verify->json('success')) {
            Log::warning('Turnstile verification failed. IP: ' . $request->ip());
            return response()->json(['message' => 'Validasi captcha gagal.'], 422);
        }

        // 3. Duplicate Content Check (Same message within 5 minutes)
        $isDuplicate = Menfess::where('message', $request->message)
            ->where('created_at', '>=', now()->subMinutes(5))
            ->exists();
            
        if ($isDuplicate) {
            Log::warning('Duplicate menfess submission. IP: ' . $request->ip());
            return response()->json(['message' => 'Pesan yang sama sudah dikirim baru-baru ini.'], 422);
        }

        $validated = $request->validate([
            'from' => 'nullable|string|max:255',
            'to' => 'required|string|max:255',
            'message' => 'required|string',
            'images' => 'nullable|array|max:5', // max 5 images
            'images.*' => 'image|mimes:jpeg,png,jpg,gif|max:5120', // 5MB max each
        ]);

        $validated['status'] = 'pending'; // Default

        if ($request->hasFile('images')) {
            $paths = [];
            foreach ($request->file('images') as $file) {
                $paths[] = $file->store('menfess_images', 'public');
            }
            $validated['image_paths'] = $paths;
        }

        $menfess = Menfess::create($validated);

        return response()->json([
            'message' => 'Menfess berhasil dikirim dan menunggu persetujuan admin.',
            'data' => $menfess
        ], 201);
    }

    // Admin: Tampilkan semua menfess berbagai status
    public function indexAdmin()
    {
        $menfesses = Menfess::latest()->get();
        return response()->json($menfesses);
    }

    // Admin: Ubah status approve / reject
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected,pending'
        ]);

        $menfess = Menfess::findOrFail($id);
        $menfess->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Status berhasil diperbarui.',
            'data' => $menfess
        ]);
    }

    // Admin: Delete permanen
    public function destroy($id)
    {
        $menfess = Menfess::findOrFail($id);
        $menfess->delete();

        return response()->json(['message' => 'Menfess dihapus secara permanen.']);
    }
}
