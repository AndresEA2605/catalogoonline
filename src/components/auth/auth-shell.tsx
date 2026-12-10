import Link from "next/link";
import { ArrowUpRight, Image as ImageIcon, Link2, Store } from "lucide-react";
import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { LegalFooter } from "@/components/legal/legal-footer";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <main className="min-h-svh bg-muted/50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto grid min-h-[min(760px,calc(100svh-6rem))] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden rounded-[2rem] bg-primary p-10 text-primary-foreground shadow-xl lg:flex xl:p-14">
          <div className="absolute -right-24 -top-20 size-80 rounded-full border border-white/15" />
          <div className="absolute -right-8 -top-4 size-48 rounded-full border border-white/15" />
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3 text-lg font-semibold">
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/15">
                <Store className="size-5" aria-hidden="true" />
              </span>
              CATALOGO
            </Link>
          </div>

          <div className="relative z-10 max-w-lg space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/70">
              Tu negocio, en una vitrina digital
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Todo tu catálogo. Listo para compartir.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-primary-foreground/80">
              Muestra tus productos con fotos, historias y enlaces directos a tus
              canales de venta.
            </p>
            <div className="grid gap-3 pt-2">
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
                <ImageIcon className="size-5 shrink-0" aria-hidden="true" />
                <span className="text-sm font-medium">Productos y fotos en un solo lugar</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
                <Link2 className="size-5 shrink-0" aria-hidden="true" />
                <span className="text-sm font-medium">Comparte una dirección propia</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-primary-foreground/70">
            <span>Una experiencia simple para vender mejor.</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-5 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-foreground lg:hidden"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Store className="size-4" aria-hidden="true" />
              </span>
              CATALOGO
            </Link>
            <span className="hidden text-sm font-medium text-muted-foreground lg:inline">CATALOGO</span>
            <ThemeToggle />
          </div>

          <Card className="border-border/70 bg-card/95 shadow-xl shadow-foreground/5">
            <CardHeader className="space-y-2 pb-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Acceso a tu cuenta
              </p>
              <CardTitle className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {title}
              </CardTitle>
              <CardDescription className="text-sm leading-relaxed">
                {description}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">{children}</CardContent>
          </Card>

          <Link
            href="/"
            className="mt-5 inline-flex w-full justify-center text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Volver al inicio
          </Link>
        </section>
      </div>
      <div className="mx-auto mt-8 w-full max-w-6xl">
        <LegalFooter compact />
      </div>
    </main>
  );
}
