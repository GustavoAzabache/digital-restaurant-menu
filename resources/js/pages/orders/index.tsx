import { Head } from '@inertiajs/react';
import {
    ClipboardList,
    Eye,
    LayoutGrid,
    List,
    MoreHorizontal,
    Search,
    Loader2,
} from 'lucide-react';
import { useState } from 'react';
import { OrderStatusBadge } from '@/components/restaurant/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/dish-media';
import { cn } from '@/lib/utils';
import type { Order, OrderStatus, SelectOption } from '@/types/restaurant';
import { usePendingAction } from '@/hooks/use-pending-action';

interface Props {
    orders: Order[];
    statuses: SelectOption<OrderStatus>[];
}

const NEXT_STATUS_ACTION: Partial<
    Record<OrderStatus, { next: OrderStatus; label: string }>
> = {
    pendiente: { next: 'preparando', label: 'Preparar' },
    preparando: { next: 'servido', label: 'Marcar servido' },
    servido: { next: 'pagado', label: 'Marcar pagado' },
};

function formatDateTime(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('es-PE', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function OrdersIndex({ orders, statuses }: Props) {
    const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>(
        'all',
    );
    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const { run, isPending: isActionPending } = usePendingAction();

    const handleStatusChange = (orderId: number, status: OrderStatus) => {
        run({
            key: `order-${orderId}`,
            url: `/orders/${orderId}/status`,
            data: { status },
            successMessage: `Pedido #${orderId} actualizado`,
            errorMessage: `No se pudo actualizar el pedido #${orderId}`,
            onSuccess: () => {
                if (selectedOrder?.id === orderId) {
                    setSelectedOrder((prev) =>
                        prev ? { ...prev, status } : null,
                    );
                }
            },
        });
    };

    const getStatusLabel = (value: OrderStatus) =>
        statuses.find((s) => s.value === value)?.label ?? value;

    const getDishSummary = (order: Order): string => {
        if (!order.dishes || order.dishes.length === 0) return 'Sin platillos';
        return order.dishes
            .map((d) => `${d.pivot?.quantity ?? 1}x ${d.name}`)
            .join(', ');
    };

    const query = search.trim().toLowerCase();
    const filteredOrders = orders.filter((order) => {
        if (statusFilter !== 'all' && order.status !== statusFilter) {
            return false;
        }
        if (!query) return true;
        const orderNum = `#${order.id}`;
        const tableNum = `mesa ${order.table?.number ?? order.table_id}`;
        const dishNames = (order.dishes ?? [])
            .map((d) => d.name.toLowerCase())
            .join(' ');
        return (
            orderNum.includes(query) ||
            String(order.id).includes(query) ||
            tableNum.includes(query) ||
            dishNames.includes(query)
        );
    });

    return (
        <>
            <Head title="Órdenes" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Control de Órdenes
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Seguimiento de comandas en cocina, entrega y cobro
                            en mesa.
                        </p>
                    </div>

                    <div
                        role="group"
                        aria-label="Cambiar vista"
                        className="inline-flex rounded-xl border border-border bg-card p-1"
                    >
                        <button
                            type="button"
                            onClick={() => setViewMode('table')}
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                                viewMode === 'table'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <List className="size-3.5" />
                            Tabla
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('cards')}
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                                viewMode === 'cards'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <LayoutGrid className="size-3.5" />
                            Comandas
                        </button>
                    </div>
                </div>

                {/* Barra de filtros y búsqueda */}
                <Card className="py-4">
                    <CardContent className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                            <button
                                type="button"
                                onClick={() => setStatusFilter('all')}
                                className={cn(
                                    'shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                                    statusFilter === 'all'
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'border border-border bg-background text-foreground hover:bg-secondary',
                                )}
                            >
                                Todas ({orders.length})
                            </button>
                            {statuses.map((st) => {
                                const count = orders.filter(
                                    (o) => o.status === st.value,
                                ).length;
                                const active = statusFilter === st.value;

                                return (
                                    <button
                                        key={st.value}
                                        type="button"
                                        onClick={() =>
                                            setStatusFilter(st.value)
                                        }
                                        className={cn(
                                            'shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                                            active
                                                ? 'bg-primary text-primary-foreground shadow-xs'
                                                : 'border border-border bg-background text-foreground hover:bg-secondary',
                                        )}
                                    >
                                        {st.label} ({count})
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative w-full lg:w-72">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar #orden, mesa o platillo..."
                                aria-label="Buscar órdenes"
                                className="h-9.5 rounded-xl bg-background pl-9"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Contenido principal */}
                {filteredOrders.length === 0 ? (
                    <Card className="p-12 text-center">
                        <ClipboardList className="mx-auto mb-3 size-9 text-muted-foreground/60" />
                        <p className="font-semibold text-foreground">
                            {orders.length === 0
                                ? 'Aún no hay órdenes registradas'
                                : 'No hay órdenes que coincidan con el filtro'}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {orders.length === 0
                                ? 'Cuando un cliente envíe su pedido desde el QR de mesa aparecerá aquí.'
                                : 'Prueba limpiar la búsqueda o seleccionar otro estado.'}
                        </p>
                    </Card>
                ) : viewMode === 'table' ? (
                    <Card className="overflow-hidden py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-secondary/50 text-xs font-semibold text-muted-foreground">
                                        <th className="px-5 py-3.5">
                                            N° Orden
                                        </th>
                                        <th className="px-4 py-3.5">Mesa</th>
                                        <th className="px-4 py-3.5">
                                            Platillos
                                        </th>
                                        <th className="px-4 py-3.5">
                                            Fecha / Hora
                                        </th>
                                        <th className="px-4 py-3.5 text-right">
                                            Importe
                                        </th>
                                        <th className="px-4 py-3.5">Estado</th>
                                        <th className="px-5 py-3.5 text-right">
                                            Acciones
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {filteredOrders.map((order) => {
                                        const nextAction =
                                            NEXT_STATUS_ACTION[order.status];
                                        const isPending =
                                            order.status === 'pendiente';

                                        return (
                                            <tr
                                                key={order.id}
                                                className={cn(
                                                    'transition-colors hover:bg-secondary/45',
                                                    isPending &&
                                                        'bg-amber-50/45 dark:bg-amber-500/8',
                                                )}
                                            >
                                                <td className="px-5 py-3.5 font-bold whitespace-nowrap text-foreground tabular-nums">
                                                    #{order.id}
                                                </td>
                                                <td className="px-4 py-3.5 font-medium whitespace-nowrap text-foreground">
                                                    Mesa #
                                                    {order.table?.number ??
                                                        order.table_id}
                                                </td>
                                                <td className="max-w-xs truncate px-4 py-3.5 text-muted-foreground">
                                                    {getDishSummary(order)}
                                                </td>
                                                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {formatDateTime(
                                                        order.created_at,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5 text-right font-bold whitespace-nowrap text-primary tabular-nums">
                                                    {formatCurrency(
                                                        order.total,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <OrderStatusBadge
                                                        status={order.status}
                                                        label={getStatusLabel(
                                                            order.status,
                                                        )}
                                                    />
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        {nextAction && (
                                                            <Button
                                                                size="sm"
                                                                disabled={isActionPending(
                                                                    `order-${order.id}`,
                                                                )}
                                                                onClick={() =>
                                                                    handleStatusChange(
                                                                        order.id,
                                                                        nextAction.next,
                                                                    )
                                                                }
                                                            >
                                                                {isActionPending(
                                                                    `order-${order.id}`,
                                                                ) && (
                                                                    <Loader2 className="size-4 animate-spin" />
                                                                )}
                                                                {
                                                                    nextAction.label
                                                                }
                                                            </Button>
                                                        )}

                                                        <Button
                                                            size="icon"
                                                            variant="outline"
                                                            className="size-8.5"
                                                            aria-label={`Ver detalle de orden #${order.id}`}
                                                            onClick={() =>
                                                                setSelectedOrder(
                                                                    order,
                                                                )
                                                            }
                                                        >
                                                            <Eye className="size-4" />
                                                        </Button>

                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger
                                                                asChild
                                                            >
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    className="size-8.5"
                                                                    aria-label={`Cambiar estado de orden #${order.id}`}
                                                                >
                                                                    <MoreHorizontal className="size-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent
                                                                align="end"
                                                                className="w-48 rounded-xl"
                                                            >
                                                                <DropdownMenuLabel className="text-xs text-muted-foreground">
                                                                    Cambiar
                                                                    estado
                                                                </DropdownMenuLabel>
                                                                <DropdownMenuSeparator />
                                                                {statuses.map(
                                                                    (st) => (
                                                                        <DropdownMenuItem
                                                                            key={
                                                                                st.value
                                                                            }
                                                                            disabled={
                                                                                order.status ===
                                                                                    st.value ||
                                                                                isActionPending(
                                                                                    `order-${order.id}`,
                                                                                )
                                                                            }
                                                                            onClick={() =>
                                                                                handleStatusChange(
                                                                                    order.id,
                                                                                    st.value,
                                                                                )
                                                                            }
                                                                            className="cursor-pointer"
                                                                        >
                                                                            {
                                                                                st.label
                                                                            }
                                                                        </DropdownMenuItem>
                                                                    ),
                                                                )}
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {filteredOrders.map((order) => (
                            <Card
                                key={order.id}
                                className={cn(
                                    'flex flex-col justify-between',
                                    order.status === 'pendiente' &&
                                        'border-amber-300/90 dark:border-amber-500/40',
                                )}
                            >
                                <CardHeader className="flex flex-row items-start justify-between gap-2 pb-1">
                                    <div>
                                        <CardTitle className="text-base font-bold">
                                            Orden #{order.id} · Mesa #
                                            {order.table?.number ??
                                                order.table_id}
                                        </CardTitle>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            {formatDateTime(order.created_at)}
                                        </p>
                                    </div>
                                    <OrderStatusBadge
                                        status={order.status}
                                        label={getStatusLabel(order.status)}
                                    />
                                </CardHeader>

                                <CardContent className="space-y-3 text-sm">
                                    <ul className="divide-y divide-border rounded-xl border border-border bg-background/60 px-3">
                                        {order.dishes?.map((dish) => (
                                            <li
                                                key={dish.id}
                                                className="flex justify-between gap-2 py-2"
                                            >
                                                <span className="truncate">
                                                    <strong className="mr-1.5 text-primary">
                                                        {dish.pivot?.quantity}x
                                                    </strong>
                                                    {dish.name}
                                                </span>
                                                <span className="shrink-0 text-muted-foreground tabular-nums">
                                                    {formatCurrency(
                                                        Number(
                                                            dish.pivot
                                                                ?.unit_price,
                                                        ) *
                                                            (dish.pivot
                                                                ?.quantity ??
                                                                1),
                                                    )}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                                        <span>Total</span>
                                        <span className="text-primary tabular-nums">
                                            {formatCurrency(order.total)}
                                        </span>
                                    </div>
                                </CardContent>

                                <CardFooter className="flex flex-wrap gap-2 pt-0">
                                    {statuses.map((st) => (
                                        <Button
                                            key={st.value}
                                            size="sm"
                                            variant={
                                                order.status === st.value
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            disabled={
                                                order.status === st.value ||
                                                isActionPending(
                                                    `order-${order.id}`,
                                                )
                                            }
                                            onClick={() =>
                                                handleStatusChange(
                                                    order.id,
                                                    st.value,
                                                )
                                            }
                                        >
                                            {st.label}
                                        </Button>
                                    ))}
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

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
                                    Registrada el{' '}
                                    {formatDateTime(selectedOrder.created_at)}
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
                                    Cambiar estado de la orden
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
                                                isActionPending(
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

OrdersIndex.layout = {
    breadcrumbs: [{ title: 'Órdenes', href: '/orders' }],
};
