import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-1 py-0">
            <SidebarGroupLabel className="mb-1 px-2.5 text-[11px] font-semibold tracking-wider text-white/50 uppercase">
                Administración
            </SidebarGroupLabel>
            <SidebarMenu className="gap-1">
                {items.map((item) => {
                    const active = isCurrentUrl(item.href);

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={active}
                                tooltip={{ children: item.title }}
                                className={
                                    active
                                        ? 'h-10 rounded-[10px] bg-gradient-to-r from-[#A52A3A] to-[#C23B4E] px-3 font-semibold text-white shadow-sm hover:from-[#A52A3A] hover:to-[#C23B4E] hover:text-white data-[active=true]:bg-gradient-to-r data-[active=true]:from-[#A52A3A] data-[active=true]:to-[#C23B4E] data-[active=true]:text-white'
                                        : 'h-10 rounded-[10px] px-3 font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white'
                                }
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon && (
                                        <item.icon className="size-4" />
                                    )}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
