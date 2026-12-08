<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dish_order', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->onDelete('cascade');
            $table->foreignId('dish_id')->constrained('dishes')->onDelete('cascade');
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_price', 8, 2); // Precio del platillo al momento del pedido

            // según la necesidad del negocio se podría agregar: notas por platillo (ej. "sin cebolla", "término medio")

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dish_order');
    }
};
