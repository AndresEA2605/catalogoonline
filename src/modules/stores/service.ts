import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Store } from "@/types";

export async function getUserStores(ownerId: string): Promise<Store[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`No se pudieron cargar las tiendas: ${error.message}`);
  return data;
}

export const getOwnedStore = cache(async (storeId: string, ownerId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("id", storeId)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) throw new Error(`No se pudo cargar la tienda: ${error.message}`);
  return data;
});

export const getOwnedStoreBySlug = cache(async (slug: string, ownerId: string): Promise<Store | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", slug)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) throw new Error(`No se pudo cargar la tienda: ${error.message}`);
  return data;
});

export async function requireOwnedStore(storeId: string, ownerId: string) {
  const store = await getOwnedStore(storeId, ownerId);
  if (!store) throw new Error("No tienes permiso para administrar esta tienda.");
  return store;
}
