<?php

namespace App\Models;

use App\Enums\DishType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Dish extends Model
{
    use HasFactory;

    /**
     * Atributos asignables de forma masiva.
     */
    protected $fillable = [
        'name',
        'price',
        'type',
        'ingredients',
        'allergens',
    ];

    /**
     * Conversión de tipos de atributos.
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'type' => DishType::class,
            'ingredients' => 'array',
            'allergens' => 'array',
        ];
    }

    /**
     * Scope para filtrar platillos por tipo.
     * Uso: Dish::ofType(DishType::STARTER)->get(); o Dish::ofType('entradas')->get();
     */
    public function scopeOfType($query, DishType|string $type)
    {
        $value = $type instanceof DishType ? $type->value : $type;

        return $query->where('type', $value);
    }

    public function orders(): BelongsToMany
    {
        return $this->belongsToMany(Order::class)
            ->withPivot(['quantity', 'unit_price'])
            ->withTimestamps();
    }

    public function menus(): BelongsToMany
    {
        return $this->belongsToMany(Menu::class, 'menu_dish')
            ->withPivot(['position'])
            ->withTimestamps();
    }
}
