import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { ClipboardList, PencilLine, ShieldCheck, Store, Users } from "lucide-react";
import { AdminAccountsPanel } from "@/components/admin/admin-accounts-panel";
import { AdminMobileMenu } from "@/components/admin/admin-mobile-menu";
import { AdminStoreDelete } from "@/components/admin/admin-store-delete";
import { AccountPasswordReset } from "@/components/admin/account-password-reset";
import { LegalFooter } from "@/components/legal/legal-footer";
import { ActionFeedbackForm } from "@/components/feedback/action-feedback-form";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencySelect } from "@/components/ui/currency-select";
import { Input } from "@/components/ui/input";
import { createStoreForProfile, setAdminStorePublication } from "@/modules/stores/actions";
import { getAdminDashboardData } from "@/modules/admin/service";

export const metadata: Metadata = {
  title: "Administración | CATALOGO",
  description: "Administra los perfiles y las tiendas de CATALOGO.",
};

async function AdminDashboardContent() {
  await io();
  const { profiles, stores } = await getAdminDashboardData();
  const profilesById = new Map(profiles.map((profile) => [profile.id, profile]));
  const admins = profiles
    .filter((profile) => profile.role === "admin")
    .map(({ id, email, full_name }) => ({ id, email, full_name }));
  const customerProfiles = profiles.filter((profile) => profile.role === "customer");

  return (
    <div className="min-h-svh bg-muted/40">
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 sm:h-16 sm:px-6">
          <Link
            href="/dashboard/admin"
            className="inline-flex min-w-0 items-center gap-2.5 text-sm font-semibold tracking-tight sm:gap-3 sm:text-base"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <span className="truncate">CATALOGO <span className="text-muted-foreground">· Admin</span></span>
          </Link>
          <nav aria-label="Navegación de administración" className="hidden items-center gap-1 lg:flex">
            <a href="#admins" className="rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Administradores</a>
            <a href="#create-store" className="rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Crear tienda</a>
            <a href="#profiles" className="rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Perfiles</a>
            <a href="#stores" className="rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Tiendas</a>
            <Link href="/dashboard/admin/solicitudes" className="rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Solicitudes</Link>
          </nav>
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <ThemeToggle />
            <SignOutButton />
          </div>
          <AdminMobileMenu />
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-3 py-5 sm:space-y-8 sm:px-6 sm:py-12">
        <section className="min-w-0 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Panel de control</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">Administración</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Gestiona accesos, perfiles de clientes y sus catálogos desde un solo lugar.
          </p>
        </section>

        <Link
          href="/dashboard/admin/solicitudes"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ClipboardList className="size-4 text-primary" aria-hidden="true" />
          Revisar solicitudes y reclamaciones
        </Link>

        <Card id="admins" size="sm" className="scroll-mt-20">
          <CardContent className="pt-4 sm:pt-5">
            <AdminAccountsPanel admins={admins} />
          </CardContent>
        </Card>

        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <Card id="create-store" size="sm" className="scroll-mt-20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="size-5 text-primary" aria-hidden="true" />
                Crear tienda para un perfil
              </CardTitle>
              <CardDescription>Asigna una tienda a un perfil existente de cliente.</CardDescription>
            </CardHeader>
            <CardContent>
              {customerProfiles.length ? (
                <ActionFeedbackForm
                  action={createStoreForProfile}
                  successMessage="Tienda creada y asignada al perfil."
                  errorMessage="No se pudo crear la tienda. Verifica los datos e inténtalo nuevamente."
                  resetOnSuccess
                  className="grid gap-4"
                >
                  <label className="grid gap-1.5 text-sm font-medium">
                    Perfil del cliente
                    <select
                      name="ownerId"
                      required
                      defaultValue=""
                      className="h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      <option value="" disabled>Selecciona un perfil</option>
                      {customerProfiles.map((profile) => (
                        <option key={profile.id} value={profile.id}>
                          {profile.full_name ? `${profile.full_name} · ${profile.email}` : profile.email}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">
                    Nombre del negocio
                    <Input name="name" required maxLength={100} placeholder="Ej. Flores de Abril" />
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">
                    Slug del catálogo
                    <Input name="slug" maxLength={48} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="Se genera desde el nombre si se deja vacío" />
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">
                    Moneda
                    <CurrencySelect name="currency" defaultValue="COP" />
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">
                    Descripción
                    <textarea
                      name="description"
                      maxLength={1000}
                      rows={3}
                      placeholder="Descripción breve del negocio"
                      className="min-h-24 resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                  </label>
                  <Button type="submit" className="w-full sm:w-auto">Crear tienda</Button>
                </ActionFeedbackForm>
              ) : (
                <p className="rounded-xl border border-dashed border-border p-4 text-sm leading-6 text-muted-foreground">
                  Aún no hay perfiles de cliente. Crea la cuenta del cliente en Supabase Authentication → Users.
                </p>
              )}
            </CardContent>
          </Card>

          <Card id="profiles" size="sm" className="scroll-mt-20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="size-5 text-primary" aria-hidden="true" />
                Perfiles
                <Badge variant="secondary">{customerProfiles.length}</Badge>
              </CardTitle>
              <CardDescription>Perfiles de clientes registrados en CATALOGO.</CardDescription>
            </CardHeader>
            <CardContent>
              {customerProfiles.length ? (
                <ul className="divide-y divide-border/70">
                  {customerProfiles.map((profile) => {
                    const profileStores = stores.filter((store) => store.owner_id === profile.id).length;
                    return (
                      <li key={profile.id} className="flex min-w-0 flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{profile.full_name || "Sin nombre"}</p>
                          <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
                        </div>
                        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:justify-end">
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {profileStores} {profileStores === 1 ? "tienda" : "tiendas"}
                          </span>
                          <AccountPasswordReset userId={profile.id} email={profile.email} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No hay perfiles de clientes registrados.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card id="stores" size="sm" className="scroll-mt-20">
          <CardHeader>
            <CardTitle>Tiendas <Badge variant="secondary">{stores.length}</Badge></CardTitle>
            <CardDescription>Edita el contenido de cada catálogo y controla su publicación.</CardDescription>
          </CardHeader>
          <CardContent>
            {stores.length ? (
              <ul className="grid gap-3 md:grid-cols-2">
                {stores.map((store) => {
                  const owner = profilesById.get(store.owner_id);
                  return (
                    <li key={store.id} className="min-w-0 rounded-xl border border-border/70 p-3 sm:p-4">
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{store.name}</p>
                          <p className="truncate font-mono text-xs text-muted-foreground">/catalog/{store.slug}</p>
                          <p className="mt-1 truncate text-xs text-muted-foreground">{owner?.email ?? "Perfil no disponible"}</p>
                        </div>
                        <Badge className="shrink-0" variant={store.is_published ? "default" : "secondary"}>
                          {store.is_published ? "Publicada" : "Borrador"}
                        </Badge>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        <Link
                          href={`/dashboard/stores/${store.id}/setup/catalog`}
                          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                        >
                          <PencilLine className="size-3.5" aria-hidden="true" />
                          Editar catálogo
                        </Link>
                        <ActionFeedbackForm
                          action={setAdminStorePublication}
                          successMessage={store.is_published ? "Tienda despublicada." : "Tienda publicada."}
                          errorMessage="No se pudo actualizar la publicación."
                          className="contents"
                        >
                          <input type="hidden" name="storeId" value={store.id} />
                          <input type="hidden" name="isPublished" value={String(!store.is_published)} />
                          <Button type="submit" variant="outline" size="sm" className="w-full">
                            {store.is_published ? "Despublicar" : "Publicar"}
                          </Button>
                        </ActionFeedbackForm>
                        <AdminStoreDelete
                          storeId={store.id}
                          storeName={store.name}
                          storeSlug={store.slug}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Todavía no se han creado tiendas.</p>
            )}
          </CardContent>
        </Card>
      </main>
      <LegalFooter compact />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<main className="flex min-h-svh items-center justify-center bg-muted/40 text-sm text-muted-foreground">Cargando administración...</main>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
