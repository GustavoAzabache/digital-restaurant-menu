<?php

use App\Models\Dish;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('guests are redirected to the login page', function () {
    $response = $this->get(route('menus.create'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the menu builder', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $dish = Dish::factory()->create();

    $response = $this->get(route('menus.create'));
    $response->assertOk();
    $response->assertInertia(
        fn ($page) => $page
            ->component('menus/create')
            ->has('dishes', 1)
            ->where('dishes.0.id', $dish->id)
            ->has('types', 3),
    );
});
