import type { ReactNode } from "react";
import Link from "next/link";
import { LegalFooter } from "@/components/legal/legal-footer";

interface LegalPageProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function LegalPage({ title, description, children }: LegalPageProps) {
  return (
    <div className="flex min-h-svh flex-col bg-muted/30">
      <header className="border-b border-border/70 bg-background">
        <div className="mx-auto flex h-14 max-w-4xl items-center px-4 sm:px-6">
          <Link href="/" className="text-sm font-semibold tracking-tight text-foreground">
            CATALOGO
          </Link>
          <span className="mx-2 text-muted-foreground" aria-hidden="true">/</span>
          <span className="truncate text-sm text-muted-foreground">{title}</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <Link className="text-primary underline underline-offset-4" href="/terminos">Términos</Link>
          <Link className="text-primary underline underline-offset-4" href="/privacidad">Privacidad</Link>
          <Link className="text-primary underline underline-offset-4" href="/solicitudes">Solicitudes</Link>
          <Link className="text-primary underline underline-offset-4" href="/seguridad">Seguridad</Link>
        </div>
        <article className="rounded-2xl border border-border/70 bg-background p-5 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Información legal · Colombia
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">{description}</p>
          <p className="mt-4 text-xs text-muted-foreground">Última actualización: 9 de diciembre de 2026.</p>
          <div className="mt-8 space-y-7 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_li]:leading-7 [&_p]:leading-7 [&_section]:space-y-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
            {children}
          </div>
        </article>
      </main>
      <LegalFooter compact />
    </div>
  );
}
