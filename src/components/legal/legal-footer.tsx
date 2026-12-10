import Link from "next/link";
import { Mail, MessageCircle, Store } from "lucide-react";

const legalLinks = [
  { href: "/terminos", label: "Términos y condiciones" },
  { href: "/privacidad", label: "Privacidad y datos" },
  { href: "/solicitudes", label: "Solicitudes y reclamaciones" },
  { href: "/seguridad", label: "Seguridad" },
];

interface LegalFooterProps {
  compact?: boolean;
}

export function LegalFooter({ compact = false }: LegalFooterProps) {
  if (!compact) {
    return (
      <footer className="border-t border-border/70 bg-card/60 px-4 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 py-9 sm:py-11 md:grid-cols-[1.25fr_0.8fr_1fr] md:gap-10">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5 text-sm font-semibold text-foreground">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Store className="size-4" aria-hidden="true" />
              </span>
              CATALOGO
            </Link>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Una vitrina digital sencilla para organizar tus productos y
              compartir tu negocio con tus clientes.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Servicio operado por Andrés Echeverri Amaya.
            </p>
          </div>

          <nav aria-label="Enlaces legales" className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Información</h2>
            <ul className="grid gap-2.5 text-sm">
              {legalLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Contacto comercial</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              ¿Quieres activar tu catálogo o tienes una consulta? Escríbenos.
            </p>
            <div className="grid gap-2.5">
              <a
                href="https://wa.me/573506324641?text=Hola%2C%20quiero%20conocer%20CATALOGO."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#25D366] px-3.5 text-sm font-semibold text-[#052e16] transition-colors hover:bg-[#1fbd5b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                WhatsApp +57 350 632 4641
              </a>
              <a
                href="mailto:dreasymanagment@gmail.com"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Mail className="size-4 text-primary" aria-hidden="true" />
                dreasymanagment@gmail.com
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-border/70">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>CATALOGO · Tu negocio, en una vitrina digital.</span>
            <span>Las ventas y productos son responsabilidad de cada negocio.</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-border/70 bg-background px-4 py-6 text-xs text-muted-foreground sm:px-6">
      <div
        className={`mx-auto flex max-w-7xl flex-col gap-4 ${
          compact ? "sm:flex-row sm:items-center sm:justify-between" : "sm:gap-5"
        }`}
      >
        <div className="space-y-1">
          <p className="font-semibold text-foreground">CATALOGO</p>
          <p>Servicio operado por Andrés Echeverri Amaya.</p>
        </div>
        <nav aria-label="Información legal" className="flex flex-wrap gap-x-4 gap-y-2">
          {legalLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <a
            href="mailto:dreasymanagment@gmail.com"
            className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
          >
            dreasymanagment@gmail.com
          </a>
          <a
            href="https://wa.me/573506324641"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
          >
            WhatsApp +57 350 632 4641
          </a>
        </div>
      </div>
    </footer>
  );
}
