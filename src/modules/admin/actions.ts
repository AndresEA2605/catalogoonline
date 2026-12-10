"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getPublicSupabaseEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requireAdminUser } from "@/modules/auth/service";
import {
  createAdminAccountSchema,
  resetAccountPasswordSchema,
} from "@/modules/admin/schemas";
import type { Database } from "@/types/database.types";

export interface AdminAccountActionState {
  error?: string;
  success?: string;
  warning?: string;
  fieldErrors?: Record<string, string>;
}

function extractFieldErrors(
  issues: Array<{ path: PropertyKey[]; message: string }>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export async function createAdminAccount(
  _previousState: AdminAccountActionState,
  formData: FormData
): Promise<AdminAccountActionState> {
  await requireAdminUser();

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error: "La gestión de administradores no está configurada en el servidor.",
    };
  }

  const parsed = createAdminAccountSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  void _previousState;

  const adminClient = createAdminClient();
  const email = parsed.data.email.toLowerCase();
  const { data, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password: parsed.data.password,
    email_confirm: true,
  });

  if (createError) {
    return { error: `No se pudo crear la cuenta: ${createError.message}` };
  }
  if (!data.user) {
    return { error: "Supabase no devolvió la cuenta creada; no se asignó el rol administrador." };
  }

  const { data: profile, error: roleError } = await adminClient
    .from("profiles")
    .update({ role: "admin" })
    .eq("id", data.user.id)
    .select("id")
    .maybeSingle();

  if (roleError || !profile) {
    const { error: cleanupError } = await adminClient.auth.admin.deleteUser(data.user.id);
    if (cleanupError) {
      return {
        error: `No se pudo asignar el rol administrador y tampoco se pudo eliminar la cuenta nueva (${cleanupError.message}). El usuario quedó sin el rol admin; revisa la cuenta en Supabase.`,
      };
    }

    return {
      error: `No se pudo asignar el rol administrador; la cuenta recién creada fue eliminada. ${roleError?.message ?? "No se encontró el perfil."}`,
    };
  }

  revalidatePath("/dashboard/admin");
  return {
    success: "Cuenta administradora creada. Comparte la contraseña por un canal seguro.",
  };
}

export async function resetAccountPassword(
  _previousState: AdminAccountActionState,
  formData: FormData
): Promise<AdminAccountActionState> {
  const actingUser = await requireAdminUser();
  void _previousState;

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error: "La gestión de contraseñas no está configurada en el servidor.",
    };
  }

  const parsed = resetAccountPasswordSchema.safeParse({
    userId: formData.get("userId"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  const adminClient = createAdminClient();
  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("id, email")
    .eq("id", parsed.data.userId)
    .maybeSingle();

  if (profileError) {
    return { error: `No se pudo validar la cuenta: ${profileError.message}` };
  }
  if (!profile) {
    return { error: "La cuenta seleccionada ya no existe." };
  }

  const { supabaseUrl, supabaseAnonKey } = getPublicSupabaseEnv();
  const recoveryClient = createSupabaseClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

  let sessionRevocationError: string | null = null;
  const { data: recoveryLink, error: recoveryLinkError } =
    await adminClient.auth.admin.generateLink({
      type: "recovery",
      email: profile.email,
    });

  if (recoveryLinkError) {
    sessionRevocationError = recoveryLinkError.message;
  } else if (recoveryLink.user.id !== profile.id || !recoveryLink.properties.hashed_token) {
    sessionRevocationError = "El enlace de recuperación no coincide con la cuenta seleccionada.";
  } else {
    const { data: recoverySession, error: verifyError } =
      await recoveryClient.auth.verifyOtp({
        token_hash: recoveryLink.properties.hashed_token,
        type: "recovery",
      });

    if (verifyError) {
      sessionRevocationError = verifyError.message;
    } else if (
      recoverySession.user?.id !== profile.id ||
      recoverySession.session?.user.id !== profile.id
    ) {
      sessionRevocationError = "La sesión de recuperación no coincide con la cuenta seleccionada.";
    } else {
      const { error: signOutError } = await recoveryClient.auth.signOut({
        scope: "global",
      });
      if (signOutError) sessionRevocationError = signOutError.message;
    }
  }

  const { error: passwordError } = await adminClient.auth.admin.updateUserById(
    profile.id,
    { password: parsed.data.password }
  );
  if (passwordError) {
    const revokedMessage = sessionRevocationError
      ? `No se pudo confirmar el cierre de sesiones: ${sessionRevocationError}`
      : "Se revocaron las sesiones activas.";
    return {
      error: `${revokedMessage} No se pudo actualizar la contraseña: ${passwordError.message}`,
    };
  }

  revalidatePath("/dashboard/admin");
  if (profile.id === actingUser.id) {
    const userClient = await createClient();
    const { error: localSignOutError } = await userClient.auth.signOut({
      scope: "local",
    });
    if (localSignOutError) {
      return {
        success: "Contraseña actualizada.",
        warning: `No se pudo cerrar esta sesión local: ${localSignOutError.message}`,
      };
    }
    redirect(
      sessionRevocationError
        ? "/login?password_reset=partial"
        : "/login?password_reset=1"
    );
  }

  return sessionRevocationError
    ? {
        success: "Contraseña actualizada.",
        warning: `No se pudo confirmar el cierre de todas las sesiones: ${sessionRevocationError}.`,
      }
    : {
        success: "Contraseña actualizada y sesiones de todos los dispositivos revocadas.",
        warning: "Los tokens de acceso ya emitidos pueden seguir válidos hasta que expiren.",
      };
}
