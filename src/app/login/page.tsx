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
  }>;
}

const CALLBACK_ERRORS: Record<string, string> = {
  oauth_error: "No se pudo completar la autenticación con Google.",
  auth_callback_failed:
    "El enlace de verificación o sesión expiró. Intenta iniciar sesión nuevamente.",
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

  return <LoginForm nextPath={nextPath} initialError={initialError} />;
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
