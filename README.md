# CATALOGO

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- Lucide React
- Supabase (Auth, PostgreSQL, SSR y RLS)
- Supabase Storage
- Zod

## Configuración local

1. Instala dependencias con `npm install`.
2. Copia `.env.example` a `.env.local` y completa la URL y la clave pública/anon de Supabase.
3. Aplica las migraciones incluidas en `supabase/migrations/` al proyecto Supabase.
4. Ejecuta `npm run dev`.

## Acceso de clientes

CATALOGO no permite el registro público. Después de confirmar el pago, invita manualmente al cliente desde **Supabase Dashboard → Authentication → Users → Invite user**. En **Authentication → Sign In / Providers → User Signups**, desactiva **Allow new users to sign up** para impedir altas directas por correo o proveedores OAuth; las cuentas existentes e invitadas podrán iniciar sesión. Aplica este ajuste en cada proyecto Supabase de producción y pruebas.

El enlace de invitación debe redirigir al dominio de la aplicación configurado como **Site URL** en Supabase. Si Supabase devuelve al usuario a la página principal con un código de autenticación, el proxy lo envía a `/auth/callback`; si devuelve tokens en el fragmento de URL, la aplicación recupera la sesión en el navegador. En ambos casos continúa en `/auth/accept-invite`, donde la persona crea su contraseña. Despliega esta versión antes de reenviar invitaciones; los enlaces ya enviados conservan su destino original, pero también se procesan al regresar a la página principal.

## Administración de perfiles y tiendas

Aplica la migración `0009_admin_store_management.sql` después de las migraciones anteriores. El correo `dreasymanagment@gmail.com` queda autorizado para recibir el rol admin únicamente si la cuenta fue invitada desde Supabase y el correo está confirmado. Invítalo desde **Authentication → Users → Invite user**; no hay una contraseña predeterminada. El titular define su contraseña desde `/auth/accept-invite` después de abrir el enlace enviado por Supabase.

El panel `/dashboard/admin` permite crear tiendas para perfiles existentes, publicar o despublicar tiendas, y administrar las cuentas administradoras. Cada tienda incluye **Editar catálogo**, que abre el editor visual para preparar productos, categorías, imágenes, identidad y diseño. Para agregar un cliente, invítalo desde Supabase y espera a que inicie sesión para que su perfil aparezca en el panel. Desde **Cuentas administradoras** un administrador autenticado puede crear una cuenta nueva con correo y contraseña inicial. La cuenta queda confirmada para iniciar sesión inmediatamente; las cuentas existentes no se modifican ni se les reemplaza la contraseña. Comparte la contraseña inicial por un canal seguro. Los clientes no pueden crear tiendas desde la aplicación; la restricción también se aplica en acciones del servidor y en RLS.

En cada cuenta de administrador y cliente hay una opción **Cambiar contraseña**. Requiere una contraseña nueva confirmada e intenta invalidar las sesiones de los dispositivos; si no se puede confirmar la revocación, el panel muestra una advertencia. Al cambiar la contraseña de la propia cuenta administradora, también cierra la sesión actual. Los JWT ya emitidos pueden seguir siendo válidos hasta su expiración.

La administración de cuentas y la edición de catálogos de otros perfiles requieren `SUPABASE_SERVICE_ROLE_KEY` como variable privada del servidor, tanto en `.env.local` para desarrollo como en Vercel para los entornos desplegados que usarán estas funciones. Nunca la expongas al navegador ni uses el prefijo `NEXT_PUBLIC_`. El acceso de desarrollo local ya no tiene una opción de inicio de sesión especial.

La migración `0005_supabase_storage.sql` crea el bucket `catalogo-media`, limita los archivos a 5 MB y a formatos de imagen permitidos, y autoriza cargas firmadas únicamente para las tiendas y productos propiedad del usuario autenticado. Aplica `0008_private_catalog_media.sql` en Supabase antes de desplegar esta versión: vuelve privado el bucket y convierte las URL almacenadas. Cada descarga pasa por `/api/media/`, donde RLS permite al propietario ver sus borradores y a visitantes anónimos solo las imágenes de tiendas y productos publicados.

## Despliegue

El único destino de despliegue documentado es Vercel. Importa este repositorio en el proyecto de Vercel, conecta la rama de producción y deja el framework en Next.js con el comando de compilación `npm run build`. Configura `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL` y `SUPABASE_SERVICE_ROLE_KEY` como variable privada si vas a administrar cuentas o editar catálogos de clientes. Si `NEXT_PUBLIC_APP_URL` no está definido en Vercel, las redirecciones de autenticación usan `VERCEL_PROJECT_PRODUCTION_URL` como origen de producción. Los enlaces publicados usan rutas relativas (`/catalog/<slug>`) en el mismo dominio donde se sirve la aplicación, así que funcionan también si cambia el dominio de Vercel.

Supabase gestiona autenticación por correo, base de datos y archivos. `NEXT_PUBLIC_ROOT_DOMAIN` solo se necesita si también configuras un dominio propio con DNS wildcard (`*.tu-dominio`) en Vercel.

## Rendimiento del catálogo

Las lecturas públicas del catálogo usan Cache Components con etiquetas por tienda y slug; las acciones de edición invalidan las etiquetas afectadas. Las imágenes públicas se pueden almacenar en caché durante 60 segundos, mientras que los archivos privados siempre usan `no-store`. La caché integrada de Next.js es local a cada proceso si no se configura un `cacheHandlers` compartido, por lo que no coordina instancias serverless entre sí. Para escalar horizontalmente con invalidación compartida, configura un manejador remoto durable compatible con Next.js. No se ha ejecutado una prueba de carga.
