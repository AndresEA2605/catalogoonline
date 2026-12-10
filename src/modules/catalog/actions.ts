"use server";

import { revalidatePath, updateTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { categorySchema, productSchema, purchaseLinkSchema, slugFromName } from "@/modules/catalog/schemas";
import { MAX_PRODUCT_IMAGES, MAX_STORE_PRODUCTS } from "@/modules/catalog/constants";
import { publicCatalogTag } from "@/modules/catalog/cache-tags";
import { mediaUrlForStorageKey } from "@/modules/media/urls";
import { requireStoreEditorAccess } from "@/modules/stores/service";
import type { Database } from "@/types/database.types";

type StoreEditorClient = SupabaseClient<Database>;

function parseOrThrow<T>(schema: { safeParse: (input: unknown) => { success: true; data: T } | { success: false; error: { issues: Array<{ message: string }> } } }, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  return parsed.data;
}

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "");
}

function invalidatePublicCatalog(storeId: string) {
  updateTag(publicCatalogTag(storeId));
}

function parseCategory(formData: FormData) {
  const name = field(formData, "name").trim();
  return parseOrThrow(categorySchema, {
    name,
    slug: field(formData, "slug").trim() || slugFromName(name),
    description: field(formData, "description").trim() || null,
    sortOrder: field(formData, "sortOrder") || "0",
  });
}

export async function createCategory(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const input = parseCategory(formData);
  const { error } = await supabase.from("categories").insert({
    store_id: storeId,
    name: input.name,
    slug: input.slug,
    description: input.description,
    sort_order: input.sortOrder,
  });
  if (error) throw new Error(`No se pudo crear la categoría: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function updateCategory(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const categoryId = field(formData, "categoryId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const input = parseCategory(formData);
  const { error } = await supabase.from("categories").update({
    name: input.name,
    slug: input.slug,
    description: input.description,
    sort_order: input.sortOrder,
  }).eq("id", categoryId).eq("store_id", storeId);
  if (error) throw new Error(`No se pudo actualizar la categoría: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function deleteCategory(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const categoryId = field(formData, "categoryId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const { error } = await supabase.from("categories").delete().eq("id", categoryId).eq("store_id", storeId);
  if (error) throw new Error(`No se pudo eliminar la categoría: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

function parseProduct(formData: FormData) {
  const name = field(formData, "name").trim();
  const categoryIds = formData.getAll("categoryIds")
    .map((id) => String(id).trim())
    .filter(Boolean);
  return parseOrThrow(productSchema, {
    name,
    slug: field(formData, "slug").trim() || slugFromName(name),
    description: field(formData, "description").trim() || null,
    price: field(formData, "price"),
    currency: field(formData, "currency") || "USD",
    sku: field(formData, "sku").trim() || null,
    isPublished: field(formData, "isPublished") === "on",
    sortOrder: field(formData, "sortOrder") || "0",
    categoryIds,
  });
}

async function validateCategoryAssignments(
  storeId: string,
  categoryIds: string[],
  supabase: StoreEditorClient
) {
  const uniqueIds = [...new Set(categoryIds)];
  if (!uniqueIds.length) return uniqueIds;
  const { data, error } = await supabase
    .from("categories")
    .select("id")
    .eq("store_id", storeId)
    .in("id", uniqueIds);
  if (error) throw new Error(`No se pudieron validar las categorías: ${error.message}`);
  if (data.length !== uniqueIds.length) throw new Error("Una o más categorías no pertenecen a esta tienda.");
  return uniqueIds;
}

async function persistAssignments(
  productId: string,
  categoryIds: string[],
  supabase: StoreEditorClient
) {
  const { error: deleteError } = await supabase.from("product_categories").delete().eq("product_id", productId);
  if (deleteError) throw new Error(`No se pudieron actualizar las categorías del producto: ${deleteError.message}`);
  if (!categoryIds.length) return;
  const { error } = await supabase.from("product_categories").insert(
    categoryIds.map((categoryId) => ({ product_id: productId, category_id: categoryId }))
  );
  if (error) throw new Error(`No se pudieron asignar las categorías: ${error.message}`);
}

async function createProductRecord(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const input = parseProduct(formData);
  const { count, error: countError } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId);
  if (countError) {
    throw new Error(`No se pudo validar el límite de productos: ${countError.message}`);
  }
  if ((count ?? 0) >= MAX_STORE_PRODUCTS) {
    throw new Error(`Cada catálogo puede tener máximo ${MAX_STORE_PRODUCTS} productos. Elimina uno antes de agregar otro.`);
  }
  const categoryIds = await validateCategoryAssignments(storeId, input.categoryIds, supabase);
  const { data, error } = await supabase.from("products").insert({
    store_id: storeId,
    name: input.name,
    slug: input.slug,
    description: input.description,
    price: input.price,
    currency: input.currency,
    sku: input.sku,
    is_published: input.isPublished,
    sort_order: input.sortOrder,
  }).select("id").single();
  if (error?.message.includes("STORE_PRODUCT_LIMIT_REACHED")) {
    throw new Error(`Cada catálogo puede tener máximo ${MAX_STORE_PRODUCTS} productos. Elimina uno antes de agregar otro.`);
  }
  if (error) throw new Error(`No se pudo crear el producto: ${error.message}`);
  await persistAssignments(data.id, categoryIds, supabase);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
  return data.id;
}

export async function createProduct(formData: FormData) {
  await createProductRecord(formData);
}

export async function createProductForEditor(formData: FormData) {
  return createProductRecord(formData);
}

export async function updateProduct(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const productId = field(formData, "productId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const input = parseProduct(formData);
  const categoryIds = await validateCategoryAssignments(storeId, input.categoryIds, supabase);
  const { data: product, error: productLookupError } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .eq("store_id", storeId)
    .maybeSingle();
  if (productLookupError) throw new Error(`No se pudo validar el producto: ${productLookupError.message}`);
  if (!product) throw new Error("El producto no pertenece a esta tienda.");
  const { error } = await supabase.from("products").update({
    name: input.name,
    slug: input.slug,
    description: input.description,
    price: input.price,
    currency: input.currency,
    sku: input.sku,
    is_published: input.isPublished,
    sort_order: input.sortOrder,
  }).eq("id", productId).eq("store_id", storeId);
  if (error) throw new Error(`No se pudo actualizar el producto: ${error.message}`);
  await persistAssignments(productId, categoryIds, supabase);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function deleteProduct(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const productId = field(formData, "productId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const { error } = await supabase.from("products").delete().eq("id", productId).eq("store_id", storeId);
  if (error) throw new Error(`No se pudo eliminar el producto: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function addPurchaseLink(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const productId = field(formData, "productId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const input = parseOrThrow(purchaseLinkSchema, {
    label: field(formData, "label"),
    url: field(formData, "url"),
    platform: field(formData, "platform").trim() || null,
    sortOrder: field(formData, "sortOrder") || "0",
  });
  const { data: product, error: productError } = await supabase.from("products").select("id").eq("id", productId).eq("store_id", storeId).maybeSingle();
  if (productError) throw new Error(`No se pudo validar el producto: ${productError.message}`);
  if (!product) throw new Error("El producto no pertenece a esta tienda.");
  const { error } = await supabase.from("purchase_links").insert({
    product_id: productId,
    label: input.label,
    url: input.url,
    platform: input.platform,
    sort_order: input.sortOrder,
  });
  if (error) throw new Error(`No se pudo agregar el enlace: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function updatePurchaseLink(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const linkId = field(formData, "linkId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const input = parseOrThrow(purchaseLinkSchema, {
    label: field(formData, "label"),
    url: field(formData, "url"),
    platform: field(formData, "platform").trim() || null,
    sortOrder: field(formData, "sortOrder") || "0",
  });
  const { data: link, error: lookupError } = await supabase
    .from("purchase_links")
    .select("id, product_id")
    .eq("id", linkId)
    .maybeSingle();
  if (lookupError) throw new Error(`No se pudo cargar el enlace: ${lookupError.message}`);
  if (!link) throw new Error("No se encontró el enlace.");
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", link.product_id)
    .eq("store_id", storeId)
    .maybeSingle();
  if (productError) throw new Error(`No se pudo validar el producto: ${productError.message}`);
  if (!product) throw new Error("El enlace no pertenece a esta tienda.");
  const { error } = await supabase
    .from("purchase_links")
    .update({
      label: input.label,
      url: input.url,
      platform: input.platform,
      sort_order: input.sortOrder,
    })
    .eq("id", linkId);
  if (error) throw new Error(`No se pudo actualizar el enlace: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function saveProductImage(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const productId = field(formData, "productId");
  const storageKey = field(formData, "storageKey");
  const { store, supabase } = await requireStoreEditorAccess(storeId, user.id);
  const expectedPrefix = `${store.owner_id}/${storeId}/products/${productId}/`;
  if (!storageKey.startsWith(expectedPrefix)) {
    throw new Error("La imagen no pertenece a este producto.");
  }
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .eq("store_id", storeId)
    .maybeSingle();
  if (productError) throw new Error(`No se pudo validar el producto: ${productError.message}`);
  if (!product) throw new Error("El producto no pertenece a esta tienda.");
  const mediaUrl = mediaUrlForStorageKey(storageKey);
  const { data: currentImages, error: imagesError } = await supabase
    .from("product_images")
    .select("id")
    .eq("product_id", productId);
  if (imagesError) throw new Error(`No se pudieron cargar las imágenes existentes: ${imagesError.message}`);
  if (currentImages.length >= MAX_PRODUCT_IMAGES) {
    throw new Error(`Cada producto puede tener máximo ${MAX_PRODUCT_IMAGES} imágenes.`);
  }
  const { error } = await supabase.from("product_images").insert({
    product_id: productId,
    storage_key: storageKey,
    url: mediaUrl,
    alt_text: field(formData, "altText").trim() || null,
    sort_order: currentImages.length,
    is_primary: currentImages.length === 0,
  });
  if (error) throw new Error(`No se pudo guardar la imagen del producto: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function deletePurchaseLink(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const linkId = field(formData, "linkId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const { data: link, error: lookupError } = await supabase.from("purchase_links").select("id, product_id").eq("id", linkId).maybeSingle();
  if (lookupError) throw new Error(`No se pudo cargar el enlace: ${lookupError.message}`);
  if (!link) throw new Error("No se encontró el enlace.");
  const { data: product, error: productError } = await supabase.from("products").select("id").eq("id", link.product_id).eq("store_id", storeId).maybeSingle();
  if (productError) throw new Error(`No se pudo validar el producto: ${productError.message}`);
  if (!product) throw new Error("El enlace no pertenece a esta tienda.");
  const { error } = await supabase.from("purchase_links").delete().eq("id", linkId);
  if (error) throw new Error(`No se pudo eliminar el enlace: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function updateProductImage(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const productId = field(formData, "productId");
  const imageId = field(formData, "imageId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const { data: product, error: productError } = await supabase.from("products").select("id").eq("id", productId).eq("store_id", storeId).maybeSingle();
  if (productError) throw new Error(`No se pudo validar el producto: ${productError.message}`);
  if (!product) throw new Error("El producto no pertenece a esta tienda.");
  const parsedSortOrder = Number(field(formData, "sortOrder") || "0");
  if (!Number.isInteger(parsedSortOrder) || parsedSortOrder < 0) throw new Error("El orden de la imagen debe ser un entero no negativo.");
  const { data: image, error: imageLookupError } = await supabase
    .from("product_images")
    .select("id")
    .eq("id", imageId)
    .eq("product_id", productId)
    .maybeSingle();
  if (imageLookupError) throw new Error(`No se pudo validar la imagen: ${imageLookupError.message}`);
  if (!image) throw new Error("La imagen no pertenece a este producto.");
  const { error: imageError } = await supabase.from("product_images").update({
    alt_text: field(formData, "altText").trim() || null,
    sort_order: parsedSortOrder,
  }).eq("id", imageId).eq("product_id", productId);
  if (imageError) throw new Error(`No se pudo actualizar la imagen: ${imageError.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function setPrimaryProductImage(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const productId = field(formData, "productId");
  const imageId = field(formData, "imageId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const { data: product, error: productError } = await supabase.from("products").select("id").eq("id", productId).eq("store_id", storeId).maybeSingle();
  if (productError) throw new Error(`No se pudo validar el producto: ${productError.message}`);
  if (!product) throw new Error("El producto no pertenece a esta tienda.");
  const { data: image, error: imageLookupError } = await supabase
    .from("product_images")
    .select("id")
    .eq("id", imageId)
    .eq("product_id", productId)
    .maybeSingle();
  if (imageLookupError) throw new Error(`No se pudo validar la imagen: ${imageLookupError.message}`);
  if (!image) throw new Error("La imagen no pertenece a este producto.");
  const { error: unsetError } = await supabase.from("product_images").update({ is_primary: false }).eq("product_id", productId);
  if (unsetError) throw new Error(`No se pudo cambiar la imagen principal: ${unsetError.message}`);
  const { error } = await supabase.from("product_images").update({ is_primary: true }).eq("id", imageId).eq("product_id", productId);
  if (error) throw new Error(`No se pudo elegir la imagen principal: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}

export async function deleteProductImage(formData: FormData) {
  const user = await requireAuthenticatedUser();
  const storeId = field(formData, "storeId");
  const productId = field(formData, "productId");
  const imageId = field(formData, "imageId");
  const { supabase } = await requireStoreEditorAccess(storeId, user.id);
  const { data: product, error: productError } = await supabase.from("products").select("id").eq("id", productId).eq("store_id", storeId).maybeSingle();
  if (productError) throw new Error(`No se pudo validar el producto: ${productError.message}`);
  if (!product) throw new Error("El producto no pertenece a esta tienda.");
  const { error } = await supabase.from("product_images").delete().eq("id", imageId).eq("product_id", productId);
  if (error) throw new Error(`No se pudo eliminar la imagen: ${error.message}`);
  invalidatePublicCatalog(storeId);
  revalidatePath(`/dashboard/stores/${storeId}`);
  revalidatePath(`/dashboard/stores/${storeId}/setup/catalog`);
}
