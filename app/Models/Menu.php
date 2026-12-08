<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Menu extends Model
{
    use HasFactory;

    /**
     * Atributos asignables de forma masiva.
     */
    protected $fillable = [
        'name',
        'date',
        'active',
    ];

    /**
     * Conversión de tipos de atributos.
     */
    protected function casts(): array
    {
        return [
            'date' => 'date:Y-m-d',
            'active' => 'boolean',
        ];
    }

    public function dishes(): BelongsToMany
    {
        return $this->belongsToMany(Dish::class, 'menu_dish')
            ->withPivot(['position'])
            ->orderBy('menu_dish.position')
            ->withTimestamps();
    }

    /**
     * Menú más reciente anterior a hoy (opción "Menú de ayer").
     */
    public static function previous(): ?self
    {
        return static::whereDate('date', '<', today())
            ->latest('date')
            ->first();
    }
}
