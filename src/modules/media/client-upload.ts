"use client";

import { saveProductImage } from "@/modules/catalog/actions";
import { createImageUploadUrl } from "@/modules/media/actions";
import { saveStoreImage } from "@/modules/stores/actions";

interface UploadImageFilesInput {
  storeId: string;
  kind: "logo" | "cover" | "product";
  productId?: string;
  files: File[];
}

export async function uploadImageFiles({ storeId, kind, productId, files }: UploadImageFilesInput) {
  const associatedProductId = kind === "product" ? productId : undefined;
  if (kind === "product" && !associatedProductId) throw new Error("Falta el producto asociado a las imágenes.");

  for (const file of files) {
    const target = await createImageUploadUrl({
      storeId,
      productId,
      kind,
      contentType: file.type,
      size: file.size,
    });
    const response = await fetch(target.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": target.contentType },
      body: file,
    });
    if (!response.ok) throw new Error("R2 rechazó la subida. Revisa las reglas CORS del bucket.");

    const saved = new FormData();
    saved.set("storeId", storeId);
    saved.set("storageKey", target.storageKey);
    saved.set("publicUrl", target.publicUrl);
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
