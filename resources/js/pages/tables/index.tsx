import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { type BreadcrumbItem } from '@/types';
import { type Table } from '@/types/restaurant';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Mesas', href: '/tables' },
];

export default function TablesIndex({ tables }: { tables: Table[] }) {
    const handleToggle = (tableId: number) => {
        router.patch(`/tables/${tableId}/toggle`, {}, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Mesas" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Gestión de Mesas</h1>
                    <p className="text-sm text-muted-foreground">
                        Visualiza la disponibilidad en salón y cambia su estado.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {tables.map((table) => {
                        const activeOrder = table.orders?.[0];

                        return (
                            <Card key={table.id} className="flex flex-col justify-between">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-lg">Mesa #{table.number}</CardTitle>
                                    <Badge variant={table.is_occupied ? 'destructive' : 'secondary'}>
                                        {table.is_occupied ? 'Ocupada' : 'Libre'}
                                    </Badge>
                                </CardHeader>

                                <CardContent className="text-sm text-muted-foreground">
                                    {activeOrder ? (
                                        <div className="space-y-1">
                                            <p className="font-medium text-foreground">
                                                Pedido activo #{activeOrder.id}
                                            </p>
                                            <p>Total acumulado: S/ {Number(activeOrder.total).toFixed(2)}</p>
                                        </div>
                                    ) : (
                                        <p>{table.is_occupied ? 'Sin pedido registrado aún' : 'Lista para recibir clientes'}</p>
                                    )}
                                </CardContent>

                                <CardFooter>
                                    <Button
                                        variant={table.is_occupied ? 'outline' : 'default'}
                                        className="w-full"
                                        onClick={() => handleToggle(table.id)}
                                    >
                                        {table.is_occupied ? 'Liberar mesa' : 'Ocupar mesa'}
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}
