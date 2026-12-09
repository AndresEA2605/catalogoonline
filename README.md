# CATALOGO — Catálogos digitales multi-tienda

Plataforma SaaS multi-tienda para crear, organizar y compartir catálogos digitales.

## Stack Tecnológico

- **Framework:** Next.js (App Router) + TypeScript
- **Estilos y UI:** Tailwind CSS + shadcn/ui + Lucide React
- **Validación:** Zod
- **Backend y Auth:** Supabase Auth + Supabase PostgreSQL + `@supabase/ssr`

## Estructura del Proyecto

- `src/app`: Rutas públicas, administración, autenticación y callback.
- `src/components`: Componentes reutilizables (`ui/`, `auth/`, `dashboard/`).
- `src/modules`: Lógica de negocio, esquemas Zod, Server Actions y acceso a datos (`auth/`, `profiles/`, `stores/`, `catalog/`, `media/`).
- `src/lib`: Clientes de Supabase (`client.ts`, `server.ts`, `middleware.ts`), validación de entorno (`env.ts`) y utilidades.
- `src/types`: Tipos compartidos de TypeScript y esquema de base de datos (`database.types.ts`).
- `supabase/migrations`: Migraciones SQL versionadas (`0001_initial_schema.sql`, `0002_rls_policies.sql`).

## Variables de Entorno

Copia `.env.example` a `.env.local` y completa los valores de tu proyecto Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_ROOT_DOMAIN=catalogo.com
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=catalogo-media
R2_PUBLIC_BASE_URL=https://media.catalogo.com
```

> **Seguridad:** Nunca agregues `SUPABASE_SERVICE_ROLE_KEY` con prefijo `NEXT_PUBLIC_` ni la expongas en código del navegador.
> Las credenciales de R2 no deben tener el prefijo `NEXT_PUBLIC_`; las URLs firmadas se generan exclusivamente en el servidor.

## Configuración Externa en Supabase

1. **Base de datos y migraciones:**
   - Ejecuta en orden los archivos de `supabase/migrations/` en el **SQL Editor** de Supabase (o mediante Supabase CLI con `supabase db push`):
     1. `supabase/migrations/0001_initial_schema.sql`
     2. `supabase/migrations/0002_rls_policies.sql`
     3. `supabase/migrations/0003_catalog_safety.sql`
   - Esto crea las 8 tablas (`profiles`, `stores`, `products`, `product_images`, `categories`, `product_categories`, `purchase_links`, `store_domains`), índices, triggers de `updated_at`, el trigger `on_auth_user_created` para crear perfiles automáticamente y las políticas RLS.

2. **URLs de autenticación (Authentication > URL Configuration):**
   - **Site URL:** `http://localhost:3000` (en producción: tu dominio principal).
   - **Redirect URLs:** agrega `http://localhost:3000/auth/callback` (y `https://tu-dominio.com/auth/callback` en producción).

3. **Registro sin confirmación de correo (Authentication > Providers > Email):**
   - Desactiva **Confirm email** para que Supabase cree la sesión inmediatamente después del registro y la app redirija al panel.
   - La aplicación ya redirige a `/dashboard` cuando Supabase devuelve una sesión. Si `Confirm email` sigue activado, Supabase no devuelve esa sesión hasta que se confirme el correo.

4. **Google OAuth (Authentication > Providers > Google):**
   - Crea credenciales OAuth 2.0 en **Google Cloud Console**.
   - Configura como **Authorized redirect URI** en Google: `https://<tu-proyecto>.supabase.co/auth/v1/callback`.
   - Habilita el proveedor **Google** en Supabase e ingresa tu `Client ID` y `Client Secret`.

## Tiendas, dominios y archivos

- En desarrollo usa `http://<slug>.localhost:3000` (por ejemplo, `http://demo.localhost:3000`). No se requiere editar el archivo `hosts` en navegadores/sistemas compatibles con `.localhost`.
- En producción configura `NEXT_PUBLIC_ROOT_DOMAIN` con el dominio base (por ejemplo `catalogo.com`) y crea un registro DNS wildcard `*.catalogo.com` apuntando al hosting, además de los registros del dominio raíz.
- Para un dominio personalizado, agrega `TXT _catalogo-verify.<dominio>` con el token mostrado en la administración de la tienda. Después de verificar el TXT, configura un registro DNS que dirija el dominio al hosting.
- En Cloudflare R2 crea un bucket privado, una credencial API con permisos de lectura/escritura restringidos a ese bucket y un dominio público para servir archivos (por ejemplo `media.catalogo.com`). Configura CORS para permitir `PUT` desde los dominios de la aplicación y permitir el encabezado `Content-Type`; las URLs de subida firmadas expiran en 5 minutos y aceptan JPEG, PNG, WebP o AVIF de hasta 5 MB.
- No despliegues credenciales de R2 o `SUPABASE_SERVICE_ROLE_KEY` al cliente. La aplicación usa las claves anon de Supabase con RLS.
- Configura wildcard DNS y dominios personalizados también en el proveedor de hosting (por ejemplo Vercel), de modo que ambos lleguen a esta aplicación. Las rutas `/dashboard`, `/login`, `/register` y `/auth/*` no se reescriben como catálogo.
- Los dominios personalizados solo sirven catálogos una vez verificados y la tienda se encuentra publicada. Los productos también deben estar publicados.

## Funcionalidad disponible

- Administración de tiendas: alta, edición, publicación, baja y slug único con subdominios reservados.
- Administración por tienda: categorías ordenables; productos y asignación a varias categorías; enlaces de compra HTTPS.
- Imágenes de tienda y producto mediante URLs firmadas de Cloudflare R2; elección de imagen principal y orden de galería.
- Asistente inicial con editor visual de publicación: texto editable, selección múltiple de fotos y vista previa en vivo.
- Catálogo público por subdominio o dominio personalizado, con búsqueda, filtro de categoría, fichas de producto y metadatos Open Graph.

## Comandos para Ejecutar el Proyecto

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Verificar tipos de TypeScript
npx tsc --noEmit

# Ejecutar ESLint
npm run lint

# Compilar para producción
npm run build
```
