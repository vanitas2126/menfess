<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\MenfessController;

// --- PUBLIC ROUTES (No Login Required) ---
Route::get('/menfesses', [MenfessController::class, 'indexPublic']);
Route::middleware(['spam.protect', 'throttle:menfess-store'])->post('/menfesses', [MenfessController::class, 'store']);

// --- AUTH ROUTES ---
Route::middleware('throttle:login')->post('/login', [AuthController::class, 'login']);

// --- ADMIN / PROTECTED ROUTES ---
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user(); // Untuk check if authorized
    });

    // Menfess Admin Management
    Route::get('/admin/menfesses', [MenfessController::class, 'indexAdmin']);
    Route::patch('/admin/menfesses/{id}/status', [MenfessController::class, 'updateStatus']);
    Route::delete('/admin/menfesses/{id}', [MenfessController::class, 'destroy']);
});
