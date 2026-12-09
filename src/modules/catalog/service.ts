import { createClient } from "@/lib/supabase/server";

export async function getStoreConfigurationData(storeId: string) {
  const supabase = await createClient();
  const [categoriesResult, domainsResult] = await Promise.all([
    supabase.from("categories").select("*").eq("store_id", storeId).order("sort_order"),
    supabase.from("store_domains").select("*").eq("store_id", storeId).order("created_at"),
  ]);
  if (categoriesResult.error) throw new Error(`No se pudieron cargar las categorías: ${categoriesResult.error.message}`);
  if (domainsResult.error) throw new Error(`No se pudieron cargar los dominios: ${domainsResult.error.message}`);
  return { categories: categoriesResult.data, domains: domainsResult.data };
}

export async function getStoreManagementData(storeId: string) {
  const supabase = await createClient();
  const [categoriesResult, productsResult, domainsResult] = await Promise.all([
    supabase.from("categories").select("*").eq("store_id", storeId).order("sort_order"),
    supabase.from("products").select("*").eq("store_id", storeId).order("sort_order"),
    supabase.from("store_domains").select("*").eq("store_id", storeId).order("created_at"),
  ]);
  if (categoriesResult.error) throw new Error(`No se pudieron cargar las categorías: ${categoriesResult.error.message}`);
  if (productsResult.error) throw new Error(`No se pudieron cargar los productos: ${productsResult.error.message}`);
  if (domainsResult.error) throw new Error(`No se pudieron cargar los dominios: ${domainsResult.error.message}`);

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
    domains: domainsResult.data,
    images: imagesResult.data,
    assignments: assignmentsResult.data,
  };
}
