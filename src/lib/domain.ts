export const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "catalogoonline.com")
  .toLowerCase()
  .replace(/^\.+|\.+$/g, "");

export const VERCEL_APP_URL = new URL(
  process.env.NEXT_PUBLIC_VERCEL_APP_URL || "https://catalogoonline.vercel.app",
).origin;

export const VERCEL_APP_HOST = new URL(VERCEL_APP_URL).host;

export function getVercelCatalogUrl(slug: string) {
  return `${VERCEL_APP_URL}/catalog/${encodeURIComponent(slug)}`;
}
