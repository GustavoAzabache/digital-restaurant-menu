<?php

namespace App\Enums;

enum DishType: string
{
    case STARTER = 'entradas';
    case MAIN = 'principales';
    case DRINK = 'bebidas';

    public function label(): string
    {
        return match($this) {
            self::STARTER => 'Entradas',
            self::MAIN => 'Platos Principales',
            self::DRINK => 'Bebidas',
        };
    }
}
