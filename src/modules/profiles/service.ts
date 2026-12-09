import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";
import type { Profile } from "@/types";

export async function ensureUserProfile(user: User): Promise<void> {
  const supabase = await createClient();
  const metadata = user.user_metadata;
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email ?? "",
      full_name:
        typeof metadata.full_name === "string"
          ? metadata.full_name
          : typeof metadata.name === "string"
            ? metadata.name
            : null,
      avatar_url:
        typeof metadata.avatar_url === "string" ? metadata.avatar_url : null,
    },
    { onConflict: "id", ignoreDuplicates: true }
  );

  if (error) {
    throw new Error(`No se pudo preparar el perfil del usuario: ${error.message}`);
  }
}

export async function getUserProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo cargar el perfil del usuario: ${error.message}`);
  }

  return data;
}
