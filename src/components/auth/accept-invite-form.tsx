"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import {
  setPasswordFromInvite,
  type AuthActionState,
} from "@/modules/auth/actions";

const initialState: AuthActionState = {};

export function AcceptInviteForm() {
  const [state, formAction, isPending] = useActionState(
    setPasswordFromInvite,
    initialState
  );

  return (
    <div className="space-y-6">
      {state.error ? (
        <div
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="invite-password">Nueva contraseña</Label>
          <Input
            id="invite-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(state.fieldErrors?.password)}
            aria-describedby={
              state.fieldErrors?.password ? "invite-password-error" : undefined
            }
          />
          {state.fieldErrors?.password ? (
            <p id="invite-password-error" className="text-xs text-destructive">
              {state.fieldErrors.password}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="invite-confirm-password">Confirmar contraseña</Label>
          <Input
            id="invite-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
            aria-describedby={
              state.fieldErrors?.confirmPassword
                ? "invite-confirm-password-error"
                : undefined
            }
          />
          {state.fieldErrors?.confirmPassword ? (
            <p
              id="invite-confirm-password-error"
              className="text-xs text-destructive"
            >
              {state.fieldErrors.confirmPassword}
            </p>
          ) : null}
        </div>

        <div className="space-y-3">
          <label className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground">
            <input
              type="checkbox"
              name="acceptTerms"
              required
              className="mt-1 size-4 shrink-0 accent-primary"
              aria-invalid={Boolean(state.fieldErrors?.acceptTerms)}
              aria-describedby={state.fieldErrors?.acceptTerms ? "terms-consent-error" : undefined}
            />
            <span>
              He leído y acepto los{" "}
              <Link className="font-medium text-primary underline underline-offset-4" href="/terminos">
                términos y condiciones
              </Link>.
            </span>
          </label>
          {state.fieldErrors?.acceptTerms ? (
            <p id="terms-consent-error" className="text-xs text-destructive" role="alert">
              {state.fieldErrors.acceptTerms}
            </p>
          ) : null}
          <label className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground">
            <input
              type="checkbox"
              name="acceptPrivacy"
              required
              className="mt-1 size-4 shrink-0 accent-primary"
              aria-invalid={Boolean(state.fieldErrors?.acceptPrivacy)}
              aria-describedby={state.fieldErrors?.acceptPrivacy ? "privacy-consent-error" : undefined}
            />
            <span>
              Leí la{" "}
              <Link className="font-medium text-primary underline underline-offset-4" href="/privacidad">
                política de tratamiento de datos
              </Link>{" "}
              y autorizo el tratamiento necesario para prestar el servicio.
            </span>
          </label>
          {state.fieldErrors?.acceptPrivacy ? (
            <p id="privacy-consent-error" className="text-xs text-destructive" role="alert">
              {state.fieldErrors.acceptPrivacy}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="h-10 w-full font-medium"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Guardando contraseña...
            </>
          ) : (
            "Guardar contraseña y continuar"
          )}
        </Button>
      </form>
    </div>
  );
}
