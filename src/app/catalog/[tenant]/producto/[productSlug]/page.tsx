import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { LegalFooter } from "@/components/legal/legal-footer";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Phone, Store as StoreIcon } from "lucide-react";
import { ShareLinkButton } from "@/components/catalog/share-link-button";
import { ProductImageCarousel } from "@/components/catalog/product-image-carousel";
import { InstagramGlyph } from "@/components/catalog/instagram-glyph";
import { getAuthenticatedUser } from "@/modules/auth/service";
import { getPublicProduct, getPublicStore } from "@/modules/catalog/public-service";
import { getStoreManagementData } from "@/modules/catalog/service";
import { getStoreDesign, getStoreThemeStyle, STORE_FONTS } from "@/modules/stores/design";
import { MAX_PRODUCT_IMAGES } from "@/modules/catalog/constants";
import { getOwnedStoreBySlug } from "@/modules/stores/service";
import type { Category, Product, ProductImage, Store } from "@/types";

type ProductPageProps = {
  params: Promise<{ tenant: string; productSlug: string }>;
  searchParams: Promise<{ preview?: string }>;
};
type ProductWithDetails = Product & {
  images: ProductImage[];
  categories: Pick<Category, "id" | "name" | "slug">[];
};

export async function generateMetadata({ params, searchParams }: ProductPageProps): Promise<Metadata> {
  await io();
  const { tenant, productSlug } = await params;
  const previewMode = (await searchParams).preview === "1";
  if (previewMode) {
    const user = await getAuthenticatedUser();
    const store = user ? await getOwnedStoreBySlug(tenant, user.id) : null;
    if (!store) {
      return { title: "Vista previa privada | CATALOGO", robots: { index: false, follow: false } };
    }
    const data = await getStoreManagementData(store.id);
    const product = data.products.find((item) => item.slug === productSlug);
    if (!product) {
      return { title: "Vista previa privada | CATALOGO", robots: { index: false, follow: false } };
    }
    return {
      title: `${product.name} | ${store.name}`,
      description: product.description || `${product.name} en ${store.name}.`,
      robots: { index: false, follow: false },
      openGraph: {
        title: `${product.name} | ${store.name}`,
        description: product.description || `Producto disponible en ${store.name}.`,
        images: data.images.filter((image) => image.product_id === product.id).slice(0, 4).map((image) => image.url),
      },
    };
  }
  const store = await getPublicStore(tenant);
  if (!store) return { title: "Producto no disponible | CATALOGO" };
  const product = await getPublicProduct(store.id, productSlug);
  if (!product) return { title: "Producto no disponible | CATALOGO" };
  return {
    title: `${product.name} | ${store.name}`,
    description: product.description || `${product.name} en ${store.name}.`,
    openGraph: {
      title: `${product.name} | ${store.name}`,
      description: product.description || `Producto disponible en ${store.name}.`,
      images: product.images.slice(0, 4).map((image) => image.url),
    },
  };
}

async function ProductContent({ params, searchParams }: ProductPageProps) {
  await io();
  const [{ tenant, productSlug }, filters] = await Promise.all([params, searchParams]);
  const previewMode = filters.preview === "1";
  let store: Store | null;
  let product: ProductWithDetails | null;

  if (previewMode) {
    const user = await getAuthenticatedUser();
    if (!user) notFound();
    store = await getOwnedStoreBySlug(tenant, user.id);
    if (!store) notFound();
    const data = await getStoreManagementData(store.id);
    const productRecord = data.products.find((item) => item.slug === productSlug);
    if (!productRecord) notFound();
    const categoryIds = new Set(
      data.assignments
        .filter((assignment) => assignment.product_id === productRecord.id)
        .map((assignment) => assignment.category_id)
    );
    product = {
      ...productRecord,
      images: data.images.filter((image) => image.product_id === productRecord.id),
      categories: data.categories
        .filter((category) => categoryIds.has(category.id))
        .map(({ id, name, slug }) => ({ id, name, slug })),
    };
  } else {
    store = await getPublicStore(tenant);
    if (!store) notFound();
    product = await getPublicProduct(store.id, productSlug);
    if (!product) notFound();
  }
  const catalogHref = `/catalog/${tenant}${previewMode ? "?preview=1" : ""}`;
  const whatsappUrl = store.whatsapp_number
    ? `https://wa.me/${store.whatsapp_number}?text=${encodeURIComponent(`Hola, me interesa ${product.name}.`)}`
    : null;
  const instagramUrl = store.instagram_username
    ? `https://www.instagram.com/${store.instagram_username}/`
    : null;
  const design = getStoreDesign(store);
  const headingStyle = {
    color: design.heading_color ?? undefined,
    fontFamily: STORE_FONTS[design.heading_font],
  };
  const subtitleStyle = {
    color: design.subtitle_color ?? undefined,
    fontFamily: STORE_FONTS[design.subtitle_font],
  };

  return (
    <main className="min-h-svh bg-background px-4 py-6 text-foreground sm:px-6 sm:py-10" style={getStoreThemeStyle(design)}>
      {previewMode ? (
        <p className="mx-auto mb-4 max-w-7xl text-center text-xs font-medium text-muted-foreground" style={subtitleStyle}>
          Vista previa privada. Solo tú puedes verla hasta que publiques tu catálogo.
        </p>
      ) : null}
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center gap-3">
          <Link href={catalogHref} className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Volver al catálogo
          </Link>
        </div>
        <article className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.1fr_0.9fr] xl:gap-8">
          <section aria-label="Fotos del producto" className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
            <ProductImageCarousel
              images={product.images.slice(0, MAX_PRODUCT_IMAGES)}
              productName={product.name}
              sizes="(max-width: 1280px) 100vw, 55vw"
              eager
            />
          </section>

          <section className="xl:sticky xl:top-24">
            <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
              <Link href={catalogHref} className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                <StoreIcon className="size-3.5" aria-hidden="true" />
                {store.name}
              </Link>
                  <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl" style={headingStyle}>{product.name}</h1>
                  <p className="mt-4 text-2xl font-semibold tracking-tight text-primary" style={subtitleStyle}>
                {product.price == null ? "Consultar precio" : new Intl.NumberFormat("es", { style: "currency", currency: product.currency || store.currency }).format(product.price)}
              </p>
              {product.description ? (
                <p className="mt-5 whitespace-pre-wrap border-t border-border/70 pt-5 text-sm leading-7 text-muted-foreground sm:text-base" style={subtitleStyle}>
                  {product.description}
                </p>
              ) : null}
              <div className="mt-4 flex justify-start">
                <ShareLinkButton
                  title={`${product.name} | ${store.name}`}
                  text={product.description || `Mira ${product.name} en el catálogo de ${store.name}.`}
                  disabled={previewMode}
                  disabledMessage="Publica el catálogo para compartirlo."
                >
                  Compartir producto
                </ShareLinkButton>
              </div>
              {product.categories.length ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {product.categories.map((category) => (
                    <Link key={category.id} href={`${catalogHref}${catalogHref.includes("?") ? "&" : "?"}category=${encodeURIComponent(category.slug)}`} className="inline-flex min-h-8 items-center rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary">
                      {category.name}
                    </Link>
                  ))}
                </div>
              ) : null}
              <div className="mt-7 border-t border-border/70 pt-5">
                {whatsappUrl || instagramUrl ? (
                  <div className="space-y-3">
                    <div>
                      <h2 className="font-semibold" style={headingStyle}>Compra directamente con la tienda</h2>
                      <p className="mt-1 text-sm text-muted-foreground" style={subtitleStyle}>Elige tu forma de contacto preferida.</p>
                    </div>
                    {whatsappUrl ? (
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-border/70 bg-background px-4 py-3 transition-colors hover:border-primary/50 hover:bg-primary/5">
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Phone className="size-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block break-words font-semibold">Consultar por WhatsApp</span>
                            <span className="mt-0.5 block truncate text-xs text-muted-foreground">Mensaje listo sobre {product.name}</span>
                          </span>
                        </span>
                        <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                      </a>
                    ) : null}
                    {instagramUrl ? (
                      <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-border/70 bg-background px-4 py-3 transition-colors hover:border-primary/50 hover:bg-primary/5">
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <InstagramGlyph className="size-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold">Escribir por Instagram</span>
                            <span className="mt-0.5 block truncate text-xs text-muted-foreground">@{store.instagram_username}</span>
                          </span>
                        </span>
                        <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">
                    Esta tienda todavía no ha configurado sus canales de compra.
                  </p>
                )}
              </div>
            </div>
          </section>
        </article>
        <footer className="mt-10 border-t border-border/70 pt-5 text-center text-xs text-muted-foreground">
          Catálogo digital de {store.name}
        </footer>
      </div>
      <LegalFooter compact />
    </main>
  );
}

export default function PublicProductPage(props: ProductPageProps) {
  return (
    <Suspense fallback={<main className="mx-auto max-w-5xl px-4 py-16 text-muted-foreground">Cargando producto...</main>}>
      <ProductContent {...props} />
    </Suspense>
  );
}
