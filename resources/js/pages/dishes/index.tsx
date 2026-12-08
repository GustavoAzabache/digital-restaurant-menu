import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type BreadcrumbItem } from '@/types';
import { type Dish, type DishType, type SelectOption } from '@/types/restaurant';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Carta / Platillos', href: '/dishes' },
];

interface Props {
    dishes: Dish[];
    types: SelectOption<DishType>[];
}

export default function DishesIndex({ dishes, types }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Carta de Platillos" />

            <div className="flex flex-col gap-8 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Carta del Restaurante</h1>
                    <p className="text-sm text-muted-foreground">
                        Platillos disponibles, ingredientes y advertencias de alérgenos.
                    </p>
                </div>

                {types.map((typeOption) => {
                    const sectionDishes = dishes.filter((d) => d.type === typeOption.value);

                    return (
                        <section key={typeOption.value} className="space-y-4">
                            <h2 className="border-b pb-2 text-xl font-semibold">{typeOption.label}</h2>

                            {sectionDishes.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    No hay platillos registrados en esta categoría.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {sectionDishes.map((dish) => (
                                        <Card key={dish.id}>
                                            <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                                                <CardTitle className="text-base">{dish.name}</CardTitle>
                                                <span className="shrink-0 font-bold text-primary">
                                                    S/ {Number(dish.price).toFixed(2)}
                                                </span>
                                            </CardHeader>

                                            <CardContent className="space-y-3 text-sm">
                                                {dish.ingredients && dish.ingredients.length > 0 && (
                                                    <p className="text-muted-foreground">
                                                        <span className="font-medium text-foreground">Ingredientes: </span>
                                                        {dish.ingredients.join(', ')}
                                                    </p>
                                                )}

                                                {dish.allergens && dish.allergens.length > 0 && (
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="text-xs font-medium text-destructive">
                                                            Alérgenos:
                                                        </span>
                                                        {dish.allergens.map((allergen) => (
                                                            <Badge key={allergen} variant="outline" className="text-xs">
                                                                {allergen}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </section>
                    );
                })}
            </div>
        </AppLayout>
    );
}
