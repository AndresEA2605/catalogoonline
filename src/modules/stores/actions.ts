"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { ensureUserProfile } from "@/modules/profiles/service";
import { requireOwnedStore } from "@/modules/stores/service";
import { RESERVED_STORE_SLUGS, slugify, storeSchema } from "@/modules/stores/schemas";

function readStoreInput(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const proposedSlug = String(formData.get("slug") ?? "").trim();
  const parsed = storeSchema.safeParse({
    name,
    slug: proposedSlug || slugify(name),
    description: String(formData.get("description") ?? "").trim() || null,
    currency: String(formData.get("currency") ?? "USD"),
    instagramUsername: String(formData.get("instagramUsername") ?? ""),
    whatsappNumber: String(formData.get("whatsappNumber") ?? ""),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Datos de tienda inválidos.");
  return parsed.data;
}

function toStoreRecord(input: ReturnType<typeof readStoreInput>) {
  const { instagramUsername, whatsappNumber, ...storeFields } = input;
  return {
    ...storeFields,
    instagram_username: instagramUsername,
    whatsapp_number: whatsappNumber,
  };
}

export async function createStore(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const input = readStoreInput(formData);
  if (RESERVED_STORE_SLUGS.has(input.slug)) throw new Error("Ese subdominio está reservado.");

  const supabase = await createClient();
  await ensureUserProfile(user);
  const { data: existing, error: lookupError } = await supabase
    .from("stores")
    .select("id")
    .eq("slug", input.slug)
    .maybeSingle();
  if (lookupError) throw new Error(`No se pudo validar el subdominio: ${lookupError.message}`);
  if (existing) throw new Error("Ese subdominio ya está en uso.");

  const { data, error } = await supabase
    .from("stores")
    .insert({ ...toStoreRecord(input), owner_id: user.id })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo crear la tienda: ${error.message}`);
  revalidatePath("/dashboard");
  return { redirectTo: `/dashboard/stores/${data.id}/setup` };
}

export async function updateStore(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = String(formData.get("storeId") ?? "");
  const current = await requireOwnedStore(storeId, user.id);
  const input = readStoreInput(formData);
  const supabase = await createClient();

  if (current.slug !== input.slug) {
    const { data: existing, error: lookupError } = await supabase
      .from("stores")
      .select("id")
      .eq("slug", input.slug)
      .neq("id", storeId)
      .maybeSingle();
    if (lookupError) throw new Error(`No se pudo validar el subdominio: ${lookupError.message}`);
    if (existing) throw new Error("Ese subdominio ya está en uso.");
  }

  const { error } = await supabase
    .from("stores")
    .update(toStoreRecord(input))
    .eq("id", storeId)
    .eq("owner_id", user.id);
  if (error) throw new Error(`No se pudo actualizar la tienda: ${error.message}`);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
  revalidatePath(`/catalog/${current.slug}`);
  revalidatePath(`/catalog/${input.slug}`);
}

export async function toggleStorePublished(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = String(formData.get("storeId") ?? "");
  const current = await requireOwnedStore(storeId, user.id);
  const supabase = await createClient();
  const { error } = await supabase
    .from("stores")
    .update({ is_published: !current.is_published })
    .eq("id", storeId)
    .eq("owner_id", user.id);
  if (error) throw new Error(`No se pudo cambiar la publicación: ${error.message}`);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/catalog/${current.slug}`);
}

export async function deleteStore(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = String(formData.get("storeId") ?? "");
  await requireOwnedStore(storeId, user.id);
  const supabase = await createClient();
  const { error } = await supabase
    .from("stores")
    .delete()
    .eq("id", storeId)
    .eq("owner_id", user.id);
  if (error) throw new Error(`No se pudo eliminar la tienda: ${error.message}`);
  revalidatePath("/dashboard");
  return { redirectTo: "/dashboard" };
}

export async function saveStoreImage(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = String(formData.get("storeId") ?? "");
  const kind = String(formData.get("kind") ?? "");
  const storageKey = String(formData.get("storageKey") ?? "");
  const publicUrl = String(formData.get("publicUrl") ?? "");
  const store = await requireOwnedStore(storeId, user.id);
  if (!storageKey.startsWith(`${user.id}/${storeId}/`) || !["logo", "cover"].includes(kind)) {
    throw new Error("La imagen no pertenece a esta tienda.");
  }
  const baseUrl = process.env.R2_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  if (!baseUrl || publicUrl !== `${baseUrl}/${storageKey}`) {
    throw new Error("La URL pública de R2 no coincide con la configuración del servidor.");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("stores")
    .update(kind === "logo" ? { logo_url: publicUrl } : { cover_url: publicUrl })
    .eq("id", store.id)
    .eq("owner_id", user.id);
  if (error) throw new Error(`No se pudo guardar la imagen de tienda: ${error.message}`);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
  revalidatePath(`/catalog/${store.slug}`);
}
