import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getMediaUrl } from "@/modules/media/urls";
import type { Store } from "@/types";

function withMediaUrls(store: Store): Store {
  return {
    ...store,
    logo_url: getMediaUrl(store.logo_url, "private"),
    cover_url: getMediaUrl(store.cover_url, "private"),
  };
}

export async function getUserStores(ownerId: string): Promise<Store[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`No se pudieron cargar las tiendas: ${error.message}`);
  return data.map(withMediaUrls);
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
  return data ? withMediaUrls(data) : null;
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
  return data ? withMediaUrls(data) : null;
});

export async function requireOwnedStore(storeId: string, ownerId: string) {
  const store = await getOwnedStore(storeId, ownerId);
  if (!store) throw new Error("No tienes permiso para administrar esta tienda.");
  return store;
}

export async function getStoreEditorAccess(storeId: string, userId: string) {
  const userClient = await createClient();
  const { data: store, error: storeError } = await userClient
    .from("stores")
    .select("*")
    .eq("id", storeId)
    .maybeSingle();

  if (storeError) throw new Error(`No se pudo validar la tienda: ${storeError.message}`);
  if (!store) return null;

  if (store.owner_id === userId) {
    return {
      store: withMediaUrls(store),
      supabase: userClient,
      isAdmin: false,
    };
  }

  const { data: profile, error: profileError } = await userClient
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    throw new Error(`No se pudo validar el acceso de administrador: ${profileError.message}`);
  }
  if (profile?.role !== "admin") return null;

  return {
    store: withMediaUrls(store),
    supabase: createAdminClient(),
    isAdmin: true,
  };
}

export async function requireStoreEditorAccess(storeId: string, userId: string) {
  const access = await getStoreEditorAccess(storeId, userId);
  if (!access) throw new Error("No tienes permiso para editar este catálogo.");
  return access;
}
