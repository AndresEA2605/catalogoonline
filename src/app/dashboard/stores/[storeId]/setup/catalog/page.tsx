import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { CatalogEditor } from "@/components/dashboard/catalog-editor";
import { requireAuthenticatedUser } from "@/modules/auth/service";
import { getStoreManagementData } from "@/modules/catalog/service";
import { getOwnedStore } from "@/modules/stores/service";

type CatalogEditorPageProps = { params: Promise<{ storeId: string }> };

export const metadata: Metadata = {
  title: "Editar catálogo | CATALOGO",
  description: "Edita el texto, las fotos y la vista previa de tu catálogo.",
};

async function CatalogEditorContent({ params }: CatalogEditorPageProps) {
  await io();
  const { storeId } = await params;
  const user = await requireAuthenticatedUser();
  const store = await getOwnedStore(storeId, user.id);
  if (!store) notFound();

  const data = await getStoreManagementData(store.id);

  return (
    <main className="min-h-svh">
      <CatalogEditor
        store={store}
        products={data.products}
        images={data.images}
        categories={data.categories}
        assignments={data.assignments}
      />
    </main>
  );
}

export default function CatalogEditorPage({ params }: CatalogEditorPageProps) {
  return (
    <Suspense fallback={<main className="flex min-h-svh items-center justify-center px-4 text-sm text-muted-foreground">Cargando editor del catálogo...</main>}>
      <CatalogEditorContent params={params} />
    </Suspense>
  );
}
