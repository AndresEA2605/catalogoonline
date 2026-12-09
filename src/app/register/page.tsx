import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getAuthenticatedUser } from "@/modules/auth/service";

export const metadata: Metadata = {
  title: "Crear cuenta | CATALOGO",
  description: "Regístrate en CATALOGO para crear tu tienda digital.",
};

async function RegisterContent() {
  await io();
  const user = await getAuthenticatedUser();
  if (user) {
    redirect("/dashboard");
  }

  return <RegisterForm />;
}

export default function RegisterPage() {
  return (
    <AuthShell
      title="Crea tu cuenta"
      description="Empieza a organizar y compartir tus catálogos digitales."
    >
      <Suspense
        fallback={
          <p className="py-6 text-center text-sm text-muted-foreground">Cargando...</p>
        }
      >
        <RegisterContent />
      </Suspense>
    </AuthShell>
  );
}
