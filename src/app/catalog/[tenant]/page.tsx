import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/catalog/storefront-view";
import { getAuthenticatedUser } from "@/modules/auth/service";
import { getStoreManagementData } from "@/modules/catalog/service";
import { getPublicCategories, getPublicProductImages, getPublicProducts, getPublicStore } from "@/modules/catalog/public-service";
import { getOwnedStoreBySlug } from "@/modules/stores/service";
import type { Category, Product, ProductImage, Store } from "@/types";

type CatalogPageProps = {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ category?: string; q?: string; preview?: string }>;
};

export async function generateMetadata({ params, searchParams }: CatalogPageProps): Promise<Metadata> {
  await io();
  const { tenant } = await params;
  const filters = await searchParams;
  if (filters.preview === "1") {
    const user = await getAuthenticatedUser();
    const store = user ? await getOwnedStoreBySlug(tenant, user.id) : null;
    return {
      title: store ? `${store.name} | Vista previa` : "Vista previa privada | CATALOGO",
      robots: { index: false, follow: false },
    };
  }
  const store = await getPublicStore(tenant);
  if (!store) return { title: "Catálogo no disponible | CATALOGO" };
  return {
    title: `${store.name} | CATALOGO`,
    description: store.description || `Explora el catálogo de ${store.name}.`,
    openGraph: {
      title: store.name,
      description: store.description || `Catálogo digital de ${store.name}.`,
      images: store.cover_url ? [store.cover_url] : store.logo_url ? [store.logo_url] : [],
    },
  };
}

async function CatalogContent({ params, searchParams }: CatalogPageProps) {
  await io();
  const [{ tenant }, filters] = await Promise.all([params, searchParams]);
  const previewMode = filters.preview === "1";
  let store: Store | null;
  let categories: Category[];
  let products: Product[];
  let productImages: Array<Pick<ProductImage, "product_id" | "url" | "alt_text" | "is_primary" | "sort_order">>;

  if (previewMode) {
    const user = await getAuthenticatedUser();
    if (!user) notFound();
    store = await getOwnedStoreBySlug(tenant, user.id);
    if (!store) notFound();

    const data = await getStoreManagementData(store.id);
    categories = data.categories;
    products = data.products;
    productImages = data.images;
    if (filters.category) {
      const category = categories.find((item) => item.slug === filters.category);
      const productIds = new Set(
        data.assignments
          .filter((assignment) => assignment.category_id === category?.id)
          .map((assignment) => assignment.product_id)
      );
      products = products.filter((product) => productIds.has(product.id));
    }
    if (filters.q?.trim()) {
      const query = filters.q.trim().toLocaleLowerCase();
      products = products.filter((product) => product.name.toLocaleLowerCase().includes(query));
    }
  } else {
    store = await getPublicStore(tenant);
    if (!store) notFound();
    [categories, products] = await Promise.all([
      getPublicCategories(store.id),
      getPublicProducts(store.id, { categorySlug: filters.category, search: filters.q }),
    ]);
    productImages = await getPublicProductImages(products.map((product) => product.id));
  }

  return (
    <main className="min-h-svh bg-muted/40">
      {previewMode ? (
        <p className="border-b border-primary/20 bg-primary/5 px-4 py-2 text-center text-xs font-medium text-muted-foreground">
          Vista previa privada. Solo tú puedes verla hasta que publiques tu catálogo.
        </p>
      ) : null}
      <StorefrontView
        store={store}
        tenant={tenant}
        categories={categories}
        products={products}
        productImages={productImages}
        filters={filters}
        previewMode={previewMode}
      />
    </main>
  );
}

export default function PublicCatalogPage(props: CatalogPageProps) {
  return (
    <Suspense fallback={<main className="mx-auto min-h-svh max-w-7xl px-4 py-16 text-muted-foreground">Cargando catálogo...</main>}>
      <CatalogContent {...props} />
    </Suspense>
  );
}
