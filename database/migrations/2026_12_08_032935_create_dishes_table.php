<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('dishes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->decimal('price', 8, 2); // Ej: hasta 999,999.99 (ideal para S/.)
            $table->string('type')->default('principales'); // entradas, principales, bebidas
            $table->json('ingredients')->nullable(); // Lista de ingredientes
            $table->json('allergens')->nullable();   // Lista de alérgenos (ej: gluten, lácteos, mariscos)

            // se podría agregar tamaño: personal, fuente, etc.

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dishes');
    }
};
