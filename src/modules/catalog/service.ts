import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getMediaUrl } from "@/modules/media/urls";

export async function getStoreConfigurationData(storeId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("store_id", storeId)
    .order("sort_order");
  if (error) throw new Error(`No se pudieron cargar las categorías: ${error.message}`);
  return { categories: data };
}

export const getStoreManagementData = cache(async (storeId: string) => {
  const supabase = await createClient();
  const [categoriesResult, productsResult] = await Promise.all([
    supabase.from("categories").select("*").eq("store_id", storeId).order("sort_order"),
    supabase.from("products").select("*").eq("store_id", storeId).order("sort_order"),
  ]);
  if (categoriesResult.error) throw new Error(`No se pudieron cargar las categorías: ${categoriesResult.error.message}`);
  if (productsResult.error) throw new Error(`No se pudieron cargar los productos: ${productsResult.error.message}`);

  const productIds = productsResult.data.map((product) => product.id);
  const [imagesResult, assignmentsResult] = productIds.length
    ? await Promise.all([
        supabase.from("product_images").select("*").in("product_id", productIds).order("sort_order"),
        supabase.from("product_categories").select("*").in("product_id", productIds),
      ])
    : [
        { data: [], error: null },
        { data: [], error: null },
      ];
  if (imagesResult.error) throw new Error(`No se pudieron cargar las imágenes: ${imagesResult.error.message}`);
  if (assignmentsResult.error) throw new Error(`No se pudieron cargar las asignaciones: ${assignmentsResult.error.message}`);

  return {
    categories: categoriesResult.data,
    products: productsResult.data,
    images: imagesResult.data.map((image) => ({
      ...image,
      url: getMediaUrl(image.url, "private") ?? "",
    })),
    assignments: assignmentsResult.data,
  };
});
