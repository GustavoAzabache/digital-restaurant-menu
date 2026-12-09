import { Head, router } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronUp,
    Plus,
    Search,
    UtensilsCrossed,
    X,
    Loader2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
    hasMenus: boolean;
}

type MenuDraft = Record<DishType, number[]>;

function buildEmptyDraft(types: SelectOption<DishType>[]): MenuDraft {
    return Object.fromEntries(types.map((t) => [t.value, []])) as MenuDraft;
}

function buildDefaultMenuName(): string {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    const date = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    return `Menú del Día ${date} ${time}`;
}

export default function MenusCreate({ dishes, types, hasMenus }: Props) {
    const [draft, setDraft] = useState<MenuDraft>(() => buildEmptyDraft(types));
    const [menuName, setMenuName] = useState<string>(buildDefaultMenuName);
    const [activeCategory, setActiveCategory] = useState<'all' | DishType>(
        'all',
    );
    const [search, setSearch] = useState('');
    const [saving, setSaving] = useState(false);

    const dishById = useMemo(
        () => new Map(dishes.map((dish) => [dish.id, dish])),
        [dishes],
    );

    const addedIds = useMemo(
        () => new Set(Object.values(draft).flat()),
        [draft],
    );

    const addedCount = addedIds.size;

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

    function addDish(dish: Dish) {
        setDraft((current) => ({
            ...current,
            [dish.type]: [...current[dish.type], dish.id],
        }));
    }

    function removeDish(type: DishType, dishId: number) {
        setDraft((current) => ({
            ...current,
            [type]: current[type].filter((id) => id !== dishId),
        }));
    }

    function moveDish(type: DishType, index: number, direction: -1 | 1) {
        setDraft((current) => {
            const ids = [...current[type]];
            const target = index + direction;
            if (target < 0 || target >= ids.length) {
                return current;
            }
            [ids[index], ids[target]] = [ids[target], ids[index]];
            return { ...current, [type]: ids };
        });
    }

    function saveMenu() {
        const orderedIds = types.flatMap((section) => draft[section.value]);
        if (orderedIds.length === 0) {
            return;
        }

        if (saving) {
            return;
        }

        setSaving(true);
        router.post(
            '/menus',
            { name: menuName.trim() || null, dishes: orderedIds },
            {
                preserveScroll: true,
                onError: (errors) =>
                    toast.error('No se pudo guardar el menú', {
                        description:
                            Object.values(errors)[0] ?? 'Inténtalo de nuevo.',
                    }),
                onHttpException: () => {
                    toast.error('No se pudo guardar el menú', {
                        description: 'El servidor respondió con un error.',
                    });
                },
                onNetworkError: () => {
                    toast.error('No se pudo guardar el menú', {
                        description: 'Sin conexión con el servidor.',
                    });
                },
                onFinish: () => setSaving(false),
            },
        );
    }

    return (
        <>
            <Head title="Armar Menú" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        Armar Menú
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Selecciona platillos del catálogo, ordénalos dentro de
                        cada sección y guarda el menú del día.
                    </p>
                </div>

                {/* Banner */}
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
                                Tu Menú
                            </p>
                            <p className="text-xs text-white/80 sm:text-sm">
                                {addedCount}{' '}
                                {addedCount === 1
                                    ? 'platillo seleccionado'
                                    : 'platillos seleccionados'}{' '}
                                en {types.length} secciones
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                    {/* Catálogo */}
                    <Card className="h-fit py-4">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">
                                Catálogo de platillos
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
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

                            <div className="relative w-full">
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

                            {filteredDishes.length === 0 ? (
                                <div className="p-8 text-center">
                                    <UtensilsCrossed className="mx-auto mb-3 size-9 text-muted-foreground/60" />
                                    <p className="font-semibold text-foreground">
                                        No se encontraron platillos
                                    </p>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Prueba con otra categoría o término de
                                        búsqueda.
                                    </p>
                                </div>
                            ) : (
                                <ul className="divide-y divide-border">
                                    {filteredDishes.map((dish) => {
                                        const alreadyAdded = addedIds.has(
                                            dish.id,
                                        );

                                        return (
                                            <li
                                                key={dish.id}
                                                className="flex items-center gap-3 py-2.5"
                                            >
                                                <img
                                                    src={getDishImage(dish)}
                                                    alt={dish.name}
                                                    loading="lazy"
                                                    className="size-11 shrink-0 rounded-xl border border-border object-cover"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate font-semibold text-foreground">
                                                        {dish.name}
                                                    </p>
                                                    <p className="text-xs font-bold text-primary tabular-nums">
                                                        {formatCurrency(
                                                            dish.price,
                                                        )}
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant={
                                                        alreadyAdded
                                                            ? 'secondary'
                                                            : 'default'
                                                    }
                                                    disabled={alreadyAdded}
                                                    onClick={() =>
                                                        addDish(dish)
                                                    }
                                                    aria-label={`Agregar ${dish.name} al menú`}
                                                >
                                                    <Plus className="size-3.5" />
                                                    {alreadyAdded
                                                        ? 'Agregado'
                                                        : 'Agregar'}
                                                </Button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    {/* Borrador del menú */}
                    <Card className="h-fit py-4">
                        <CardHeader className="flex-row items-center justify-between gap-3 pb-3">
                            <div className="min-w-0 flex-1">
                                <label
                                    htmlFor="menu-name"
                                    className="mb-1.5 block text-xs font-semibold text-muted-foreground"
                                >
                                    Nombre del menú
                                </label>
                                <Input
                                    id="menu-name"
                                    value={menuName}
                                    onChange={(e) =>
                                        setMenuName(e.target.value)
                                    }
                                    placeholder="Menú del Día"
                                    className="h-9 rounded-xl bg-background"
                                />
                            </div>
                            <Button
                                type="button"
                                onClick={saveMenu}
                                disabled={addedCount === 0 || saving}
                                className="mt-5 shrink-0"
                            >
                                {saving && (
                                    <Loader2 className="size-4 animate-spin" />
                                )}
                                {saving
                                    ? 'Guardando…'
                                    : hasMenus
                                      ? 'Guardar menú'
                                      : 'Crea tu primer menú'}
                            </Button>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            {types.map((section) => {
                                const ids = draft[section.value];

                                return (
                                    <div
                                        key={section.value}
                                        className="rounded-xl border border-border bg-secondary/40 p-3"
                                    >
                                        <div className="mb-2 flex items-center justify-between">
                                            <h3 className="text-sm font-bold text-foreground">
                                                {section.label}
                                            </h3>
                                            <Badge
                                                variant="secondary"
                                                className="rounded-full font-medium"
                                            >
                                                {ids.length}
                                            </Badge>
                                        </div>

                                        {ids.length === 0 ? (
                                            <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                                                Sin platillos. Agrega desde el
                                                catálogo.
                                            </p>
                                        ) : (
                                            <ul className="flex flex-col gap-2">
                                                {ids.map((dishId, index) => {
                                                    const dish =
                                                        dishById.get(dishId);
                                                    if (!dish) {
                                                        return null;
                                                    }

                                                    return (
                                                        <li
                                                            key={dishId}
                                                            className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-2"
                                                        >
                                                            <span className="w-5 shrink-0 text-center text-xs font-bold text-muted-foreground tabular-nums">
                                                                {index + 1}
                                                            </span>
                                                            <img
                                                                src={getDishImage(
                                                                    dish,
                                                                )}
                                                                alt={dish.name}
                                                                loading="lazy"
                                                                className="size-9 shrink-0 rounded-lg border border-border object-cover"
                                                            />
                                                            <div className="min-w-0 flex-1">
                                                                <p className="truncate text-sm font-semibold text-foreground">
                                                                    {dish.name}
                                                                </p>
                                                                <p className="text-xs font-bold text-primary tabular-nums">
                                                                    {formatCurrency(
                                                                        dish.price,
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <div className="flex shrink-0 items-center gap-0.5">
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="size-7"
                                                                    disabled={
                                                                        index ===
                                                                        0
                                                                    }
                                                                    onClick={() =>
                                                                        moveDish(
                                                                            section.value,
                                                                            index,
                                                                            -1,
                                                                        )
                                                                    }
                                                                    aria-label={`Mover ${dish.name} hacia arriba`}
                                                                >
                                                                    <ChevronUp className="size-3.5" />
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="size-7"
                                                                    disabled={
                                                                        index ===
                                                                        ids.length -
                                                                            1
                                                                    }
                                                                    onClick={() =>
                                                                        moveDish(
                                                                            section.value,
                                                                            index,
                                                                            1,
                                                                        )
                                                                    }
                                                                    aria-label={`Mover ${dish.name} hacia abajo`}
                                                                >
                                                                    <ChevronDown className="size-3.5" />
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="size-7 text-destructive hover:text-destructive"
                                                                    onClick={() =>
                                                                        removeDish(
                                                                            section.value,
                                                                            dishId,
                                                                        )
                                                                    }
                                                                    aria-label={`Quitar ${dish.name} del menú`}
                                                                >
                                                                    <X className="size-3.5" />
                                                                </Button>
                                                            </div>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>
                </div>

                {/* Contador del borrador */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">
                        {addedCount}{' '}
                        {addedCount === 1
                            ? 'platillo en el borrador'
                            : 'platillos en el borrador'}
                    </p>
                </div>
            </div>
        </>
    );
}

MenusCreate.layout = {
    breadcrumbs: [{ title: 'Armar Menú', href: '/menus/create' }],
};
