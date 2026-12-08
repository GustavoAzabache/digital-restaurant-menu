<?php

use App\Enums\OrderStatus;
use App\Http\Controllers\ComandaController;
use App\Http\Controllers\DishController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PublicMenuController;
use App\Http\Controllers\TableController;
use App\Models\Dish;
use App\Models\Order;
use App\Models\Table;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

// Carta digital pública (acceso por QR de cada mesa, SIN dashboard)
Route::get('/menu/mesa/{table}', [PublicMenuController::class, 'show'])->name('public.menu');
Route::post('/menu/mesa/{table}/order', [PublicMenuController::class, 'storeOrder'])->name('public.menu.order');

// Comandas para meseros (portal público)
Route::get('/comandas', [ComandaController::class, 'index'])->name('comandas.index');
Route::patch('/comandas/{order}/status', [ComandaController::class, 'updateStatus'])->name('comandas.updateStatus');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        $tables = Table::with(['orders' => function ($query) {
            $query->whereNotIn('status', [OrderStatus::PAID, OrderStatus::CANCELLED])
                ->with('dishes');
        }])->orderBy('number')->get();

        $recentOrders = Order::with(['table', 'dishes'])
            ->latest()
            ->limit(6)
            ->get();

        $dishes = Dish::orderBy('type')->orderBy('name')->get();

        $statuses = collect(OrderStatus::cases())->map(fn (OrderStatus $status) => [
            'value' => $status->value,
            'label' => $status->label(),
        ]);

        return Inertia::render('dashboard', [
            'stats' => [
                'availableTables' => $tables->where('is_occupied', false)->count(),
                'totalTables' => $tables->count(),
                'ordersToday' => Order::whereDate('created_at', today())->count(),
                'preparingOrders' => Order::where('status', OrderStatus::PREPARING)->count(),
                'deliveredOrders' => Order::whereIn('status', [OrderStatus::SERVED, OrderStatus::PAID])->count(),
            ],
            'tables' => $tables,
            'recentOrders' => $recentOrders,
            'dishes' => $dishes,
            'statuses' => $statuses,
        ]);
    })->name('dashboard');

    // Mesas
    Route::get('tables', [TableController::class, 'index'])->name('tables.index');
    Route::patch('tables/{table}/toggle', [TableController::class, 'toggleStatus'])->name('tables.toggle');

    // Platillos (Administración en el dashboard)
    Route::get('dishes', [DishController::class, 'index'])->name('dishes.index');

    // Menús (armado de menú predefinido)
    Route::get('menus', [MenuController::class, 'index'])->name('menus.index');
    Route::patch('menus/{menu}/activate', [MenuController::class, 'activate'])->name('menus.activate');
    Route::get('menus/create', [MenuController::class, 'create'])->name('menus.create');
    Route::post('menus', [MenuController::class, 'store'])->name('menus.store');

    // Pedidos
    Route::get('orders', [OrderController::class, 'index'])->name('orders.index');
    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.update-status');
});

require __DIR__.'/settings.php';
