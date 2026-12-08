import { Form } from '@inertiajs/react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <div className="space-y-5 border-t border-border pt-6">
            <Heading
                variant="small"
                title="Eliminar cuenta"
                description="Elimina tu cuenta y todos sus datos asociados de forma permanente."
            />
            <div className="space-y-4 rounded-xl border border-red-200/80 bg-red-50/70 p-4 dark:border-red-500/30 dark:bg-red-500/10">
                <div className="space-y-0.5 text-red-700 dark:text-red-200">
                    <p className="text-sm font-semibold">Advertencia</p>
                    <p className="text-sm">
                        Procede con precaución; esta acción no se puede
                        deshacer.
                    </p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            variant="destructive"
                            data-test="delete-user-button"
                        >
                            Eliminar cuenta
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-2xl">
                        <DialogTitle>
                            ¿Seguro que deseas eliminar tu cuenta?
                        </DialogTitle>
                        <DialogDescription>
                            Al eliminar tu cuenta, todos sus datos se borrarán
                            permanentemente. Ingresa tu contraseña para
                            confirmar esta acción.
                        </DialogDescription>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnSuccess
                            className="space-y-5"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="delete_password">
                                            Contraseña
                                        </Label>

                                        <PasswordInput
                                            id="delete_password"
                                            name="password"
                                            ref={passwordInput}
                                            placeholder="Ingresa tu contraseña"
                                            autoComplete="current-password"
                                        />

                                        <InputError message={errors.password} />
                                    </div>

                                    <DialogFooter className="gap-2">
                                        <DialogClose asChild>
                                            <Button
                                                variant="outline"
                                                onClick={() =>
                                                    resetAndClearErrors()
                                                }
                                            >
                                                Cancelar
                                            </Button>
                                        </DialogClose>

                                        <Button
                                            variant="destructive"
                                            disabled={processing}
                                            asChild
                                        >
                                            <button
                                                type="submit"
                                                data-test="confirm-delete-user-button"
                                            >
                                                Eliminar definitivamente
                                            </button>
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
