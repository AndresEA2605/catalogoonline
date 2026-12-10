"use client";

import { useActionState, useEffect, useRef } from "react";
import { ChevronDown, ShieldCheck, UserPlus } from "lucide-react";
import { AccountPasswordReset } from "@/components/admin/account-password-reset";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createAdminAccount,
  type AdminAccountActionState,
} from "@/modules/admin/actions";

interface AdminAccount {
  id: string;
  email: string;
  full_name: string | null;
}

interface AdminAccountsPanelProps {
  admins: AdminAccount[];
}

const initialState: AdminAccountActionState = {};

export function AdminAccountsPanel({ admins }: AdminAccountsPanelProps) {
  const [state, formAction, isPending] = useActionState(
    createAdminAccount,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <details className="group min-w-0 rounded-xl border border-border/70 bg-background/40 p-3 sm:p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-base font-semibold sm:text-lg">
              <UserPlus className="size-5 shrink-0 text-primary" aria-hidden="true" />
              Agregar administrador
            </span>
            <span className="mt-1 block text-sm leading-5 text-muted-foreground">
              Crear una cuenta nueva con acceso al panel.
            </span>
          </span>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-transform group-open:rotate-180">
            <ChevronDown className="size-4" aria-hidden="true" />
          </span>
        </summary>

        <form ref={formRef} action={formAction} className="mt-4 grid min-w-0 gap-3 sm:gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="admin-email">Correo electrónico</Label>
            <Input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              aria-invalid={Boolean(state.fieldErrors?.email)}
              aria-describedby={state.fieldErrors?.email ? "admin-email-error" : undefined}
            />
            {state.fieldErrors?.email ? (
              <p id="admin-email-error" className="text-xs text-destructive">
                {state.fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="admin-password">Contraseña inicial</Label>
            <Input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              aria-invalid={Boolean(state.fieldErrors?.password)}
              aria-describedby={state.fieldErrors?.password ? "admin-password-error" : undefined}
            />
            {state.fieldErrors?.password ? (
              <p id="admin-password-error" className="text-xs text-destructive">
                {state.fieldErrors.password}
              </p>
            ) : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="admin-confirm-password">Confirmar contraseña</Label>
            <Input
              id="admin-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
              aria-describedby={
                state.fieldErrors?.confirmPassword ? "admin-confirm-password-error" : undefined
              }
            />
            {state.fieldErrors?.confirmPassword ? (
              <p id="admin-confirm-password-error" className="text-xs text-destructive">
                {state.fieldErrors.confirmPassword}
              </p>
            ) : null}
          </div>

          {state.error ? (
            <p className="text-sm text-destructive" role="alert">{state.error}</p>
          ) : null}
          {state.success ? (
            <p className="text-sm text-green-700 dark:text-green-400" role="status">
              {state.success}
            </p>
          ) : null}

          <Button type="submit" className="w-full sm:w-auto" disabled={isPending}>
            {isPending ? "Creando cuenta..." : "Crear cuenta administradora"}
          </Button>
        </form>
      </details>

      <div className="min-w-0 space-y-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
            Administradores
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">{admins.length}</span>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Solo estas cuentas pueden administrar tiendas y cuentas.
          </p>
        </div>

        {admins.length ? (
          <ul className="divide-y divide-border/70 rounded-xl border border-border/70 px-3 sm:px-4">
            {admins.map((admin) => (
              <li key={admin.id} className="flex min-w-0 flex-col items-start gap-3 py-3 sm:flex-row sm:items-center">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{admin.full_name || "Administrador"}</p>
                  <p className="truncate text-sm text-muted-foreground">{admin.email}</p>
                </div>
                <div className="w-full min-w-0 sm:ml-auto sm:w-auto">
                  <AccountPasswordReset userId={admin.id} email={admin.email} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            No hay cuentas administradoras.
          </p>
        )}
      </div>
    </section>
  );
}
