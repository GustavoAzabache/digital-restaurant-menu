<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Dish;
use App\Models\Order;
use App\Models\Table;
use App\Enums\DishType;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        for ($i = 1; $i <= 10; $i++) {
            \App\Models\Table::create([
                'public_id' => (string) Str::uuid(),
                'number' => $i,
                'is_occupied' => false,
            ]);
        }

        Dish::create([
            'name' => 'Ceviche Clásico',
            'price' => 35.00,
            'type' => DishType::STARTER,
            'ingredients' => ['pescado del día', 'limón', 'cebolla roja', 'ají limo', 'camote', 'choclo'],
            'allergens' => ['pescado'],
        ]);

        Dish::create([
            'name' => 'Lomo Saltado',
            'price' => 42.50,
            'type' => DishType::MAIN,
            'ingredients' => ['lomo fino', 'cebolla', 'tomate', 'papas fritas', 'arroz blanco', 'sillao'],
            'allergens' => ['soya', 'gluten'],
        ]);

        Dish::create([
            'name' => 'Chicha Morada (Jarra)',
            'price' => 18.00,
            'type' => DishType::DRINK,
            'ingredients' => ['maíz morado', 'piña', 'canela', 'clavo de olor', 'limón'],
            'allergens' => [],
        ]);

        $mesa = Table::first();
        $ceviche = Dish::find(1);
        $lomo = Dish::find(2);

        // 1. Ocupar la mesa y abrir el pedido
        $mesa->occupy();
        $order = Order::create(['table_id' => $mesa->id]);

        // 2. Agregar platillos al pedido
        $order->dishes()->attach($ceviche->id, [
            'quantity' => 2,
            'unit_price' => $ceviche->price,
        ]);

        $order->dishes()->attach($lomo->id, [
            'quantity' => 1,
            'unit_price' => $lomo->price,
        ]);

        // 3. Calcular el total automáticamente
        $order->recalculateTotal();

    }
}
