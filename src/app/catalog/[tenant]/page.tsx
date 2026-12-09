import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/catalog/storefront-view";
import { getAuthenticatedUser } from "@/modules/auth/service";
import { getStoreManagementData } from "@/modules/catalog/service";
import {
  getPublicCategories,
  getPublicProductAssignments,
  getPublicProductImages,
  getPublicProducts,
  getPublicStore,
} from "@/modules/catalog/public-service";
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
  const publicStore = await getPublicStore(tenant);
  if (publicStore) {
    return {
      title: `${publicStore.name} | CATALOGO`,
      description: publicStore.description || `Explora el catálogo de ${publicStore.name}.`,
      openGraph: {
        title: publicStore.name,
        description: publicStore.description || `Catálogo digital de ${publicStore.name}.`,
        images: publicStore.cover_url ? [publicStore.cover_url] : publicStore.logo_url ? [publicStore.logo_url] : [],
      },
    };
  }
  if (filters.preview === "1") {
    const user = await getAuthenticatedUser();
    const store = user ? await getOwnedStoreBySlug(tenant, user.id) : null;
    if (store?.is_published) {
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
    return {
      title: store ? `${store.name} | Vista previa` : "Vista previa privada | CATALOGO",
      robots: { index: false, follow: false },
    };
  }
  return { title: "Catálogo no disponible | CATALOGO" };
}

async function CatalogContent({ params, searchParams }: CatalogPageProps) {
  await io();
  const [{ tenant }, filters] = await Promise.all([params, searchParams]);
  const publicStore = await getPublicStore(tenant);
  let previewMode = false;
  let store: Store | null = publicStore;
  let categories: Category[];
  let products: Product[];
  let productImages: Array<Pick<ProductImage, "product_id" | "url" | "alt_text" | "is_primary" | "sort_order">>;

  if (!store && filters.preview === "1") {
    const user = await getAuthenticatedUser();
    store = user ? await getOwnedStoreBySlug(tenant, user.id) : null;
    if (store) previewMode = !store.is_published;
  }
  if (!store) notFound();

  if (previewMode) {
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
    const [allCategories, allProducts] = await Promise.all([
      getPublicCategories(store.id),
      getPublicProducts(store.id),
    ]);
    const allProductIds = allProducts.map((product) => product.id);
    const [allProductImages, assignments] = await Promise.all([
      getPublicProductImages(store.id, allProductIds),
      filters.category
        ? getPublicProductAssignments(store.id, allProductIds)
        : Promise.resolve([]),
    ]);

    categories = allCategories;
    products = allProducts;
    if (filters.category) {
      const category = categories.find((item) => item.slug === filters.category);
      const categoryProductIds = new Set(
        assignments
          .filter((assignment) => assignment.category_id === category?.id)
          .map((assignment) => assignment.product_id)
      );
      products = products.filter((product) => categoryProductIds.has(product.id));
    }
    if (filters.q?.trim()) {
      const query = filters.q.trim().toLocaleLowerCase();
      products = products.filter((product) => product.name.toLocaleLowerCase().includes(query));
    }

    const visibleProductIds = new Set(products.map((product) => product.id));
    productImages = allProductImages.filter((image) => visibleProductIds.has(image.product_id));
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
