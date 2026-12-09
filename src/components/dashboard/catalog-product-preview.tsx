"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, ImagePlus, Monitor, Smartphone, Store as StoreIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { VERCEL_APP_HOST } from "@/lib/domain";
import type { Category, PurchaseLink, Store } from "@/types";

interface CatalogProductPreviewProps {
  store: Pick<Store, "name" | "slug" | "logo_url">;
  title: string;
  description: string;
  formattedPrice: string;
  images: Array<{ key: string; url: string; alt: string }>;
  categories: Category[];
  purchaseLinks: PurchaseLink[];
}

export function CatalogProductPreview({
  store,
  title,
  description,
  formattedPrice,
  images,
  categories,
  purchaseLinks,
}: CatalogProductPreviewProps) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  return (
    <Card className="min-w-0 overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-card px-4 py-3 sm:px-5">
        <div>
          <p className="text-sm font-semibold">Vista del cliente</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Así se verá la página del producto</p>
        </div>
        <div role="group" aria-label="Tamaño de vista previa" className="flex items-center gap-1 rounded-xl border border-border/70 bg-muted/50 p-1">
          <Button
            type="button"
            size="sm"
            variant={device === "desktop" ? "secondary" : "ghost"}
            aria-label="Vista de escritorio"
            aria-pressed={device === "desktop"}
            onClick={() => setDevice("desktop")}
          >
            <Monitor aria-hidden="true" />
            <span className="hidden sm:inline">Escritorio</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={device === "mobile" ? "secondary" : "ghost"}
            aria-label="Vista móvil"
            aria-pressed={device === "mobile"}
            onClick={() => setDevice("mobile")}
          >
            <Smartphone aria-hidden="true" />
            <span className="hidden sm:inline">Móvil</span>
          </Button>
        </div>
      </header>

      <div className={`mx-auto w-full overflow-hidden bg-muted/30 ${device === "mobile" ? "max-w-[390px] border-x border-border/70 shadow-xl" : ""}`}>
        <div className="flex min-h-9 items-center justify-between gap-3 border-b border-border/70 bg-background px-4 text-xs text-muted-foreground">
          <span className="truncate">{VERCEL_APP_HOST}/catalog/{store.slug}/producto</span>
          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 font-medium text-primary">Vista previa</span>
        </div>

        <div className="p-3 sm:p-5">
          <div className="flex min-h-9 items-center gap-2 text-xs font-medium text-muted-foreground">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Volver al catálogo
          </div>

          <article className={`mt-3 grid items-start gap-4 sm:gap-5 ${device === "desktop" ? "lg:grid-cols-[1.1fr_0.9fr]" : "grid-cols-1"}`}>
            <section aria-label="Galería del producto" className="grid grid-cols-2 gap-2 sm:gap-3">
              {images.length ? (
                images.map((image, index) => (
                  <div
                    key={image.key}
                    className={`relative overflow-hidden rounded-xl border border-border/70 bg-card ${index === 0 ? "col-span-2 aspect-[4/3]" : "aspect-square"}`}
                  >
                    <Image src={image.url} alt={image.alt} fill unoptimized className="object-cover" />
                  </div>
                ))
              ) : (
                <div className="col-span-2 flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-gradient-to-br from-primary/10 via-accent to-secondary text-primary">
                  <ImagePlus className="size-8 opacity-70" aria-hidden="true" />
                  <span className="text-xs font-medium">Las fotos de tu producto aparecerán aquí</span>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
              <div className="inline-flex min-h-8 items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
                {store.logo_url ? (
                  <Image src={store.logo_url} alt="" width={18} height={18} unoptimized className="size-[18px] rounded-full object-cover" />
                ) : (
                  <StoreIcon className="size-3.5" aria-hidden="true" />
                )}
                {store.name}
              </div>
              <h2 className="mt-4 break-words text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                {title || "Nombre del producto"}
              </h2>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-primary">{formattedPrice}</p>
              <p className="mt-4 whitespace-pre-wrap border-t border-border/70 pt-4 text-sm leading-6 text-muted-foreground">
                {description || "La descripción de tu producto aparecerá aquí."}
              </p>

              {categories.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <span key={category.id} className="inline-flex min-h-8 items-center rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground">
                      {category.name}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="mt-5 border-t border-border/70 pt-4">
                <h3 className="text-sm font-semibold">Consulta o compra</h3>
                <div className="mt-3 space-y-2">
                  {(purchaseLinks.length ? purchaseLinks : [{ id: "preview-purchase", label: "Comprar ahora" }]).map((link) => (
                    <div
                      key={link.id}
                      className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm"
                    >
                      <span className="truncate">{link.label}</span>
                      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </div>
                  ))}
                </div>
                {!purchaseLinks.length ? (
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    Vista visual. Agrega un enlace de compra para activar este botón.
                  </p>
                ) : null}
              </div>
            </section>
          </article>
        </div>
      </div>
    </Card>
  );
}
