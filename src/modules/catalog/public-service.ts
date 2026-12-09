import { createClient } from "@/lib/supabase/server";

export async function getPublicStore(tenant: string) {
  const supabase = await createClient();
  if (tenant.startsWith("domain--")) {
    const domain = tenant.slice("domain--".length);
    const { data: mapping, error: mappingError } = await supabase
      .from("store_domains")
      .select("store_id")
      .eq("domain", domain)
      .eq("is_verified", true)
      .maybeSingle();
    if (mappingError) throw new Error(`No se pudo resolver el dominio: ${mappingError.message}`);
    if (!mapping) return null;
    const { data, error } = await supabase
      .from("stores")
      .select("*")
      .eq("id", mapping.store_id)
      .eq("is_published", true)
      .maybeSingle();
    if (error) throw new Error(`No se pudo cargar la tienda: ${error.message}`);
    return data;
  }

  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", tenant)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar la tienda: ${error.message}`);
  return data;
}

export async function getPublicCategories(storeId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("store_id", storeId)
    .order("sort_order");
  if (error) throw new Error(`No se pudieron cargar las categorías: ${error.message}`);
  return data;
}

export async function getPublicProducts(
  storeId: string,
  options: { categorySlug?: string; search?: string } = {}
) {
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("*")
    .eq("store_id", storeId)
    .eq("is_published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (options.search?.trim()) query = query.ilike("name", `%${options.search.trim()}%`);

  if (options.categorySlug) {
    const { data: category, error: categoryError } = await supabase
      .from("categories")
      .select("id")
      .eq("store_id", storeId)
      .eq("slug", options.categorySlug)
      .maybeSingle();
    if (categoryError) throw new Error(`No se pudo filtrar por categoría: ${categoryError.message}`);
    if (!category) return [];
    const { data: assignments, error: assignmentsError } = await supabase
      .from("product_categories")
      .select("product_id")
      .eq("category_id", category.id);
    if (assignmentsError) throw new Error(`No se pudieron filtrar los productos: ${assignmentsError.message}`);
    const productIds = assignments.map((assignment) => assignment.product_id);
    if (!productIds.length) return [];
    query = query.in("id", productIds);
  }

  const { data, error } = await query;
  if (error) throw new Error(`No se pudieron cargar los productos: ${error.message}`);
  return data;
}

export async function getPublicProductImages(productIds: string[]) {
  if (!productIds.length) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("product_images")
    .select("product_id, url, alt_text, is_primary, sort_order")
    .in("product_id", productIds)
    .order("is_primary", { ascending: false })
    .order("sort_order");
  if (error) throw new Error(`No se pudieron cargar las imágenes: ${error.message}`);
  return data;
}

export async function getPublicProduct(storeId: string, slug: string) {
  const supabase = await createClient();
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
  return { ...data, images: imagesResult.data, categories };
}
