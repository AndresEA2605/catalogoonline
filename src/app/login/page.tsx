import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import {
  getAuthenticatedUser,
  sanitizeRedirectPath,
} from "@/modules/auth/service";

export const metadata: Metadata = {
  title: "Iniciar sesión | CATALOGO",
  description: "Accede a tu panel de vendedor en CATALOGO.",
};

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
    password_reset?: string;
  }>;
}

const CALLBACK_ERRORS: Record<string, string> = {
  auth_callback_failed:
    "No se pudo completar el inicio de sesión. Verifica que uses la cuenta invitada e inténtalo nuevamente.",
  invite_only:
    "CATALOGO es un servicio por invitación. Si ya contrataste, inicia sesión con el correo habilitado para tu cuenta.",
};

async function LoginContent({ searchParams }: LoginPageProps) {
  await io();
  const user = await getAuthenticatedUser();
  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const nextPath = sanitizeRedirectPath(params.next);
  const initialError = params.error
    ? (CALLBACK_ERRORS[params.error] ?? "Error al autenticar. Intenta nuevamente.")
    : undefined;
  const initialSuccess = params.password_reset === "1"
    ? "La contraseña se actualizó. Inicia sesión con la nueva contraseña."
    : undefined;
  const initialWarning = params.password_reset === "partial"
    ? "La contraseña se actualizó, pero no se pudo confirmar el cierre de todas las sesiones."
    : undefined;

  return (
    <LoginForm
      nextPath={nextPath}
      initialError={initialError}
      initialSuccess={initialSuccess}
      initialWarning={initialWarning}
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell
      title="Iniciar sesión"
      description="Accede a tu cuenta para administrar tus catálogos digitales."
    >
      <Suspense
        fallback={
          <p className="py-6 text-center text-sm text-muted-foreground">Cargando...</p>
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
