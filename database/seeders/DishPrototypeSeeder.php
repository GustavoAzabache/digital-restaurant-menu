<?php

namespace Database\Seeders;

use App\Enums\DishType;
use App\Models\Dish;
use Illuminate\Database\Seeder;

class DishPrototypeSeeder extends Seeder
{
    /**
     * Platillos de prototipo. Idempotente: se puede correr sin duplicar.
     */
    public function run(): void
    {
        $dishes = [
            // Entradas
            ['Causa Limeña', 29.00, DishType::STARTER, ['papa amarilla', 'pollo desmenuzado', 'palta', 'ají amarillo', 'mayonesa'], ['huevo', 'lácteos']],
            ['Tequeños con Queso', 24.00, DishType::STARTER, ['masa de trigo', 'queso blanco', 'salsa de ají'], ['gluten', 'lácteos']],
            ['Tiradito de Pescado', 32.00, DishType::STARTER, ['lomo de corvina', 'leche de tigre', 'cebolla roja', 'ají limo'], ['pescado']],
            ['Papa a la Huancaína', 22.00, DishType::STARTER, ['papa san juan', 'salsa huancaína', 'huevo duro', 'salsa de aceitunas'], ['huevo', 'lácteos', 'queso']],

            // Platos principales
            ['Ají de Gallina', 34.00, DishType::MAIN, ['pollo desmenuzado', 'ají amarillo', 'nuez', 'pan', 'arroz blanco', 'papa'], ['huevo', 'lácteos', 'frutos secos']],
            ['Pollo a la Brasa', 38.00, DishType::MAIN, ['pollo entero', 'aji panca', 'comino', 'papas fritas', 'ensalada'], []],
            ['Arroz Chaufa', 33.00, DishType::MAIN, ['arroz', 'pollo', 'huevo', 'cebollín', 'sillao', 'ají'], ['huevo', 'soya']],
            ['Bistec a lo Pobre', 45.00, DishType::MAIN, ['lomo fino', 'huevo frito', 'papas fritas', 'plátano', 'cebolla'], ['huevo']],
            ['Cuy Chactado', 48.00, DishType::MAIN, ['cuy entero', 'pancocho', 'ensalada criolla', 'ají'], []],
            ['Tacu Tacu con Bistec', 41.00, DishType::MAIN, ['frijoles', 'arroz', 'bistec', 'huevo frito', 'salsa de cebolla'], ['huevo']],
            ['Seco de Cabrito', 44.00, DishType::MAIN, ['cabrito', 'cerveza negra', 'culantro', 'zanahoria', 'arroz'], []],
            ['Pachamanca a la Olla', 46.00, DishType::MAIN, ['cerdo', 'papa', 'choclo', 'habas', 'huacatay', 'mani'], []],
            ['Parihuela de Mariscos', 52.00, DishType::MAIN, ['pescado', 'camarones', 'calamar', 'papa', 'aji panca', 'yuca'], ['pescado', 'mariscos']],

            // Bebidas
            ['Limonada de Fresa', 12.00, DishType::DRINK, ['fresa', 'limón', 'azúcar', 'agua'], []],
            ['Pisco Sour (Copa)', 22.00, DishType::DRINK, ['pisco quebranta', 'limón', 'jarabe de goma', 'clara de huevo'], ['huevo']],
            ['Jugo de Papaya Natural', 13.00, DishType::DRINK, ['papaya', 'agua', 'azúcar'], []],
        ];

        foreach ($dishes as [$name, $price, $type, $ingredients, $allergens]) {
            Dish::firstOrCreate(['name' => $name], [
                'price' => $price,
                'type' => $type,
                'ingredients' => $ingredients,
                'allergens' => $allergens,
            ]);
        }
    }
}
