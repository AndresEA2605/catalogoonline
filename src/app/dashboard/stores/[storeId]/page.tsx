import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus, Store as StoreIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencySelect } from "@/components/ui/currency-select";
import { Input } from "@/components/ui/input";
import { StoreAssets } from "@/components/dashboard/store-assets";
import { StoreSocialFields } from "@/components/dashboard/store-social-fields";
import { ConfirmSubmitButton } from "@/components/dashboard/confirm-submit-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { createCategory, deleteCategory, updateCategory } from "@/modules/catalog/actions";
import { getStoreConfigurationData } from "@/modules/catalog/service";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import {
  createStoreDomain,
  deleteStore,
  deleteStoreDomain,
  toggleStorePublished,
  updateStore,
  verifyStoreDomain,
} from "@/modules/stores/actions";
import { getOwnedStore } from "@/modules/stores/service";

type StorePageProps = { params: Promise<{ storeId: string }> };

export async function generateMetadata({ params }: StorePageProps) {
  await io();
  const { storeId } = await params;
  const user = await requireAuthenticatedUser();
  const store = await getOwnedStore(storeId, user.id);
  return { title: store ? `${store.name} | CATALOGO` : "Tienda | CATALOGO" };
}

async function StoreAdminContent({ params }: StorePageProps) {
  await io();
  const { storeId } = await params;
  const user = await requireAuthenticatedUser();
  const [store, data] = await Promise.all([
    getOwnedStore(storeId, user.id),
    getStoreConfigurationData(storeId),
  ]);
  if (!store) notFound();

  return (
    <main className="min-h-svh bg-muted/40 px-4 py-7 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link href="/dashboard" className="mb-4 inline-flex min-h-9 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              <ArrowLeft className="size-4" aria-hidden="true" /> Volver a mis tiendas
            </Link>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Administración de tienda</p>
            <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              <StoreIcon className="size-7 text-primary" aria-hidden="true" /> {store.name}
            </h1>
            <p className="mt-2 font-mono text-sm text-muted-foreground">
              {store.slug}.{process.env.NEXT_PUBLIC_ROOT_DOMAIN || "catalogo.com"}
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <ThemeToggle />
            <Badge className="w-fit sm:mr-1" variant={store.is_published ? "default" : "secondary"}>
              {store.is_published ? "Publicada" : "Borrador"}
            </Badge>
            <Link
              href={`/dashboard/stores/${store.id}/setup/catalog`}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
            >
              Editar catálogo
            </Link>
            <form action={toggleStorePublished}>
              <input type="hidden" name="storeId" value={store.id} />
              <Button type="submit" className="w-full" variant={store.is_published ? "outline" : "default"}>
                {store.is_published ? "Despublicar" : "Publicar tienda"}
              </Button>
            </form>
          </div>
        </header>

        <nav aria-label="Secciones de la tienda" className="sticky top-0 z-20 -mx-4 border-y border-border/70 bg-background/90 px-4 py-2 backdrop-blur-xl sm:-mx-6 sm:px-6">
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto">
            {[
              ["store-settings", "Configuración"],
              ["store-domains", "Dominios"],
              ["categories", `Categorías (${data.categories.length})`],
            ].map(([target, label]) => (
              <a key={target} href={`#${target}`} className="inline-flex min-h-9 min-w-max items-center justify-center rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                {label}
              </a>
            ))}
          </div>
        </nav>

        <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
          <Card id="store-settings" className="scroll-mt-24">
            <CardHeader>
              <CardTitle className="text-lg">Identidad de tu tienda</CardTitle>
              <CardDescription>Identidad, descripción y dirección de tu catálogo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <form action={updateStore} className="grid gap-4 md:grid-cols-2">
                <input type="hidden" name="storeId" value={store.id} />
                <label className="grid gap-2 text-sm font-medium">Nombre<Input name="name" defaultValue={store.name} required maxLength={100} /></label>
                <label className="grid gap-2 text-sm font-medium">Subdominio<Input name="slug" defaultValue={store.slug} required maxLength={48} pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label>
                <label className="grid gap-2 text-sm font-medium md:col-span-2">Descripción<textarea name="description" defaultValue={store.description ?? ""} maxLength={1000} rows={3} className="min-h-24 resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-base shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40 md:text-sm" /></label>
                <label className="grid gap-1.5 text-sm">Moneda del catálogo<CurrencySelect name="currency" defaultValue={store.currency} required /></label>
                <StoreSocialFields store={store} />
                <div className="flex items-end"><Button type="submit" variant="outline" className="w-full sm:w-auto">Guardar cambios</Button></div>
              </form>
              <div className="grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-2">
                <StoreAssets storeId={store.id} logoUrl={store.logo_url} coverUrl={store.cover_url} />
              </div>
            </CardContent>
          </Card>

          <Card id="store-domains" className="scroll-mt-24">
            <CardHeader>
              <CardTitle>Dominios personalizados</CardTitle>
              <CardDescription>Agrega un registro TXT antes de solicitar la verificación.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form action={createStoreDomain} className="flex flex-col gap-2 sm:flex-row">
                <input type="hidden" name="storeId" value={store.id} />
                <Input name="domain" type="text" required placeholder="catalogo.ejemplo.com" />
                <Button type="submit" className="w-full sm:w-auto"><Plus className="size-4" />Agregar</Button>
              </form>
              {data.domains.length ? data.domains.map((domain) => (
                <div key={domain.id} className="space-y-3 rounded-xl border border-border/70 bg-background/70 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="break-all font-medium">{domain.domain}</span>
                    <Badge variant={domain.is_verified ? "default" : "secondary"}>{domain.is_verified ? "Verificado" : "Pendiente"}</Badge>
                  </div>
                  {!domain.is_verified ? (
                    <>
                      <p className="mt-2 break-all font-mono text-xs text-muted-foreground">
                        TXT _catalogo-verify.{domain.domain} → {domain.verification_token}
                      </p>
                      <form action={verifyStoreDomain} className="mt-3">
                        <input type="hidden" name="storeId" value={store.id} />
                        <input type="hidden" name="domainId" value={domain.id} />
                        <Button type="submit" size="sm" variant="outline">Verificar DNS</Button>
                      </form>
                    </>
                  ) : null}
                  <form action={deleteStoreDomain} className="mt-2">
                    <input type="hidden" name="storeId" value={store.id} />
                    <input type="hidden" name="domainId" value={domain.id} />
                    <Button type="submit" size="sm" variant="ghost">Eliminar dominio</Button>
                  </form>
                </div>
              )) : <p className="text-sm text-muted-foreground">Aún no se agregaron dominios.</p>}
            </CardContent>
          </Card>
        </section>

        <Card id="categories" className="scroll-mt-24">
          <CardHeader>
            <CardTitle className="text-lg">Categorías <span className="text-muted-foreground">({data.categories.length})</span></CardTitle>
            <CardDescription>Organiza el catálogo y su orden de presentación.</CardDescription>
          </CardHeader>
          <CardContent className="grid items-start gap-5 lg:grid-cols-2">
            <form action={createCategory} className="grid gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-4">
              <input type="hidden" name="storeId" value={store.id} />
              <p className="text-sm font-semibold">¿Cómo quieres organizar tus productos?</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input name="name" required maxLength={80} placeholder="Ej. Camisetas, Postres, Servicios" aria-label="Nombre de categoría" />
                <Button type="submit" className="w-full sm:w-auto"><Plus className="size-4" />Agregar</Button>
              </div>
              <p className="text-xs text-muted-foreground">El enlace y el orden se preparan automáticamente.</p>
            </form>
            <div className="space-y-3">
              {data.categories.map((category) => (
                <div key={category.id} className="rounded-xl border border-border/70 bg-background/70 p-4">
                  <form action={updateCategory} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_100px_auto]">
                    <input type="hidden" name="storeId" value={store.id} />
                    <input type="hidden" name="categoryId" value={category.id} />
                    <Input name="name" defaultValue={category.name} required maxLength={80} aria-label={`Nombre de ${category.name}`} />
                    <Input name="sortOrder" type="number" min="0" defaultValue={category.sort_order} aria-label={`Orden de ${category.name}`} />
                    <Button type="submit" size="sm" variant="outline">Guardar</Button>
                    <input type="hidden" name="slug" value={category.slug} />
                    <input type="hidden" name="description" value={category.description ?? ""} />
                  </form>
                  <form action={deleteCategory} className="mt-3 border-t border-border/70 pt-2">
                    <input type="hidden" name="storeId" value={store.id} />
                    <input type="hidden" name="categoryId" value={category.id} />
                    <ConfirmSubmitButton confirmation={`¿Eliminar la categoría “${category.name}”?`} size="sm" variant="ghost">Eliminar categoría</ConfirmSubmitButton>
                  </form>
                </div>
              ))}
              {!data.categories.length ? (
                <p className="rounded-xl border border-dashed border-border px-4 py-5 text-sm leading-5 text-muted-foreground">
                  Todavía no hay categorías. Crea una para que tus clientes puedan explorar el catálogo por tema.
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card className="border-destructive/30">
          <CardHeader><CardTitle className="text-destructive">Zona de peligro</CardTitle></CardHeader>
          <CardContent>
            <form action={deleteStore}>
              <input type="hidden" name="storeId" value={store.id} />
              <ConfirmSubmitButton confirmation="¿Eliminar esta tienda y todo su catálogo? Esta acción no se puede deshacer." variant="destructive">Eliminar tienda y todo su catálogo</ConfirmSubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function StoreAdminPage(props: StorePageProps) {
  return (
    <Suspense fallback={<main className="mx-auto min-h-svh max-w-7xl px-4 py-16 text-sm text-muted-foreground">Cargando administración de tienda...</main>}>
      <StoreAdminContent {...props} />
    </Suspense>
  );
}
