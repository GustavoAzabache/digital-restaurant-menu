<?php

namespace Database\Factories;

use App\Enums\DishType;
use App\Models\Dish;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Dish>
 */
class DishFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->words(3, true),
            'price' => fake()->randomFloat(2, 5, 120),
            'type' => fake()->randomElement(DishType::cases())->value,
            'ingredients' => fake()->randomElements(
                ['papa', 'pollo', 'queso', 'tomate', 'arroz'],
                fake()->numberBetween(1, 3),
            ),
            'allergens' => fake()->randomElements(
                ['gluten', 'lácteos', 'mariscos'],
                fake()->numberBetween(0, 2),
            ),
        ];
    }
}
