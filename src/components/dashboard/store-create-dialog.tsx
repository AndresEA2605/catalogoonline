"use client";

import { Plus, Store } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { CurrencySelect } from "@/components/ui/currency-select";
import { Input } from "@/components/ui/input";
import { ActionFeedbackForm } from "@/components/feedback/action-feedback-form";
import { createStore } from "@/modules/stores/actions";

export function StoreCreateDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button
        type="button"
        size="sm"
        aria-label="Crear tienda"
        title="Crear tienda"
        onClick={() => dialogRef.current?.showModal()}
      >
        <Plus aria-hidden="true" />
        Nueva tienda
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby="create-store-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/50"
      >
        <div className="flex items-start gap-3 border-b border-border/70 p-5 sm:p-6">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Store className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="create-store-title" className="text-lg font-semibold">Crear tienda</h2>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              El catálogo y la dirección web se prepararán automáticamente.
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => dialogRef.current?.close()}
            className="rounded-lg px-2 py-1 text-xl leading-none text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            ×
          </button>
        </div>
        <ActionFeedbackForm action={createStore} successMessage="Tienda creada. Ya puedes preparar tu catálogo." errorMessage="No se pudo crear la tienda. Revisa los datos e inténtalo nuevamente." className="grid gap-4 p-5 sm:p-6">
          <label className="grid gap-1.5 text-sm font-medium">
            Nombre del negocio
            <Input name="name" required maxLength={100} placeholder="Ej. Flores de Abril" autoFocus />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Moneda del catálogo
            <CurrencySelect name="currency" defaultValue="COP" />
          </label>
          <p className="-mt-2 text-xs leading-5 text-muted-foreground">
            Podrás editar la descripción y la dirección web en la configuración.
          </p>
          <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => dialogRef.current?.close()}>
              Cancelar
            </Button>
            <Button type="submit">Continuar</Button>
          </div>
        </ActionFeedbackForm>
      </dialog>
    </>
  );
}
