import { Head, Link } from '@inertiajs/react';
import {
    Armchair,
    ArrowRight,
    CheckCircle2,
    Clock,
    ExternalLink,
    Eye,
    Utensils,
    UtensilsCrossed,
    Loader2,
} from 'lucide-react';
import { useState } from 'react';
import { StatCard } from '@/components/restaurant/stat-card';
import {
    AvailabilityBadge,
    OrderStatusBadge,
    TableStatusBadge,
} from '@/components/restaurant/status-badge';
import { TablePictogram } from '@/components/restaurant/table-pictogram';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    formatCurrency,
    getDishImage,
    getDishTypeLabel,
} from '@/lib/dish-media';
import { dashboard } from '@/routes';
import type {
    Dish,
    Order,
    OrderStatus,
    SelectOption,
    Table,
} from '@/types/restaurant';
import { usePendingAction } from '@/hooks/use-pending-action';

interface DashboardStats {
    availableTables: number;
    totalTables: number;
    ordersToday: number;
    preparingOrders: number;
    deliveredOrders: number;
}

interface Props {
    stats: DashboardStats;
    tables: Table[];
    recentOrders: Order[];
    dishes: Dish[];
    statuses: SelectOption<OrderStatus>[];
}

function formatTime(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function getTableVisualState(
    table: Table,
): 'available' | 'occupied' | 'waiting' {
    if (!table.is_occupied) return 'available';
    const activeOrder = table.orders?.[0];
    if (activeOrder?.status === 'pendiente') return 'waiting';
    return 'occupied';
}

export default function Dashboard({
    stats,
    tables = [],
    recentOrders = [],
    dishes = [],
    statuses = [],
}: Props) {
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [selectedTable, setSelectedTable] = useState<Table | null>(null);

    const getStatusLabel = (value: OrderStatus) =>
        statuses.find((s) => s.value === value)?.label ?? value;

    const { run, isPending } = usePendingAction();

    const handleToggleTable = (table: Table) => {
        run({
            key: `table-${table.id}`,
            url: `/tables/${table.id}/toggle`,
            successMessage: table.is_occupied
                ? `Mesa #${table.number} liberada`
                : `Mesa #${table.number} ocupada`,
            errorMessage: `No se pudo cambiar la mesa #${table.number}`,
            onSuccess: () => setSelectedTable(null),
        });
    };

    const handleStatusChange = (orderId: number, status: OrderStatus) => {
        run({
            key: `order-${orderId}`,
            url: `/orders/${orderId}/status`,
            data: { status },
            successMessage: `Pedido #${orderId} actualizado`,
            errorMessage: `No se pudo actualizar el pedido #${orderId}`,
            onSuccess: () => setSelectedOrder(null),
        });
    };

    const getDishSummary = (order: Order): string => {
        if (!order.dishes || order.dishes.length === 0) return 'Sin platillos';
        const first = order.dishes[0];
        const qty = first.pivot?.quantity ?? 1;
        if (order.dishes.length === 1) {
            return `${qty}x ${first.name}`;
        }
        return `${qty}x ${first.name} +${order.dishes.length - 1}`;
    };

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Encabezado de sección */}
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Panel General
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Resumen operativo en tiempo real del salón, cocina y
                            carta.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                            <Link href="/tables">
                                <Armchair className="size-4" />
                                Mesas
                            </Link>
                        </Button>
                        <Button asChild size="sm">
                            <Link href="/orders">
                                Ver órdenes
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Tarjetas de indicadores reales */}
                <section
                    aria-label="Indicadores principales"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                    <StatCard
                        label="Mesas Disponibles"
                        value={`${stats.availableTables} / ${stats.totalTables}`}
                        icon={Armchair}
                        tone="success"
                    />
                    <StatCard
                        label="Órdenes Hoy"
                        value={stats.ordersToday}
                        icon={Utensils}
                        tone="info"
                    />
                    <StatCard
                        label="En Preparación"
                        value={stats.preparingOrders}
                        icon={Clock}
                        tone="warning"
                    />
                    <StatCard
                        label="Entregadas"
                        value={stats.deliveredOrders}
                        icon={CheckCircle2}
                        tone="success"
                    />
                </section>

                {/* Paneles principales: Estado de Mesas + Órdenes Recientes */}
                <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                    {/* Panel de Estado de Mesas */}
                    <Card className="xl:col-span-5">
                        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-1">
                            <div>
                                <CardTitle className="text-base font-bold text-foreground">
                                    Estado de Mesas
                                </CardTitle>
                                <p className="text-xs text-muted-foreground">
                                    Haz clic en una mesa para gestionar su
                                    estado
                                </p>
                            </div>
                            <Link
                                href="/tables"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-brand-accent"
                            >
                                Ver todas
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col justify-between gap-5">
                            {tables.length === 0 ? (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No hay mesas registradas.
                                </p>
                            ) : (
                                <div className="grid grid-cols-3 justify-items-center gap-3 sm:grid-cols-5">
                                    {tables.map((table) => {
                                        const visualState =
                                            getTableVisualState(table);
                                        return (
                                            <button
                                                key={table.id}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedTable(table)
                                                }
                                                className="group flex cursor-pointer flex-col items-center rounded-xl p-1 transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                            >
                                                <TablePictogram
                                                    number={table.number}
                                                    state={visualState}
                                                    size="sm"
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Leyenda de estados */}
                            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border pt-3.5 text-xs font-medium text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 rounded-full bg-status-success" />
                                    Ocupada
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 rounded-full bg-[#C9B9AD]" />
                                    Disponible
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2.5 rounded-full bg-status-warning" />
                                    En espera
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Panel de Órdenes Recientes */}
                    <Card className="xl:col-span-7">
                        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-1">
                            <div>
                                <CardTitle className="text-base font-bold text-foreground">
                                    Órdenes Recientes
                                </CardTitle>
                                <p className="text-xs text-muted-foreground">
                                    Últimas comandas registradas en el sistema
                                </p>
                            </div>
                            <Link
                                href="/orders"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-brand-accent"
                            >
                                Ver todas
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </CardHeader>

                        <CardContent>
                            {recentOrders.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-border py-10 text-center">
                                    <p className="text-sm font-medium text-foreground">
                                        Sin órdenes registradas aún
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Los pedidos enviados desde los QR de
                                        mesa aparecerán aquí.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
                                                <th className="py-2.5 pr-3">
                                                    N° Orden
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Mesa
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Platillos
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Estado
                                                </th>
                                                <th className="px-3 py-2.5 text-right">
                                                    Hora
                                                </th>
                                                <th className="py-2.5 pl-2 text-right">
                                                    <span className="sr-only">
                                                        Detalle
                                                    </span>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {recentOrders.map((order) => (
                                                <tr
                                                    key={order.id}
                                                    className="transition-colors hover:bg-secondary/45"
                                                >
                                                    <td className="py-3 pr-3 font-semibold text-foreground tabular-nums">
                                                        #{order.id}
                                                    </td>
                                                    <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">
                                                        Mesa{' '}
                                                        {order.table?.number ??
                                                            order.table_id}
                                                    </td>
                                                    <td className="max-w-[180px] truncate px-3 py-3 text-foreground">
                                                        {getDishSummary(order)}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <OrderStatusBadge
                                                            status={
                                                                order.status
                                                            }
                                                            label={getStatusLabel(
                                                                order.status,
                                                            )}
                                                        />
                                                    </td>
                                                    <td className="px-3 py-3 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                                                        {formatTime(
                                                            order.created_at,
                                                        )}
                                                    </td>
                                                    <td className="py-3 pl-2 text-right">
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Ver detalle de orden #${order.id}`}
                                                            className="size-8"
                                                            onClick={() =>
                                                                setSelectedOrder(
                                                                    order,
                                                                )
                                                            }
                                                        >
                                                            <Eye className="size-4 text-primary" />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </section>

                {/* Panel de Menú de Platillos */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-1">
                        <div>
                            <CardTitle className="text-base font-bold text-foreground">
                                Menú de Platillos
                            </CardTitle>
                            <p className="text-xs text-muted-foreground">
                                Platillos activos en la carta digital del
                                restaurante
                            </p>
                        </div>
                        <Button asChild variant="outline" size="sm">
                            <Link href="/dishes">
                                <UtensilsCrossed className="size-4" />
                                Ver carta completa
                            </Link>
                        </Button>
                    </CardHeader>

                    <CardContent>
                        {dishes.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No hay platillos registrados.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
                                            <th className="py-2.5 pr-3">
                                                Platillo
                                            </th>
                                            <th className="hidden px-3 py-2.5 md:table-cell">
                                                Ingredientes
                                            </th>
                                            <th className="px-3 py-2.5 text-right">
                                                Precio
                                            </th>
                                            <th className="py-2.5 pl-3 text-right">
                                                Estado
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {dishes.map((dish) => (
                                            <tr
                                                key={dish.id}
                                                className="transition-colors hover:bg-secondary/45"
                                            >
                                                <td className="py-3 pr-3">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={getDishImage(
                                                                dish,
                                                            )}
                                                            alt={dish.name}
                                                            loading="lazy"
                                                            className="size-11 shrink-0 rounded-xl border border-border object-cover"
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="truncate font-semibold text-foreground">
                                                                {dish.name}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {getDishTypeLabel(
                                                                    dish.type,
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="hidden max-w-sm truncate px-3 py-3 text-xs text-muted-foreground md:table-cell">
                                                    {dish.ingredients?.join(
                                                        ', ',
                                                    ) || '—'}
                                                </td>
                                                <td className="px-3 py-3 text-right font-bold whitespace-nowrap text-primary tabular-nums">
                                                    {formatCurrency(dish.price)}
                                                </td>
                                                <td className="py-3 pl-3 text-right">
                                                    <AvailabilityBadge
                                                        available
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Modal de Detalle de Mesa */}
            <Dialog
                open={selectedTable !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedTable(null);
                }}
            >
                <DialogContent className="max-w-sm rounded-2xl">
                    {selectedTable && (
                        <div className="space-y-4">
                            <DialogHeader>
                                <div className="flex items-center justify-between pr-6">
                                    <DialogTitle className="text-lg font-bold">
                                        Mesa #{selectedTable.number}
                                    </DialogTitle>
                                    <TableStatusBadge
                                        isOccupied={selectedTable.is_occupied}
                                        hasPendingOrder={
                                            selectedTable.orders?.[0]
                                                ?.status === 'pendiente'
                                        }
                                    />
                                </div>
                                <DialogDescription>
                                    Gestión rápida de disponibilidad y acceso QR
                                </DialogDescription>
                            </DialogHeader>

                            {selectedTable.orders?.[0] ? (
                                <div className="space-y-2 rounded-xl border border-border bg-background/70 p-3.5 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-foreground">
                                            Orden activa #
                                            {selectedTable.orders[0].id}
                                        </span>
                                        <OrderStatusBadge
                                            status={
                                                selectedTable.orders[0].status
                                            }
                                            label={getStatusLabel(
                                                selectedTable.orders[0].status,
                                            )}
                                        />
                                    </div>
                                    <p className="text-muted-foreground">
                                        Total:{' '}
                                        <strong className="text-primary tabular-nums">
                                            {formatCurrency(
                                                selectedTable.orders[0].total,
                                            )}
                                        </strong>
                                    </p>
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    {selectedTable.is_occupied
                                        ? 'Mesa ocupada sin comanda activa.'
                                        : 'Mesa libre, lista para recibir comensales.'}
                                </p>
                            )}

                            <div className="flex flex-col gap-2">
                                <Button
                                    variant={
                                        selectedTable.is_occupied
                                            ? 'outline'
                                            : 'default'
                                    }
                                    className="w-full"
                                    disabled={isPending(
                                        `table-${selectedTable.id}`,
                                    )}
                                    onClick={() =>
                                        handleToggleTable(selectedTable)
                                    }
                                >
                                    {isPending(`table-${selectedTable.id}`) && (
                                        <Loader2 className="size-4 animate-spin" />
                                    )}
                                    {selectedTable.is_occupied
                                        ? 'Liberar mesa'
                                        : 'Ocupar mesa'}
                                </Button>
                                <Button
                                    asChild
                                    variant="ghost"
                                    size="sm"
                                    className="w-full"
                                >
                                    <a
                                        href={`/menu/mesa/${selectedTable.number}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <ExternalLink className="size-4" />
                                        Abrir Carta QR de Mesa #
                                        {selectedTable.number}
                                    </a>
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Modal de Detalle de Orden */}
            <Dialog
                open={selectedOrder !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedOrder(null);
                }}
            >
                <DialogContent className="max-w-md rounded-2xl">
                    {selectedOrder && (
                        <div className="space-y-4">
                            <DialogHeader>
                                <div className="flex items-center justify-between pr-6">
                                    <DialogTitle className="text-lg font-bold">
                                        Orden #{selectedOrder.id} · Mesa #
                                        {selectedOrder.table?.number ??
                                            selectedOrder.table_id}
                                    </DialogTitle>
                                    <OrderStatusBadge
                                        status={selectedOrder.status}
                                        label={getStatusLabel(
                                            selectedOrder.status,
                                        )}
                                    />
                                </div>
                                <DialogDescription>
                                    Registrada a las{' '}
                                    {formatTime(selectedOrder.created_at)}
                                </DialogDescription>
                            </DialogHeader>

                            <ul className="divide-y divide-border rounded-xl border border-border bg-background/60 px-3.5 text-sm">
                                {selectedOrder.dishes?.map((dish) => (
                                    <li
                                        key={dish.id}
                                        className="flex items-center justify-between gap-2 py-2.5"
                                    >
                                        <span>
                                            <strong className="mr-1.5 text-primary">
                                                {dish.pivot?.quantity ?? 1}x
                                            </strong>
                                            {dish.name}
                                        </span>
                                        <span className="font-medium text-muted-foreground tabular-nums">
                                            {formatCurrency(
                                                Number(
                                                    dish.pivot?.unit_price ??
                                                        dish.price,
                                                ) * (dish.pivot?.quantity ?? 1),
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <div className="flex items-center justify-between border-t border-border pt-2 text-base font-bold">
                                <span>Total</span>
                                <span className="text-primary tabular-nums">
                                    {formatCurrency(selectedOrder.total)}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Actualizar estado
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {statuses.map((st) => (
                                        <Button
                                            key={st.value}
                                            size="sm"
                                            variant={
                                                selectedOrder.status ===
                                                st.value
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            disabled={
                                                selectedOrder.status ===
                                                    st.value ||
                                                isPending(
                                                    `order-${selectedOrder.id}`,
                                                )
                                            }
                                            onClick={() =>
                                                handleStatusChange(
                                                    selectedOrder.id,
                                                    st.value,
                                                )
                                            }
                                        >
                                            {st.label}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
