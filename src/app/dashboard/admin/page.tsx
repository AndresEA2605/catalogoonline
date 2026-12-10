import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { ShieldCheck, Store, Users } from "lucide-react";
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

  return (
    <div className="min-h-svh bg-muted/40">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/dashboard/admin" className="inline-flex items-center gap-3 text-base font-semibold tracking-tight">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <span>CATALOGO · Admin</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <section className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Panel de control</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Administración</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Revisa los perfiles registrados, crea tiendas para clientes y controla su publicación.
            Las invitaciones y credenciales se administran de forma segura desde Supabase.
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="size-5 text-primary" aria-hidden="true" />
                Crear tienda para un perfil
              </CardTitle>
              <CardDescription>
                Primero invita al cliente desde Supabase. Su perfil aparecerá aquí cuando inicie sesión.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {profiles.length ? (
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
                      className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      <option value="" disabled>Selecciona un perfil</option>
                      {profiles.map((profile) => (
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
                  Aún no hay perfiles. Invita primero al cliente desde Supabase Authentication → Users.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="size-5 text-primary" aria-hidden="true" />
                Perfiles
                <Badge variant="secondary">{profiles.length}</Badge>
              </CardTitle>
              <CardDescription>Las cuentas y sus correos se consultan desde Supabase; este panel no gestiona contraseñas.</CardDescription>
            </CardHeader>
            <CardContent>
              {profiles.length ? (
                <ul className="divide-y divide-border/70">
                  {profiles.map((profile) => {
                    const profileStores = stores.filter((store) => store.owner_id === profile.id).length;
                    return (
                      <li key={profile.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{profile.full_name || "Sin nombre"}</p>
                          <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {profileStores} {profileStores === 1 ? "tienda" : "tiendas"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No hay perfiles registrados.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tiendas <Badge variant="secondary">{stores.length}</Badge></CardTitle>
            <CardDescription>Publica o despublica los catálogos asociados a cada perfil.</CardDescription>
          </CardHeader>
          <CardContent>
            {stores.length ? (
              <ul className="grid gap-3 md:grid-cols-2">
                {stores.map((store) => {
                  const owner = profilesById.get(store.owner_id);
                  return (
                    <li key={store.id} className="flex min-w-0 items-center justify-between gap-4 rounded-xl border border-border/70 p-4">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{store.name}</p>
                        <p className="truncate font-mono text-xs text-muted-foreground">/catalog/{store.slug}</p>
                        <p className="mt-1 truncate text-xs text-muted-foreground">{owner?.email ?? "Perfil no disponible"}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <Badge variant={store.is_published ? "default" : "secondary"}>
                          {store.is_published ? "Publicada" : "Borrador"}
                        </Badge>
                        <ActionFeedbackForm
                          action={setAdminStorePublication}
                          successMessage={store.is_published ? "Tienda despublicada." : "Tienda publicada."}
                          errorMessage="No se pudo actualizar la publicación."
                          className="contents"
                        >
                          <input type="hidden" name="storeId" value={store.id} />
                          <input type="hidden" name="isPublished" value={String(!store.is_published)} />
                          <Button type="submit" variant="outline" size="sm">
                            {store.is_published ? "Despublicar" : "Publicar"}
                          </Button>
                        </ActionFeedbackForm>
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
