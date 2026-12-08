<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('table_id')->constrained('tables')->onDelete('cascade');
            $table->string('status')->default('pendiente'); // pendiente, preparando, servido, pagado, cancelado
            $table->decimal('total', 10, 2)->default(0);

            // según la necesidad del negocio se podría agregar: mesero asignado (user_id), notas generales, método de pago o propina

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
