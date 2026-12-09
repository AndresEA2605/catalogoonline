import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { io } from "next/cache";
import { ArrowLeft, ArrowRight, ImagePlus, Images } from "lucide-react";
import { StoreAssets } from "@/components/dashboard/store-assets";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { getStoreManagementData } from "@/modules/catalog/service";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { getOwnedStore } from "@/modules/stores/service";

type SetupPageProps = { params: Promise<{ storeId: string }> };

export const metadata: Metadata = {
  title: "Prepara tu catálogo | CATALOGO",
  description: "Agrega identidad visual y el primer producto de tu catálogo.",
};

async function StoreSetupContent({ params }: SetupPageProps) {
  await io();
  const { storeId } = await params;
  const user = await requireAuthenticatedUser();
  const store = await getOwnedStore(storeId, user.id);
  if (!store) notFound();

  const data = await getStoreManagementData(store.id);
  if (store.is_published) redirect(`/dashboard/stores/${store.id}`);

  return (
    <main className="min-h-svh bg-muted/40 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <Link href="/dashboard" className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" /> Volver al panel
        </Link>
        <ThemeToggle />
      </div>
      <div className="mb-7 mt-5 flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3.5 shadow-sm">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">✓</span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">PASO 1</p>
          <p className="truncate text-sm font-medium text-muted-foreground">Negocio</p>
        </div>
        <span className="mx-1 h-px flex-1 bg-primary/30" />
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">2</span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-primary">PASO 2 DE 2</p>
          <p className="truncate text-sm font-semibold">Catálogo</p>
        </div>
      </div>

      <header className="mb-8 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Ya casi está</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Dale forma a tu catálogo</h1>
        <p className="max-w-2xl leading-6 text-muted-foreground">
          Diseña el catálogo que verán tus clientes en <span className="font-medium text-foreground">{store.name}</span>.
        </p>
      </header>

      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ImagePlus className="size-5" /> Imagen de tu negocio</CardTitle>
            <CardDescription>El logo y la portada ayudan a reconocer tu catálogo. Puedes agregarlos ahora o después.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <StoreAssets storeId={store.id} logoUrl={store.logo_url} coverUrl={store.cover_url} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Images className="size-5" /> Productos del catálogo</CardTitle>
            <CardDescription>
              Agrega productos y fotos, y revisa cómo se verá tu catálogo antes de continuar.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">
                {data.products.length
                  ? `${data.products.length} ${data.products.length === 1 ? "producto guardado" : "productos guardados"}`
                  : "Tu catálogo todavía no tiene productos"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {data.products.length
                  ? `${data.images.length} ${data.images.length === 1 ? "foto" : "fotos"} en tu catálogo. Puedes editar tus productos y sus imágenes.`
                  : "Abre el editor para crear tu primer producto y agregarle fotos."}
              </p>
            </div>
            <Link href={`/dashboard/stores/${store.id}/setup/catalog`} className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:w-auto">
              Editar catálogo
              <ArrowRight className="size-4" />
            </Link>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse justify-between gap-3 border-t border-border/70 pt-5 sm:flex-row">
          <Link href="/dashboard" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted">
            Terminar después
          </Link>
          <Link href={`/dashboard/stores/${store.id}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            Continuar a la administración
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
      </div>
    </main>
  );
}

export default function StoreSetupPage({ params }: SetupPageProps) {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Cargando el asistente...</main>}>
      <StoreSetupContent params={params} />
    </Suspense>
  );
}
