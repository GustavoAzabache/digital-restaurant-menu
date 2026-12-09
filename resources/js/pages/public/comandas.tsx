import { Head } from '@inertiajs/react';
import { ChefHat, Check, ClipboardList, Eye, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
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
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { usePendingAction } from '@/hooks/use-pending-action';
import { formatCurrency } from '@/lib/dish-media';
import { cn } from '@/lib/utils';
import type { Order, OrderStatus, SelectOption } from '@/types/restaurant';

interface Props {
    orders: Order[];
    statuses: SelectOption<OrderStatus>[];
}

export default function ComandasIndex({ orders, statuses }: Props) {
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const getStatusLabel = (value: OrderStatus) =>
        statuses.find((s) => s.value === value)?.label ?? value;

    // Dos secciones: por cobrar (pendientes y pagadas aún sin enviar
    // a cocina) y las que ya están en cocina. Sin sección de
    // terminadas.
    const toBillOrders = orders.filter(
        (order) => order.status === 'pendiente' || order.status === 'pagado',
    );
    const cookingOrders = orders.filter(
        (order) => order.status === 'preparando',
    );

    // El mozo no controla la velocidad de la cocina, solo atiende.
    const { run, isPending } = usePendingAction();

    function changeStatus(order: Order, status: OrderStatus) {
        run({
            key: `comanda-${order.id}`,
            url: `/comandas/${order.id}/status`,
            data: { status },
            successMessage:
                status === 'servido'
                    ? `Mesa #${order.table?.number ?? order.table_id} marcada como servida`
                    : `Mesa #${order.table?.number ?? order.table_id} enviada a cocina`,
            errorMessage: 'No se pudo actualizar la comanda',
        });
    }

    // Máquina de estados de la comanda: mientras no vaya a cocina
    // (pendiente o pagado) solo se ofrece "Enviar a cocina"; ya en
    // cocina solo "Marcar servido".
    function statusAction(order: Order): ReactNode {
        const busy = isPending(`comanda-${order.id}`);

        if (order.status === 'preparando') {
            return (
                <Button
                    type="button"
                    size="sm"
                    className="flex-1"
                    disabled={busy}
                    aria-busy={busy}
                    onClick={() => changeStatus(order, 'servido')}
                >
                    {busy ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : (
                        <Check className="size-4" />
                    )}
                    {busy ? 'Guardando…' : 'Marcar servido'}
                </Button>
            );
        }

        return (
            <Button
                type="button"
                size="sm"
                className="flex-1"
                disabled={busy}
                aria-busy={busy}
                onClick={() => changeStatus(order, 'preparando')}
            >
                {busy ? (
                    <Loader2 className="size-4 animate-spin" />
                ) : (
                    <ChefHat className="size-4" />
                )}
                {busy ? 'Guardando…' : 'Enviar a cocina'}
            </Button>
        );
    }

    function renderCard(order: Order, action?: ReactNode) {
        return (
            <Card
                key={order.id}
                aria-busy={isPending(`comanda-${order.id}`)}
                className={cn(
                    'flex animate-in flex-col justify-between transition-opacity duration-300 fade-in-0 slide-in-from-bottom-1',
                    isPending(`comanda-${order.id}`) && 'opacity-70',
                    order.status === 'pendiente' &&
                        'border-amber-300/80 ring-1 ring-amber-200/60',
                )}
            >
                <CardHeader className="flex-row items-start justify-between gap-2 pb-1">
                    <div>
                        <CardTitle className="text-base font-bold">
                            Mesa #{order.table?.number ?? order.table_id}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                            Orden #{order.id}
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
                                        {dish.pivot?.quantity ?? 1}x
                                    </strong>
                                    {dish.name}
                                </span>
                                <span className="shrink-0 text-muted-foreground tabular-nums">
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

                    <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                        <span>Total</span>
                        <span className="text-primary tabular-nums">
                            {formatCurrency(order.total)}
                        </span>
                    </div>
                </CardContent>

                <CardFooter className="gap-2 pt-0">
                    {action}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={action ? 'px-3' : 'w-full'}
                        onClick={() => setSelectedOrder(order)}
                        aria-label={`Ver detalle de la orden ${order.id}`}
                    >
                        <Eye className="size-4" />
                        {action ? '' : 'Ver detalle'}
                    </Button>
                </CardFooter>
            </Card>
        );
    }

    return (
        <>
            <Head title="Comandas" />

            <div className="min-h-screen bg-background text-foreground">
                <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-burgundy text-white shadow-xs">
                                <AppLogoIcon className="size-5 text-white" />
                            </div>
                            <div className="min-w-0 leading-tight">
                                <p className="truncate font-display text-base font-bold text-primary italic sm:text-lg">
                                    Comandas
                                </p>
                                <p className="text-xs font-medium text-muted-foreground">
                                    Pedidos de las mesas por atender
                                </p>
                            </div>
                        </div>

                        <span className="hidden shrink-0 rounded-full border border-primary/20 bg-accent px-2.5 py-1 text-xs font-semibold text-primary sm:inline-flex">
                            {orders.length}{' '}
                            {orders.length === 1 ? 'comanda' : 'comandas'}
                        </span>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:pt-10">
                    <p className="sr-only" role="status" aria-live="polite">
                        {toBillOrders.length} por atender,{' '}
                        {cookingOrders.length} en preparación
                    </p>
                    {orders.length === 0 ? (
                        <div className="mx-auto mt-16 max-w-sm rounded-2xl border border-border bg-card p-8 text-center shadow-xs">
                            <ClipboardList className="mx-auto mb-4 size-10 text-muted-foreground/60" />
                            <h1 className="text-lg font-bold text-foreground">
                                No hay comandas por atender
                            </h1>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Cuando las mesas hagan pedidos, aparecerán aquí
                                ordenados por hora.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {/* Pedidos que faltan cobrar */}
                            <section>
                                <div className="mb-3 flex items-center gap-2">
                                    <h2 className="text-sm font-bold tracking-wide text-foreground uppercase">
                                        Pendiente
                                    </h2>
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 tabular-nums transition-colors">
                                        {toBillOrders.length}
                                    </span>
                                </div>

                                {toBillOrders.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
                                        Sin pedidos esperando cobro.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        {toBillOrders.map((order) =>
                                            renderCard(
                                                order,
                                                statusAction(order),
                                            ),
                                        )}
                                    </div>
                                )}
                            </section>

                            {/* Pedidos en cocina */}
                            <section>
                                <div className="mb-3 flex items-center gap-2">
                                    <h2 className="text-sm font-bold tracking-wide text-foreground uppercase">
                                        En preparación
                                    </h2>
                                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
                                        {cookingOrders.length}
                                    </span>
                                </div>

                                {cookingOrders.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
                                        Sin pedidos en cocina.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        {cookingOrders.map((order) =>
                                            renderCard(
                                                order,
                                                statusAction(order),
                                            ),
                                        )}
                                    </div>
                                )}
                            </section>
                        </div>
                    )}
                </main>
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
                                        Mesa #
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
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
