import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Store, User as UserIcon } from "lucide-react";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { StoresSection } from "@/components/dashboard/stores-section";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { getUserProfile } from "@/modules/profiles/service";
import { getUserStores } from "@/modules/stores/service";

export const metadata: Metadata = {
  title: "Panel de vendedor | CATALOGO",
  description: "Administra tus tiendas y catálogos digitales en CATALOGO.",
};

async function DashboardContent() {
  await io();
  const user = await requireAuthenticatedUser();
  const [profile, stores] = await Promise.all([
    getUserProfile(user.id),
    getUserStores(user.id),
  ]);
  if (profile?.role === "admin") redirect("/dashboard/admin");
  if (!stores.length) redirect("/dashboard/onboarding");

  const userEmail = profile?.email || user.email || "Sin correo";

  return (
    <div className="min-h-svh bg-muted/40">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-3 text-base font-semibold tracking-tight text-foreground"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Store className="size-4" aria-hidden="true" />
            </span>
            <span>CATALOGO</span>
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <ThemeToggle />
            <div className="hidden items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground sm:flex">
              <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="max-w-[160px] truncate font-medium text-foreground lg:max-w-[240px]">
                {userEmail}
              </span>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border/70 bg-card px-3.5 py-2.5 text-xs text-muted-foreground sm:hidden">
          <UserIcon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate font-medium text-foreground">
            {userEmail}
          </span>
        </div>

        <StoresSection stores={stores} />

        <Separator />

        <footer className="flex flex-col gap-1 border-t border-border/70 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>CATALOGO · Plataforma multi-tienda de catálogos digitales</span>
          <span>Panel privado de vendedor</span>
        </footer>
      </main>
    </div>
  );
}

function DashboardFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 px-4">
      <p className="text-sm text-muted-foreground">Cargando tu panel...</p>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}
