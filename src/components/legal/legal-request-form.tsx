"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  submitLegalRequest,
  type LegalRequestActionState,
} from "@/modules/legal/actions";
import { LEGAL_REQUEST_TYPES, legalRequestTypeLabels } from "@/modules/legal/schemas";

const initialState: LegalRequestActionState = {};

export function LegalRequestForm() {
  const [state, formAction, isPending] = useActionState(
    submitLegalRequest,
    initialState
  );

  if (state.ticketCode && state.receivedAt) {
    return (
      <div className="space-y-4 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:p-5" role="status">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-2">
            <p className="font-semibold">{state.success}</p>
            <p className="text-sm leading-6 text-muted-foreground">
              Radicado: <strong className="font-mono text-foreground">{state.ticketCode}</strong>
              <br />
              Recibida:{" "}
              <time dateTime={state.receivedAt}>
                {new Intl.DateTimeFormat("es-CO", {
                  dateStyle: "long",
                  timeStyle: "short",
                  timeZone: "America/Bogota",
                }).format(new Date(state.receivedAt))}{" "}
                (hora de Colombia)
              </time>
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
              Conserva el radicado para consultar el estado escribiendo a{" "}
              <a className="font-medium text-primary underline underline-offset-4" href="mailto:dreasymanagment@gmail.com">
                dreasymanagment@gmail.com
              </a>
              . No envíes contraseñas ni datos sensibles.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <p className="text-sm leading-6 text-muted-foreground">
        Si quieres activar un catálogo, selecciona “Consulta o soporte” e indica
        que solicitas una invitación. Así puedes leer el aviso y dejar constancia
        antes de registrar el correo para crear tu cuenta.
      </p>
      {state.error ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="legal-request-name">Nombre</Label>
          <Input
            id="legal-request-name"
            name="fullName"
            autoComplete="name"
            maxLength={100}
            required
            aria-invalid={Boolean(state.fieldErrors?.fullName)}
          />
          {state.fieldErrors?.fullName ? <p className="text-xs text-destructive">{state.fieldErrors.fullName}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="legal-request-email">Correo para responder</Label>
          <Input
            id="legal-request-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            aria-invalid={Boolean(state.fieldErrors?.email)}
          />
          {state.fieldErrors?.email ? <p className="text-xs text-destructive">{state.fieldErrors.email}</p> : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="legal-request-type">Tipo de solicitud</Label>
        <select
          id="legal-request-type"
          name="requestType"
          required
          defaultValue="personal_data"
          className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          {LEGAL_REQUEST_TYPES.map((type) => (
            <option key={type} value={type}>
              {legalRequestTypeLabels[type]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="legal-request-message">Cuéntanos qué necesitas</Label>
        <textarea
          id="legal-request-message"
          name="message"
          minLength={20}
          maxLength={5000}
          rows={6}
          required
          className="w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-6 text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
          placeholder="Describe tu solicitud. No incluyas contraseñas ni información sensible innecesaria."
          aria-invalid={Boolean(state.fieldErrors?.message)}
        />
        {state.fieldErrors?.message ? <p className="text-xs text-destructive">{state.fieldErrors.message}</p> : null}
      </div>

      <div className="absolute -left-[10000px] top-auto size-px overflow-hidden" aria-hidden="true">
        <Label htmlFor="legal-request-website">Deja este campo vacío</Label>
        <Input
          id="legal-request-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <label className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground">
        <input
          type="checkbox"
          name="privacyAcknowledged"
          required
          className="mt-1 size-4 shrink-0 accent-primary"
          aria-invalid={Boolean(state.fieldErrors?.privacyAcknowledged)}
        />
        <span>
          Confirmo que leí el{" "}
          <Link className="font-medium text-primary underline underline-offset-4" href="/privacidad">
            aviso de privacidad
          </Link>{" "}
          y autorizo el uso de estos datos mínimos para recibir, tramitar y responder esta solicitud.
        </span>
      </label>
      {state.fieldErrors?.privacyAcknowledged ? <p className="text-xs text-destructive">{state.fieldErrors.privacyAcknowledged}</p> : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Registrando solicitud..." : "Enviar y generar radicado"}
      </Button>
      <p className="text-xs leading-5 text-muted-foreground">
        El formulario guarda tu solicitud y su fecha de recepción en el sistema para gestión interna. No adjuntes documentos salvo que se te soliciten por un canal apropiado.
      </p>
    </form>
  );
}
