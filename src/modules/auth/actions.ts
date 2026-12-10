"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { LEGAL_DOCUMENT_VERSION } from "@/modules/legal/constants";
import { mapAuthErrorMessage } from "@/modules/auth/errors";
import { invitePasswordSchema, loginSchema } from "@/modules/auth/schemas";
import { requireAuthenticatedUser, sanitizeRedirectPath } from "@/modules/auth/service";

export interface AuthActionState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
}

function extractFieldErrors(
  issues: Array<{ path: PropertyKey[]; message: string }>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

export async function signInWithEmail(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawInput = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const nextPath = sanitizeRedirectPath(
    formData.get("next") ? String(formData.get("next")) : "/dashboard"
  );

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      error: mapAuthErrorMessage(error),
    };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

export async function setPasswordFromInvite(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const fieldErrors: Record<string, string> = {};
  if (formData.get("acceptTerms") !== "on") {
    fieldErrors.acceptTerms = "Debes aceptar los términos y condiciones para continuar.";
  }
  if (formData.get("acceptPrivacy") !== "on") {
    fieldErrors.acceptPrivacy = "Debes aceptar el tratamiento de datos descrito en la política de privacidad.";
  }
  if (Object.keys(fieldErrors).length) {
    return {
      fieldErrors,
    };
  }

  const parsed = invitePasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });

  if (!parsed.success) {
    return {
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const user = await requireAuthenticatedUser();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error: "No se pudo registrar tu aceptación. Contacta al equipo de CATALOGO para continuar.",
    };
  }

  const acceptedAt = new Date().toISOString();
  const { error: consentError } = await createAdminClient().auth.admin.updateUserById(
    user.id,
    {
      app_metadata: {
        ...user.app_metadata,
        catalogo_legal_consent: {
          terms: {
            version: LEGAL_DOCUMENT_VERSION,
            accepted_at: acceptedAt,
          },
          privacy: {
            version: LEGAL_DOCUMENT_VERSION,
            accepted_at: acceptedAt,
          },
        },
      },
    }
  );
  if (consentError) {
    return {
      error: `No se pudo registrar la aceptación de los documentos: ${consentError.message}`,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: mapAuthErrorMessage(error) };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
