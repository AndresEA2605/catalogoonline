import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Seguridad | CATALOGO",
  description: "Controles de seguridad y recomendaciones para usar CATALOGO.",
};

export default function SecurityPage() {
  return (
    <LegalPage
      title="Seguridad de la plataforma"
      description="Resumen transparente de controles presentes en la aplicación y prácticas recomendadas para proteger tu cuenta y tu catálogo."
    >
      <section>
        <h2>Controles implementados en la aplicación</h2>
        <ul>
          <li>
            <strong>Acceso por invitación:</strong> las cuentas se habilitan
            mediante invitación; la autenticación y las contraseñas se
            gestionan con Supabase Auth.
          </li>
          <li>
            <strong>Permisos y aislamiento:</strong> las acciones privadas
            validan la sesión y la propiedad o el rol en el servidor; las
            tablas de la aplicación tienen Row Level Security (RLS) para
            restringir el acceso por cuenta y tienda.
          </li>
          <li>
            <strong>Claves privadas:</strong> la clave de servicio de Supabase
            se utiliza del lado del servidor y no debe exponerse en el
            navegador ni publicarse como variable NEXT_PUBLIC.
          </li>
          <li>
            <strong>Archivos privados:</strong> las imágenes se sirven desde
            almacenamiento privado, con comprobación de permisos; las cargas
            firmadas validan formatos de imagen admitidos y un límite de 5 MB.
          </li>
          <li>
            <strong>Protección de contenido:</strong> las descargas de medios
            privados no se almacenan en caché como contenido público y las
            respuestas incluyen protección contra interpretación MIME.
          </li>
          <li>
            <strong>Cookies:</strong> la aplicación utiliza cookies de sesión
            de autenticación y una preferencia visual SameSite=Lax. No se
            guardan contraseñas en esa cookie de tema.
          </li>
        </ul>
      </section>

      <section>
        <h2>Medidas a cargo de la operación</h2>
        <p>
          La protección también depende de la configuración de los proyectos
          Supabase y Vercel, los permisos del personal, la custodia de claves,
          las actualizaciones y la respuesta a incidentes. Las medidas
          anteriores describen controles de aplicación visibles en el código;
          no constituyen una certificación, auditoría independiente ni
          promesa de invulnerabilidad.
        </p>
        <p>
          No afirmamos en esta página que estén habilitados autenticación
          multifactor, auditorías externas, monitoreo continuo, un programa
          formal de respuesta a incidentes o una certificación de seguridad.
          La configuración y disponibilidad de cifrado, copias de seguridad y
          retención también dependen de los proveedores y del plan contratado.
        </p>
      </section>

      <section>
        <h2>Recomendaciones para clientes</h2>
        <ul>
          <li>Usa una contraseña única y robusta y no la compartas.</li>
          <li>No envíes contraseñas, claves privadas ni códigos de acceso por WhatsApp o correo.</li>
          <li>Limita el acceso a las personas que realmente administran el catálogo.</li>
          <li>Publica solo imágenes y datos que tengas derecho a utilizar.</li>
          <li>Revisa que los enlaces de compra y contacto lleven al destino correcto.</li>
          <li>Contacta al operador de inmediato si ves actividad o cambios que no reconoces.</li>
        </ul>
      </section>

      <section>
        <h2>Reportar un problema de seguridad</h2>
        <p>
          Envía una descripción del problema usando{" "}
          <a href="/solicitudes">el formulario de solicitudes</a>, selecciona
          “Reporte de seguridad” y conserva el radicado. También puedes escribir a{" "}
          <a href="mailto:dreasymanagment@gmail.com?subject=Reporte%20de%20seguridad">
            dreasymanagment@gmail.com
          </a>{" "}
          o comunícate al{" "}
          <a href="https://wa.me/573506324641" target="_blank" rel="noopener noreferrer">
            +57 350 632 4641
          </a>
          . Incluye pasos para reproducirlo, sin acceder a cuentas ajenas,
          extraer datos ni interrumpir el servicio. No envíes credenciales ni
          datos personales de terceros. Trataremos el reporte de forma
          confidencial y tomaremos medidas razonables para evaluarlo y
          mitigarlo.
        </p>
      </section>
    </LegalPage>
  );
}
