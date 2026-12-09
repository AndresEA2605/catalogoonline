import { createClient } from "@/lib/supabase/server";
import { IMAGE_TYPES, MEDIA_BUCKET } from "@/modules/media/constants";
import { isValidMediaStorageKey } from "@/modules/media/urls";

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  Vary: "Cookie",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ storageKey: string[] }> }
) {
  const { storageKey: pathParts } = await params;
  const storageKey = pathParts.join("/");
  if (!isValidMediaStorageKey(storageKey)) {
    return new Response(null, { status: 404, headers: PRIVATE_HEADERS });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).download(storageKey);
  if (error || !data) {
    const statusCode = error && "statusCode" in error ? String(error.statusCode) : "";
    const status = ["400", "401", "403", "404"].includes(statusCode) ? 404 : 502;
    return new Response(null, { status, headers: PRIVATE_HEADERS });
  }

  if (!Object.hasOwn(IMAGE_TYPES, data.type)) {
    return new Response(null, { status: 415, headers: PRIVATE_HEADERS });
  }

  return new Response(data, {
    headers: {
      ...PRIVATE_HEADERS,
      "Content-Type": data.type,
    },
  });
}
