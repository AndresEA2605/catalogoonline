# CATALOGO

CATALOGO es una plataforma para crear, organizar y compartir catálogos digitales. Los compradores consultan productos y contactan al negocio por sus canales externos; la aplicación no incluye carrito ni procesa pagos de compradores.

## Stack

- Next.js 16 App Router, React 19 y TypeScript
- Tailwind CSS 4, shadcn/ui y Lucide React
- Supabase Auth, PostgreSQL, SSR, Row Level Security (RLS) y Storage
- Zod
- Despliegue de producción documentado: Vercel

## Requisitos

- Node.js compatible con Next.js 16
- Proyecto Supabase
- Proyecto Vercel conectado al repositorio
- `SUPABASE_SERVICE_ROLE_KEY` privada para operaciones administrativas

## Configuración de Supabase

1. Crea un proyecto Supabase y conserva sus credenciales en un gestor seguro.
2. Ejecuta las migraciones de `supabase/migrations/` **en orden numérico**, de `0001` a `0011`, saltando solo las que ya estén aplicadas. `0010_legal_requests.sql` requiere la función `public.is_admin()` creada por `0009_admin_store_management.sql`; si falta, aplica `0009` antes de `0010`. Puedes comprobarlo con `select to_regprocedure('public.is_admin()');`. Luego aplica `0010` y `0011_store_product_limit.sql`. La migración `0010` puede reintentarse si falló parcialmente.
3. En **Authentication → Sign In / Providers → User Signups**, desactiva el registro público (**Allow new users to sign up**). Las cuentas existentes e invitadas podrán iniciar sesión.
4. En **Authentication → URL Configuration**, configura la URL de producción como **Site URL** y añade a **Redirect URLs** los callback y las rutas de aceptación de invitación de cada entorno que uses, por ejemplo:
   - `https://<dominio-produccion>/auth/callback`
   - `https://<dominio-produccion>/auth/accept-invite`
   - Las URL equivalentes de desarrollo o preview que necesites.
5. Configura la entrega de correo de Supabase para que las invitaciones lleguen a los clientes. Revisa que la plantilla de invitación use la URL del sitio correcta.
6. Confirma que `0008_private_catalog_media.sql` esté aplicada. El bucket `catalogo-media` debe permanecer privado; las imágenes se sirven mediante la ruta protegida `/api/media/`.

No ejecutes migraciones de nuevo sobre una base de producción ya migrada. Mantén una copia de seguridad y revisa el proyecto destino antes de aplicar cambios SQL.

## Variables de entorno

Configúralas en `.env.local` para desarrollo y en **Vercel → Project Settings → Environment Variables** para producción. No copies credenciales reales a este README ni al repositorio.

| Variable | Requerida | Uso |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | URL del proyecto Supabase. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí | Clave pública/anon usada por los clientes de Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Para funciones administrativas y radicación pública | Solo servidor: administración de cuentas, catálogos y guardado validado de solicitudes legales. **Nunca** usar el prefijo `NEXT_PUBLIC_` ni exponerla en el navegador. |
| `NEXT_PUBLIC_APP_URL` | Recomendada en producción | Origen público canónico, por ejemplo `https://<dominio-produccion>`, sin ruta. Se usa para redirecciones de autenticación. |
| `NEXT_PUBLIC_ROOT_DOMAIN` | Solo con dominio propio y subdominios | Dominio raíz sin protocolo ni puerto, por ejemplo `catalogoonline.com`; habilita resolución de `tienda.catalogoonline.com`. |

En Vercel, configura las variables requeridas para **Production**. Usa un proyecto/base Supabase distinta para **Preview** si se habilitan despliegues de preview; no compartas la clave de servicio ni la base de producción con previews no confiables. Si `NEXT_PUBLIC_APP_URL` no está definida en Vercel, la aplicación puede usar `VERCEL_PROJECT_PRODUCTION_URL` como alternativa.

## Despliegue en Vercel

1. Importa el repositorio en Vercel y selecciona Next.js como framework.
2. Configura la rama de producción —normalmente `main`— y las variables de entorno indicadas arriba.
3. Aplica y verifica las migraciones de producción en Supabase antes de habilitar tráfico.
4. Establece `NEXT_PUBLIC_APP_URL` con el dominio canónico de producción y registra ese origen en Supabase Auth.
5. Despliega y comprueba la página principal, inicio de sesión, aceptación de invitación, dashboard, publicación de un catálogo y carga/lectura de imágenes.
6. Revisa los logs de Vercel y Supabase durante la primera invitación y carga de medios. No compartas enlaces de invitación, tokens o claves en canales públicos.

Las rutas de catálogo (`/catalog/<slug>`) funcionan en el dominio de la aplicación. Para usar subdominios propios, añade el dominio raíz y el wildcard (`*.tu-dominio`) al proyecto de Vercel, configura los registros DNS requeridos por Vercel y establece `NEXT_PUBLIC_ROOT_DOMAIN` con el dominio real. Verifica también la URL wildcard en Supabase solo si se usa para redirecciones de autenticación.

## Acceso de clientes y administración

CATALOGO no ofrece registro público. Para solicitar activación, indica al cliente que use `/solicitudes`, lea el aviso de privacidad y envíe una solicitud de servicio antes de registrar su correo en Supabase; el sistema guarda la versión del aviso y la fecha. Si se usa otro canal, entrega primero el aviso y conserva evidencia de cuándo y por qué medio se informó y se obtuvo la autorización que corresponda. Configura la plantilla de invitación de Supabase para incluir enlaces a `/terminos` y `/privacidad`. La persona configura su contraseña en `/auth/accept-invite`; allí acepta los términos y autoriza por separado el tratamiento necesario para prestar el servicio. Esa aceptación no reemplaza el aviso previo al recolectar el correo.

La migración `0009_admin_store_management.sql` autoriza la asignación del rol administrador a `dreasymanagment@gmail.com` únicamente si la cuenta fue invitada desde Supabase y el correo está confirmado. Invita esa cuenta desde Supabase; no existe contraseña predeterminada. Las cuentas administradoras adicionales se crean desde `/dashboard/admin`.

El panel admin crea tiendas para perfiles existentes, administra cuentas, permite editar catálogos de clientes y controlar su publicación. `SUPABASE_SERVICE_ROLE_KEY` es necesaria para las operaciones que la usan y debe existir solo como variable privada del servidor. Las acciones vuelven a validar rol y propiedad en el servidor; RLS restringe el acceso a los datos.

La cobranza, activación de planes, límites menores por plan y cuotas mensuales de cambios asistidos son actualmente procesos manuales: el repositorio no integra una pasarela ni una suscripción automática. La base de datos bloquea que cualquier catálogo supere los 100 productos, pero no aplica los límites menores de cada plan. No ofrezcas esas condiciones como si la aplicación las hiciera cumplir automáticamente.

## Solicitudes, datos personales y reclamaciones

El formulario público `/solicitudes` permite radicar peticiones de datos personales, reclamaciones de consumo, soporte y reportes de seguridad. Guarda nombre, correo, tipo de solicitud, mensaje, versión del aviso y fecha de recepción en `legal_requests`; muestra al solicitante un radicado. La tabla no permite lecturas públicas: los administradores autenticados revisan y actualizan los casos en `/dashboard/admin/solicitudes`. El insert del servidor requiere `SUPABASE_SERVICE_ROLE_KEY`.

El seguimiento y la respuesta son manuales: revisa los casos con frecuencia, verifica la identidad de manera proporcional, responde por un canal apropiado, registra el cambio de estado y conserva evidencia de la respuesta. El sistema no envía notificaciones ni elimina expedientes automáticamente. Define y documenta un plazo de conservación y borrado con asesoría, considerando obligaciones y reclamaciones pendientes. Para consultas de datos personales, controla los plazos descritos en `/privacidad`; para PQR de consumidores, confirma los términos aplicables a la operación real de CATALOGO.

## Información legal y seguridad

La aplicación publica `/terminos`, `/privacidad`, `/solicitudes` y `/seguridad`, con enlaces en el pie de página. Los documentos son informativos y **no constituyen asesoría ni certificación legal**. El servicio no debe ofrecerse comercialmente hasta validar con asesoría colombiana y completar, como mínimo:

- Nombre/forma jurídica del operador confirmada como persona natural; el NIT y la dirección para notificaciones siguen pendientes y deben resolverse antes del lanzamiento comercial, según revisión legal.
- Si la operación de los catálogos y enlaces hace que CATALOGO tenga obligaciones adicionales como portal de contacto, y qué información deben publicar los negocios vendedores.
- Oferta escrita de cada plan: los precios publicados son $99.900 / $299.900 / $499.900 / $999.900 / $1.999.900 COP mensuales, incluidos los impuestos aplicables. Los topes son 5/10/25/50/100 productos y los cupos mensuales 0/2/5/10/20, repartidos entre solicitudes. La oferta individual debe precisar vigencia, tareas, plazo en días hábiles acordado por solicitud, soporte, pago, renovación/cancelación y derechos aplicables.
- RUT, matrícula mercantil, facturación electrónica e impuestos con un contador; si la inscripción en el RNBD aplica a la forma y tamaño de la operación.
- Acuerdos de tratamiento con proveedores, región efectiva de datos, subencargados, transferencias internacionales y medidas de seguridad de las cuentas de producción.
- Procedimiento interno de derechos de datos, incidentes, conservación/borrado y atención de PQR. La autorización y el aviso deben cubrir el momento inicial de recolección, incluyendo la invitación.

Los controles descritos en `/seguridad` reflejan funcionalidades visibles del código, no una auditoría independiente: no se afirma que MFA, monitoreo continuo o certificaciones estén habilitados. El canal de solicitudes tampoco sustituye la configuración de proveedores, los acuerdos legales ni el seguimiento humano requerido.

## Desarrollo y comprobaciones

```bash
npm install
copy .env.example .env.local
npm run dev
```

Antes de desplegar cambios, ejecuta:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Para probar la compilación local: `npm run start`.

## Almacenamiento y rendimiento

Las imágenes se guardan en Supabase Storage, en el bucket `catalogo-media`, con límite de 5 MB y tipos de imagen permitidos. Las cargas se autorizan mediante URL firmada y las lecturas privadas validan acceso a la tienda. La eliminación de una tienda elimina registros relacionados en la base de datos, pero **no limpia automáticamente los objetos físicos del bucket**.

Las lecturas públicas usan Cache Components con etiquetas por tienda y slug; las imágenes públicas pueden almacenarse en caché durante 60 segundos y las privadas usan `no-store`. La caché integrada de Next.js no coordina invalidaciones entre instancias serverless; si se escala horizontalmente, configura un manejador remoto durable compatible con Next.js. No se ha ejecutado una prueba de carga.
