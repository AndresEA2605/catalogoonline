"use client";

import { useActionState, useEffect, useRef } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  resetAccountPassword,
  type AdminAccountActionState,
} from "@/modules/admin/actions";

interface AccountPasswordResetProps {
  userId: string;
  email: string;
}

const initialState: AdminAccountActionState = {};

export function AccountPasswordReset({
  userId,
  email,
}: AccountPasswordResetProps) {
  const [state, formAction, isPending] = useActionState(
    resetAccountPassword,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  const passwordErrorId = `reset-password-error-${userId}`;
  const confirmErrorId = `reset-confirm-error-${userId}`;

  return (
    <details className="group w-full min-w-0 sm:w-auto">
      <summary className="flex min-h-10 w-full cursor-pointer list-none items-center justify-between gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted sm:w-auto sm:justify-start [&::-webkit-details-marker]:hidden">
        <KeyRound className="size-3.5" aria-hidden="true" />
        Cambiar contraseña
      </summary>
      <form ref={formRef} action={formAction} className="mt-3 grid min-w-0 gap-3 rounded-xl border border-border/70 bg-muted/30 p-3">
        <input type="hidden" name="userId" value={userId} />
        <p className="text-xs leading-5 text-muted-foreground">
          Se cambiará la contraseña de {email} y se cerrarán las sesiones. Los tokens de acceso
          emitidos pueden seguir válidos hasta que expiren.
        </p>

        <div className="grid gap-1.5">
          <Label htmlFor={`reset-password-${userId}`} className="text-xs">
            Nueva contraseña
          </Label>
          <Input
            id={`reset-password-${userId}`}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            aria-invalid={Boolean(state.fieldErrors?.password)}
            aria-describedby={state.fieldErrors?.password ? passwordErrorId : undefined}
          />
          {state.fieldErrors?.password ? (
            <p id={passwordErrorId} className="text-xs text-destructive">
              {state.fieldErrors.password}
            </p>
          ) : null}
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor={`reset-confirm-${userId}`} className="text-xs">
            Confirmar contraseña
          </Label>
          <Input
            id={`reset-confirm-${userId}`}
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
            aria-describedby={
              state.fieldErrors?.confirmPassword ? confirmErrorId : undefined
            }
          />
          {state.fieldErrors?.confirmPassword ? (
            <p id={confirmErrorId} className="text-xs text-destructive">
              {state.fieldErrors.confirmPassword}
            </p>
          ) : null}
        </div>

        {state.error ? (
          <p className="text-xs text-destructive" role="alert">{state.error}</p>
        ) : null}
        {state.success ? (
          <p className="text-xs text-green-700 dark:text-green-400" role="status">
            {state.success}
          </p>
        ) : null}
        {state.warning ? (
          <p className="text-xs text-amber-700 dark:text-amber-400" role="status">
            {state.warning}
          </p>
        ) : null}

        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? "Actualizando..." : "Actualizar y cerrar sesiones"}
        </Button>
      </form>
    </details>
  );
}
