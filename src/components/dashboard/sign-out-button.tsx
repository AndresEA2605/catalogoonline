"use client";

import { useTransition } from "react";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/modules/auth/actions";

export function SignOutButton() {
  const [isPending, startTransition] = useTransition();

  function handleSignOut() {
    startTransition(async () => {
      await signOut();
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={isPending ? "Cerrando sesión" : "Cerrar sesión"}
      onClick={handleSignOut}
      disabled={isPending}
      className="gap-1.5 px-2.5 sm:px-3"
    >
      {isPending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <LogOut className="size-4" aria-hidden="true" />
      )}
      <span className="sm:hidden">{isPending ? "Saliendo" : "Salir"}</span>
      <span className="hidden sm:inline">{isPending ? "Saliendo..." : "Cerrar sesión"}</span>
    </Button>
  );
}
