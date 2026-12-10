"use client";

import { useActionState, useState } from "react";
import { AlertTriangle, ChevronDown, LoaderCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteAdminStore, type AdminStoreDeleteActionState } from "@/modules/admin/actions";

interface AdminStoreDeleteProps {
  storeId: string;
  storeName: string;
  storeSlug: string;
}

const initialState: AdminStoreDeleteActionState = {};

export function AdminStoreDelete({
  storeId,
  storeName,
  storeSlug,
}: AdminStoreDeleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    deleteAdminStore,
    initialState
  );
  const formId = `delete-store-${storeId}`;

  return (
    <div
      className={`min-w-0 ${
        isOpen ? "col-span-full" : "col-span-full sm:col-span-1"
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={formId}
        onClick={() => setIsOpen((open) => !open)}
        disabled={isPending}
        className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-destructive/40 bg-destructive/5 px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40 disabled:opacity-60"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        Eliminar tienda
        <ChevronDown
          className={`size-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <form
          id={formId}
          action={formAction}
          className="mt-2 grid min-w-0 gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 sm:grid-cols-2 sm:items-end"
        >
          <input type="hidden" name="storeId" value={storeId} />

          <div className="grid gap-1 sm:col-span-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-destructive">
              <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
              Esta acción no se puede deshacer
            </p>
            <p className="text-xs leading-5 text-muted-foreground">
              Se eliminará <span className="font-medium text-foreground">{storeName}</span>,
              sus productos, categorías y enlaces de compra. Las imágenes guardadas en
              Storage no se borran automáticamente.
            </p>
          </div>

          <label htmlFor={`${formId}-slug`} className="grid min-w-0 gap-1.5 text-xs font-medium">
            Escribe el slug exacto: <code className="font-mono text-destructive">{storeSlug}</code>
            <Input
              id={`${formId}-slug`}
              name="confirmSlug"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={48}
              placeholder={storeSlug}
              className="text-sm"
            />
          </label>

          <label className="flex min-h-11 items-start gap-2 rounded-lg border border-border/70 bg-background/70 p-2.5 text-xs leading-5">
            <input
              type="checkbox"
              name="confirm"
              value="on"
              required
              className="mt-0.5 size-4 shrink-0 accent-destructive"
            />
            <span>Confirmo que entiendo que la eliminación es permanente.</span>
          </label>

          {state.error ? (
            <p className="text-xs text-destructive sm:col-span-2" role="alert">
              {state.error}
            </p>
          ) : null}
          {state.success ? (
            <p className="text-xs text-green-700 dark:text-green-400 sm:col-span-2" role="status">
              {state.success}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => setIsOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="destructive" size="sm" disabled={isPending}>
              {isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
              {isPending ? "Eliminando..." : "Eliminar permanentemente"}
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
