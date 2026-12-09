import { Head } from '@inertiajs/react';
import {
    Armchair,
    CheckCircle2,
    Clock,
    ExternalLink,
    QrCode,
    Users,
    Loader2,
} from 'lucide-react';
import { useState } from 'react';
import { StatCard } from '@/components/restaurant/stat-card';
import {
    OrderStatusBadge,
    TableStatusBadge,
} from '@/components/restaurant/status-badge';
import { TablePictogram } from '@/components/restaurant/table-pictogram';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from '@/components/ui/card';
import { formatCurrency, RESTAURANT_INTERIOR_IMAGE } from '@/lib/dish-media';
import { cn } from '@/lib/utils';
import type { Table } from '@/types/restaurant';
import { usePendingAction } from '@/hooks/use-pending-action';

type TableFilter = 'all' | 'available' | 'occupied';

function getTableVisualState(
    table: Table,
): 'available' | 'occupied' | 'waiting' {
    if (!table.is_occupied) return 'available';
    if (table.orders?.[0]?.status === 'pendiente') return 'waiting';
    return 'occupied';
}

export default function TablesIndex({ tables }: { tables: Table[] }) {
    const [filter, setFilter] = useState<TableFilter>('all');

    const { run, isPending } = usePendingAction();

    const handleToggle = (table: Table) => {
        run({
            key: `table-${table.id}`,
            url: `/tables/${table.id}/toggle`,
            successMessage: table.is_occupied
                ? `Mesa #${table.number} liberada`
                : `Mesa #${table.number} ocupada`,
            errorMessage: `No se pudo cambiar la mesa #${table.number}`,
        });
    };

    const availableCount = tables.filter((t) => !t.is_occupied).length;
    const occupiedCount = tables.filter((t) => t.is_occupied).length;
    const waitingCount = tables.filter(
        (t) => t.is_occupied && t.orders?.[0]?.status === 'pendiente',
    ).length;

    const filteredTables = tables.filter((table) => {
        if (filter === 'available') return !table.is_occupied;
        if (filter === 'occupied') return table.is_occupied;
        return true;
    });

    return (
        <>
            <Head title="Mesas" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Gestión de Mesas
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Control visual del salón, disponibilidad y comandas
                            activas por mesa.
                        </p>
                    </div>

                    {/* Filtros rápidos */}
                    <div
                        role="group"
                        aria-label="Filtrar mesas por estado"
                        className="flex flex-wrap gap-2"
                    >
                        {(
                            [
                                {
                                    key: 'all',
                                    label: `Todas (${tables.length})`,
                                },
                                {
                                    key: 'available',
                                    label: `Disponibles (${availableCount})`,
                                },
                                {
                                    key: 'occupied',
                                    label: `Ocupadas (${occupiedCount})`,
                                },
                            ] as const
                        ).map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => setFilter(item.key)}
                                className={cn(
                                    'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                    filter === item.key
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'border border-border bg-card text-foreground hover:bg-secondary',
                                )}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Indicadores rápidos */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        label="Mesas Disponibles"
                        value={availableCount}
                        sublabel={`de ${tables.length}`}
                        icon={CheckCircle2}
                        tone="success"
                    />
                    <StatCard
                        label="Mesas Ocupadas"
                        value={occupiedCount}
                        icon={Users}
                        tone="wine"
                    />
                    <StatCard
                        label="En Espera de Cocina"
                        value={waitingCount}
                        icon={Clock}
                        tone="warning"
                    />
                </div>

                {/* Banner visual de salón */}
                <div className="surface-card relative overflow-hidden rounded-2xl border border-border bg-brand-burgundy text-white">
                    <img
                        src={RESTAURANT_INTERIOR_IMAGE}
                        alt="Ambiente del salón principal"
                        className="h-28 w-full object-cover opacity-50 sm:h-32"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#3B0C15]/95 via-[#4B101B]/75 to-[#4B101B]/35" />
                    <div className="absolute inset-0 flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
                        <div>
                            <p className="font-display text-lg font-bold italic sm:text-xl">
                                Salón Principal
                            </p>
                            <p className="text-xs text-white/80 sm:text-sm">
                                {availableCount}{' '}
                                {availableCount === 1
                                    ? 'mesa disponible'
                                    : 'mesas disponibles'}{' '}
                                · {occupiedCount}{' '}
                                {occupiedCount === 1 ? 'ocupada' : 'ocupadas'}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-full bg-black/25 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur-xs">
                            <span className="flex items-center gap-1.5">
                                <span className="size-2.5 rounded-full bg-emerald-400" />
                                Ocupada
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="size-2.5 rounded-full bg-[#E5D6CA]" />
                                Disponible
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="size-2.5 rounded-full bg-amber-400" />
                                En espera
                            </span>
                        </div>
                    </div>
                </div>

                {/* Cuadrícula de mesas */}
                {filteredTables.length === 0 ? (
                    <Card className="p-10 text-center">
                        <Armchair className="mx-auto mb-3 size-8 text-muted-foreground/60" />
                        <p className="font-semibold text-foreground">
                            No hay mesas con este filtro
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Cambia el filtro para visualizar el resto del salón.
                        </p>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {filteredTables.map((table) => {
                            const activeOrder = table.orders?.[0];
                            const visualState = getTableVisualState(table);

                            return (
                                <Card
                                    key={table.id}
                                    className={cn(
                                        'flex flex-col justify-between gap-4 transition-colors',
                                        table.is_occupied
                                            ? 'border-emerald-200/90 dark:border-emerald-500/30'
                                            : 'hover:border-primary/25',
                                    )}
                                >
                                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-0">
                                        <div>
                                            <h2 className="text-base font-bold text-foreground">
                                                Mesa #{table.number}
                                            </h2>
                                            <p className="text-xs text-muted-foreground">
                                                Salón principal
                                            </p>
                                        </div>
                                        <TableStatusBadge
                                            isOccupied={table.is_occupied}
                                            hasPendingOrder={
                                                activeOrder?.status ===
                                                'pendiente'
                                            }
                                        />
                                    </CardHeader>

                                    <CardContent className="flex flex-col items-center gap-4">
                                        <TablePictogram
                                            number={table.number}
                                            state={visualState}
                                            size="md"
                                        />

                                        {activeOrder ? (
                                            <div className="w-full space-y-1.5 rounded-xl border border-border bg-background/70 p-3 text-xs">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-semibold text-foreground">
                                                        Orden #{activeOrder.id}
                                                    </span>
                                                    <OrderStatusBadge
                                                        status={
                                                            activeOrder.status
                                                        }
                                                        className="px-2 py-0 text-[11px]"
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between text-muted-foreground">
                                                    <span>
                                                        {activeOrder.dishes
                                                            ?.length ?? 0}{' '}
                                                        {(activeOrder.dishes
                                                            ?.length ?? 0) === 1
                                                            ? 'platillo'
                                                            : 'platillos'}
                                                    </span>
                                                    <span className="font-bold text-primary tabular-nums">
                                                        {formatCurrency(
                                                            activeOrder.total,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="w-full rounded-xl bg-secondary/55 px-3 py-2.5 text-center text-xs text-muted-foreground">
                                                {table.is_occupied
                                                    ? 'Sin pedido registrado aún'
                                                    : 'Lista para recibir clientes'}
                                            </p>
                                        )}
                                    </CardContent>

                                    <CardFooter className="gap-2 pt-0">
                                        <Button
                                            variant={
                                                table.is_occupied
                                                    ? 'outline'
                                                    : 'default'
                                            }
                                            className="flex-1"
                                            disabled={isPending(
                                                `table-${table.id}`,
                                            )}
                                            onClick={() => handleToggle(table)}
                                        >
                                            {isPending(`table-${table.id}`) && (
                                                <Loader2 className="size-4 animate-spin" />
                                            )}
                                            {table.is_occupied
                                                ? 'Liberar mesa'
                                                : 'Ocupar mesa'}
                                        </Button>

                                        <Button
                                            asChild
                                            size="icon"
                                            variant="outline"
                                            title={`Abrir carta QR de Mesa #${table.public_id}`}
                                        >
                                            <a
                                                href={`/menu/mesa/${table.public_id}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={`Abrir carta QR de Mesa #${table.public_id}`}
                                            >
                                                <QrCode className="size-4 text-primary" />
                                            </a>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>
                )}

                <div className="flex items-center justify-end text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                        <ExternalLink className="size-3.5" />
                        El botón QR abre la carta pública sin autenticación para
                        cada mesa.
                    </span>
                </div>
            </div>
        </>
    );
}

TablesIndex.layout = {
    breadcrumbs: [{ title: 'Mesas', href: '/tables' }],
};
