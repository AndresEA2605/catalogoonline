"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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
  const parsed = invitePasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });

  if (!parsed.success) {
    return {
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  await requireAuthenticatedUser();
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
