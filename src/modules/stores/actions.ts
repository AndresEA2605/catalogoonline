"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdminUser, requireAuthenticatedUser } from "@/modules/auth/service";
import {
  requireOwnedStore,
  requireStoreEditorAccess,
} from "@/modules/stores/service";
import { publicCatalogSlugTag, publicStoreTag } from "@/modules/catalog/cache-tags";
import { mediaUrlForStorageKey } from "@/modules/media/urls";
import { RESERVED_STORE_SLUGS, slugify, storeDesignSchema, storeSchema } from "@/modules/stores/schemas";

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

function invalidatePublicStore(storeId: string, ...slugs: string[]) {
  updateTag(publicStoreTag(storeId));
  for (const slug of slugs) {
    updateTag(publicCatalogSlugTag(slug));
  }
}

export async function createStoreForProfile(formData: FormData) {
  await requireAdminUser();
  const ownerId = String(formData.get("ownerId") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ownerId)) {
    throw new Error("Selecciona un perfil válido.");
  }

  const input = readStoreInput(formData);
  if (RESERVED_STORE_SLUGS.has(input.slug)) throw new Error("Ese subdominio está reservado.");

  const supabase = await createClient();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", ownerId)
    .maybeSingle();
  if (profileError) throw new Error(`No se pudo validar el perfil: ${profileError.message}`);
  if (!profile) throw new Error("El perfil seleccionado no existe.");

  const { data: existing, error: lookupError } = await supabase
    .from("stores")
    .select("id")
    .eq("slug", input.slug)
    .maybeSingle();
  if (lookupError) throw new Error(`No se pudo validar el subdominio: ${lookupError.message}`);
  if (existing) throw new Error("Ese subdominio ya está en uso.");

  const { error } = await supabase
    .from("stores")
    .insert({ ...toStoreRecord(input), owner_id: profile.id });
  if (error) throw new Error(`No se pudo crear la tienda: ${error.message}`);
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard");
  return { redirectTo: "/dashboard/admin" };
}

export async function setAdminStorePublication(formData: FormData) {
  await requireAdminUser();
  const storeId = String(formData.get("storeId") ?? "");
  const publishedValue = String(formData.get("isPublished") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(storeId)) {
    throw new Error("La tienda seleccionada no es válida.");
  }
  if (publishedValue !== "true" && publishedValue !== "false") {
    throw new Error("El estado de publicación no es válido.");
  }

  const supabase = await createClient();
  const { data: store, error: lookupError } = await supabase
    .from("stores")
    .select("slug")
    .eq("id", storeId)
    .maybeSingle();
  if (lookupError) throw new Error(`No se pudo cargar la tienda: ${lookupError.message}`);
  if (!store) throw new Error("La tienda seleccionada no existe.");

  const { error } = await supabase
    .from("stores")
    .update({ is_published: publishedValue === "true" })
    .eq("id", storeId);
  if (error) throw new Error(`No se pudo cambiar la publicación: ${error.message}`);

  invalidatePublicStore(storeId, store.slug);
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard");
  revalidatePath(`/catalog/${store.slug}`);
}

export async function updateStore(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = String(formData.get("storeId") ?? "");
  const { store: current, supabase } = await requireStoreEditorAccess(storeId, user.id);
  const input = readStoreInput(formData);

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
    .eq("owner_id", current.owner_id);
  if (error) throw new Error(`No se pudo actualizar la tienda: ${error.message}`);
  invalidatePublicStore(storeId, current.slug, input.slug);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/admin");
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
  invalidatePublicStore(storeId, current.slug);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/catalog/${current.slug}`);
}

export async function deleteStore(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = String(formData.get("storeId") ?? "");
  const store = await requireOwnedStore(storeId, user.id);
  const supabase = await createClient();
  const { error } = await supabase
    .from("stores")
    .delete()
    .eq("id", storeId)
    .eq("owner_id", user.id);
  if (error) throw new Error(`No se pudo eliminar la tienda: ${error.message}`);
  invalidatePublicStore(storeId, store.slug);
  revalidatePath("/dashboard");
  return { redirectTo: "/dashboard" };
}

export async function saveStoreImage(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = String(formData.get("storeId") ?? "");
  const kind = String(formData.get("kind") ?? "");
  const storageKey = String(formData.get("storageKey") ?? "");
  const { store, supabase } = await requireStoreEditorAccess(storeId, user.id);
  if (kind !== "logo" && kind !== "cover") {
    throw new Error("El tipo de imagen de tienda no es válido.");
  }
  const expectedPrefix = `${store.owner_id}/${storeId}/store-${kind}/`;
  if (!storageKey.startsWith(expectedPrefix)) {
    throw new Error("La imagen no pertenece a esta tienda.");
  }
  const mediaUrl = mediaUrlForStorageKey(storageKey);
  const { error } = await supabase
    .from("stores")
    .update(kind === "logo" ? { logo_url: mediaUrl } : { cover_url: mediaUrl })
    .eq("id", store.id)
    .eq("owner_id", store.owner_id);
  if (error) throw new Error(`No se pudo guardar la imagen de tienda: ${error.message}`);
  invalidatePublicStore(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
  revalidatePath(`/catalog/${store.slug}`);
}

export async function updateStoreDesign(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = String(formData.get("storeId") ?? "");
  const { store, supabase } = await requireStoreEditorAccess(storeId, user.id);
  const parsed = storeDesignSchema.safeParse({
    coverPositionX: formData.get("coverPositionX"),
    coverPositionY: formData.get("coverPositionY"),
    backgroundColor: formData.get("backgroundColor"),
    surfaceColor: formData.get("surfaceColor"),
    bodyColor: formData.get("bodyColor"),
    headingColor: formData.get("headingColor"),
    subtitleColor: formData.get("subtitleColor"),
    mutedColor: formData.get("mutedColor"),
    mutedTextColor: formData.get("mutedTextColor"),
    primaryColor: formData.get("primaryColor"),
    primaryTextColor: formData.get("primaryTextColor"),
    accentColor: formData.get("accentColor"),
    borderColor: formData.get("borderColor"),
    headingFont: formData.get("headingFont"),
    subtitleFont: formData.get("subtitleFont"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Las opciones de diseño no son válidas.");
  }

  const { error } = await supabase
    .from("stores")
    .update({
      cover_position_x: parsed.data.coverPositionX,
      cover_position_y: parsed.data.coverPositionY,
      background_color: parsed.data.backgroundColor,
      surface_color: parsed.data.surfaceColor,
      body_color: parsed.data.bodyColor,
      heading_color: parsed.data.headingColor,
      subtitle_color: parsed.data.subtitleColor,
      muted_color: parsed.data.mutedColor,
      muted_text_color: parsed.data.mutedTextColor,
      primary_color: parsed.data.primaryColor,
      primary_text_color: parsed.data.primaryTextColor,
      accent_color: parsed.data.accentColor,
      border_color: parsed.data.borderColor,
      heading_font: parsed.data.headingFont,
      subtitle_font: parsed.data.subtitleFont,
    })
    .eq("id", store.id)
    .eq("owner_id", store.owner_id);
  if (error) throw new Error(`No se pudo guardar el diseño del catálogo: ${error.message}`);

  invalidatePublicStore(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
  revalidatePath(`/catalog/${store.slug}`);
}
