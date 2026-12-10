import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Términos y condiciones | CATALOGO",
  description: "Condiciones de uso de la plataforma CATALOGO.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Términos y condiciones"
      description="Estas condiciones describen el servicio de catálogo digital de CATALOGO. Lee también la Política de tratamiento de datos personales."
    >
      <section>
        <h2>1. Operador y contacto</h2>
        <p>
          CATALOGO es operado por Andrés Echeverri Amaya como persona natural.
          Para consultas,
          solicitudes o reclamaciones puedes escribir a{" "}
          <a href="mailto:dreasymanagment@gmail.com">dreasymanagment@gmail.com</a>{" "}
          o al WhatsApp{" "}
          <a href="https://wa.me/573506324641" target="_blank" rel="noopener noreferrer">
            +57 350 632 4641
          </a>
          . El NIT aún no está disponible y la dirección física para
          notificaciones está pendiente de confirmación. La ficha de identidad
          legal sigue incompleta; no se debe ofrecer el servicio comercialmente
          hasta resolver los datos que legalmente correspondan.
        </p>
      </section>

      <section>
        <h2>2. Qué ofrece CATALOGO</h2>
        <p>
          CATALOGO permite crear y publicar catálogos digitales, organizar
          productos e imágenes y enlazar canales externos de contacto o compra.
          La aplicación no procesa pagos de compradores ni ofrece carrito o
          checkout. La plataforma no es quien vende los productos publicados
          por los negocios. Sin embargo, la calificación legal de la función de
          conexión entre compradores y negocios depende de la operación real y
          no se excluye por esta descripción.
        </p>
      </section>

      <section>
        <h2>3. Cuentas y acceso</h2>
        <p>
          El acceso se habilita mediante invitación. La persona titular de la
          cuenta debe mantener sus credenciales en reserva, usar una contraseña
          segura y avisar de inmediato si sospecha un acceso no autorizado.
          CATALOGO puede tomar medidas razonables para proteger las cuentas y
          suspender temporalmente el acceso ante riesgos o usos contrarios a
          estas condiciones, respetando los derechos que establezca la ley.
        </p>
      </section>

      <section>
        <h2>4. Información y obligaciones del cliente</h2>
        <p>
          El cliente es responsable de que los nombres, precios, descripciones,
          disponibilidad, imágenes, enlaces y demás información que entregue
          sean exactos, estén actualizados y puedan publicarse legalmente.
          También debe contar con los permisos necesarios sobre marcas,
          fotografías y otros contenidos, y atender las obligaciones que le
          correspondan frente a sus propios compradores.
        </p>
        <p>
          El cliente debe evitar incluir datos sensibles, información
          innecesaria de terceros o datos de niños, niñas y adolescentes en
          productos, imágenes o descripciones. No debe usar la plataforma para
          publicar contenido ilícito, engañoso, que infrinja derechos o que
          facilite fraude.
        </p>
      </section>

      <section>
        <h2>5. Organización inicial y cambios asistidos</h2>
        <p>
          Cuando el plan contratado incluya organización asistida, CATALOGO
          organiza el catálogo usando únicamente la información y los archivos
          que proporcione el cliente. Los cambios posteriores se limitan a la
          cantidad y tipo acordados para el plan. El plazo de atención se
          cuenta en días hábiles desde que se recibe toda la información
          necesaria. La creación de textos, fotografías, diseños especiales u
          otros trabajos no acordados se cotiza aparte y requiere aceptación
          previa.
        </p>
      </section>

      <section>
        <h2>6. Publicación y canales de terceros</h2>
        <p>
          Al publicar un catálogo, el cliente autoriza que el contenido
          correspondiente sea visible públicamente en internet. Los botones y
          enlaces pueden dirigir a WhatsApp, Instagram u otros servicios
          externos sujetos a sus propios términos y políticas. CATALOGO no
          controla esos servicios, no participa en las ventas entre el cliente
          y sus compradores y no recibe los pagos de dichas ventas.
        </p>
        <p>
          El cliente debe revisar y mantener actualizada la información de su
          catálogo, responder por sus productos y atender directamente las
          consultas, pagos, entregas, garantías, retractos y reclamaciones que
          correspondan a su actividad comercial. Debe mostrar los datos e
          información de venta que exija la normativa para su negocio.
        </p>
      </section>

      <section>
        <h2>7. Planes, pagos y terminación</h2>
        <p>
          Antes de cualquier pago se entregará una oferta escrita con el precio
          total en COP, incluidos los impuestos aplicables; periodicidad,
          vigencia, forma de pago, tope de productos, cupo mensual de cambios,
          tareas incluidas, plazo de entrega en días hábiles según el trabajo
          solicitado, soporte y condiciones de terminación. Los precios
          mensuales vigentes se muestran a continuación en COP e incluyen los
          impuestos aplicables. No se entenderá aceptado un cobro recurrente
          que no haya sido informado y autorizado.
        </p>
        <p>
          Todos los planes incluyen la organización inicial únicamente con la
          información y las imágenes entregadas por el cliente; no incluye
          creación de textos ni imágenes desde cero. Los planes con cambios
          asistidos tienen un cupo mensual de productos agregados o modificados.
          Ese cupo se distribuye entre las solicitudes del mes, sin un ciclo
          programado. El plazo en días hábiles se informa y acepta para cada
          solicitud según su volumen y alcance, una vez recibida toda la
          información necesaria. Los topes y cupos de cada plan se detallan
          a continuación. El trabajo que exceda esos cupos
          requiere cotización y aceptación por separado. Los cobros y
          renovaciones son manuales; no hay cargo automático configurado.
          Los derechos de retracto, reversión, garantía, reembolso y demás
          derechos irrenunciables se aplicarán cuando correspondan conforme a
          la ley; estos términos no los eliminan ni limitan.
        </p>
        <ul>
          <li><strong>Emprende:</strong> máximo 5 productos; $99.900 COP al mes; incluye organización inicial, sin cupo de cambios asistidos.</li>
          <li><strong>Acompañado:</strong> máximo 10 productos; $299.900 COP al mes; hasta 2 productos agregados o modificados al mes.</li>
          <li><strong>Crece:</strong> máximo 25 productos; $499.900 COP al mes; hasta 5 productos agregados o modificados al mes.</li>
          <li><strong>Empresa:</strong> máximo 50 productos; $999.900 COP al mes; hasta 10 productos agregados o modificados al mes.</li>
          <li><strong>Corporativo:</strong> máximo 100 productos; $1.999.900 COP al mes; hasta 20 productos agregados o modificados al mes.</li>
        </ul>
        <p>
          Ningún catálogo puede superar 100 productos. El sistema bloquea
          nuevas altas al alcanzar ese límite.
        </p>
        <p>
          Para cancelar, solicitar facturación o presentar una petición, queja
          o reclamo, usa{" "}
          <a href="/solicitudes">Solicitudes y reclamaciones</a>. Se genera un
          radicado con fecha y hora que puedes conservar para seguimiento. La
          disponibilidad del catálogo y el tratamiento de contenidos tras
          terminar el servicio se gestionarán según la oferta aceptada, la
          Política de privacidad y las obligaciones legales aplicables.
        </p>
      </section>

      <section>
        <h2>8. Disponibilidad y cambios</h2>
        <p>
          Se procurará mantener el servicio disponible y protegido, pero pueden
          presentarse interrupciones por mantenimiento, fallas técnicas o
          proveedores externos. CATALOGO informará cambios relevantes por los
          canales disponibles. Nada en esta sección excluye responsabilidades o
          derechos que no puedan excluirse legalmente.
        </p>
      </section>

      <section>
        <h2>9. Derechos de propiedad</h2>
        <p>
          El cliente conserva sus derechos sobre el contenido que aporta y
          concede a CATALOGO permiso limitado para almacenarlo, procesarlo y
          mostrarlo únicamente para prestar el servicio, mantener la plataforma
          y publicar el catálogo cuando así lo solicite. CATALOGO conserva sus
          derechos sobre la plataforma, su software y sus elementos propios.
        </p>
      </section>

      <section>
        <h2>10. Reclamaciones y legislación aplicable</h2>
        <p>
          Usa el{" "}
          <a href="/solicitudes">canal de solicitudes y reclamaciones</a> para
          obtener un radicado y seguimiento. Se aplican las leyes de la
          República de Colombia, incluidas las normas de protección al
          consumidor y de comercio electrónico que resulten pertinentes, sin
          perjuicio de los derechos de acudir a las autoridades competentes.
          Puedes consultar el{" "}
          <a
            href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306"
            target="_blank"
            rel="noopener noreferrer"
          >
            Estatuto del Consumidor (Ley 1480 de 2011)
          </a>{" "}
          y la{" "}
          <a
            href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ley 2439 de 2024
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
