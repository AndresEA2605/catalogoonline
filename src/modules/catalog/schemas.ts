import { z } from "zod";
import { slugify } from "@/modules/stores/schemas";

const slugSchema = z.string().trim().min(1).max(80).regex(
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  "Usa letras minúsculas, números y guiones en el identificador."
);

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: slugSchema,
  description: z.string().trim().max(500).nullable(),
  sortOrder: z.coerce.number().int().min(0).max(100000),
});

export const productSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
  description: z.string().trim().max(5000).nullable(),
  price: z.union([z.literal(""), z.coerce.number().min(0)]).transform((value) =>
    value === "" ? null : value
  ),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/),
  sku: z.string().trim().max(100).nullable(),
  isPublished: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(100000),
  categoryIds: z.array(z.string().uuid()).max(100),
});

export const purchaseLinkSchema = z.object({
  label: z.string().trim().min(1).max(80),
  url: z.string().trim().url().refine((value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "El enlace debe usar HTTPS."),
  platform: z.string().trim().max(40).nullable(),
  sortOrder: z.coerce.number().int().min(0).max(100000),
});

export function slugFromName(name: string) {
  const slug = slugify(name);
  return slug || "producto";
}
