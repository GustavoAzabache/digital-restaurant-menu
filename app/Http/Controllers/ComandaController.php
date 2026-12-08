<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ComandaController extends Controller
{
    /**
     * Portal público de comandas para meseros. Muestra solo las
     * órdenes que deben ser atendidas (pendientes de cobro, pagadas
     * listas para cocina y en preparación), primero las más antiguas
     * (la orden que llega primero se prioriza).
     */
    public function index(): Response
    {
        $orders = Order::with(['table', 'dishes'])
            ->whereIn('status', [
                OrderStatus::PENDING->value,
                OrderStatus::PAID->value,
                OrderStatus::PREPARING->value,
            ])
            ->oldest('created_at')
            ->get();

        $statuses = collect(OrderStatus::cases())->map(fn (OrderStatus $status) => [
            'value' => $status->value,
            'label' => $status->label(),
        ]);

        return Inertia::render('public/comandas', [
            'orders' => $orders,
            'statuses' => $statuses,
        ]);
    }

    /**
     * Avanza una comanda en el flujo del mesero: → en preparación
     * → servido. Solo se aceptan esos dos destinos.
     */
    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:preparando,servido'],
        ]);

        $order->update(['status' => OrderStatus::from($validated['status'])]);

        return back()->with('success', 'Comanda actualizada.');
    }
}
