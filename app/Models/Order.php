<?php

namespace App\Models;

use App\Enums\OrderStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'table_id',
        'status',
        'total',
    ];

    protected function casts(): array
    {
        return [
            'status' => OrderStatus::class,
            'total' => 'decimal:2',
        ];
    }

    /**
     * Un pedido pertenece a una mesa.
     */
    public function table(): BelongsTo
    {
        return $this->belongsTo(Table::class);
    }

    /**
     * Un pedido tiene muchos platillos (con cantidad y precio unitario).
     */
    public function dishes(): BelongsToMany
    {
        return $this->belongsToMany(Dish::class)
            ->withPivot(['quantity', 'unit_price'])
            ->withTimestamps();
    }

    /**
     * Recalcula y guarda el total del pedido sumando sus platillos.
     */
    public function recalculateTotal(): void
    {
        $total = $this->dishes->sum(function ($dish) {
            return $dish->pivot->quantity * $dish->pivot->unit_price;
        });

        $this->update(['total' => $total]);
    }
}
