import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
    variant = 'default',
}: {
    user: User;
    showEmail?: boolean;
    variant?: 'default' | 'sidebar';
}) {
    const getInitials = useInitials();

    return (
        <>
            <Avatar className="h-8 w-8 overflow-hidden rounded-full ring-1 ring-white/20">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback
                    className={cn(
                        'rounded-full text-xs font-semibold',
                        variant === 'sidebar'
                            ? 'bg-white/15 text-white'
                            : 'bg-primary text-primary-foreground',
                    )}
                >
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span
                    className={cn(
                        'truncate font-medium',
                        variant === 'sidebar'
                            ? 'text-white'
                            : 'text-foreground',
                    )}
                >
                    {user.name}
                </span>
                {showEmail && (
                    <span
                        className={cn(
                            'truncate text-xs',
                            variant === 'sidebar'
                                ? 'text-white/70'
                                : 'text-muted-foreground',
                        )}
                    >
                        {user.email}
                    </span>
                )}
            </div>
        </>
    );
}
