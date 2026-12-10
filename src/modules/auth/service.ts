import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isExpectedUnauthenticatedError } from "@/lib/supabase/auth-errors";

export const getAuthenticatedUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error && !isExpectedUnauthenticatedError(error)) {
    throw new Error(`No se pudo validar la sesión: ${error.message}`);
  }
  if (!user) {
    return null;
  }

  return user;
});

export async function requireAuthenticatedUser() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireAdminUser() {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo validar el acceso de administrador: ${error.message}`);
  }
  if (profile?.role !== "admin") {
    throw new Error("No tienes permiso para administrar tiendas.");
  }

  return user;
}

export function sanitizeRedirectPath(nextPath: string | null | undefined): string {
  if (
    !nextPath ||
    !nextPath.startsWith("/") ||
    nextPath.startsWith("//") ||
    nextPath.includes("\\")
  ) {
    return "/dashboard";
  }

  const redirectUrl = new URL(nextPath, "https://catalogo.invalid");
  if (redirectUrl.origin !== "https://catalogo.invalid") {
    return "/dashboard";
  }

  return `${redirectUrl.pathname}${redirectUrl.search}${redirectUrl.hash}`;
}
