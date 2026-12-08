export type DishType = 'entradas' | 'principales' | 'bebidas';

export type OrderStatus =
    | 'pendiente'
    | 'preparando'
    | 'servido'
    | 'pagado'
    | 'cancelado';

export interface SelectOption<T = string> {
    value: T;
    label: string;
}

export interface Dish {
    id: number;
    name: string;
    price: string; // Laravel envía decimal como string
    type: DishType;
    ingredients: string[] | null;
    allergens: string[] | null;
    pivot?: {
        quantity: number;
        unit_price: string;
    };
}

export interface Order {
    id: number;
    table_id: number;
    status: OrderStatus;
    total: string;
    created_at: string;
    table?: Table;
    dishes?: Dish[];
}

export interface Table {
    id: number;
    public_id: string;
    number: number;
    is_occupied: boolean;
    orders?: Order[];
}
