import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { publicCatalogSlugTag, publicCatalogTag, publicStoreTag } from "@/modules/catalog/cache-tags";
import { getMediaUrl } from "@/modules/media/urls";

export async function getPublicStore(tenant: string) {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(publicCatalogSlugTag(tenant));
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", tenant)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar la tienda: ${error.message}`);
  if (data) cacheTag(publicStoreTag(data.id));
  return data
    ? {
        ...data,
        logo_url: getMediaUrl(data.logo_url, "public"),
        cover_url: getMediaUrl(data.cover_url, "public"),
      }
    : null;
}

export async function getPublicCategories(storeId: string) {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(publicCatalogTag(storeId));
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("store_id", storeId)
    .order("sort_order");
  if (error) throw new Error(`No se pudieron cargar las categorías: ${error.message}`);
  return data;
}

export async function getPublicProducts(storeId: string) {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(publicCatalogTag(storeId));
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", storeId)
    .eq("is_published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`No se pudieron cargar los productos: ${error.message}`);
  return data;
}

export async function getPublicProductAssignments(storeId: string, productIds: string[]) {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(publicCatalogTag(storeId));
  if (!productIds.length) return [];

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("product_categories")
    .select("product_id, category_id")
    .in("product_id", productIds);
  if (error) throw new Error(`No se pudieron cargar las categorías de productos: ${error.message}`);
  return data;
}

export async function getPublicProductImages(storeId: string, productIds: string[]) {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(publicCatalogTag(storeId));
  if (!productIds.length) return [];
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("product_images")
    .select("product_id, url, alt_text, is_primary, sort_order")
    .in("product_id", productIds)
    .order("is_primary", { ascending: false })
    .order("sort_order");
  if (error) throw new Error(`No se pudieron cargar las imágenes: ${error.message}`);
  return data.map((image) => ({
    ...image,
    url: getMediaUrl(image.url, "public") ?? "",
  }));
}

export async function getPublicProduct(storeId: string, slug: string) {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(publicCatalogTag(storeId));
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", storeId)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar el producto: ${error.message}`);
  if (!data) return null;

  const [imagesResult, assignmentsResult] = await Promise.all([
    supabase.from("product_images").select("*").eq("product_id", data.id).order("sort_order"),
    supabase.from("product_categories").select("category_id").eq("product_id", data.id),
  ]);
  if (imagesResult.error) throw new Error(`No se pudieron cargar las imágenes: ${imagesResult.error.message}`);
  if (assignmentsResult.error) throw new Error(`No se pudieron cargar las categorías: ${assignmentsResult.error.message}`);
  const categoryIds = assignmentsResult.data.map((assignment) => assignment.category_id);
  const { data: categories, error: categoriesError } = categoryIds.length
    ? await supabase.from("categories").select("id, name, slug").in("id", categoryIds)
    : { data: [], error: null };
  if (categoriesError) throw new Error(`No se pudieron cargar las categorías: ${categoriesError.message}`);
  return {
    ...data,
    images: imagesResult.data.map((image) => ({
      ...image,
      url: getMediaUrl(image.url, "public") ?? "",
    })),
    categories,
  };
}
