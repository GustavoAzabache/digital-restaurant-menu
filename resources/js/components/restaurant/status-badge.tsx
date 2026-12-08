import {
    CheckCircle2,
    ChefHat,
    Clock,
    CreditCard,
    Utensils,
    XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/types/restaurant';

const ORDER_STATUS_META: Record<
    OrderStatus,
    {
        label: string;
        badgeClass: string;
        dotClass: string;
        Icon: typeof Clock;
    }
> = {
    pendiente: {
        label: 'Pendiente',
        badgeClass:
            'border-amber-200/80 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
        dotClass: 'bg-amber-500',
        Icon: Clock,
    },
    preparando: {
        label: 'En preparación',
        badgeClass:
            'border-orange-200/80 bg-orange-50 text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300',
        dotClass: 'bg-orange-500',
        Icon: ChefHat,
    },
    servido: {
        label: 'Servido',
        badgeClass:
            'border-emerald-200/80 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
        dotClass: 'bg-emerald-600',
        Icon: Utensils,
    },
    pagado: {
        label: 'Pagado',
        badgeClass:
            'border-blue-200/80 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
        dotClass: 'bg-blue-600',
        Icon: CreditCard,
    },
    cancelado: {
        label: 'Cancelado',
        badgeClass:
            'border-red-200/80 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300',
        dotClass: 'bg-red-600',
        Icon: XCircle,
    },
};

export function OrderStatusBadge({
    status,
    label,
    className,
}: {
    status: OrderStatus;
    label?: string;
    className?: string;
}) {
    const meta = ORDER_STATUS_META[status] ?? ORDER_STATUS_META.pendiente;
    const Icon = meta.Icon;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
                meta.badgeClass,
                className,
            )}
        >
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{label ?? meta.label}</span>
        </span>
    );
}

export function TableStatusBadge({
    isOccupied,
    hasPendingOrder = false,
    className,
}: {
    isOccupied: boolean;
    hasPendingOrder?: boolean;
    className?: string;
}) {
    if (isOccupied && hasPendingOrder) {
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
                    className,
                )}
            >
                <span
                    className="size-1.5 rounded-full bg-amber-500"
                    aria-hidden="true"
                />
                En espera
            </span>
        );
    }

    if (isOccupied) {
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
                    className,
                )}
            >
                <span
                    className="size-1.5 rounded-full bg-emerald-600"
                    aria-hidden="true"
                />
                Ocupada
            </span>
        );
    }

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-semibold text-muted-foreground',
                className,
            )}
        >
            <CheckCircle2
                className="size-3 text-muted-foreground"
                aria-hidden="true"
            />
            Disponible
        </span>
    );
}

export function AvailabilityBadge({
    available = true,
    className,
}: {
    available?: boolean;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
                available
                    ? 'border-emerald-200/80 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-red-200/80 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300',
                className,
            )}
        >
            <span
                className={cn(
                    'size-1.5 rounded-full',
                    available ? 'bg-emerald-600' : 'bg-red-600',
                )}
                aria-hidden="true"
            />
            {available ? 'Disponible' : 'Agotado'}
        </span>
    );
}
