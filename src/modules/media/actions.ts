"use server";

import { randomUUID } from "node:crypto";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { createClient } from "@/lib/supabase/server";
import { requireOwnedStore } from "@/modules/stores/service";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function getR2Client() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;
  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicBaseUrl) {
    throw new Error("Falta configurar R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME o R2_PUBLIC_BASE_URL.");
  }
  return {
    client: new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    }),
    bucket,
    publicBaseUrl,
  };
}

export async function createImageUploadUrl(input: {
  storeId: string;
  productId?: string;
  kind?: "logo" | "cover" | "product";
  contentType: string;
  size: number;
}) {
  const user = await requireAuthenticatedUser();
  const store = await requireOwnedStore(input.storeId, user.id);
  if (!IMAGE_TYPES[input.contentType]) throw new Error("Formato de imagen no permitido. Usa JPEG, PNG, WebP o AVIF.");
  if (!Number.isInteger(input.size) || input.size < 1 || input.size > MAX_IMAGE_BYTES) {
    throw new Error("La imagen debe pesar como máximo 5 MB.");
  }
  const kind = input.kind ?? "product";
  if (kind === "product") {
    if (!input.productId) throw new Error("Falta el producto asociado a la imagen.");
    const supabase = await createClient();
    const { data: product, error } = await supabase
      .from("products")
      .select("id")
      .eq("id", input.productId)
      .eq("store_id", store.id)
      .maybeSingle();
    if (error) throw new Error(`No se pudo validar el producto: ${error.message}`);
    if (!product) throw new Error("El producto no pertenece a esta tienda.");
  }
  const { client, bucket, publicBaseUrl } = getR2Client();
  const extension = IMAGE_TYPES[input.contentType];
  const scope = kind === "product" ? `products/${input.productId}` : `store-${kind}`;
  const key = `${user.id}/${store.id}/${scope}/${randomUUID()}.${extension}`;
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: input.contentType,
    ContentLength: input.size,
  });
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
  return {
    uploadUrl,
    storageKey: key,
    publicUrl: `${publicBaseUrl}/${key}`,
    contentType: input.contentType,
  };
}
