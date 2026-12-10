import Link from "next/link";
import {
  ArrowRight,
  Check,
  Image as ImageIcon,
  Layers,
  LogIn,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { InviteSessionRedirect } from "@/components/auth/invite-session-redirect";
import { LegalFooter } from "@/components/legal/legal-footer";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <InviteSessionRedirect />
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-base font-semibold tracking-tight text-foreground"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Store className="size-4" aria-hidden="true" />
            </span>
            <span>CATALOGO</span>
          </Link>

          <nav aria-label="Navegación principal" className="flex shrink-0 items-center gap-1 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              aria-label="Iniciar sesión"
              className={buttonVariants({
                variant: "ghost",
                size: "icon",
                className: "sm:h-10 sm:w-auto sm:gap-2 sm:px-4",
              })}
            >
              <LogIn className="size-4 sm:hidden" aria-hidden="true" />
              <span className="hidden sm:inline">Iniciar sesión</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:pt-20">
        <section className="grid items-center gap-12 lg:grid-cols-[1fr_0.88fr] lg:gap-16">
          <div className="max-w-2xl space-y-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3.5 py-2 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Tu vitrina digital, sin complicaciones
            </p>
            <div className="space-y-5">
              <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Tu catálogo se merece un lugar{" "}
                <span className="text-primary">propio.</span>
              </h1>
              <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Organiza tus productos, cuenta qué los hace especiales y
                compártelos con una dirección fácil de recordar.
              </p>
            </div>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <a
                href="https://wa.me/573506324641?text=Hola%2C%20quiero%20contratar%20CATALOGO."
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  size: "lg",
                  className: "bg-[#25D366] text-[#052e16] hover:bg-[#1fbd5b]",
                })}
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Contratar por WhatsApp
              </a>
              <Link
                href="/login"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Iniciar sesión
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">
              El acceso se habilita por invitación después de contratar el servicio.
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-sm text-muted-foreground">
              {["Sin carrito complicado", "Compra por tus canales", "Listo para compartir"].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <Check className="size-4 text-primary" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute inset-0 rounded-[2.5rem] bg-primary/5 blur-2xl" />
            <Card className="relative rotate-0 overflow-hidden rounded-[1.75rem] border-border/80 shadow-2xl shadow-primary/10 sm:rotate-1">
              <CardHeader className="flex flex-row items-center justify-between border-b border-border/70 bg-background px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Store className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold">Tu catálogo</p>
                    <p className="text-xs text-muted-foreground">tu-dominio-de-vercel/catalog/tu-marca</p>
                  </div>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  En línea
                </span>
              </CardHeader>
              <CardContent className="space-y-5 p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex aspect-[1.25] flex-col justify-between rounded-2xl bg-gradient-to-br from-emerald-100 via-teal-50 to-white p-4 dark:from-emerald-950 dark:via-teal-950 dark:to-card">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-white/80 text-primary shadow-sm dark:bg-white/10">
                      <ImageIcon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold">Una historia por producto</span>
                  </div>
                  <div className="flex aspect-[1.25] flex-col justify-between rounded-2xl bg-gradient-to-br from-amber-100 via-orange-50 to-white p-4 dark:from-amber-950 dark:via-orange-950 dark:to-card">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-white/80 text-amber-700 shadow-sm dark:bg-white/10 dark:text-amber-300">
                      <MessageCircle className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold">Contacto directo</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-border/70 bg-background p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">Colección destacada</p>
                      <p className="mt-1 text-xs text-muted-foreground">Fotos, detalles y precio en un solo lugar</p>
                    </div>
                    <Layers className="size-5 text-primary" aria-hidden="true" />
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="aspect-square rounded-xl bg-muted" />
                    <div className="aspect-square rounded-xl bg-accent" />
                    <div className="aspect-square rounded-xl bg-secondary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mt-20 border-t border-border/70 pt-10 sm:mt-24 sm:pt-12">
          <div className="mb-7 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Hecho para tu forma de vender</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Simple para ti. Claro para tus clientes.
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Store, title: "Varias tiendas, un panel", text: "Administra todos tus catálogos desde el mismo lugar." },
              { icon: Layers, title: "Tu propia dirección", text: "Comparte un enlace corto y fácil de recordar." },
              { icon: ShieldCheck, title: "Compra a tu manera", text: "Conecta WhatsApp, redes y tus canales externos." },
            ].map(({ icon: Icon, title, text }) => (
              <Card
                key={title}
                className="group relative overflow-hidden border-border/70 bg-gradient-to-br from-card via-card to-primary/[0.04] transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/5"
              >
                <CardContent className="flex gap-4 p-5 sm:p-6">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/10 bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-105">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-semibold">{title}</h3>
                    <p className="text-sm leading-6 text-muted-foreground">{text}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="relative mt-10 overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-accent/40 p-6 shadow-sm sm:mt-14 sm:p-9 lg:p-10">
          <div className="pointer-events-none absolute -right-20 -top-28 size-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Da el siguiente paso
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                ¿Listo para poner tu catálogo en línea?
              </h2>
              <p className="text-sm leading-6 text-muted-foreground sm:text-base">
                Cuéntanos sobre tu negocio y te ayudamos a activar tu vitrina digital.
              </p>
              <p className="text-sm leading-6 text-muted-foreground">
                También puedes{" "}
                <Link className="font-medium text-primary underline underline-offset-4" href="/solicitudes">
                  enviar una solicitud con radicado y leer el aviso de privacidad
                </Link>{" "}
                antes de compartir tus datos.
              </p>
            </div>
            <a
              href="https://wa.me/573506324641?text=Hola%2C%20quiero%20activar%20mi%20cat%C3%A1logo%20en%20CATALOGO."
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                size: "lg",
                className: "shrink-0 bg-[#25D366] text-[#052e16] hover:bg-[#1fbd5b]",
              })}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Hablar por WhatsApp
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>
      <LegalFooter />
    </div>
  );
}
