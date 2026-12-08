<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Table extends Model
{
    use HasFactory;

    /**
     * Atributos asignables de forma masiva.
     */
    protected $fillable = [
        'number',
        'is_occupied',
    ];

    /**
     * Conversión de tipos de atributos.
     */
    protected function casts(): array
    {
        return [
            'number' => 'integer',
            'is_occupied' => 'boolean',
        ];
    }

    /**
     * Scope para filtrar solo mesas disponibles.
     * Uso: Table::available()->get();
     */
    public function scopeAvailable($query)
    {
        return $query->where('is_occupied', false);
    }

    /**
     * Scope para filtrar solo mesas ocupadas.
     * Uso: Table::occupied()->get();
     */
    public function scopeOccupied($query)
    {
        return $query->where('is_occupied', true);
    }

    /**
     * Métodos de ayuda para cambiar el estado rápidamente.
     */
    public function occupy(): bool
    {
        return $this->update(['is_occupied' => true]);
    }

    public function release(): bool
    {
        return $this->update(['is_occupied' => false]);
    }

    public function orders(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Order::class);
    }

    protected static function booted(): void
    {
        static::creating(function (Table $table) {
            if (empty($table->public_id)) {
                $table->public_id = (string) Str::uuid();
            }
        });
    }

    // Esto le dice a Laravel que busque por public_id en las rutas por defecto
    public function getRouteKeyName(): string
    {
        return 'public_id';
    }

}
