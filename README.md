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

La migración `0005_supabase_storage.sql` crea el bucket `catalogo-media`, limita los archivos a 5 MB y a formatos de imagen permitidos, y autoriza cargas firmadas únicamente para las tiendas y productos propiedad del usuario autenticado. Aplica `0008_private_catalog_media.sql` en Supabase antes de desplegar esta versión: vuelve privado el bucket y convierte las URL almacenadas. Cada descarga pasa por `/api/media/`, donde RLS permite al propietario ver sus borradores y a visitantes anónimos solo las imágenes de tiendas y productos publicados.

## Despliegue

El único destino de despliegue documentado es Vercel. Importa este repositorio en el proyecto de Vercel, conecta la rama de producción y deja el framework en Next.js con el comando de compilación `npm run build`. Configura `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `NEXT_PUBLIC_APP_URL` en las variables de entorno de Vercel para Production, Preview y Development según corresponda. Los enlaces publicados usan rutas relativas (`/catalog/<slug>`) en el mismo dominio donde se sirve la aplicación, así que funcionan también si cambia el dominio de Vercel.

Supabase gestiona autenticación por correo, base de datos y archivos. `NEXT_PUBLIC_ROOT_DOMAIN` solo se necesita si también configuras un dominio propio con DNS wildcard (`*.tu-dominio`) en Vercel.

## Rendimiento del catálogo

Las lecturas públicas del catálogo usan Cache Components con etiquetas por tienda y slug; las acciones de edición invalidan las etiquetas afectadas. Las imágenes públicas se pueden almacenar en caché durante 60 segundos, mientras que los archivos privados siempre usan `no-store`. La caché integrada de Next.js es local a cada proceso si no se configura un `cacheHandlers` compartido, por lo que no coordina instancias serverless entre sí. Para escalar horizontalmente con invalidación compartida, configura un manejador remoto durable compatible con Next.js. No se ha ejecutado una prueba de carga.
