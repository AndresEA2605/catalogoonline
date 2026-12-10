"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  signInWithEmail,
  type AuthActionState,
} from "@/modules/auth/actions";

interface LoginFormProps {
  nextPath?: string;
  initialError?: string;
  initialSuccess?: string;
  initialWarning?: string;
}

const initialState: AuthActionState = {};

export function LoginForm({
  nextPath = "/dashboard",
  initialError,
  initialSuccess,
  initialWarning,
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    signInWithEmail,
    initialState
  );

  const errorBanner = state.error ?? initialError;

  return (
    <div className="space-y-6">
      {errorBanner ? (
        <div
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorBanner}</span>
        </div>
      ) : null}
      {initialSuccess ? (
        <p
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-800 dark:text-emerald-300"
          role="status"
        >
          {initialSuccess}
        </p>
      ) : null}
      {initialWarning ? (
        <p
          className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300"
          role="status"
        >
          {initialWarning}
        </p>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="next" value={nextPath} />

        <div className="space-y-2">
          <Label htmlFor="login-email">Correo electrónico</Label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="tu@tienda.com"
            required
            aria-invalid={Boolean(state.fieldErrors?.email)}
            aria-describedby={
              state.fieldErrors?.email ? "login-email-error" : undefined
            }
          />
          {state.fieldErrors?.email ? (
            <p id="login-email-error" className="text-xs text-destructive">
              {state.fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password">Contraseña</Label>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            aria-invalid={Boolean(state.fieldErrors?.password)}
            aria-describedby={
              state.fieldErrors?.password ? "login-password-error" : undefined
            }
          />
          {state.fieldErrors?.password ? (
            <p id="login-password-error" className="text-xs text-destructive">
              {state.fieldErrors.password}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="w-full h-10 font-medium"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Iniciando sesión...
            </>
          ) : (
            "Iniciar sesión"
          )}
        </Button>
      </form>

      {!initialError ? (
        <p className="text-center text-sm text-muted-foreground">
          El acceso se habilita por invitación. Si ya contrataste CATALOGO,
          inicia sesión con el correo que se invitó.
        </p>
      ) : null}
    </div>
  );
}
