"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  updateLegalRequestStatus,
  type LegalRequestStatusActionState,
} from "@/modules/legal/actions";
import {
  LEGAL_REQUEST_STATUSES,
  legalRequestStatusLabels,
  type LegalRequestStatus,
} from "@/modules/legal/schemas";

const initialState: LegalRequestStatusActionState = {};

export function LegalRequestStatusForm({
  requestId,
  status,
}: {
  requestId: string;
  status: LegalRequestStatus;
}) {
  const [state, formAction, isPending] = useActionState(
    updateLegalRequestStatus,
    initialState
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="requestId" value={requestId} />
      <label className="sr-only" htmlFor={`request-status-${requestId}`}>
        Estado de la solicitud
      </label>
      <select
        id={`request-status-${requestId}`}
        name="status"
        defaultValue={status}
        className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm"
      >
        {LEGAL_REQUEST_STATUSES.map((value) => (
          <option key={value} value={value}>{legalRequestStatusLabels[value]}</option>
        ))}
      </select>
      <Button type="submit" size="sm" variant="outline" disabled={isPending}>
        {isPending ? "Guardando..." : "Actualizar"}
      </Button>
      {state.success ? <span className="text-xs text-primary" role="status">{state.success}</span> : null}
      {state.error ? <span className="text-xs text-destructive" role="alert">{state.error}</span> : null}
    </form>
  );
}
