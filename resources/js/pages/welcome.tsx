import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ClipboardList,
    QrCode,
    ShieldCheck,
    UtensilsCrossed,
} from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import {
    HERO_IMAGE,
    RESTAURANT_INTERIOR_IMAGE,
    SHOWCASE_GALLERY,
} from '@/lib/dish-media';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth, name } = usePage().props;
    const brandTitle =
        typeof name === 'string' && name.trim() !== '' && name !== 'Laravel'
            ? name
            : 'Delicias';

    return (
        <>
            <Head title="Inicio" />
            <div className="min-h-screen bg-background text-foreground">
                <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-brand-burgundy text-white shadow-xs">
                                <AppLogoIcon className="size-5 text-white" />
                            </div>
                            <div className="leading-tight">
                                <span className="block text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                                    Restaurante
                                </span>
                                <span className="font-display text-lg font-bold text-primary italic">
                                    {brandTitle}
                                </span>
                            </div>
                        </div>

                        <nav className="flex items-center gap-2.5">
                            {auth.user ? (
                                <Button asChild size="sm">
                                    <Link href={dashboard()}>
                                        Panel Administrativo
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button asChild variant="ghost" size="sm">
                                        <Link href={login()}>
                                            Iniciar sesión
                                        </Link>
                                    </Button>
                                    <Button asChild size="sm">
                                        <Link href={register()}>
                                            Crear cuenta
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 lg:py-16">
                    {/* Hero principal */}
                    <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                        <div className="space-y-6 lg:col-span-6">
                            <h1 className="text-3xl font-bold tracking-tight text-balance text-foreground sm:text-5xl sm:leading-[1.1]">
                                Cocina tradicional,{' '}
                                <span className="font-display text-primary italic">
                                    servicio moderno
                                </span>{' '}
                                desde tu mesa
                            </h1>

                            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                                Escanea el código QR de tu mesa para explorar
                                nuestra carta con fotografías, enviar tu pedido
                                directo a cocina y seguir su preparación en
                                tiempo real.
                            </p>

                            <div className="flex flex-wrap gap-3 pt-1">
                                <Button asChild size="lg">
                                    <Link href="/menu/mesa/1">
                                        <UtensilsCrossed className="size-4" />
                                        Ver Carta Digital (Mesa #1)
                                    </Link>
                                </Button>

                                {auth.user ? (
                                    <Button asChild size="lg" variant="outline">
                                        <Link href={dashboard()}>
                                            Ir al Dashboard
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button asChild size="lg" variant="outline">
                                        <Link href={login()}>
                                            Acceso Administrador
                                        </Link>
                                    </Button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 pt-3 sm:grid-cols-3">
                                <div className="rounded-xl border border-border bg-card p-4">
                                    <QrCode className="mb-2 size-5 text-primary" />
                                    <h2 className="text-sm font-semibold">
                                        Acceso por QR
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        El cliente ordena desde su mesa sin
                                        registro ni contraseñas.
                                    </p>
                                </div>
                                <div className="rounded-xl border border-border bg-card p-4">
                                    <ClipboardList className="mb-2 size-5 text-primary" />
                                    <h2 className="text-sm font-semibold">
                                        Comandas en vivo
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        Cada pedido llega al instante a cocina
                                        con estado actualizado.
                                    </p>
                                </div>
                                <div className="rounded-xl border border-border bg-card p-4">
                                    <ShieldCheck className="mb-2 size-5 text-primary" />
                                    <h2 className="text-sm font-semibold">
                                        Control de salón
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        Visualiza mesas disponibles, órdenes y
                                        carta en un solo panel.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Composición fotográfica editorial */}
                        <div className="grid grid-cols-12 gap-3 lg:col-span-6">
                            <div className="surface-card col-span-12 overflow-hidden rounded-2xl border border-border bg-card p-1.5">
                                <div className="relative overflow-hidden rounded-xl">
                                    <img
                                        src={HERO_IMAGE}
                                        alt={`Platos destacados de Restaurante ${brandTitle}`}
                                        className="aspect-[16/10] w-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#3B0C15]/80 via-[#4B101B]/15 to-transparent" />
                                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                                        <p className="font-display text-2xl font-bold italic">
                                            Restaurante {brandTitle}
                                        </p>
                                        <p className="text-xs text-white/85">
                                            Sabores peruanos preparados al
                                            momento
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="surface-card col-span-6 overflow-hidden rounded-2xl border border-border bg-card p-1.5">
                                <div className="relative overflow-hidden rounded-xl">
                                    <img
                                        src={RESTAURANT_INTERIOR_IMAGE}
                                        alt={`Salón acogedor de Restaurante ${brandTitle}`}
                                        loading="lazy"
                                        className="aspect-[4/3] w-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                    <span className="absolute bottom-2.5 left-3 text-xs font-semibold text-white">
                                        Nuestro salón
                                    </span>
                                </div>
                            </div>

                            <div className="surface-card col-span-6 overflow-hidden rounded-2xl border border-border bg-card p-1.5">
                                <div className="relative overflow-hidden rounded-xl">
                                    <img
                                        src="/images/dishes/causa-limena.jpg"
                                        alt="Causa Limeña de nuestra cocina"
                                        loading="lazy"
                                        className="aspect-[4/3] w-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                    <span className="absolute bottom-2.5 left-3 text-xs font-semibold text-white">
                                        Cocina al momento
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Galería culinaria */}
                    <section className="space-y-5">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                                    Especialidades de la casa
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Una muestra de nuestra gastronomía peruana
                                    disponible en carta.
                                </p>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/menu/mesa/1">
                                    Explorar carta completa
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                            {SHOWCASE_GALLERY.map((item) => (
                                <Link
                                    key={item.title}
                                    href="/menu/mesa/1"
                                    className="surface-card group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/35"
                                >
                                    <div className="aspect-[4/3] overflow-hidden bg-secondary">
                                        <img
                                            src={item.src}
                                            alt={item.title}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                    </div>
                                    <div className="p-3">
                                        <p className="truncate text-sm font-semibold text-foreground">
                                            {item.title}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {item.category}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}
