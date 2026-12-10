import Link from "next/link";
import { ArrowUpRight, Globe, Store as StoreIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Store } from "@/types";

interface StoresSectionProps {
  stores: Store[];
}

export function StoresSection({ stores }: StoresSectionProps) {
  return (
    <section aria-labelledby="mis-tiendas-heading" className="space-y-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Tu espacio de trabajo
          </p>
          <h1
            id="mis-tiendas-heading"
            className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Mis tiendas
          </h1>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            Administra tus catálogos digitales desde un solo lugar.
          </p>
        </div>
        <div className="flex items-center gap-3 sm:justify-end">
          <p className="text-sm font-medium text-muted-foreground">
            {stores.length} {stores.length === 1 ? "tienda" : "tiendas"}
          </p>
        </div>
      </header>

      {stores.length === 0 ? (
        <Card className="border-dashed bg-card/60">
          <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <StoreIcon className="size-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-medium text-foreground">
              Aún no tienes tiendas creadas
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              El equipo de CATALOGO configurará tu tienda. Escríbenos para coordinar
              la activación de tu catálogo.
            </p>
            <a
              href="https://wa.me/573506324641?text=Hola%2C%20necesito%20activar%20mi%20tienda%20en%20CATALOGO."
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Contactar por WhatsApp
            </a>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {stores.map((store) => (
            <Card key={store.id} className="group transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md">
              <CardHeader className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="min-w-0 text-lg font-semibold">
                    <Link href={`/dashboard/stores/${store.id}`} className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {store.name}
                    </Link>
                  </CardTitle>
                  <Badge className="shrink-0" variant={store.is_published ? "default" : "secondary"}>
                    {store.is_published ? "Publicada" : "Borrador"}
                  </Badge>
                </div>
                <CardDescription className="flex min-w-0 items-center gap-2 font-mono text-xs">
                  <Globe className="size-4 shrink-0" aria-hidden="true" />
                  <Link
                    href={`/catalog/${store.slug}${store.is_published ? "" : "?preview=1"}`}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate hover:text-primary"
                  >
                    {store.is_published ? `/catalog/${store.slug}` : "Vista previa privada"}
                  </Link>
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-5">
                <p className="line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                  {store.description || "Completa la descripción para contar qué hace especial a tu negocio."}
                </p>
                <Link
                  href={`/dashboard/stores/${store.id}`}
                  className="inline-flex items-center gap-1 self-start text-sm font-semibold text-primary hover:underline"
                >
                  Administrar tienda
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
