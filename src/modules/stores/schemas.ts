import { z } from "zod";

export const RESERVED_STORE_SLUGS = new Set([
  "www",
  "app",
  "api",
  "admin",
  "dashboard",
  "auth",
  "login",
  "register",
  "catalog",
  "storefront",
]);

const slugSchema = z
  .string()
  .trim()
  .min(2, "El subdominio debe tener al menos 2 caracteres.")
  .max(48, "El subdominio no puede superar 48 caracteres.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa letras minúsculas, números y guiones.")
  .refine((slug) => !RESERVED_STORE_SLUGS.has(slug), "Ese subdominio está reservado.");

const instagramUsernameSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/^@/, "").toLowerCase())
  .transform((value) => value || null)
  .refine(
    (value) => value === null || /^(?!\.)(?!.*\.$)[a-z0-9._]{1,30}$/.test(value),
    "Ingresa un usuario de Instagram válido, sin la URL."
  );

const whatsappNumberSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s().-]/g, "").replace(/^\+/, "").replace(/^00/, ""))
  .transform((value) => value || null)
  .refine(
    (value) => value === null || /^[1-9]\d{7,14}$/.test(value),
    "Ingresa el número de WhatsApp con código de país, por ejemplo +57 300 123 4567."
  );

export const storeSchema = z.object({
  name: z.string().trim().min(1, "Ingresa el nombre de la tienda.").max(100),
  slug: slugSchema,
  description: z.string().trim().max(1000).nullable(),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Usa un código de moneda de 3 letras."),
  instagramUsername: instagramUsernameSchema,
  whatsappNumber: whatsappNumberSchema,
});

const designColorSchema = z
  .string()
  .trim()
  .transform((value) => value || null)
  .refine((value) => value === null || /^#[0-9a-fA-F]{6}$/.test(value), "Elige un color válido.");

export const storeDesignSchema = z.object({
  coverPositionX: z.coerce.number().int().min(0).max(100),
  coverPositionY: z.coerce.number().int().min(0).max(100),
  backgroundColor: designColorSchema,
  surfaceColor: designColorSchema,
  bodyColor: designColorSchema,
  headingColor: designColorSchema,
  subtitleColor: designColorSchema,
  mutedColor: designColorSchema,
  mutedTextColor: designColorSchema,
  primaryColor: designColorSchema,
  primaryTextColor: designColorSchema,
  accentColor: designColorSchema,
  borderColor: designColorSchema,
  headingFont: z.enum(["sans", "serif", "rounded", "mono"]),
  subtitleFont: z.enum(["sans", "serif", "rounded", "mono"]),
});

export type StoreInput = z.infer<typeof storeSchema>;
export type StoreDesignInput = z.infer<typeof storeDesignSchema>;

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
}
