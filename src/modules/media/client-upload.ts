"use client";

import { saveProductImage } from "@/modules/catalog/actions";
import { createSignedImageUpload } from "@/modules/media/actions";
import { MEDIA_BUCKET } from "@/modules/media/constants";
import { saveStoreImage } from "@/modules/stores/actions";
import { createClient } from "@/lib/supabase/client";

interface UploadImageFilesInput {
  storeId: string;
  kind: "logo" | "cover" | "product";
  productId?: string;
  files: File[];
}

export async function uploadImageFiles({ storeId, kind, productId, files }: UploadImageFilesInput) {
  const associatedProductId = kind === "product" ? productId : undefined;
  if (kind === "product" && !associatedProductId) throw new Error("Falta el producto asociado a las imágenes.");
  const supabase = createClient();

  for (const file of files) {
    const target = await createSignedImageUpload({
      storeId,
      productId,
      kind,
      contentType: file.type,
      size: file.size,
    });
    const { error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .uploadToSignedUrl(target.storageKey, target.token, file, {
        contentType: target.contentType,
      });
    if (error) throw new Error(`No se pudo subir la imagen a Supabase Storage: ${error.message}`);

    const saved = new FormData();
    saved.set("storeId", storeId);
    saved.set("storageKey", target.storageKey);
    if (kind === "product") {
      if (!associatedProductId) throw new Error("Falta el producto asociado a las imágenes.");
      saved.set("productId", associatedProductId);
      saved.set("altText", file.name);
      await saveProductImage(saved);
    } else {
      saved.set("kind", kind);
      await saveStoreImage(saved);
    }
  }
}
