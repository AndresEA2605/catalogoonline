"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImagePlus, MessageCircle, Pencil, Plus, Search, Store as StoreIcon } from "lucide-react";
import { ShareLinkButton } from "@/components/catalog/share-link-button";
import { InstagramGlyph } from "@/components/catalog/instagram-glyph";
import { ProductImageCarousel } from "@/components/catalog/product-image-carousel";
import { LegalFooter } from "@/components/legal/legal-footer";
import { getStoreThemeStyle, STORE_FONTS, type StoreDesign } from "@/modules/stores/design";
import { MAX_PRODUCT_IMAGES, MAX_STORE_PRODUCTS } from "@/modules/catalog/constants";
import type { Category, Product, ProductImage, Store } from "@/types";

interface StorefrontEditorActions {
  onEditStore: () => void;
  onEditCover: () => void;
  onEditDesign: () => void;
  onEditCategories: () => void;
  onEditProduct: (productId: string) => void;
  onCreateProduct: () => void;
}

interface StorefrontViewProps {
  store: Store;
  tenant: string;
  categories: Category[];
  products: Product[];
  productImages: Array<Pick<ProductImage, "product_id" | "url" | "alt_text" | "is_primary" | "sort_order">>;
  filters?: { category?: string; q?: string };
  previewMode?: boolean;
  editor?: StorefrontEditorActions;
  design?: StoreDesign;
}

export function StorefrontView({
  store,
  tenant,
  categories,
  products,
  productImages,
  filters = {},
  previewMode = false,
  editor,
  design,
}: StorefrontViewProps) {
  const activeDesign = design ?? store;
  const headingStyle = {
    color: activeDesign.heading_color ?? undefined,
    fontFamily: STORE_FONTS[activeDesign.heading_font],
  };
  const subtitleStyle = {
    color: activeDesign.subtitle_color ?? undefined,
    fontFamily: STORE_FONTS[activeDesign.subtitle_font],
  };
  const themeStyle = getStoreThemeStyle(activeDesign);
  const imagesByProduct = new Map<string, Array<(typeof productImages)[number]>>();
  for (const image of productImages) {
    const images = imagesByProduct.get(image.product_id);
    if (images) {
      images.push(image);
    } else {
      imagesByProduct.set(image.product_id, [image]);
    }
  }
  for (const [productId, images] of imagesByProduct) {
    imagesByProduct.set(
      productId,
      images
        .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
        .slice(0, MAX_PRODUCT_IMAGES)
    );
  }

  const currencyFormatters = new Map<string, Intl.NumberFormat>();
  function formatPrice(product: Product) {
    if (product.price == null) return "Consultar precio";

    const currency = product.currency || store.currency;
    let formatter = currencyFormatters.get(currency);
    if (!formatter) {
      formatter = new Intl.NumberFormat("es", { style: "currency", currency });
      currencyFormatters.set(currency, formatter);
    }
    return formatter.format(product.price);
  }

  function getCatalogHref(extra: { category?: string } = {}) {
    const params = new URLSearchParams();
    if (extra.category) params.set("category", extra.category);
    if (filters.q) params.set("q", filters.q);
    if (!store.is_published && (previewMode || editor)) params.set("preview", "1");
    const query = params.toString();
    return `/catalog/${tenant}${query ? `?${query}` : ""}`;
  }

  const isPrivatePreview = !store.is_published && (previewMode || Boolean(editor));
  const catalogHref = getCatalogHref();
  const instagramUrl = store.instagram_username
    ? `https://www.instagram.com/${store.instagram_username}/`
    : null;
  const whatsappUrl = store.whatsapp_number
    ? `https://wa.me/${store.whatsapp_number}`
    : null;

  return (
    <div
      className="min-h-svh bg-background text-foreground"
      style={{ ...themeStyle, backgroundColor: activeDesign.background_color ?? undefined }}
    >
      {store.cover_url ? (
        <div className="relative h-[28vw] min-h-24 max-h-40 overflow-hidden bg-muted sm:h-56 sm:max-h-none lg:h-64">
          <div className="absolute inset-0 bg-cover" style={{ backgroundImage: `url("${store.cover_url}")`, backgroundPosition: `${activeDesign.cover_position_x}% ${activeDesign.cover_position_y}%` }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          {editor ? (
            <button type="button" onClick={editor.onEditCover} className="absolute right-4 top-4 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/30 bg-black/55 px-3 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-black/70">
              <Pencil className="size-3.5" aria-hidden="true" />
              Cambiar portada
            </button>
          ) : null}
        </div>
      ) : null}

      <div className={`mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 ${store.cover_url ? "-mt-6 relative" : "pt-8 sm:pt-12"}`}>
        {editor && !store.cover_url ? (
          <div className="mb-3 flex justify-end">
            <button type="button" onClick={editor.onEditCover} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-dashed border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary">
              <ImagePlus className="size-4" aria-hidden="true" />
              Agregar portada
            </button>
          </div>
        ) : null}

        <header className={`flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${store.cover_url ? "rounded-2xl border border-border/70 bg-card p-5 shadow-lg sm:p-7" : ""}`}>
          <div className="flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="group/logo relative shrink-0">
              {store.logo_url ? (
                <Image src={store.logo_url} alt="" width={80} height={80} unoptimized className="size-12 rounded-2xl border border-border/70 bg-background object-cover shadow-sm sm:size-20" />
              ) : (
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm sm:size-20">
                  <StoreIcon className="size-7" aria-hidden="true" />
                </span>
              )}
              {editor ? (
                <button type="button" onClick={editor.onEditStore} aria-label="Editar logo e datos de tienda" className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md transition-colors hover:text-primary">
                  <Pencil className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary" style={subtitleStyle}>Catálogo digital</p>
              <div className="mt-1 flex min-w-0 items-center gap-2">
                <h1 className="break-words text-xl font-semibold tracking-tight sm:text-3xl" style={headingStyle}>{store.name}</h1>
                {editor ? (
                  <button type="button" onClick={editor.onEditStore} aria-label="Editar nombre del negocio" className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-primary">
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              {store.description ? (
                <div className="mt-1 flex items-start gap-2">
                  <p className="max-w-2xl text-sm leading-5 text-muted-foreground sm:text-base" style={subtitleStyle}>{store.description}</p>
                  {editor ? (
                    <button type="button" onClick={editor.onEditStore} aria-label="Editar descripción del negocio" className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-primary">
                      <Pencil className="size-3" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ) : editor ? (
                <button type="button" onClick={editor.onEditStore} className="mt-1 text-left text-sm text-muted-foreground underline decoration-dashed underline-offset-4 hover:text-primary">
                  Agregar descripción del negocio
                </button>
              ) : null}
              {instagramUrl || whatsappUrl ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {instagramUrl ? (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      <InstagramGlyph className="size-4 shrink-0" />
                      <span>Instagram @{store.instagram_username}</span>
                      <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : null}
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                      <span>WhatsApp +{store.whatsapp_number}</span>
                      <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
          <div className="flex items-center justify-end gap-3">
            <Link
              href={catalogHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-w-0 items-center gap-1 truncate rounded-full bg-muted px-3 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-primary"
              aria-label={isPrivatePreview ? `Abrir vista previa de ${store.name}` : `Abrir catálogo de ${store.name}`}
            >
              <span className="truncate">
                {isPrivatePreview ? "Vista previa privada" : `/catalog/${tenant}`}
              </span>
              <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <form
          onSubmit={editor ? (event) => event.preventDefault() : undefined}
          className="mt-7 grid max-w-2xl grid-cols-[minmax(0,1fr)_auto] gap-2 sm:mt-8"
        >
          <label className="relative min-w-0">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              name="q"
              defaultValue={filters.q}
              type="search"
              placeholder="Buscar productos..."
              aria-label="Buscar productos"
              disabled={Boolean(editor)}
              title={editor ? "La búsqueda está disponible en el catálogo publicado." : undefined}
              className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-base shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60 md:text-sm"
            />
          </label>
          {filters.category ? <input type="hidden" name="category" value={filters.category} /> : null}
          {previewMode ? <input type="hidden" name="preview" value="1" /> : null}
          <button type={editor ? "button" : "submit"} disabled={Boolean(editor)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">
            <Search className="size-4 sm:hidden" aria-hidden="true" />
            <span>Buscar</span>
          </button>
        </form>

        {categories.length || editor ? (
          <div className="-mx-4 mt-6 flex min-w-0 items-center gap-2 px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <div className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-auto sm:overflow-visible">
              <nav aria-label="Categorías" className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
                {editor ? (
                  <span className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-primary bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm">Todo</span>
                ) : (
                  <Link href={catalogHref} className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors ${!filters.category ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-border bg-background text-foreground hover:bg-muted"}`}>Todo</Link>
                )}
                {categories.map((category) => (
                  editor ? (
                    <span key={category.id} className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground">
                      {category.name}
                    </span>
                  ) : (
                    <Link
                      key={category.id}
                      href={getCatalogHref({ category: category.slug })}
                      className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors ${filters.category === category.slug ? "border-primary bg-primary text-primary-foreground shadow-sm" : "border-border bg-background text-foreground hover:bg-muted"}`}
                    >
                      {category.name}
                    </Link>
                  )
                ))}
              </nav>
            </div>
            {editor ? (
              <button type="button" aria-label="Editar categorías" title="Editar categorías" onClick={editor.onEditCategories} className="inline-flex size-9 shrink-0 items-center justify-center gap-1 rounded-full border border-dashed border-border bg-background text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-primary sm:min-h-9 sm:w-auto sm:px-3">
                <Pencil className="size-3" aria-hidden="true" />
                <span className="hidden sm:inline">Editar categorías</span>
              </button>
            ) : null}
          </div>
        ) : null}

        <section aria-label="Productos" className="mt-9 sm:mt-12">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary" style={subtitleStyle}>Explora la selección</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl" style={headingStyle}>Productos</h2>
            </div>
            <div className="flex items-start justify-between gap-3 sm:items-center sm:justify-end">
              <p className="shrink-0 text-sm text-muted-foreground">{products.length} {products.length === 1 ? "producto" : "productos"}</p>
              <ShareLinkButton
                title={`Catálogo de ${store.name}`}
                text={`Mira el catálogo completo de ${store.name}.`}
                path={editor ? `/catalog/${tenant}` : undefined}
                disabled={Boolean((editor && !store.is_published) || previewMode)}
                disabledMessage="Publica el catálogo para compartirlo."
                className="whitespace-nowrap"
              >
                Compartir productos
              </ShareLinkButton>
            </div>
          </div>
          {products.length || editor ? (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product, index) => {
                const images = imagesByProduct.get(product.id) ?? [];
                const image = images[0];
                const className = "group relative block w-full overflow-hidden rounded-2xl border border-border/70 bg-card text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg";
                const details = (
                  <div className="space-y-3 p-4 sm:p-5">
                    <div className="min-w-0 space-y-1">
                      <h3 className="truncate font-semibold group-hover:text-primary" style={headingStyle}>{product.name}</h3>
                      <p className="text-sm font-medium text-muted-foreground" style={subtitleStyle}>
                        {formatPrice(product)}
                      </p>
                    </div>
                    {product.description ? <p className="line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground" style={subtitleStyle}>{product.description}</p> : null}
                    <span className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors group-hover:bg-primary/90">
                      Comprar <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </div>
                );
                const editorContent = (
                  <>
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      {image ? (
                        <Image src={image.url} alt={image.alt_text ?? product.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" unoptimized className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                      ) : (
                        <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/10 via-accent to-secondary text-primary">
                          <StoreIcon className="size-8 opacity-60" aria-hidden="true" />
                        </div>
                      )}
                      {editor && !product.is_published ? (
                        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-muted-foreground shadow-sm">Borrador</span>
                      ) : null}
                      {editor ? (
                        <span className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-background/90 text-primary shadow-sm">
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </span>
                      ) : null}
                    </div>
                    {details}
                  </>
                );
                return editor ? (
                  <button key={product.id} type="button" onClick={() => editor.onEditProduct(product.id)} aria-label={`Editar ${product.name}`} className={className}>
                    {editorContent}
                  </button>
                ) : (
                  <article key={product.id} className={className}>
                    <ProductImageCarousel
                      images={images}
                      productName={product.name}
                      href={`/catalog/${tenant}/producto/${product.slug}${previewMode ? "?preview=1" : ""}`}
                      eager={index === 0}
                    />
                    <Link href={`/catalog/${tenant}/producto/${product.slug}${previewMode ? "?preview=1" : ""}`} className="block">
                      {details}
                    </Link>
                  </article>
                );
              })}
              {editor && products.length < MAX_STORE_PRODUCTS ? (
                <button type="button" onClick={editor.onCreateProduct} className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 p-6 text-center transition-colors hover:border-primary/40 hover:bg-primary/5">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Plus className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-semibold">Agregar producto</span>
                  <span className="text-sm text-muted-foreground">Se verá directamente en tu catálogo</span>
                </button>
              ) : editor ? (
                <p className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 p-6 text-center text-sm leading-6 text-muted-foreground" role="status">
                  Este catálogo alcanzó el límite de {MAX_STORE_PRODUCTS} productos. Elimina uno para agregar otro.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center sm:py-20">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <Search className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold">No encontramos productos</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-5 text-muted-foreground">
                Prueba con otra búsqueda o selecciona una categoría diferente.
              </p>
              {(filters.q || filters.category) ? (
                <Link href={catalogHref} className="mt-4 inline-flex min-h-10 items-center text-sm font-semibold text-primary hover:underline">
                  Ver todos los productos
                </Link>
              ) : null}
            </div>
          )}
        </section>
      </div>
      <LegalFooter compact />
    </div>
  );
}
