import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { getUserProfile } from "@/modules/profiles/service";

export async function getLegalRequests(requestedPage = 1) {
  const user = await requireAuthenticatedUser();
  const profile = await getUserProfile(user.id);
  if (profile?.role !== "admin") redirect("/dashboard");

  const pageSize = 50;
  const page = Number.isSafeInteger(requestedPage) &&
    requestedPage > 0 &&
    requestedPage <= Number.MAX_SAFE_INTEGER / pageSize
    ? requestedPage
    : 1;
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("legal_requests")
    .select("id, ticket_code, full_name, email, request_type, message, status, created_at, updated_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (error) {
    throw new Error(`No se pudieron cargar las solicitudes: ${error.message}`);
  }

  const total = count ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  if (page > lastPage) {
    redirect(`/dashboard/admin/solicitudes?page=${lastPage}`);
  }

  return { requests: data, total, page, lastPage };
}
