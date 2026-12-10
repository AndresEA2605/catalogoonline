import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { AcceptInviteForm } from "@/components/auth/accept-invite-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { getAuthenticatedUser } from "@/modules/auth/service";

export const metadata: Metadata = {
  title: "Configura tu acceso | CATALOGO",
  description: "Crea la contraseña de tu cuenta de CATALOGO.",
};

async function AcceptInviteContent() {
  await io();
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login?error=auth_callback_failed");
  }

  return <AcceptInviteForm />;
}

export default function AcceptInvitePage() {
  return (
    <AuthShell
      title="Configura tu acceso"
      description="Crea una contraseña para ingresar a tu cuenta de CATALOGO."
    >
      <Suspense
        fallback={
          <p className="py-6 text-center text-sm text-muted-foreground">
            Cargando...
          </p>
        }
      >
        <AcceptInviteContent />
      </Suspense>
    </AuthShell>
  );
}
