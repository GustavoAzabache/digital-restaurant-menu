import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, UtensilsCrossed } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { RESTAURANT_INTERIOR_IMAGE, SHOWCASE_GALLERY } from '@/lib/dish-media';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;
    const brandTitle =
        typeof name === 'string' && name.trim() !== '' && name !== 'Laravel'
            ? name
            : 'Delicias';

    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-12">
            {/* Panel editorial fotográfico */}
            <aside className="relative hidden overflow-hidden bg-brand-burgundy text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
                <img
                    src={RESTAURANT_INTERIOR_IMAGE}
                    alt={`Salón principal de Restaurante ${brandTitle}`}
                    className="absolute inset-0 h-full w-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2F0810] via-[#4B101B]/65 to-[#3D0C16]/75" />

                <div className="relative z-10 flex items-center justify-between p-10">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
                    >
                        <div className="flex size-11 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-xs">
                            <AppLogoIcon className="size-6 text-white" />
                        </div>
                        <div className="leading-tight">
                            <span className="block text-[11px] font-semibold tracking-[0.16em] text-white/75 uppercase">
                                Restaurante
                            </span>
                            <span className="font-display text-2xl font-bold tracking-tight text-white italic">
                                {brandTitle}
                            </span>
                        </div>
                    </Link>

                    <Link
                        href="/menu/mesa/1"
                        className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                    >
                        <UtensilsCrossed className="size-3.5" />
                        Carta Digital QR
                    </Link>
                </div>

                <div className="relative z-10 space-y-6 p-10">
                    <div className="max-w-md space-y-2.5">
                        <h2 className="font-display text-3xl leading-snug font-bold text-white italic">
                            Gestión elegante para cada mesa, comanda y platillo.
                        </h2>
                        <p className="text-sm leading-relaxed text-white/80">
                            Supervisa la ocupación del salón, coordina los
                            pedidos en cocina y mantén tu carta digital siempre
                            al día desde un solo panel.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-2">
                        {SHOWCASE_GALLERY.slice(0, 3).map((item) => (
                            <div
                                key={item.title}
                                className="overflow-hidden rounded-xl border border-white/15 bg-black/25 backdrop-blur-xs"
                            >
                                <img
                                    src={item.src}
                                    alt={item.title}
                                    className="aspect-[4/3] w-full object-cover"
                                />
                                <p className="truncate px-2.5 py-1.5 text-[11px] font-medium text-white/90">
                                    {item.title}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </aside>

            {/* Panel de formulario */}
            <main className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-6 lg:p-12">
                {/* Encabezado compacto móvil */}
                <div className="flex items-center justify-between lg:justify-end">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-2 lg:hidden"
                    >
                        <div className="flex size-9 items-center justify-center rounded-xl bg-brand-burgundy text-white">
                            <AppLogoIcon className="size-5 text-white" />
                        </div>
                        <span className="font-display text-lg font-bold text-primary italic">
                            Restaurante {brandTitle}
                        </span>
                    </Link>

                    <Link
                        href={home()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="size-3.5" />
                        Volver al inicio
                    </Link>
                </div>

                <div className="mx-auto my-8 w-full max-w-md">
                    {/* Foto decorativa sutil en móvil */}
                    <div className="relative mb-5 overflow-hidden rounded-2xl border border-border lg:hidden">
                        <img
                            src={RESTAURANT_INTERIOR_IMAGE}
                            alt={`Salón de Restaurante ${brandTitle}`}
                            className="h-32 w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#4B101B]/85 via-[#4B101B]/30 to-transparent" />
                        <p className="absolute bottom-3 left-4 font-display text-lg font-bold text-white italic">
                            Panel de Administración
                        </p>
                    </div>

                    <div className="surface-card rounded-2xl border border-border bg-card p-6 sm:p-8">
                        <div className="mb-6 space-y-1.5">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                {title}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>

                        {children}
                    </div>
                </div>

                <p className="text-center text-xs text-muted-foreground lg:text-right">
                    Restaurante {brandTitle} · Sistema de Carta Digital QR
                </p>
            </main>
        </div>
    );
}
