import { Link } from '@inertiajs/react';
import {
    Armchair,
    ClipboardList,
    LayoutGrid,
    NotebookText,
    QrCode,
    UtensilsCrossed,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Mesas',
        href: '/tables',
        icon: Armchair,
    },
    {
        title: 'Platillos',
        href: '/dishes',
        icon: UtensilsCrossed,
    },
    {
        title: 'Menús',
        href: '/menus',
        icon: NotebookText,
    },
    {
        title: 'Órdenes',
        href: '/orders',
        icon: ClipboardList,
    },
];

export function AppSidebar() {
    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-r-0 bg-gradient-to-b from-[#581320] via-[#4B101B] to-[#390B14] text-sidebar-foreground"
        >
            <SidebarHeader className="px-3 pt-4 pb-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-auto py-2 hover:bg-white/8 active:bg-white/12"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarSeparator className="mx-3 bg-white/12" />

            <SidebarContent className="px-2 py-3">
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter className="gap-2 px-2 pb-4">
                <SidebarSeparator className="mx-1 bg-white/12" />
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip={{ children: 'Carta QR (Mesa #1)' }}
                            className="h-10 rounded-[10px] px-3 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            <a
                                href="/menu/mesa/1"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <QrCode className="size-4" />
                                <span>Ver Carta QR</span>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
