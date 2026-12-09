import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { IMAGE_TYPES, MEDIA_BUCKET } from "@/modules/media/constants";
import { isValidMediaStorageKey, type MediaAudience } from "@/modules/media/urls";

const NO_CACHE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

const PRIVATE_HEADERS = {
  ...NO_CACHE_HEADERS,
  Vary: "Cookie",
};

const PUBLIC_HEADERS = {
  "Cache-Control": "public, max-age=60, s-maxage=60",
  "X-Content-Type-Options": "nosniff",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ storageKey: string[] }> }
) {
  const { storageKey: segments } = await params;
  const [audience, ...pathParts] = segments;
  if (audience !== "public" && audience !== "private") {
    return new Response(null, { status: 404, headers: PRIVATE_HEADERS });
  }

  const storageKey = pathParts.join("/");
  if (!isValidMediaStorageKey(storageKey)) {
    return new Response(null, { status: 404, headers: PRIVATE_HEADERS });
  }

  const access: MediaAudience = audience;
  const supabase = access === "public" ? createPublicClient() : await createClient();
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).download(storageKey);
  if (error || !data) {
    const statusCode = error && "statusCode" in error ? String(error.statusCode) : "";
    const status = ["400", "401", "403", "404"].includes(statusCode) ? 404 : 502;
    return new Response(null, { status, headers: NO_CACHE_HEADERS });
  }

  if (!Object.hasOwn(IMAGE_TYPES, data.type)) {
    return new Response(null, { status: 415, headers: NO_CACHE_HEADERS });
  }

  return new Response(data, {
    headers: {
      ...(access === "public" ? PUBLIC_HEADERS : PRIVATE_HEADERS),
      "Content-Type": data.type,
    },
  });
}
