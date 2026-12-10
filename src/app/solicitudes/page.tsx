import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { LegalRequestForm } from "@/components/legal/legal-request-form";

export const metadata: Metadata = {
  title: "Solicitudes y reclamaciones | CATALOGO",
  description: "Radica consultas de datos personales, peticiones, quejas o reclamos para CATALOGO.",
};

export default function LegalRequestsPage() {
  return (
    <LegalPage
      title="Solicitudes y reclamaciones"
      description="Usa este canal para ejercer tus derechos sobre datos personales, presentar una petición, queja o reclamo, solicitar soporte o reportar un problema de seguridad."
    >
      <section>
        <h2>Radicar y hacer seguimiento</h2>
        <p>
          Al enviar el formulario se genera un radicado y se registra la fecha y hora de recepción. Guarda el número y úsalo al consultar el estado por correo o WhatsApp. No compartas contraseñas ni datos sensibles que no sean necesarios.
        </p>
      </section>
      <section>
        <h2>Términos para solicitudes de datos personales</h2>
        <p>
          Las consultas se atenderán dentro de diez (10) días hábiles desde su recepción. Si no es posible responder en ese plazo, se informarán los motivos y la nueva fecha, que no superará cinco (5) días hábiles adicionales. Los reclamos se atenderán dentro de quince (15) días hábiles; si se requiere más tiempo, se informarán los motivos y el nuevo plazo, que no superará ocho (8) días hábiles adicionales, conforme a la Ley 1581 de 2012.
        </p>
      </section>
      <section>
        <h2>Formulario</h2>
        <LegalRequestForm />
      </section>
    </LegalPage>
  );
}
