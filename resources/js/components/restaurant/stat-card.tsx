import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tone = 'success' | 'info' | 'warning' | 'wine';

const TONE_CLASSES: Record<
    Tone,
    { wrap: string; icon: string; value: string }
> = {
    success: {
        wrap: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
        icon: 'text-emerald-600 dark:text-emerald-400',
        value: 'text-emerald-700 dark:text-emerald-400',
    },
    info: {
        wrap: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30',
        icon: 'text-blue-600 dark:text-blue-400',
        value: 'text-foreground',
    },
    warning: {
        wrap: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
        icon: 'text-amber-600 dark:text-amber-400',
        value: 'text-foreground',
    },
    wine: {
        wrap: 'bg-accent text-primary ring-1 ring-primary/15',
        icon: 'text-primary',
        value: 'text-foreground',
    },
};

interface StatCardProps {
    label: string;
    value: string | number;
    sublabel?: string;
    icon: LucideIcon;
    tone?: Tone;
    className?: string;
}

export function StatCard({
    label,
    value,
    sublabel,
    icon: Icon,
    tone = 'wine',
    className,
}: StatCardProps) {
    const styles = TONE_CLASSES[tone];

    return (
        <div
            className={cn(
                'surface-card flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/25',
                className,
            )}
        >
            <div
                className={cn(
                    'flex size-12 shrink-0 items-center justify-center rounded-full',
                    styles.wrap,
                )}
            >
                <Icon
                    className={cn('size-6', styles.icon)}
                    aria-hidden="true"
                />
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-muted-foreground sm:text-sm">
                    {label}
                </p>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span
                        className={cn(
                            'text-2xl font-bold tracking-tight tabular-nums',
                            styles.value,
                        )}
                    >
                        {value}
                    </span>
                    {sublabel && (
                        <span className="truncate text-xs text-muted-foreground">
                            {sublabel}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
