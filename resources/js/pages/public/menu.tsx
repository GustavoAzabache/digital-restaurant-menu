import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { Minus, Plus, ShoppingBag, Utensils } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { type Dish, type DishType, type SelectOption, type Table } from '@/types/restaurant';

interface Props {
    table: Table;
    dishes: Dish[];
    types: SelectOption<DishType>[];
}

export default function PublicMenu({ table, dishes, types }: Props) {
    const [activeTab, setActiveTab] = useState<DishType>(types[0]?.value ?? 'entradas');
    const [cart, setCart] = useState<Record<number, number>>({});
    const [submitting, setSubmitting] = useState(false);

    const { flash } = usePage<{ flash?: { success?: string } }>().props;

    const addItem = (dishId: number) => {
        setCart((prev) => ({ ...prev, [dishId]: (prev[dishId] ?? 0) + 1 }));
    };

    const removeItem = (dishId: number) => {
        setCart((prev) => {
            const current = prev[dishId] ?? 0;
            if (current <= 1) {
                const { [dishId]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [dishId]: current - 1 };
        });
    };

    const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    const totalPrice = Object.entries(cart).reduce((sum, [id, qty]) => {
        const dish = dishes.find((d) => d.id === Number(id));
        return sum + (dish ? Number(dish.price) * qty : 0);
    }, 0);

    const handleSendOrder = () => {
        const items = Object.entries(cart).map(([dish_id, quantity]) => ({
            dish_id: Number(dish_id),
            quantity,
        }));

        setSubmitting(true);
        router.post(
            `/menu/mesa/${table.number}/order`,
            { items },
            {
                preserveScroll: true,
                onSuccess: () => setCart({}),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const filteredDishes = dishes.filter((d) => d.type === activeTab);

    return (
        <div className="min-h-screen bg-background pb-28">
            <Head title={`Carta · Mesa ${table.number}`} />

            {/* Cabecera fija móvil */}
            <header className="sticky top-0 z-10 border-b bg-background/95 px-4 py-3 backdrop-blur">
                <div className="mx-auto flex max-w-lg items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Utensils className="h-5 w-5 text-primary" />
                        <span className="font-bold">Nuestra Carta</span>
                    </div>
                    <Badge variant="secondary" className="text-sm font-semibold">
                        Mesa #{table.number}
                    </Badge>
                </div>

                {/* Pestañas de categorías */}
                <div className="mx-auto mt-3 flex max-w-lg gap-2 overflow-x-auto pb-1">
                    {types.map((t) => (
                        <Button
                            key={t.value}
                            size="sm"
                            variant={activeTab === t.value ? 'default' : 'outline'}
                            className="rounded-full"
                            onClick={() => setActiveTab(t.value)}
                        >
                            {t.label}
                        </Button>
                    ))}
                </div>
            </header>

            <main className="mx-auto max-w-lg space-y-3 p-4">
                {flash?.success && (
                    <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm font-medium text-green-700 dark:text-green-400">
                        {flash.success}
                    </div>
                )}

                {filteredDishes.map((dish) => {
                    const qty = cart[dish.id] ?? 0;

                    return (
                        <Card key={dish.id}>
                            <CardContent className="flex items-start justify-between gap-3 p-4">
                                <div className="space-y-1.5">
                                    <h3 className="font-semibold leading-tight">{dish.name}</h3>
                                    {dish.ingredients && dish.ingredients.length > 0 && (
                                        <p className="text-xs text-muted-foreground">
                                            {dish.ingredients.join(', ')}
                                        </p>
                                    )}
                                    {dish.allergens && dish.allergens.length > 0 && (
                                        <div className="flex flex-wrap gap-1 pt-0.5">
                                            {dish.allergens.map((a) => (
                                                <Badge key={a} variant="outline" className="text-[10px]">
                                                    {a}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                    <p className="pt-1 font-bold text-primary">
                                        S/ {Number(dish.price).toFixed(2)}
                                    </p>
                                </div>

                                {/* Controles + / - */}
                                <div className="flex shrink-0 items-center gap-2 self-end">
                                    {qty > 0 ? (
                                        <>
                                            <Button
                                                size="icon"
                                                variant="outline"
                                                className="h-8 w-8 rounded-full"
                                                onClick={() => removeItem(dish.id)}
                                            >
                                                <Minus className="h-4 w-4" />
                                            </Button>
                                            <span className="w-5 text-center text-sm font-bold">{qty}</span>
                                            <Button
                                                size="icon"
                                                className="h-8 w-8 rounded-full"
                                                onClick={() => addItem(dish.id)}
                                            >
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            className="rounded-full"
                                            onClick={() => addItem(dish.id)}
                                        >
                                            Agregar
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </main>

            {/* Barra flotante inferior para enviar pedido */}
            {totalItems > 0 && (
                <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background p-4 shadow-lg">
                    <div className="mx-auto max-w-lg">
                        <Button
                            className="w-full justify-between py-6 text-base font-bold"
                            disabled={submitting}
                            onClick={handleSendOrder}
                        >
                            <span className="flex items-center gap-2">
                                <ShoppingBag className="h-5 w-5" />
                                Pedir ({totalItems})
                            </span>
                            <span>S/ {totalPrice.toFixed(2)}</span>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ... todo el código de tu componente PublicMenu ...

PublicMenu.layout = (page: React.ReactNode) => page;

