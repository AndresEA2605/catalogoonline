import { MEDIA_BUCKET } from "@/modules/media/constants";

const UUID_PATTERN = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const MEDIA_FILE_PATTERN = new RegExp(`^${UUID_PATTERN}\\.(?:jpg|jpeg|png|webp|avif)$`, "i");
const MEDIA_ROUTE_PREFIX = "/api/media/";
const PUBLIC_STORAGE_PATH = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
export type MediaAudience = "public" | "private";

export function isValidMediaStorageKey(storageKey: string): boolean {
  const parts = storageKey.split("/");
  if (parts.some((part) => !part || part === "." || part === "..")) return false;
  if (!new RegExp(`^${UUID_PATTERN}$`, "i").test(parts[0] ?? "")) return false;
  if (!new RegExp(`^${UUID_PATTERN}$`, "i").test(parts[1] ?? "")) return false;

  if (
    parts.length === 4 &&
    (parts[2] === "store-logo" || parts[2] === "store-cover") &&
    MEDIA_FILE_PATTERN.test(parts[3])
  ) {
    return true;
  }

  return (
    parts.length === 5 &&
    parts[2] === "products" &&
    new RegExp(`^${UUID_PATTERN}$`, "i").test(parts[3]) &&
    MEDIA_FILE_PATTERN.test(parts[4])
  );
}

export function mediaUrlForStorageKey(storageKey: string): string {
  if (!isValidMediaStorageKey(storageKey)) {
    throw new Error("La ruta del archivo no es válida.");
  }

  return `${MEDIA_ROUTE_PREFIX}${storageKey
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")}`;
}

function mediaUrlForAudience(storageKey: string, audience: MediaAudience): string | null {
  if (!isValidMediaStorageKey(storageKey)) return null;

  return `${MEDIA_ROUTE_PREFIX}${audience}/${storageKey
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")}`;
}

export function getMediaUrl(value: string | null, audience: MediaAudience = "private"): string | null {
  if (!value) return null;
  if (value.startsWith(MEDIA_ROUTE_PREFIX)) {
    const storedPath = value.slice(MEDIA_ROUTE_PREFIX.length);
    const parts = storedPath.split("/");
    const storageKey = parts[0] === "public" || parts[0] === "private"
      ? parts.slice(1).join("/")
      : storedPath;
    return mediaUrlForAudience(storageKey, audience);
  }

  let pathname: string;
  try {
    pathname = new URL(value).pathname;
  } catch {
    return value;
  }

  if (!pathname.startsWith(PUBLIC_STORAGE_PATH)) return value;
  const storageKey = pathname.slice(PUBLIC_STORAGE_PATH.length);
  return mediaUrlForAudience(storageKey, audience);
}
