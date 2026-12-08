<?php

use App\Enums\OrderStatus;
use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('the comandas portal is public and renders', function () {
    $response = $this->get(route('comandas.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('public/comandas'));
});

test('orders are listed oldest first with their statuses', function () {
    $older = Order::factory()->create(['created_at' => now()->subHour()]);
    $newer = Order::factory()->create(['created_at' => now()]);

    $response = $this->get(route('comandas.index'));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->has('orders', 2)
            ->where('orders.0.id', $older->id)
            ->where('orders.1.id', $newer->id)
            ->has('statuses', 5),
    );
});

test('the comandas portal shows an empty state when there are no orders', function () {
    $response = $this->get(route('comandas.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->has('orders', 0));
});

test('only orders that must be attended are listed', function () {
    Order::factory()->status(OrderStatus::PENDING)->create(['created_at' => now()->subMinutes(3)]);
    Order::factory()->status(OrderStatus::PAID)->create(['created_at' => now()->subMinutes(2)]);
    Order::factory()->status(OrderStatus::PREPARING)->create(['created_at' => now()->subMinute()]);
    Order::factory()->status(OrderStatus::SERVED)->create(['created_at' => now()->subMinutes(5)]);
    Order::factory()->status(OrderStatus::CANCELLED)->create(['created_at' => now()->subMinutes(4)]);

    $response = $this->get(route('comandas.index'));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->has('orders', 3)
            ->where('orders.0.status', 'pendiente')
            ->where('orders.1.status', 'pagado')
            ->where('orders.2.status', 'preparando'),
    );
});

test('a paid order can move to preparing', function () {
    $order = Order::factory()->status(OrderStatus::PAID)->create();

    $response = $this->patch(route('comandas.updateStatus', $order), [
        'status' => 'preparando',
    ]);

    $response->assertSessionHas('success');
    expect($order->fresh()->status)->toBe(OrderStatus::PREPARING);
});

test('a preparing order can move to served', function () {
    $order = Order::factory()->status(OrderStatus::PREPARING)->create();

    $response = $this->patch(route('comandas.updateStatus', $order), [
        'status' => 'servido',
    ]);

    $response->assertSessionHas('success');
    expect($order->fresh()->status)->toBe(OrderStatus::SERVED);
});

test('a pending order can be sent to the kitchen or marked as served', function () {
    $toKitchen = Order::factory()->status(OrderStatus::PENDING)->create();
    $toServe = Order::factory()->status(OrderStatus::PENDING)->create();

    $this->patch(route('comandas.updateStatus', $toKitchen), ['status' => 'preparando'])
        ->assertSessionHas('success');
    $this->patch(route('comandas.updateStatus', $toServe), ['status' => 'servido'])
        ->assertSessionHas('success');

    expect($toKitchen->fresh()->status)->toBe(OrderStatus::PREPARING);
    expect($toServe->fresh()->status)->toBe(OrderStatus::SERVED);
});

test('only preparando and servido are accepted as target statuses', function () {
    $order = Order::factory()->status(OrderStatus::PAID)->create();

    $response = $this->patch(route('comandas.updateStatus', $order), [
        'status' => 'cancelado',
    ]);

    $response->assertSessionHasErrors('status');
    expect($order->fresh()->status)->toBe(OrderStatus::PAID);
});
