import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Política de privacidad | CATALOGO",
  description: "Política de tratamiento de datos personales de CATALOGO.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de tratamiento de datos"
      description="Explica qué datos personales se tratan, para qué, con quién pueden compartirse y cómo ejercer tus derechos."
    >
      <section>
        <h2>1. Responsable y contacto</h2>
        <p>
          El responsable informado es Andrés Echeverri Amaya, persona natural
          que opera CATALOGO. Para consultas, reclamos o solicitudes de datos personales
          escribe a{" "}
          <a href="mailto:dreasymanagment@gmail.com?subject=Protecci%C3%B3n%20de%20datos">
            dreasymanagment@gmail.com
          </a>{" "}
          con el asunto “Protección de datos” o comunícate al{" "}
          <a href="https://wa.me/573506324641" target="_blank" rel="noopener noreferrer">
            +57 350 632 4641
          </a>
          . El NIT aún no está disponible y la dirección física para
          notificaciones está pendiente de confirmación; la información del
          responsable está incompleta para el lanzamiento comercial cuando
          esos datos sean legalmente exigibles.
        </p>
      </section>

      <section>
        <h2>2. Datos y finalidades</h2>
        <p>
          Según el uso del servicio, podemos tratar nombre, correo electrónico,
          identificadores de cuenta, datos de autenticación gestionados por el
          proveedor de identidad, información de tiendas y productos, imágenes,
          enlaces de contacto, solicitudes de soporte y registros técnicos
          necesarios para operar y proteger la plataforma.
        </p>
        <ul>
          <li>Crear y administrar cuentas y controlar el acceso por invitación.</li>
          <li>Prestar el servicio de catálogo, guardar y publicar el contenido que el cliente indique.</li>
          <li>Atender soporte, solicitudes, reclamaciones y comunicaciones del servicio.</li>
          <li>Proteger cuentas, detectar abuso, mantener la seguridad y diagnosticar errores.</li>
          <li>Cumplir obligaciones legales y atender requerimientos de autoridad competente.</li>
        </ul>
        <p>
          No solicitamos datos sensibles para prestar el servicio. No envíes
          datos sensibles ni información personal de terceros que no sea
          necesaria y para la cual no tengas autorización.
        </p>
      </section>

      <section>
        <h2>3. Catálogos y datos de compradores</h2>
        <p>
          Los productos e imágenes de un catálogo publicado se muestran al
          público. CATALOGO no ofrece checkout ni procesa las compras. Si un
          visitante contacta al negocio por WhatsApp, Instagram u otro enlace,
          la comunicación se realiza en el servicio externo y bajo las
          condiciones del negocio y de ese proveedor. El comerciante es
          responsable de los datos personales que recolecte de sus compradores
          y de informarles cómo los trata.
        </p>
        <p>
          Cada negocio debe publicar información veraz de su identidad,
          productos, precios, disponibilidad y condiciones de venta. La función
          legal de CATALOGO frente a la conexión entre compradores y negocios
          depende del funcionamiento concreto y será revisada antes de operar
          comercialmente; estos términos no excluyen obligaciones legales que
          correspondan a la plataforma.
        </p>
      </section>

      <section>
        <h2>4. Proveedores y circulación</h2>
        <p>
          Para prestar CATALOGO se utilizan proveedores de infraestructura,
          autenticación, base de datos y almacenamiento, actualmente Supabase,
          y de alojamiento y despliegue, actualmente Vercel. Estos proveedores
          pueden tratar datos por cuenta del operador y desde la ubicación de
          infraestructura que corresponda a la configuración del servicio.
          Cuando corresponda, el tratamiento puede implicar transmisión o
          transferencia internacional de datos, con las garantías requeridas
          por la normativa aplicable.
        </p>
        <p>
          La región efectiva de alojamiento, los subencargados y los acuerdos
          de tratamiento de cada proveedor deben verificarse en las cuentas y
          contratos de producción antes de habilitar datos reales. No se
          afirma aquí que una transferencia internacional específica ya haya
          sido validada.
        </p>
        <p>
          No vendemos datos personales. Solo se comparten con proveedores
          necesarios para operar el servicio, con autorización del titular,
          cuando sea necesario para prestar una función solicitada o cuando
          exista obligación legal.
        </p>
      </section>

      <section>
        <h2>5. Conservación</h2>
        <p>
          Conservamos la información mientras la cuenta y el servicio estén
          activos y durante el tiempo adicional que sea necesario para cumplir
          obligaciones legales, resolver reclamaciones, mantener la seguridad
          o ejercer y defender derechos. Puedes solicitar supresión o revocar
          autorización cuando proceda; algunas copias técnicas o registros
          podrán conservarse por el tiempo exigido o técnicamente necesario.
        </p>
        <p>
          Las solicitudes enviadas por el formulario se guardan en una tabla
          privada para asignar el radicado, responder y dejar trazabilidad. El
          plazo interno de eliminación de esos registros debe fijarse según
          obligaciones legales y necesidades de defensa de reclamaciones; no
          se borran automáticamente al cerrar el caso.
        </p>
      </section>

      <section>
        <h2>6. Registro de aceptación</h2>
        <p>
          Al configurar el acceso desde una invitación, la aplicación presenta
          casillas separadas para aceptar los términos y autorizar el
          tratamiento necesario para prestar el servicio. Se guardan versiones
          y fecha y hora en metadatos protegidos de la cuenta. El aviso debe
          entregarse también al recoger el correo para crear la invitación; la
          aceptación posterior no sustituye ese deber de información.
        </p>
      </section>

      <section>
        <h2>7. Derechos y cómo ejercerlos</h2>
        <p>
          Conforme a la Ley 1581 de 2012 y sus reglamentos, puedes solicitar
          conocer, actualizar, rectificar o suprimir tus datos; pedir prueba de
          la autorización cuando corresponda; conocer el uso dado a la
          información; presentar consultas o reclamos; y revocar la
          autorización o solicitar la supresión cuando sea legalmente
          procedente.
        </p>
        <p>
          Envía tu solicitud a{" "}
          <a href="mailto:dreasymanagment@gmail.com?subject=Protecci%C3%B3n%20de%20datos">
            dreasymanagment@gmail.com
          </a>{" "}
          o radica y conserva el número de seguimiento en{" "}
          <a href="/solicitudes">Solicitudes y reclamaciones</a>. Las consultas
          se atenderán dentro de diez (10) días hábiles; si no fuera posible,
          se informarán los motivos y una nueva fecha que no exceda cinco (5)
          días hábiles adicionales. Los reclamos se atenderán dentro de quince
          (15) días hábiles, con una extensión informada que no exceda ocho (8)
          días hábiles adicionales, conforme a la Ley 1581 de 2012. Indica el
          correo de la cuenta y el derecho que deseas ejercer. No envíes
          contraseñas ni documentos de identidad completos salvo que sean
          estrictamente necesarios; si se requieren, se indicará un canal
          apropiado. Si consideras que tu solicitud no fue atendida, puedes
          acudir a la Superintendencia de Industria y Comercio, según
          corresponda.
        </p>
      </section>

      <section>
        <h2>8. Cookies y almacenamiento local</h2>
        <p>
          El servicio utiliza cookies técnicas necesarias para mantener la
          sesión autenticada y una cookie de preferencia para recordar el tema
          visual. La implementación actual no incluye herramientas de
          publicidad comportamental o analítica de terceros. Los enlaces a
          servicios externos pueden aplicar sus propias tecnologías.
        </p>
      </section>

      <section>
        <h2>9. Seguridad y cambios a esta política</h2>
        <p>
          Aplicamos controles técnicos y organizativos razonables; ningún
          sistema conectado a internet puede garantizar seguridad absoluta.
          Consulta la{" "}
          <a href="/seguridad">página de seguridad</a> para conocer los
          controles existentes y las recomendaciones para proteger tu cuenta.
          Si cambia sustancialmente la finalidad o el responsable, se
          comunicarán los cambios y se solicitará nueva autorización cuando la
          ley lo requiera.
        </p>
        <p>
          Puedes reportar un incidente o vulnerabilidad por{" "}
          <a href="/solicitudes">el canal de solicitudes</a>, seleccionando
          “Reporte de seguridad”. No incluyas credenciales ni datos de otras
          personas.
        </p>
      </section>

      <section>
        <h2>10. Marco normativo</h2>
        <p>
          Esta política se basa, entre otras normas aplicables, en la{" "}
          <a
            href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ley 1581 de 2012
          </a>{" "}
          y el{" "}
          <a
            href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=53646"
            target="_blank"
            rel="noopener noreferrer"
          >
            Decreto 1377 de 2013
          </a>
          , con sus modificaciones y demás normas vigentes.
        </p>
      </section>
    </LegalPage>
  );
}
