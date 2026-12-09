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

La migración `0005_supabase_storage.sql` crea el bucket público `catalogo-media`, limita los archivos a 5 MB y a formatos de imagen permitidos, y autoriza cargas firmadas únicamente para las tiendas y productos propiedad del usuario autenticado. Las imágenes del catálogo son públicas para que los visitantes puedan verlas; las cargas siguen protegidas por políticas RLS.

## Despliegue

El único destino de despliegue documentado es Vercel. Importa el repositorio en Vercel y deja el framework en Next.js y el comando de compilación en `npm run build`. Configura `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL` y `NEXT_PUBLIC_VERCEL_APP_URL` en las variables de entorno de Vercel para Production, Preview y Development según corresponda. Los enlaces públicos de las tiendas usan `https://catalogoonline.vercel.app/catalog/<slug>`; si cambia el dominio estable del proyecto, actualiza `NEXT_PUBLIC_VERCEL_APP_URL`.

Supabase gestiona autenticación por correo, base de datos y archivos. `NEXT_PUBLIC_ROOT_DOMAIN` solo se necesita si también configuras un dominio propio con DNS wildcard (`*.tu-dominio`) en Vercel.
