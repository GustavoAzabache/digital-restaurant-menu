<?php

use App\Http\Controllers\DishController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PublicMenuController;
use App\Http\Controllers\TableController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

// Carta digital pública (acceso por QR de cada mesa, SIN dashboard)
Route::get('/menu/mesa/{table:number}', [PublicMenuController::class, 'show'])->name('public.menu');
Route::post('/menu/mesa/{table:number}/order', [PublicMenuController::class, 'storeOrder'])->name('public.menu.order');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    // Mesas
    Route::get('tables', [TableController::class, 'index'])->name('tables.index');
    Route::patch('tables/{table}/toggle', [TableController::class, 'toggleStatus'])->name('tables.toggle');

    // Platillos (Administración en el dashboard)
    Route::get('dishes', [DishController::class, 'index'])->name('dishes.index');

    // Pedidos
    Route::get('orders', [OrderController::class, 'index'])->name('orders.index');
    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.update-status');
});

require __DIR__.'/settings.php';
