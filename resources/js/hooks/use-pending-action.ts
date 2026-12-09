import { router } from '@inertiajs/react';
import { useCallback, useRef, useState } from 'react';
import { toast } from 'sonner';

type Method = 'patch' | 'post';

interface RunOptions {
    /** Clave única de la acción (p. ej. `order-12`). Evita envíos duplicados. */
    key: string;
    method?: Method;
    url: string;
    data?: Record<string, string | number | boolean | null>;
    /** Texto del toast tras confirmación real del servidor. */
    successMessage?: string;
    /** Prefijo del toast de error. */
    errorMessage?: string;
    onSuccess?: () => void;
    onError?: () => void;
}

function firstError(errors: Record<string, string>): string | null {
    const first = Object.values(errors)[0];
    return typeof first === 'string' && first !== '' ? first : null;
}

/**
 * Envuelve router.patch/post con estado de carga por clave, bloqueo de
 * envíos duplicados y toasts de éxito/error. Solo comunica éxito cuando
 * el servidor responde; ante fallo no toca el estado local.
 */
export function usePendingAction() {
    const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
    const inFlight = useRef<Set<string>>(new Set());

    const setKey = useCallback((key: string, on: boolean) => {
        if (on) {
            inFlight.current.add(key);
        } else {
            inFlight.current.delete(key);
        }
        setPending(new Set(inFlight.current));
    }, []);

    const run = useCallback(
        ({
            key,
            method = 'patch',
            url,
            data = {},
            successMessage,
            errorMessage = 'No se pudo completar la acción',
            onSuccess,
            onError,
        }: RunOptions) => {
            if (inFlight.current.has(key)) {
                return;
            }

            setKey(key, true);

            const fail = (detail?: string | null) => {
                onError?.();
                toast.error(errorMessage, {
                    description: detail ?? 'Inténtalo de nuevo.',
                });
            };

            router[method](url, data, {
                preserveScroll: true,
                onSuccess: () => {
                    onSuccess?.();

                    if (successMessage) {
                        toast.success(successMessage);
                    }
                },
                onError: (errors) => fail(firstError(errors)),
                onHttpException: () => {
                    fail('El servidor respondió con un error.');
                },
                onNetworkError: () => {
                    fail('Sin conexión con el servidor.');
                },
                onFinish: () => setKey(key, false),
            });
        },
        [setKey],
    );

    const isPending = useCallback((key: string) => pending.has(key), [pending]);

    return { run, isPending, anyPending: pending.size > 0 };
}
