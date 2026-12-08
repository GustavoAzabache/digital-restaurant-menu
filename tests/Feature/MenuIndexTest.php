<?php

use App\Models\Dish;
use App\Models\Menu;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('guests are redirected to the login page', function () {
    $response = $this->get(route('menus.index'));
    $response->assertRedirect(route('login'));
});

test('the menu list shows saved menus with their dishes newest first', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $older = Menu::factory()->create(['date' => now()->subDays(2)->toDateString()]);
    $newer = Menu::factory()->create(['name' => 'Menú de almuerzo']);

    $dishes = Dish::factory()->count(2)->create();
    $newer->dishes()->attach(
        $dishes->mapWithKeys(fn (Dish $dish, int $index) => [
            $dish->id => ['position' => $index],
        ]),
    );

    $response = $this->get(route('menus.index'));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->component('menus/index')
            ->has('menus', 2)
            ->where('menus.0.id', $newer->id)
            ->where('menus.0.name', 'Menú de almuerzo')
            ->where('menus.1.id', $older->id)
            ->has('menus.0.dishes', 2),
    );
});

test('guests are redirected to the login page when activating a menu', function () {
    $menu = Menu::factory()->create();
    $response = $this->patch(route('menus.activate', $menu));
    $response->assertRedirect(route('login'));
});

test('activating a menu deactivates every other menu', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $current = Menu::factory()->today()->create(['active' => true]);
    $selected = Menu::factory()->create([
        'date' => now()->subDays(3)->toDateString(),
    ]);

    $response = $this->patch(route('menus.activate', $selected));
    $response->assertRedirect(route('menus.index'));
    $response->assertSessionHas('success');

    expect($selected->fresh()->active)->toBeTrue();
    expect($current->fresh()->active)->toBeFalse();
    expect(Menu::where('active', true)->count())->toBe(1);
});

test('the menu list shows an empty state when no menus exist', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $dishCount = Dish::factory()->count(3)->create()->count();

    $response = $this->get(route('menus.index'));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->where('menus', [])
            ->where('dishCount', $dishCount),
    );
});
