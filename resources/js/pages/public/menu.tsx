import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Check,
    CheckCircle2,
    ChefHat,
    Clock,
    Loader2,
    Minus,
    Plus,
    RefreshCw,
    ShoppingBag,
    Trash2,
    Utensils,
    UtensilsCrossed,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { OrderStatusBadge } from '@/components/restaurant/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { formatCurrency, getDishImage, HERO_IMAGE } from '@/lib/dish-media';
import { cn } from '@/lib/utils';
import type {
    Dish,
    DishType,
    Order,
    OrderStatus,
    SelectOption,
    Table,
} from '@/types/restaurant';

interface Props {
    table: Table;
    dishes: Dish[];
    hasActiveMenu: boolean;
    types: SelectOption<DishType>[];
    activeOrder?: Order | null;
}

const ORDER_PROGRESS_STEPS: Array<{
    key: OrderStatus;
    label: string;
    Icon: typeof Clock;
}> = [
    { key: 'pendiente', label: 'Recibido', Icon: Clock },
    { key: 'preparando', label: 'En preparación', Icon: ChefHat },
    { key: 'servido', label: 'Servido', Icon: Utensils },
];

function getProgressIndex(status: OrderStatus): number {
    if (status === 'pendiente') return 0;
    if (status === 'preparando') return 1;
    if (status === 'servido' || status === 'pagado') return 2;
    return -1;
}

export default function PublicMenu({
    table,
    dishes,
    hasActiveMenu,
    types,
    activeOrder = null,
}: Props) {
    const [activeCategory, setActiveCategory] = useState<'all' | DishType>(
        'all',
    );
    const [cart, setCart] = useState<Record<number, number>>({});
    const [submitting, setSubmitting] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
    const [detailQty, setDetailQty] = useState(1);
    const [trackingOpen, setTrackingOpen] = useState(false);
    const [justConfirmed, setJustConfirmed] = useState(false);
    const [reloadingStatus, setReloadingStatus] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const { flash, name } = usePage<{
        flash?: { success?: string | null; error?: string | null };
        name?: string;
    }>().props;

    const brandTitle =
        typeof name === 'string' && name.trim() !== '' && name !== 'Laravel'
            ? name
            : 'Delicias';

    useEffect(() => {
        if (selectedDish) {
            setDetailQty(Math.max(1, cart[selectedDish.id] ?? 1));
        }
    }, [selectedDish]);

    const addItem = (dishId: number, amount = 1) => {
        setCart((prev) => ({
            ...prev,
            [dishId]: (prev[dishId] ?? 0) + amount,
        }));
    };

    const setItemQuantity = (dishId: number, quantity: number) => {
        setCart((prev) => {
            if (quantity <= 0) {
                const { [dishId]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [dishId]: quantity };
        });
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

    const deleteItem = (dishId: number) => {
        setCart((prev) => {
            const { [dishId]: _, ...rest } = prev;
            return rest;
        });
    };

    const cartEntries = Object.entries(cart)
        .map(([id, qty]) => {
            const dish = dishes.find((d) => d.id === Number(id));
            return dish ? { dish, qty } : null;
        })
        .filter(
            (entry): entry is { dish: Dish; qty: number } => entry !== null,
        );

    const totalItems = cartEntries.reduce((sum, entry) => sum + entry.qty, 0);
    const totalPrice = cartEntries.reduce(
        (sum, entry) => sum + Number(entry.dish.price) * entry.qty,
        0,
    );

    const handleSendOrder = () => {
        const items = Object.entries(cart).map(([dish_id, quantity]) => ({
            dish_id: Number(dish_id),
            quantity,
        }));

        if (items.length === 0 || submitting) return;

        setSubmitting(true);
        setSubmitError(null);
        router.post(
            `/menu/mesa/${table.public_id}/order`,
            { items },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCart({});
                    setCartOpen(false);
                    setJustConfirmed(true);
                    setTrackingOpen(true);
                },
                // El carrito se conserva: el cliente puede reintentar.
                onError: (errors) =>
                    setSubmitError(
                        Object.values(errors)[0] ??
                            'No se pudo enviar el pedido. Revisa tu carrito e inténtalo de nuevo.',
                    ),
                onHttpException: () => {
                    setSubmitError(
                        'El servidor no pudo registrar tu pedido. Tu carrito sigue intacto; inténtalo de nuevo.',
                    );
                },
                onNetworkError: () => {
                    setSubmitError(
                        'Sin conexión. Tu carrito sigue intacto; reintenta cuando vuelva la señal.',
                    );
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleRefreshOrder = () => {
        setReloadingStatus(true);
        router.reload({
            only: ['activeOrder', 'table'],
            onFinish: () => setReloadingStatus(false),
        });
    };

    const getTypeLabel = (type: DishType) =>
        types.find((t) => t.value === type)?.label ?? type;

    const filteredDishes =
        activeCategory === 'all'
            ? dishes
            : dishes.filter((d) => d.type === activeCategory);

    const progressIndex = activeOrder
        ? getProgressIndex(activeOrder.status)
        : -1;

    if (!hasActiveMenu) {
        return (
            <div className="flex min-h-screen flex-col bg-background text-foreground">
                <Head title={`Menú · Mesa #${table.number}`} />

                <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
                    <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-burgundy text-white shadow-xs">
                                <AppLogoIcon className="size-5 text-white" />
                            </div>
                            <div className="min-w-0 leading-tight">
                                <p className="truncate font-display text-base font-bold text-primary italic sm:text-lg">
                                    Restaurante {brandTitle}
                                </p>
                                <p className="text-xs font-medium text-muted-foreground">
                                    Carta Digital · Mesa #{table.number}
                                </p>
                            </div>
                        </div>

                        <span className="hidden shrink-0 rounded-full border border-primary/20 bg-accent px-2.5 py-1 text-xs font-semibold text-primary sm:inline-flex">
                            Mesa #{table.number}
                        </span>
                    </div>
                </header>

                <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-10">
                    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-center shadow-xs">
                        <UtensilsCrossed className="mx-auto mb-4 size-10 text-muted-foreground/60" />
                        <h1 className="text-lg font-bold text-foreground">
                            Menú no disponible por ahora
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Estamos preparando el menú del día. Si necesitas
                            algo, avisa al personal.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen overflow-x-clip bg-background pb-28 text-foreground">
            <Head title={`Menú · Mesa #${table.number}`} />

            {/* Encabezado fijo móvil */}
            <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
                <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-burgundy text-white shadow-xs">
                            <AppLogoIcon className="size-5 text-white" />
                        </div>
                        <div className="min-w-0 leading-tight">
                            <p className="truncate font-display text-base font-bold text-primary italic sm:text-lg">
                                Restaurante {brandTitle}
                            </p>
                            <p className="text-xs font-medium text-muted-foreground">
                                Carta Digital · Mesa #{table.number}
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden rounded-full border border-primary/20 bg-accent px-2.5 py-1 text-xs font-semibold text-primary sm:inline-flex">
                            Mesa #{table.number}
                        </span>

                        <button
                            type="button"
                            onClick={() => setCartOpen(true)}
                            aria-label={`Abrir carrito (${totalItems} productos)`}
                            className="relative inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-primary/40 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <ShoppingBag className="size-5 text-primary" />
                            {totalItems > 0 && (
                                <span
                                    key={totalItems}
                                    className="absolute -top-1 -right-1 flex min-w-5 animate-in items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white shadow-xs duration-200 zoom-in-50"
                                >
                                    {totalItems}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-2xl space-y-5 px-4 pt-4">
                {/* Banner de bienvenida */}
                <section className="surface-card relative overflow-hidden rounded-2xl border border-border bg-brand-burgundy text-white">
                    <img
                        src={HERO_IMAGE}
                        alt={`Restaurante ${brandTitle}`}
                        className="h-40 w-full object-cover opacity-55 sm:h-48"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#3B0C15] via-[#4B101B]/60 to-transparent" />
                    <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
                        <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                                <UtensilsCrossed className="size-3.5" />
                                Mesa #{table.number}
                            </span>
                            {activeOrder && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setJustConfirmed(false);
                                        setTrackingOpen(true);
                                    }}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary shadow-xs transition-colors hover:bg-white"
                                >
                                    <span>Pedido #{activeOrder.id}</span>
                                    <ArrowRight className="size-3.5" />
                                </button>
                            )}
                        </div>

                        <div>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                ¡Bienvenido a {brandTitle}!
                            </h1>
                            <p className="mt-0.5 text-xs text-white/85 sm:text-sm">
                                Explora nuestros platillos y realiza tu pedido
                                directamente desde tu mesa.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Banner de seguimiento de pedido activo */}
                {activeOrder && (
                    <section className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-card p-3.5 sm:p-4 dark:border-emerald-500/30">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                <CheckCircle2 className="size-5" />
                            </div>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-semibold text-foreground">
                                        Orden #{activeOrder.id}
                                    </p>
                                    <OrderStatusBadge
                                        status={activeOrder.status}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Total: {formatCurrency(activeOrder.total)} ·{' '}
                                    {activeOrder.dishes?.length ?? 0}{' '}
                                    {(activeOrder.dishes?.length ?? 0) === 1
                                        ? 'platillo'
                                        : 'platillos'}
                                </p>
                            </div>
                        </div>

                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                setJustConfirmed(false);
                                setTrackingOpen(true);
                            }}
                        >
                            Ver estado
                        </Button>
                    </section>
                )}

                {flash?.success && !trackingOpen && (
                    <div
                        role="status"
                        className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                    >
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* Navegación por categorías */}
                <section aria-label="Categorías del menú" className="space-y-2">
                    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                        <button
                            type="button"
                            onClick={() => setActiveCategory('all')}
                            className={cn(
                                'shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                activeCategory === 'all'
                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                    : 'border border-border bg-card text-foreground hover:border-primary/30 hover:bg-secondary',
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
                                    onClick={() => setActiveCategory(t.value)}
                                    className={cn(
                                        'shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                        active
                                            ? 'bg-primary text-primary-foreground shadow-xs'
                                            : 'border border-border bg-card text-foreground hover:border-primary/30 hover:bg-secondary',
                                    )}
                                >
                                    {t.label} ({count})
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Cuadrícula de platillos */}
                {filteredDishes.length === 0 ? (
                    <div className="surface-card rounded-2xl border border-border bg-card p-10 text-center">
                        <Utensils className="mx-auto mb-3 size-8 text-muted-foreground/60" />
                        <p className="font-semibold text-foreground">
                            Sin platillos en esta categoría
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Selecciona otra categoría para explorar nuestra
                            carta.
                        </p>
                    </div>
                ) : (
                    <section
                        aria-label="Listado de platillos"
                        className="grid grid-cols-1 gap-3.5 min-[360px]:grid-cols-2 sm:gap-4"
                    >
                        {filteredDishes.map((dish) => {
                            const qty = cart[dish.id] ?? 0;

                            return (
                                <article
                                    key={dish.id}
                                    className="surface-card group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/30"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setSelectedDish(dish)}
                                        className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-secondary text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                    >
                                        <img
                                            src={getDishImage(dish)}
                                            alt={dish.name}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        <span className="absolute top-2.5 left-2.5 rounded-full bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur-xs">
                                            {getTypeLabel(dish.type)}
                                        </span>
                                        {qty > 0 && (
                                            <span className="absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white shadow-sm">
                                                {qty}
                                            </span>
                                        )}
                                    </button>

                                    <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedDish(dish)
                                            }
                                            className="cursor-pointer space-y-1 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                        >
                                            <h2 className="line-clamp-2 text-sm leading-snug font-semibold text-foreground sm:text-base">
                                                {dish.name}
                                            </h2>
                                            {dish.ingredients &&
                                                dish.ingredients.length > 0 && (
                                                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                                        {dish.ingredients.join(
                                                            ', ',
                                                        )}
                                                    </p>
                                                )}
                                            {dish.allergens &&
                                                dish.allergens.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 pt-1">
                                                        {dish.allergens.map(
                                                            (allergen) => (
                                                                <span
                                                                    key={
                                                                        allergen
                                                                    }
                                                                    className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                                                                >
                                                                    {allergen}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                        </button>

                                        <div className="flex items-center justify-between gap-2 pt-1">
                                            <span className="text-sm font-bold text-primary tabular-nums sm:text-base">
                                                {formatCurrency(dish.price)}
                                            </span>

                                            {qty > 0 ? (
                                                <div className="flex items-center gap-1 rounded-full border border-border bg-secondary/70 p-0.5">
                                                    <button
                                                        type="button"
                                                        aria-label={`Disminuir cantidad de ${dish.name}`}
                                                        onClick={() =>
                                                            removeItem(dish.id)
                                                        }
                                                        className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-card text-foreground shadow-2xs transition-colors hover:bg-accent hover:text-primary"
                                                    >
                                                        <Minus className="size-3.5" />
                                                    </button>
                                                    <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                                                        {qty}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        aria-label={`Aumentar cantidad de ${dish.name}`}
                                                        onClick={() =>
                                                            addItem(dish.id)
                                                        }
                                                        className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xs transition-colors hover:bg-brand-accent"
                                                    >
                                                        <Plus className="size-3.5" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    aria-label={`Agregar ${dish.name} al pedido`}
                                                    onClick={() =>
                                                        addItem(dish.id)
                                                    }
                                                    className="flex size-9 cursor-pointer items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs transition-all hover:bg-brand-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-95"
                                                >
                                                    <Plus className="size-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </section>
                )}
            </main>

            {/* Barra flotante inferior para abrir el carrito */}
            {totalItems > 0 && (
                <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 px-4 py-3 shadow-[0_-8px_24px_-8px_rgba(75,16,27,0.12)] backdrop-blur">
                    <div className="mx-auto max-w-2xl">
                        <Button
                            size="lg"
                            className="h-12 w-full justify-between rounded-xl px-5 text-sm font-semibold sm:text-base"
                            onClick={() => setCartOpen(true)}
                        >
                            <span className="flex items-center gap-2.5">
                                <span className="flex size-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                                    {totalItems}
                                </span>
                                <span>Ver tu pedido</span>
                            </span>
                            <span className="font-bold tabular-nums">
                                {formatCurrency(totalPrice)}
                            </span>
                        </Button>
                    </div>
                </div>
            )}

            {/* Modal de detalle del platillo */}
            <Dialog
                open={selectedDish !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedDish(null);
                }}
            >
                <DialogContent className="max-w-md overflow-hidden rounded-2xl p-0 [&>button]:top-3 [&>button]:right-3 [&>button]:flex [&>button]:size-8 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:bg-card/95 [&>button]:text-foreground [&>button]:opacity-100 [&>button]:shadow-sm">
                    {selectedDish && (
                        <>
                            <div className="relative aspect-[16/10] w-full bg-secondary">
                                <img
                                    src={getDishImage(selectedDish)}
                                    alt={selectedDish.name}
                                    className="h-full w-full object-cover"
                                />
                                <Badge className="absolute top-3 left-3 bg-card/95 text-foreground hover:bg-card">
                                    {getTypeLabel(selectedDish.type)}
                                </Badge>
                            </div>

                            <div className="space-y-4 p-5">
                                <DialogHeader className="text-left">
                                    <div className="flex items-start justify-between gap-3">
                                        <DialogTitle className="text-lg font-bold text-foreground">
                                            {selectedDish.name}
                                        </DialogTitle>
                                        <span className="shrink-0 text-lg font-bold text-primary tabular-nums">
                                            {formatCurrency(selectedDish.price)}
                                        </span>
                                    </div>
                                    {selectedDish.ingredients &&
                                        selectedDish.ingredients.length > 0 && (
                                            <DialogDescription className="pt-1 text-sm leading-relaxed text-muted-foreground">
                                                <span className="font-medium text-foreground">
                                                    Ingredientes:{' '}
                                                </span>
                                                {selectedDish.ingredients.join(
                                                    ', ',
                                                )}
                                            </DialogDescription>
                                        )}
                                </DialogHeader>

                                {selectedDish.allergens &&
                                    selectedDish.allergens.length > 0 && (
                                        <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
                                            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                                                <AlertTriangle className="size-3.5" />
                                                Contiene alérgenos
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {selectedDish.allergens.map(
                                                    (allergen) => (
                                                        <Badge
                                                            key={allergen}
                                                            variant="outline"
                                                            className="border-amber-300 bg-white/80 text-xs text-amber-900 dark:bg-transparent dark:text-amber-200"
                                                        >
                                                            {allergen}
                                                        </Badge>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    )}

                                <div className="flex items-center justify-between gap-3 pt-2">
                                    <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary/60 p-1">
                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="ghost"
                                            aria-label="Reducir cantidad"
                                            className="size-9 rounded-lg"
                                            onClick={() =>
                                                setDetailQty((q) =>
                                                    Math.max(1, q - 1),
                                                )
                                            }
                                        >
                                            <Minus className="size-4" />
                                        </Button>
                                        <span className="min-w-7 text-center text-sm font-bold tabular-nums">
                                            {detailQty}
                                        </span>
                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="ghost"
                                            aria-label="Aumentar cantidad"
                                            className="size-9 rounded-lg"
                                            onClick={() =>
                                                setDetailQty((q) => q + 1)
                                            }
                                        >
                                            <Plus className="size-4" />
                                        </Button>
                                    </div>

                                    <Button
                                        size="lg"
                                        className="flex-1"
                                        onClick={() => {
                                            setItemQuantity(
                                                selectedDish.id,
                                                detailQty,
                                            );
                                            setSelectedDish(null);
                                        }}
                                    >
                                        Agregar ·{' '}
                                        {formatCurrency(
                                            Number(selectedDish.price) *
                                                detailQty,
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Drawer / Sheet del Carrito ("Tu Pedido") */}
            <Sheet
                open={cartOpen}
                onOpenChange={(open) => {
                    setCartOpen(open);
                    if (!open) setSubmitError(null);
                }}
            >
                <SheetContent
                    side="right"
                    className="flex w-full flex-col bg-card p-0 sm:max-w-md"
                >
                    <SheetHeader className="border-b border-border px-5 py-4 text-left">
                        <div className="flex items-center justify-between pr-6">
                            <SheetTitle className="text-lg font-bold text-foreground">
                                Tu Pedido
                            </SheetTitle>
                            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary">
                                Mesa #{table.number}
                            </span>
                        </div>
                        <SheetDescription className="text-xs text-muted-foreground">
                            Revisa tus platillos antes de enviar la orden a
                            cocina.
                        </SheetDescription>
                    </SheetHeader>

                    {cartEntries.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                                <ShoppingBag className="size-6" />
                            </div>
                            <p className="font-semibold text-foreground">
                                Tu carrito está vacío
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Agrega platillos desde la carta para comenzar tu
                                pedido.
                            </p>
                            <Button
                                variant="outline"
                                className="mt-2"
                                onClick={() => setCartOpen(false)}
                            >
                                Explorar menú
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                                {cartEntries.map(({ dish, qty }) => (
                                    <div
                                        key={dish.id}
                                        className="flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3"
                                    >
                                        <img
                                            src={getDishImage(dish)}
                                            alt={dish.name}
                                            className="size-16 shrink-0 rounded-xl object-cover"
                                        />

                                        <div className="min-w-0 flex-1 space-y-1.5">
                                            <div className="flex items-start justify-between gap-2">
                                                <h3 className="truncate text-sm font-semibold text-foreground">
                                                    {dish.name}
                                                </h3>
                                                <button
                                                    type="button"
                                                    aria-label={`Eliminar ${dish.name} del carrito`}
                                                    onClick={() =>
                                                        deleteItem(dish.id)
                                                    }
                                                    className="cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-sm font-bold text-primary tabular-nums">
                                                    {formatCurrency(
                                                        Number(dish.price) *
                                                            qty,
                                                    )}
                                                </span>

                                                <div className="flex items-center gap-1.5 rounded-full border border-border bg-card px-1 py-0.5">
                                                    <button
                                                        type="button"
                                                        aria-label={`Restar ${dish.name}`}
                                                        onClick={() =>
                                                            removeItem(dish.id)
                                                        }
                                                        className="flex size-7 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
                                                    >
                                                        <Minus className="size-3.5" />
                                                    </button>
                                                    <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                                                        {qty}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        aria-label={`Sumar ${dish.name}`}
                                                        onClick={() =>
                                                            addItem(dish.id)
                                                        }
                                                        className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-brand-accent"
                                                    >
                                                        <Plus className="size-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-4 border-t border-border bg-card p-5">
                                <div className="space-y-1.5 text-sm">
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>
                                            Subtotal ({totalItems}{' '}
                                            {totalItems === 1
                                                ? 'platillo'
                                                : 'platillos'}
                                            )
                                        </span>
                                        <span className="tabular-nums">
                                            {formatCurrency(totalPrice)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
                                        <span>Total</span>
                                        <span className="text-primary tabular-nums">
                                            {formatCurrency(totalPrice)}
                                        </span>
                                    </div>
                                </div>

                                {submitError && (
                                    <div
                                        role="alert"
                                        className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                                    >
                                        <AlertTriangle
                                            className="mt-0.5 size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                        <p>{submitError}</p>
                                    </div>
                                )}

                                <Button
                                    size="lg"
                                    className="h-12 w-full rounded-xl text-base font-semibold"
                                    disabled={submitting}
                                    aria-busy={submitting}
                                    onClick={handleSendOrder}
                                >
                                    {submitting ? (
                                        <Loader2 className="size-5 animate-spin" />
                                    ) : (
                                        <Check className="size-5" />
                                    )}
                                    {submitting
                                        ? 'Enviando pedido...'
                                        : 'Confirmar Pedido'}
                                </Button>
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>

            {/* Modal de Confirmación y Seguimiento del Pedido Real */}
            <Dialog open={trackingOpen} onOpenChange={setTrackingOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    {activeOrder ? (
                        <div className="space-y-5">
                            <div className="flex flex-col items-center pt-2 text-center">
                                <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
                                    <Check className="size-9 stroke-[2.5]" />
                                </div>
                                <DialogTitle className="text-xl font-bold text-foreground">
                                    {justConfirmed
                                        ? '¡Pedido Enviado!'
                                        : `Seguimiento de Orden #${activeOrder.id}`}
                                </DialogTitle>
                                <DialogDescription className="mt-1 text-sm text-muted-foreground">
                                    Tu orden{' '}
                                    <span className="font-semibold text-foreground">
                                        N° #{activeOrder.id}
                                    </span>{' '}
                                    · Mesa #{table.number}
                                </DialogDescription>
                                <div className="mt-2.5">
                                    <OrderStatusBadge
                                        status={activeOrder.status}
                                    />
                                </div>
                            </div>

                            {/* Línea de progreso visual */}
                            {progressIndex >= 0 && (
                                <div className="rounded-xl border border-border bg-background/70 p-4">
                                    <ol className="grid grid-cols-3 gap-2">
                                        {ORDER_PROGRESS_STEPS.map(
                                            (step, idx) => {
                                                const completed =
                                                    idx <= progressIndex;
                                                const current =
                                                    idx === progressIndex;
                                                const Icon = step.Icon;

                                                return (
                                                    <li
                                                        key={step.key}
                                                        className="flex flex-col items-center gap-1.5 text-center"
                                                    >
                                                        <div
                                                            className={cn(
                                                                'flex size-9 items-center justify-center rounded-full border transition-colors',
                                                                completed
                                                                    ? 'border-primary bg-primary text-white'
                                                                    : 'border-border bg-card text-muted-foreground',
                                                                current &&
                                                                    'ring-4 ring-primary/20',
                                                            )}
                                                        >
                                                            <Icon className="size-4" />
                                                        </div>
                                                        <span
                                                            className={cn(
                                                                'text-xs font-medium',
                                                                completed
                                                                    ? 'text-foreground'
                                                                    : 'text-muted-foreground',
                                                            )}
                                                        >
                                                            {step.label}
                                                        </span>
                                                    </li>
                                                );
                                            },
                                        )}
                                    </ol>
                                </div>
                            )}

                            {/* Aviso hardcodeado para pedidos recién recibidos */}
                            {activeOrder.status === 'pendiente' && (
                                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm text-amber-700 dark:text-amber-400">
                                    <Clock
                                        className="mt-0.5 size-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <p>
                                        Tu pedido ha sido recibido. Un mesero se
                                        acercará para realizar el pago. Luego de
                                        eso, entrará En Preparación en la
                                        cocina.
                                    </p>
                                </div>
                            )}

                            {/* Resumen de productos reales */}
                            {activeOrder.dishes &&
                                activeOrder.dishes.length > 0 && (
                                    <div className="space-y-2 rounded-xl border border-border bg-card p-3.5">
                                        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            Resumen del pedido
                                        </p>
                                        <ul className="divide-y divide-border text-sm">
                                            {activeOrder.dishes.map((dish) => (
                                                <li
                                                    key={dish.id}
                                                    className="flex items-center justify-between gap-2 py-2"
                                                >
                                                    <span className="truncate">
                                                        <strong className="mr-1.5 text-primary">
                                                            {dish.pivot
                                                                ?.quantity ?? 1}
                                                            x
                                                        </strong>
                                                        {dish.name}
                                                    </span>
                                                    <span className="shrink-0 font-medium text-muted-foreground tabular-nums">
                                                        {formatCurrency(
                                                            Number(
                                                                dish.pivot
                                                                    ?.unit_price ??
                                                                    dish.price,
                                                            ) *
                                                                (dish.pivot
                                                                    ?.quantity ??
                                                                    1),
                                                        )}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                                            <span>Total</span>
                                            <span className="text-primary tabular-nums">
                                                {formatCurrency(
                                                    activeOrder.total,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                )}

                            <div className="flex gap-2.5">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    disabled={reloadingStatus}
                                    onClick={handleRefreshOrder}
                                >
                                    <RefreshCw
                                        className={cn(
                                            'size-4',
                                            reloadingStatus && 'animate-spin',
                                        )}
                                    />
                                    Actualizar
                                </Button>
                                <Button
                                    className="flex-1"
                                    onClick={() => setTrackingOpen(false)}
                                >
                                    Volver al menú
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 py-4 text-center">
                            <DialogTitle>¡Pedido registrado!</DialogTitle>
                            <DialogDescription>
                                Tu solicitud fue enviada correctamente a cocina.
                            </DialogDescription>
                            <Button onClick={() => setTrackingOpen(false)}>
                                Continuar
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

PublicMenu.layout = (page: React.ReactNode) => page;
