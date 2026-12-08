<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(): Response
    {
        $orders = Order::with(['table', 'dishes'])
            ->latest()
            ->get();

        $statuses = collect(OrderStatus::cases())->map(fn (OrderStatus $status) => [
            'value' => $status->value,
            'label' => $status->label(),
        ]);

        return Inertia::render('orders/index', [
            'orders' => $orders,
            'statuses' => $statuses,
        ]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string'],
        ]);

        $order->update(['status' => $validated['status']]);

        // Si el pedido se marca como pagado o cancelado, liberamos la mesa automáticamente
        if (in_array($validated['status'], [OrderStatus::PAID->value, OrderStatus::CANCELLED->value])) {
            $order->table->release();
        }

        return back()->with('success', "Pedido #{$order->id} actualizado.");
    }
}
