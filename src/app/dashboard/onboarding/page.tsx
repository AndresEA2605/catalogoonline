import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { MessageCircle, Store } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LegalFooter } from "@/components/legal/legal-footer";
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
    <main className="flex min-h-svh flex-col bg-muted/40 px-4 py-8 sm:px-6">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-3 text-base font-semibold">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Store className="size-5" aria-hidden="true" />
          </span>
          CATALOGO
        </Link>
        <ThemeToggle />
      </header>
      <section className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-12">
        <div className="w-full max-w-xl rounded-2xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Store className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Tu tienda se configura por invitación</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Para mantener la calidad del servicio, el equipo de CATALOGO crea y asigna las tiendas.
            Contáctanos para activar tu catálogo.
          </p>
          <a
            href="https://wa.me/573506324641?text=Hola%2C%20quiero%20activar%20mi%20tienda%20en%20CATALOGO."
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Contactar por WhatsApp
          </a>
        </div>
      </section>
      <LegalFooter compact />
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
