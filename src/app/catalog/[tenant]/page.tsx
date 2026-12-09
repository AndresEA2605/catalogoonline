import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/catalog/storefront-view";
import { getPublicCategories, getPublicProductImages, getPublicProducts, getPublicStore } from "@/modules/catalog/public-service";

type CatalogPageProps = {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ category?: string; q?: string }>;
};

export async function generateMetadata({ params }: CatalogPageProps): Promise<Metadata> {
  await io();
  const { tenant } = await params;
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
  const store = await getPublicStore(tenant);
  if (!store) notFound();
  const [categories, products] = await Promise.all([
    getPublicCategories(store.id),
    getPublicProducts(store.id, { categorySlug: filters.category, search: filters.q }),
  ]);
  const productImages = await getPublicProductImages(products.map((product) => product.id));

  return (
    <main className="min-h-svh bg-muted/40">
      <StorefrontView
        store={store}
        tenant={tenant}
        categories={categories}
        products={products}
        productImages={productImages}
        filters={filters}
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
