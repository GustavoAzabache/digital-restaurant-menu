<?php

namespace App\Http\Controllers;

use App\Enums\DishType;
use App\Enums\OrderStatus;
use App\Models\Dish;
use App\Models\Menu;
use App\Models\Order;
use App\Models\Table;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicMenuController extends Controller
{
    public function show(Table $table): Response
    {
        $activeMenu = Menu::where('active', true)
            ->with(['dishes' => fn ($query) => $query->orderBy('menu_dish.position')])
            ->first();

        $types = collect(DishType::cases())->map(fn (DishType $type) => [
            'value' => $type->value,
            'label' => $type->label(),
        ]);

        // Traemos el pedido activo de esa mesa (si ya pidieron algo antes)
        $activeOrder = $table->orders()
            ->whereNotIn('status', [OrderStatus::PAID, OrderStatus::CANCELLED])
            ->with('dishes')
            ->latest()
            ->first();

        return Inertia::render('public/menu', [
            'table' => $table,
            'dishes' => $activeMenu?->dishes ?? collect(),
            'hasActiveMenu' => $activeMenu !== null,
            'types' => $types,
            'activeOrder' => $activeOrder,
        ]);
    }

    public function storeOrder(Request $request, Table $table): RedirectResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.dish_id' => ['required', 'exists:dishes,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        // Si la mesa estaba libre, la marcamos como ocupada
        if (! $table->is_occupied) {
            $table->occupy();
        }

        // Creamos el pedido
        $order = Order::create([
            'table_id' => $table->id,
            'status' => OrderStatus::PENDING,
        ]);

        // Adjuntamos cada platillo con su precio actual
        $dishes = Dish::whereIn('id', collect($validated['items'])->pluck('dish_id'))->get()->keyBy('id');

        foreach ($validated['items'] as $item) {
            $dish = $dishes[$item['dish_id']];
            $order->dishes()->attach($dish->id, [
                'quantity' => $item['quantity'],
                'unit_price' => $dish->price,
            ]);
        }

        $order->recalculateTotal();

        return back()->with('success', '¡Tu pedido fue enviado a cocina!');
    }
}
