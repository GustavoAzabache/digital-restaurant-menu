<?php

use App\Models\Dish;
use App\Models\Menu;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('guests are redirected to the login page when saving a menu', function () {
    $response = $this->post(route('menus.store'), ['dishes' => [1]]);
    $response->assertRedirect(route('login'));
});

test('saving a menu stores it for today with dish positions', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $dishIds = Dish::factory()->count(3)->create()->pluck('id')->values()->all();

    $response = $this->post(route('menus.store'), ['dishes' => $dishIds]);
    $response->assertRedirect(route('menus.index'));
    $response->assertSessionHas('success');

    $menu = Menu::sole();
    expect($menu->date->toDateString())->toBe(today()->toDateString());
    expect($menu->name)->toBeNull();
    expect($menu->dishes->pluck('id')->all())->toBe($dishIds);
    expect($menu->dishes->pluck('pivot.position')->all())->toBe([0, 1, 2]);
});

test('saving twice the same day creates two separate menus', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    [$first, $second] = Dish::factory()->count(2)->create()->pluck('id')->all();

    $this->post(route('menus.store'), ['dishes' => [$first, $second]]);
    $this->post(route('menus.store'), ['dishes' => [$second, $first]]);

    expect(Menu::count())->toBe(2);
    expect(Menu::oldest('id')->get()->map(fn (Menu $menu) => $menu->dishes->pluck('id')->all())->all())
        ->toBe([[$first, $second], [$second, $first]]);
});

test('saving a menu stores the given name', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $dishId = Dish::factory()->create()->id;

    $this->post(route('menus.store'), [
        'name' => 'Menú del Día 08/12/2026 18:30',
        'dishes' => [$dishId],
    ]);

    expect(Menu::sole()->name)->toBe('Menú del Día 08/12/2026 18:30');
});

test('saving a menu requires at least one dish', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->post(route('menus.store'), ['dishes' => []]);
    $response->assertSessionHasErrors('dishes');
    expect(Menu::count())->toBe(0);
});

test('builder exposes the previous menu to load', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $menu = Menu::factory()->create();
    $dishIds = Dish::factory()->count(2)->create()->pluck('id')->all();
    $menu->dishes()->attach(collect($dishIds)->mapWithKeys(
        fn (int $id, int $index) => [$id => ['position' => $index]],
    ));

    $response = $this->get(route('menus.create'));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->component('menus/create')
            ->where('hasMenus', true)
            ->where('previousMenu.date', $menu->date->toDateString())
            ->where('previousMenu.dishIds', $dishIds),
    );
});

test('builder reports no previous menu when none exists', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('menus.create'));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->where('hasMenus', false)
            ->where('previousMenu', null),
    );
});
