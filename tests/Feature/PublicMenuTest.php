<?php

use App\Models\Dish;
use App\Models\Menu;
use App\Models\Order;
use App\Models\Table;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('the public menu shows the dishes of the active menu in order', function () {
    $table = Table::create(['number' => 1]);
    $menu = Menu::factory()->today()->create(['active' => true]);

    $ids = Dish::factory()->count(2)->create()->pluck('id')->reverse()->values()->all();
    $menu->dishes()->attach(
        collect($ids)->mapWithKeys(fn (int $id, int $index) => [
            $id => ['position' => $index],
        ]),
    );

    $response = $this->get(route('public.menu', $table));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->component('public/menu')
            ->where('hasActiveMenu', true)
            ->has('dishes', 2)
            ->where('dishes.0.id', $ids[0])
            ->where('dishes.1.id', $ids[1]),
    );
});

test('a table can place an order using its public id', function () {
    $table = Table::create(['number' => 1]);
    $dish = Dish::factory()->create();

    $response = $this->post(route('public.menu.order', $table), [
        'items' => [['dish_id' => $dish->id, 'quantity' => 2]],
    ]);

    $response->assertSessionHas('success');
    expect($table->fresh()->is_occupied)->toBeTrue();
    expect(Order::count())->toBe(1);
    expect(Order::sole()->dishes()->first()->pivot->quantity)->toBe(2);
});

test('the public menu shows a placeholder when no menu is active', function () {
    $table = Table::create(['number' => 2]);
    Menu::factory()->today()->create(['active' => false]);

    $response = $this->get(route('public.menu', $table));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->component('public/menu')
            ->where('hasActiveMenu', false)
            ->has('dishes', 0),
    );
});
