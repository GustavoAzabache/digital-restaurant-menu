import { cn } from '@/lib/utils';

type TableVisualState = 'available' | 'occupied' | 'waiting';

interface TablePictogramProps {
    number: number;
    state: TableVisualState;
    size?: 'sm' | 'md';
    className?: string;
}

const STATE_STYLES: Record<
    TableVisualState,
    {
        chair: string;
        tableFill: string;
        tableStroke: string;
        text: string;
        label: string;
    }
> = {
    occupied: {
        chair: '#11693A',
        tableFill: '#16834A',
        tableStroke: '#0F5C33',
        text: '#FFFFFF',
        label: 'Ocupada',
    },
    waiting: {
        chair: '#B45309',
        tableFill: '#D97706',
        tableStroke: '#92400E',
        text: '#FFFFFF',
        label: 'En espera',
    },
    available: {
        chair: '#C9B9AD',
        tableFill: '#EFE5DC',
        tableStroke: '#D5C6BA',
        text: '#252326',
        label: 'Disponible',
    },
};

export function TablePictogram({
    number,
    state,
    size = 'md',
    className,
}: TablePictogramProps) {
    const palette = STATE_STYLES[state];
    const dim = size === 'sm' ? 'h-16 w-16' : 'h-20 w-20';

    return (
        <svg
            viewBox="0 0 88 88"
            className={cn(dim, 'select-none', className)}
            role="img"
            aria-label={`Mesa ${number} ${palette.label}`}
        >
            {/* Silla superior */}
            <rect
                x="30"
                y="6"
                width="28"
                height="9"
                rx="4.5"
                fill={palette.chair}
            />
            {/* Silla inferior */}
            <rect
                x="30"
                y="73"
                width="28"
                height="9"
                rx="4.5"
                fill={palette.chair}
            />
            {/* Silla izquierda */}
            <rect
                x="6"
                y="30"
                width="9"
                height="28"
                rx="4.5"
                fill={palette.chair}
            />
            {/* Silla derecha */}
            <rect
                x="73"
                y="30"
                width="9"
                height="28"
                rx="4.5"
                fill={palette.chair}
            />

            {/* Mesa central */}
            <circle
                cx="44"
                cy="44"
                r="25"
                fill={palette.tableFill}
                stroke={palette.tableStroke}
                strokeWidth="2"
            />
            {/* Brillo sutil superior */}
            <path
                d="M 27 36 A 20 20 0 0 1 61 36"
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="2.5"
                strokeLinecap="round"
            />

            <text
                x="44"
                y="45"
                textAnchor="middle"
                dominantBaseline="central"
                fill={palette.text}
                fontSize="19"
                fontWeight="700"
                fontFamily="Inter, system-ui, sans-serif"
            >
                {number}
            </text>
        </svg>
    );
}
