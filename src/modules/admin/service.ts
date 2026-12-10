import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { getUserProfile } from "@/modules/profiles/service";

export async function getAdminDashboardData() {
  const user = await requireAuthenticatedUser();
  const profile = await getUserProfile(user.id);
  if (profile?.role !== "admin") redirect("/dashboard");

  const supabase = await createClient();
  const [profilesResult, storesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, created_at, role")
      .order("created_at", { ascending: false }),
    supabase
      .from("stores")
      .select("id, owner_id, name, slug, is_published, created_at")
      .order("created_at", { ascending: false }),
  ]);

  if (profilesResult.error) {
    throw new Error(`No se pudieron cargar los perfiles: ${profilesResult.error.message}`);
  }
  if (storesResult.error) {
    throw new Error(`No se pudieron cargar las tiendas: ${storesResult.error.message}`);
  }

  return {
    profiles: profilesResult.data,
    stores: storesResult.data,
  };
}
