import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { ArrowRight, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencySelect } from "@/components/ui/currency-select";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { ActionFeedbackForm } from "@/components/feedback/action-feedback-form";
import { ROOT_DOMAIN } from "@/lib/domain";
import { createStore } from "@/modules/stores/actions";
import { getUserStores } from "@/modules/stores/service";
import { requireAuthenticatedUser } from "@/modules/auth/service";

export const metadata: Metadata = {
  title: "Configura tu negocio | CATALOGO",
  description: "Crea tu tienda digital y prepara tu catálogo.",
};

async function OnboardingContent() {
  await io();
  const user = await requireAuthenticatedUser();
  const stores = await getUserStores(user.id);
  if (stores.length) redirect("/dashboard");

  return (
    <main className="min-h-svh bg-muted/40 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-3xl flex-col justify-center sm:min-h-[calc(100svh-6rem)]">
      <div className="mb-8 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-3 self-start text-base font-semibold">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Store className="size-5" aria-hidden="true" />
          </span>
          CATALOGO
        </Link>
        <ThemeToggle />
      </div>
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3.5 shadow-sm">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">1</span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">PASO 1 DE 2</p>
          <p className="truncate text-sm font-semibold">Negocio</p>
        </div>
        <span className="mx-1 h-px flex-1 bg-border" />
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground">2</span>
        <span className="text-sm text-muted-foreground">Catálogo</span>
      </div>
      <Card>
        <CardHeader className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Personaliza tu espacio</p>
          <CardTitle className="text-2xl font-semibold tracking-tight sm:text-3xl">Empecemos con tu negocio</CardTitle>
          <CardDescription className="max-w-2xl leading-6">
            Cuéntanos cómo se llama y qué ofreces. Después podrás agregar imágenes y publicaciones para tu catálogo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActionFeedbackForm action={createStore} successMessage="Negocio creado. Vamos a preparar tu catálogo." errorMessage="No se pudo crear el negocio. Revisa los datos e inténtalo nuevamente." className="space-y-5">
            <label className="grid gap-2 text-sm font-medium">
              Nombre del negocio
              <Input name="name" required maxLength={100} placeholder="Ej. Flores de Abril" autoFocus />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Descripción del negocio
              <textarea
                name="description"
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                placeholder="Describe qué vendes y qué hace especial a tu negocio..."
                className="min-h-28 resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-base shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40 md:text-sm"
              />
              <span className="text-xs font-normal text-muted-foreground">Este texto ayudará a tus clientes a conocer tu negocio.</span>
            </label>
            <label className="grid gap-2 text-sm font-medium sm:max-w-lg">
              Dirección web de tu catálogo
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch">
                <Input name="slug" maxLength={48} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="flores-de-abril" className="rounded-r-none" />
                <span className="flex items-center rounded-r-xl border border-l-0 border-input bg-muted px-3 text-xs text-muted-foreground sm:text-sm">.{ROOT_DOMAIN}</span>
              </div>
              <span className="text-xs font-normal text-muted-foreground">
                Solo minúsculas, números y guiones. Puedes cambiarla más adelante.
              </span>
            </label>
            <label className="grid gap-2 text-sm font-medium sm:max-w-lg">
              Moneda de tus precios
              <CurrencySelect name="currency" defaultValue="COP" />
            </label>
            <div className="border-t border-border/70 pt-5">
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Continuar al catálogo
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </ActionFeedbackForm>
        </CardContent>
      </Card>
      </div>
    </main>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<main className="flex min-h-svh items-center justify-center px-4 text-sm text-muted-foreground">Cargando configuración...</main>}>
      <OnboardingContent />
    </Suspense>
  );
}
