"use server";

import { randomUUID } from "node:crypto";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { createClient } from "@/lib/supabase/server";
import { requireOwnedStore } from "@/modules/stores/service";
import { MEDIA_BUCKET } from "@/modules/media/constants";
import { MAX_PRODUCT_IMAGES } from "@/modules/catalog/constants";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function createSignedImageUpload(input: {
  storeId: string;
  productId?: string;
  kind?: "logo" | "cover" | "product";
  contentType: string;
  size: number;
}) {
  const user = await requireAuthenticatedUser();
  const store = await requireOwnedStore(input.storeId, user.id);
  const supabase = await createClient();
  if (!IMAGE_TYPES[input.contentType]) throw new Error("Formato de imagen no permitido. Usa JPEG, PNG, WebP o AVIF.");
  if (!Number.isInteger(input.size) || input.size < 1 || input.size > MAX_IMAGE_BYTES) {
    throw new Error("La imagen debe pesar como máximo 5 MB.");
  }
  const kind = input.kind ?? "product";
  if (kind === "product") {
    if (!input.productId) throw new Error("Falta el producto asociado a la imagen.");
    const { data: product, error } = await supabase
      .from("products")
      .select("id")
      .eq("id", input.productId)
      .eq("store_id", store.id)
      .maybeSingle();
    if (error) throw new Error(`No se pudo validar el producto: ${error.message}`);
    if (!product) throw new Error("El producto no pertenece a esta tienda.");
    const { data: images, error: imagesError } = await supabase
      .from("product_images")
      .select("id")
      .eq("product_id", product.id);
    if (imagesError) throw new Error(`No se pudo validar el límite de imágenes: ${imagesError.message}`);
    if (images.length >= MAX_PRODUCT_IMAGES) {
      throw new Error(`Cada producto puede tener máximo ${MAX_PRODUCT_IMAGES} imágenes.`);
    }
  }
  const extension = IMAGE_TYPES[input.contentType];
  const scope = kind === "product" ? `products/${input.productId}` : `store-${kind}`;
  const storageKey = `${user.id}/${store.id}/${scope}/${randomUUID()}.${extension}`;
  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUploadUrl(storageKey, { upsert: false });
  if (error) throw new Error(`No se pudo preparar la subida a Supabase Storage: ${error.message}`);

  return {
    storageKey: data.path,
    token: data.token,
    contentType: input.contentType,
  };
}
