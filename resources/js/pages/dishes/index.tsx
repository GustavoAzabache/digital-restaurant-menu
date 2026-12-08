import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    LayoutGrid,
    List,
    Search,
    UtensilsCrossed,
} from 'lucide-react';
import { useState } from 'react';
import { AvailabilityBadge } from '@/components/restaurant/status-badge';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    formatCurrency,
    getDishImage,
    KITCHEN_PASS_IMAGE,
} from '@/lib/dish-media';
import { cn } from '@/lib/utils';
import type { Dish, DishType, SelectOption } from '@/types/restaurant';

interface Props {
    dishes: Dish[];
    types: SelectOption<DishType>[];
}

export default function DishesIndex({ dishes, types }: Props) {
    const [activeCategory, setActiveCategory] = useState<'all' | DishType>(
        'all',
    );
    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

    const getTypeLabel = (type: DishType) =>
        types.find((t) => t.value === type)?.label ?? type;

    const query = search.trim().toLowerCase();
    const filteredDishes = dishes.filter((dish) => {
        if (activeCategory !== 'all' && dish.type !== activeCategory) {
            return false;
        }
        if (!query) return true;
        const nameMatch = dish.name.toLowerCase().includes(query);
        const ingMatch = (dish.ingredients ?? []).some((i) =>
            i.toLowerCase().includes(query),
        );
        return nameMatch || ingMatch;
    });

    return (
        <>
            <Head title="Platillos" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Carta de Platillos
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Catálogo de platillos con fotografías, precios,
                            ingredientes y alérgenos.
                        </p>
                    </div>

                    <div
                        role="group"
                        aria-label="Cambiar vista de platillos"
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
                            Galería
                        </button>
                    </div>
                </div>

                {/* Banner culinario */}
                <div className="surface-card relative overflow-hidden rounded-2xl border border-border bg-brand-burgundy text-white">
                    <img
                        src={KITCHEN_PASS_IMAGE}
                        alt="Cocina y preparación de platillos"
                        className="h-28 w-full object-cover opacity-50 sm:h-32"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#3B0C15]/95 via-[#4B101B]/75 to-[#4B101B]/30" />
                    <div className="absolute inset-0 flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
                        <div>
                            <p className="font-display text-lg font-bold italic sm:text-xl">
                                Nuestra Cocina
                            </p>
                            <p className="text-xs text-white/80 sm:text-sm">
                                {dishes.length}{' '}
                                {dishes.length === 1
                                    ? 'platillo activo'
                                    : 'platillos activos'}{' '}
                                en {types.length} categorías de carta
                            </p>
                        </div>
                    </div>
                </div>

                {/* Filtros por categoría y buscador */}
                <Card className="py-4">
                    <CardContent className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                            <button
                                type="button"
                                onClick={() => setActiveCategory('all')}
                                className={cn(
                                    'shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                                    activeCategory === 'all'
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'border border-border bg-background text-foreground hover:bg-secondary',
                                )}
                            >
                                Todos ({dishes.length})
                            </button>
                            {types.map((t) => {
                                const count = dishes.filter(
                                    (d) => d.type === t.value,
                                ).length;
                                const active = activeCategory === t.value;

                                return (
                                    <button
                                        key={t.value}
                                        type="button"
                                        onClick={() =>
                                            setActiveCategory(t.value)
                                        }
                                        className={cn(
                                            'shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                                            active
                                                ? 'bg-primary text-primary-foreground shadow-xs'
                                                : 'border border-border bg-background text-foreground hover:bg-secondary',
                                        )}
                                    >
                                        {t.label} ({count})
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
                                placeholder="Buscar platillo o ingrediente..."
                                aria-label="Buscar platillos"
                                className="h-9.5 rounded-xl bg-background pl-9"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Contenido */}
                {filteredDishes.length === 0 ? (
                    <Card className="p-12 text-center">
                        <UtensilsCrossed className="mx-auto mb-3 size-9 text-muted-foreground/60" />
                        <p className="font-semibold text-foreground">
                            No se encontraron platillos
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Prueba con otra categoría o término de búsqueda.
                        </p>
                    </Card>
                ) : viewMode === 'table' ? (
                    <Card className="overflow-hidden py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-secondary/50 text-xs font-semibold text-muted-foreground">
                                        <th className="px-5 py-3.5">
                                            Platillo
                                        </th>
                                        <th className="px-4 py-3.5">
                                            Categoría
                                        </th>
                                        <th className="hidden px-4 py-3.5 md:table-cell">
                                            Ingredientes y alérgenos
                                        </th>
                                        <th className="px-4 py-3.5 text-right">
                                            Precio
                                        </th>
                                        <th className="px-5 py-3.5 text-right">
                                            Disponibilidad
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {filteredDishes.map((dish) => (
                                        <tr
                                            key={dish.id}
                                            className="transition-colors hover:bg-secondary/45"
                                        >
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={getDishImage(dish)}
                                                        alt={dish.name}
                                                        loading="lazy"
                                                        className="size-12 shrink-0 rounded-xl border border-border object-cover"
                                                    />
                                                    <span className="font-semibold text-foreground">
                                                        {dish.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <Badge
                                                    variant="secondary"
                                                    className="rounded-full font-medium"
                                                >
                                                    {getTypeLabel(dish.type)}
                                                </Badge>
                                            </td>
                                            <td className="hidden max-w-md px-4 py-3.5 md:table-cell">
                                                <div className="space-y-1.5">
                                                    {dish.ingredients &&
                                                        dish.ingredients
                                                            .length > 0 && (
                                                            <p className="line-clamp-2 text-xs text-muted-foreground">
                                                                {dish.ingredients.join(
                                                                    ', ',
                                                                )}
                                                            </p>
                                                        )}
                                                    {dish.allergens &&
                                                        dish.allergens.length >
                                                            0 && (
                                                            <div className="flex flex-wrap items-center gap-1">
                                                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                                                                    <AlertTriangle className="size-3" />
                                                                    Alérgenos:
                                                                </span>
                                                                {dish.allergens.map(
                                                                    (a) => (
                                                                        <span
                                                                            key={
                                                                                a
                                                                            }
                                                                            className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                                                                        >
                                                                            {a}
                                                                        </span>
                                                                    ),
                                                                )}
                                                            </div>
                                                        )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-bold whitespace-nowrap text-primary tabular-nums">
                                                {formatCurrency(dish.price)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <AvailabilityBadge available />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredDishes.map((dish) => (
                            <Card
                                key={dish.id}
                                className="overflow-hidden pt-0 transition-colors hover:border-primary/30"
                            >
                                <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
                                    <img
                                        src={getDishImage(dish)}
                                        alt={dish.name}
                                        loading="lazy"
                                        className="h-full w-full object-cover"
                                    />
                                    <span className="absolute top-3 left-3 rounded-full bg-card/95 px-2.5 py-0.5 text-xs font-semibold text-foreground shadow-xs">
                                        {getTypeLabel(dish.type)}
                                    </span>
                                    <div className="absolute top-3 right-3">
                                        <AvailabilityBadge available />
                                    </div>
                                </div>

                                <CardHeader className="flex flex-row items-start justify-between gap-2 pb-0">
                                    <CardTitle className="text-base font-bold">
                                        {dish.name}
                                    </CardTitle>
                                    <span className="shrink-0 text-base font-bold text-primary tabular-nums">
                                        {formatCurrency(dish.price)}
                                    </span>
                                </CardHeader>

                                <CardContent className="space-y-3 text-sm">
                                    {dish.ingredients &&
                                        dish.ingredients.length > 0 && (
                                            <p className="text-xs leading-relaxed text-muted-foreground">
                                                <span className="font-semibold text-foreground">
                                                    Ingredientes:{' '}
                                                </span>
                                                {dish.ingredients.join(', ')}
                                            </p>
                                        )}

                                    {dish.allergens &&
                                        dish.allergens.length > 0 && (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
                                                    <AlertTriangle className="size-3.5" />
                                                    Alérgenos:
                                                </span>
                                                {dish.allergens.map(
                                                    (allergen) => (
                                                        <Badge
                                                            key={allergen}
                                                            variant="outline"
                                                            className="border-amber-200 bg-amber-50/70 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
                                                        >
                                                            {allergen}
                                                        </Badge>
                                                    ),
                                                )}
                                            </div>
                                        )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

DishesIndex.layout = {
    breadcrumbs: [{ title: 'Platillos', href: '/dishes' }],
};
