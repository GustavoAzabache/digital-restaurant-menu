<?php

namespace App\Enums;

enum OrderStatus: string
{
    case PENDING = 'pendiente';     // Recién tomado
    case PREPARING = 'preparando';  // En cocina
    case SERVED = 'servido';        // Entregado en mesa
    case PAID = 'pagado';           // Cuenta cerrada
    case CANCELLED = 'cancelado';   // Anulado

    public function label(): string
    {
        return match($this) {
            self::PENDING => 'Pendiente',
            self::PREPARING => 'En preparación',
            self::SERVED => 'Servido',
            self::PAID => 'Pagado',
            self::CANCELLED => 'Cancelado',
        };
    }
}
