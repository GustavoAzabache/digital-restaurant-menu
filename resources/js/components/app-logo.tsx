import { usePage } from '@inertiajs/react';

import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    const { name } = usePage().props;
    const brandTitle =
        typeof name === 'string' && name.trim() !== '' && name !== 'Laravel'
            ? name
            : 'Delicias';

    return (
        <>
            <div className="flex aspect-square size-9 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white ring-1 ring-white/20">
                <AppLogoIcon className="size-5 text-white" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left leading-tight">
                <span className="truncate text-[10px] font-medium tracking-[0.14em] text-white/70 uppercase">
                    Restaurante
                </span>
                <span className="truncate font-display text-lg font-bold tracking-tight text-white italic">
                    {brandTitle}
                </span>
            </div>
        </>
    );
}
