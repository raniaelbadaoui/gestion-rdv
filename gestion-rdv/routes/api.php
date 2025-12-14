<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\AdminController;
use Illuminate\Support\Facades\Route;

// Routes publiques
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Routes protégées
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    
    // User appointments
    Route::apiResource('appointments', AppointmentController::class);
    
    // Admin routes
    Route::prefix('admin')->middleware('isAdmin')->group(function () {
        Route::get('/appointments', [AdminController::class, 'getAllAppointments']);
        Route::put('/appointments/{id}/status', [AdminController::class, 'updateAppointmentStatus']);
        Route::get('/users', [AdminController::class, 'getAllUsers']);
        Route::get('/users/{id}/appointments', [AdminController::class, 'getUserAppointments']);
        Route::get('/stats', [AdminController::class, 'getStats']);
    });
});