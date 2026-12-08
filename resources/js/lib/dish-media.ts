import type { Dish, DishType } from '@/types/restaurant';

export const DISH_TYPE_LABELS: Record<DishType, string> = {
    entradas: 'Entradas',
    principales: 'Platos Principales',
    bebidas: 'Bebidas',
};

const CATEGORY_FALLBACKS: Record<DishType, string> = {
    entradas: '/images/dishes/ceviche-clasico.jpg',
    principales: '/images/dishes/lomo-saltado.jpg',
    bebidas: '/images/dishes/chicha-morada.jpg',
};

const NAME_MATCHERS: Array<{ pattern: RegExp; src: string }> = [
    {
        pattern: /causa|papa\s+rellena|teque[ñn]o/i,
        src: '/images/dishes/causa-limena.jpg',
    },
    {
        pattern: /ceviche|tiradito|choros|leche\s+de\s+tigre|entrada/i,
        src: '/images/dishes/ceviche-clasico.jpg',
    },
    {
        pattern: /lomo|saltado|arroz|aj[ií]|bistec|parrilla|carne|pollo/i,
        src: '/images/dishes/lomo-saltado.jpg',
    },
    {
        pattern: /chicha|limonada|jugo|bebida|refresco|pisco|infusi[oó]n/i,
        src: '/images/dishes/chicha-morada.jpg',
    },
];

export const HERO_IMAGE = '/images/hero-delicias.jpg';
export const RESTAURANT_INTERIOR_IMAGE = '/images/restaurant-interior.jpg';
export const KITCHEN_PASS_IMAGE = '/images/hero-delicias.jpg';

export const SHOWCASE_GALLERY = [
    {
        src: '/images/dishes/ceviche-clasico.jpg',
        title: 'Ceviche Clásico',
        category: 'Entradas',
    },
    {
        src: '/images/dishes/causa-limena.jpg',
        title: 'Causa Limeña',
        category: 'Entradas',
    },
    {
        src: '/images/dishes/lomo-saltado.jpg',
        title: 'Lomo Saltado',
        category: 'Platos Principales',
    },
    {
        src: '/images/dishes/chicha-morada.jpg',
        title: 'Chicha Morada',
        category: 'Bebidas',
    },
];

export function getDishTypeLabel(type: DishType): string {
    return DISH_TYPE_LABELS[type] ?? type;
}

export function getDishImage(
    dish: Pick<Dish, 'name' | 'type'> & { image_url?: string | null },
): string {
    if (dish.image_url) {
        return dish.image_url;
    }

    const match = NAME_MATCHERS.find((item) => item.pattern.test(dish.name));

    if (match) {
        return match.src;
    }

    return CATEGORY_FALLBACKS[dish.type] ?? '/images/dishes/lomo-saltado.jpg';
}

export function formatCurrency(amount: number | string): string {
    return `S/ ${Number(amount).toFixed(2)}`;
}
