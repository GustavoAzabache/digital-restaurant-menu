import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { type BreadcrumbItem } from '@/types';
import { type Order, type OrderStatus, type SelectOption } from '@/types/restaurant';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Pedidos', href: '/orders' },
];

interface Props {
    orders: Order[];
    statuses: SelectOption<OrderStatus>[];
}

export default function OrdersIndex({ orders, statuses }: Props) {
    const handleStatusChange = (orderId: number, status: OrderStatus) => {
        router.patch(`/orders/${orderId}/status`, { status }, { preserveScroll: true });
    };

    const getStatusLabel = (value: OrderStatus) =>
        statuses.find((s) => s.value === value)?.label ?? value;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pedidos" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Control de Pedidos</h1>
                    <p className="text-sm text-muted-foreground">
                        Seguimiento de comandas en cocina y cobro en mesa.
                    </p>
                </div>

                {orders.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aún no hay pedidos registrados.</p>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {orders.map((order) => (
                            <Card key={order.id} className="flex flex-col justify-between">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <div>
                                        <CardTitle className="text-lg">
                                            Pedido #{order.id} · Mesa #{order.table?.number}
                                        </CardTitle>
                                    </div>
                                    <Badge variant={order.status === 'pagado' ? 'secondary' : 'default'}>
                                        {getStatusLabel(order.status)}
                                    </Badge>
                                </CardHeader>

                                <CardContent className="space-y-3 text-sm">
                                    <ul className="divide-y">
                                        {order.dishes?.map((dish) => (
                                            <li key={dish.id} className="flex justify-between py-1.5">
                                                <span>
                                                    <strong className="mr-1.5">{dish.pivot?.quantity}x</strong>
                                                    {dish.name}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    S/ {(Number(dish.pivot?.unit_price) * (dish.pivot?.quantity ?? 1)).toFixed(2)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="flex justify-between border-t pt-2 text-base font-bold">
                                        <span>Total</span>
                                        <span>S/ {Number(order.total).toFixed(2)}</span>
                                    </div>
                                </CardContent>

                                <CardFooter className="flex flex-wrap gap-2">
                                    {statuses.map((st) => (
                                        <Button
                                            key={st.value}
                                            size="sm"
                                            variant={order.status === st.value ? 'default' : 'outline'}
                                            disabled={order.status === st.value}
                                            onClick={() => handleStatusChange(order.id, st.value)}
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
        </AppLayout>
    );
}
