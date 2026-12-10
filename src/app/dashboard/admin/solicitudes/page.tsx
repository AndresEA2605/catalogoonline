import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { LegalFooter } from "@/components/legal/legal-footer";
import { LegalRequestStatusForm } from "@/components/legal/legal-request-status-form";
import { getLegalRequests } from "@/modules/legal/service";
import { buttonVariants } from "@/components/ui/button";
import {
  legalRequestStatusLabels,
  legalRequestTypeLabels,
  type LegalRequestStatus,
  type LegalRequestType,
} from "@/modules/legal/schemas";

export const metadata: Metadata = {
  title: "Solicitudes legales | Administración CATALOGO",
  robots: { index: false, follow: false },
};

async function RequestsContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await io();
  const { page: pageParam } = await searchParams;
  const requestedPage = Number(pageParam ?? "1");
  const { requests, total, page, lastPage } = await getLegalRequests(requestedPage);

  return (
    <div className="min-h-svh bg-muted/40">
      <header className="border-b border-border/70 bg-background">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/dashboard/admin" className="text-sm font-semibold">CATALOGO · Administración</Link>
          <Link href="/dashboard/admin" className="text-sm text-primary underline underline-offset-4">Volver al panel</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Gestión interna</p>
          <h1 className="text-3xl font-semibold tracking-tight">Solicitudes y reclamaciones</h1>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
            Acceso restringido a administradores. Revisa el radicado, fecha de recepción y contenido; responde por un canal verificado y actualiza el estado. No incluyas más datos personales de los necesarios en tus respuestas.
          </p>
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? "solicitud" : "solicitudes"} en total
          </p>
        </div>
        {requests.length ? (
          <ol className="space-y-4">
            {requests.map((request) => (
              <li key={request.id} className="space-y-4 rounded-2xl border border-border/70 bg-background p-4 shadow-sm sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <p className="font-mono text-sm font-semibold text-primary">{request.ticket_code}</p>
                    <p className="text-xs text-muted-foreground">
                      Recibida{" "}
                      <time dateTime={request.created_at}>
                        {new Intl.DateTimeFormat("es-CO", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "America/Bogota",
                        }).format(new Date(request.created_at))} (hora de Colombia)
                      </time>
                    </p>
                  </div>
                  <span className="w-fit rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
                    {legalRequestStatusLabels[request.status as LegalRequestStatus]}
                  </span>
                </div>
                <div className="grid gap-1 text-sm sm:grid-cols-2">
                  <p><span className="font-medium">Solicitante:</span> {request.full_name}</p>
                  <p><span className="font-medium">Correo:</span> <a className="text-primary underline underline-offset-4" href={`mailto:${encodeURIComponent(request.email)}?subject=${encodeURIComponent(`Seguimiento ${request.ticket_code}`)}`}>{request.email}</a></p>
                  <p className="sm:col-span-2"><span className="font-medium">Tipo:</span> {legalRequestTypeLabels[request.request_type as LegalRequestType]}</p>
                </div>
                <p className="whitespace-pre-wrap break-words rounded-xl bg-muted/60 p-3 text-sm leading-6">{request.message}</p>
                <LegalRequestStatusForm
                  requestId={request.id}
                  status={request.status as LegalRequestStatus}
                />
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-background p-5 text-sm text-muted-foreground">
            Aún no se han recibido solicitudes.
          </p>
        )}
        {lastPage > 1 ? (
          <nav aria-label="Paginación de solicitudes" className="flex items-center justify-between gap-3">
            {page > 1 ? (
              <Link
                className={buttonVariants({ variant: "outline" })}
                href={`/dashboard/admin/solicitudes?page=${page - 1}`}
              >
                Anterior
              </Link>
            ) : <span />}
            <p className="text-sm text-muted-foreground">Página {page} de {lastPage}</p>
            {page < lastPage ? (
              <Link
                className={buttonVariants({ variant: "outline" })}
                href={`/dashboard/admin/solicitudes?page=${page + 1}`}
              >
                Siguiente
              </Link>
            ) : <span />}
          </nav>
        ) : null}
      </main>
      <LegalFooter compact />
    </div>
  );
}

export default function AdminLegalRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense fallback={<main className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">Cargando solicitudes...</main>}>
      <RequestsContent searchParams={searchParams} />
    </Suspense>
  );
}
