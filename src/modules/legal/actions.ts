"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requireAdminUser } from "@/modules/auth/service";
import { LEGAL_DOCUMENT_VERSION } from "@/modules/legal/constants";
import {
  legalRequestSchema,
  updateLegalRequestStatusSchema,
} from "@/modules/legal/schemas";

export interface LegalRequestActionState {
  error?: string;
  success?: string;
  ticketCode?: string;
  receivedAt?: string;
  fieldErrors?: Record<string, string>;
}

export interface LegalRequestStatusActionState {
  error?: string;
  success?: string;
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

export async function submitLegalRequest(
  _previousState: LegalRequestActionState,
  formData: FormData
): Promise<LegalRequestActionState> {
  if (String(formData.get("website") ?? "").trim()) {
    return { error: "No se pudo registrar la solicitud. Revisa los datos e inténtalo nuevamente." };
  }

  const parsed = legalRequestSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    requestType: formData.get("requestType"),
    message: formData.get("message"),
    privacyAcknowledged: formData.get("privacyAcknowledged"),
  });
  if (!parsed.success) {
    return { fieldErrors: extractFieldErrors(parsed.error.issues) };
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error: "El canal de solicitudes no está configurado. Escríbenos a dreasymanagment@gmail.com.",
    };
  }

  const { data, error } = await createAdminClient()
    .from("legal_requests")
    .insert({
      full_name: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      request_type: parsed.data.requestType,
      message: parsed.data.message,
      privacy_notice_version: LEGAL_DOCUMENT_VERSION,
    })
    .select("ticket_code, created_at")
    .single();

  if (error || !data) {
    console.error("No se pudo guardar una solicitud legal.", error);
    return {
      error: "No se pudo registrar la solicitud. Inténtalo nuevamente o escríbenos a dreasymanagment@gmail.com.",
    };
  }

  void _previousState;
  return {
    success: "Tu solicitud quedó registrada.",
    ticketCode: data.ticket_code,
    receivedAt: data.created_at,
  };
}

export async function updateLegalRequestStatus(
  _previousState: LegalRequestStatusActionState,
  formData: FormData
): Promise<LegalRequestStatusActionState> {
  await requireAdminUser();

  const parsed = updateLegalRequestStatusSchema.safeParse({
    requestId: formData.get("requestId"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "No se pudo validar el estado.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("legal_requests")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.requestId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("No se pudo actualizar el estado de la solicitud.", error);
    return { error: "No se pudo actualizar el estado. Inténtalo nuevamente." };
  }
  if (!data) {
    return { error: "La solicitud no existe o no tienes permiso para modificarla." };
  }

  revalidatePath("/dashboard/admin/solicitudes");
  return { success: "Estado actualizado." };
}
