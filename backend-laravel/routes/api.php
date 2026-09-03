<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\NotificationController;

/*
|--------------------------------------------------------------------------
| API Routes - TaskFlow
|--------------------------------------------------------------------------
*/

// Health check - public
Route::get('/health', function () {
    return response()->json([
        'status'  => 'OK',
        'message' => 'TaskFlow Laravel API is running!',
        'time'    => now()
    ]);
});

// ── Auth routes (public) ─────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login',    [AuthController::class, 'login']);
});

// ── Protected routes (require JWT token) ────────────────────
Route::middleware('auth:api')->group(function () {

    // Auth
    Route::get('/auth/me',     [AuthController::class, 'me']);
    Route::post('/auth/logout',[AuthController::class, 'logout']);

    // Projects - full CRUD
    Route::apiResource('projects', ProjectController::class);

    // Tasks
    Route::get('/tasks/stats',          [TaskController::class, 'stats']);
    Route::patch('/tasks/{id}/status',  [TaskController::class, 'updateStatus']);
    Route::apiResource('tasks', TaskController::class);

    // Notifications
    Route::get('/notifications',                    [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count',       [NotificationController::class, 'unreadCount']);
    Route::patch('/notifications/read-all',         [NotificationController::class, 'markAllRead']);
    Route::patch('/notifications/{id}/read',        [NotificationController::class, 'markRead']);
    Route::delete('/notifications/{id}',            [NotificationController::class, 'destroy']);
});
