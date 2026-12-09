import { Head, Link } from '@inertiajs/react';
import { CalendarDays, Loader2, Plus, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/dish-media';
import { cn } from '@/lib/utils';
import type { Dish, DishType, SelectOption } from '@/types/restaurant';
import { usePendingAction } from '@/hooks/use-pending-action';

interface MenuListItem {
    id: number;
    name: string | null;
    date: string;
    active: boolean;
    dishes: Dish[];
}

interface Props {
    menus: MenuListItem[];
    types: SelectOption<DishType>[];
    dishCount: number;
}

function formatMenuDate(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString('es-PE', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function MenusIndex({ menus, types, dishCount }: Props) {
    const activeMenu = menus.find((menu) => menu.active) ?? null;
    const [selectedId, setSelectedId] = useState<number | null>(
        activeMenu?.id ?? menus[0]?.id ?? null,
    );

    const selectedMenu = menus.find((menu) => menu.id === selectedId) ?? null;

    const { run, isPending } = usePendingAction();

    function activateMenu(menuId: number) {
        run({
            key: `menu-${menuId}`,
            url: `/menus/${menuId}/activate`,
            successMessage: 'Menú activado para hoy',
            errorMessage: 'No se pudo activar el menú',
        });
    }

    return (
        <>
            <Head title="Menús" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Menús
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Selecciona qué menú queda activo para hoy.
                        </p>
                    </div>

                    <Button type="button" asChild>
                        <Link href="/menus/create">
                            <Plus className="size-4" />
                            Crear menú
                        </Link>
                    </Button>
                </div>

                {menus.length === 0 ? (
                    <Card className="p-12 text-center">
                        <UtensilsCrossed className="mx-auto mb-3 size-9 text-muted-foreground/60" />
                        <p className="font-semibold text-foreground">
                            Aún no hay menús
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Arma tu menú con {dishCount} platillos del catálogo.
                        </p>
                        <div className="mt-5 flex justify-center">
                            <Button type="button" asChild>
                                <Link href="/menus/create">
                                    Crea tu primer menú
                                </Link>
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
                        {/* Lista de menús */}
                        <Card className="h-fit py-4">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">
                                    Menús guardados ({menus.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2">
                                {menus.map((menu) => {
                                    const isSelected = menu.id === selectedId;

                                    return (
                                        <button
                                            key={menu.id}
                                            type="button"
                                            onClick={() =>
                                                setSelectedId(menu.id)
                                            }
                                            aria-pressed={isSelected}
                                            className={cn(
                                                'w-full cursor-pointer rounded-xl border p-3 text-left transition-colors',
                                                isSelected
                                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                                    : 'border-border bg-card hover:bg-secondary/50',
                                            )}
                                        >
                                            <span className="flex items-center justify-between gap-2">
                                                <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                                                    <CalendarDays
                                                        className="size-3.5 text-muted-foreground"
                                                        aria-hidden="true"
                                                    />
                                                    {formatMenuDate(menu.date)}
                                                </span>
                                                {menu.active && (
                                                    <Badge className="shrink-0 rounded-full">
                                                        Activo hoy
                                                    </Badge>
                                                )}
                                            </span>
                                            <span className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                                <span className="truncate">
                                                    {menu.name ??
                                                        'Menú sin nombre'}
                                                </span>
                                                <span className="shrink-0 font-semibold tabular-nums">
                                                    {menu.dishes.length}{' '}
                                                    {menu.dishes.length === 1
                                                        ? 'platillo'
                                                        : 'platillos'}
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </CardContent>
                        </Card>

                        {/* Contenido del menú seleccionado */}
                        <Card className="h-fit py-4">
                            {selectedMenu ? (
                                <>
                                    <CardHeader className="flex-row items-start justify-between gap-3 pb-3">
                                        <div>
                                            <CardTitle className="text-base">
                                                {selectedMenu.name ??
                                                    'Menú sin nombre'}
                                            </CardTitle>
                                            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                                                <CalendarDays
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                {formatMenuDate(
                                                    selectedMenu.date,
                                                )}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            {selectedMenu.active && (
                                                <Badge className="rounded-full">
                                                    Activo hoy
                                                </Badge>
                                            )}
                                            <Button
                                                type="button"
                                                disabled={
                                                    selectedMenu.active ||
                                                    isPending(
                                                        `menu-${selectedMenu.id}`,
                                                    )
                                                }
                                                onClick={() =>
                                                    activateMenu(
                                                        selectedMenu.id,
                                                    )
                                                }
                                            >
                                                {isPending(
                                                    `menu-${selectedMenu.id}`,
                                                ) && (
                                                    <Loader2 className="size-4 animate-spin" />
                                                )}
                                                {selectedMenu.active
                                                    ? 'Ya está activo'
                                                    : 'Activar para hoy'}
                                            </Button>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-4">
                                        {types.map((section) => {
                                            const sectionDishes =
                                                selectedMenu.dishes.filter(
                                                    (dish) =>
                                                        dish.type ===
                                                        section.value,
                                                );

                                            if (sectionDishes.length === 0) {
                                                return null;
                                            }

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
                                                            {
                                                                sectionDishes.length
                                                            }
                                                        </Badge>
                                                    </div>
                                                    <ul className="divide-y divide-border">
                                                        {sectionDishes.map(
                                                            (dish) => (
                                                                <li
                                                                    key={
                                                                        dish.id
                                                                    }
                                                                    className="flex items-center justify-between gap-2 py-1.5 text-sm"
                                                                >
                                                                    <span className="truncate text-foreground">
                                                                        {
                                                                            dish.name
                                                                        }
                                                                    </span>
                                                                    <span className="shrink-0 font-bold text-primary tabular-nums">
                                                                        {formatCurrency(
                                                                            dish.price,
                                                                        )}
                                                                    </span>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </div>
                                            );
                                        })}
                                    </CardContent>
                                </>
                            ) : (
                                <CardContent className="p-12 text-center text-sm text-muted-foreground">
                                    Selecciona un menú de la lista para ver su
                                    contenido.
                                </CardContent>
                            )}
                        </Card>
                    </div>
                )}
            </div>
        </>
    );
}

MenusIndex.layout = {
    breadcrumbs: [{ title: 'Menús', href: '/menus' }],
};
