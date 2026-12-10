"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, LoaderCircle, Palette, Plus, Star, Trash2, X } from "lucide-react";
import { StorefrontView } from "@/components/catalog/storefront-view";
import { ImageUpload } from "@/components/dashboard/image-upload";
import { ImageDropzone } from "@/components/dashboard/image-dropzone";
import { Button } from "@/components/ui/button";
import { CurrencySelect } from "@/components/ui/currency-select";
import { Input } from "@/components/ui/input";
import {
  createCategory,
  createProductForEditor,
  deleteCategory,
  deleteProduct,
  deleteProductImage,
  setPrimaryProductImage,
  updateCategory,
  updateProduct,
  updateProductImage,
} from "@/modules/catalog/actions";
import { MAX_PRODUCT_IMAGES } from "@/modules/catalog/constants";
import { uploadImageFiles } from "@/modules/media/client-upload";
import { updateStore } from "@/modules/stores/actions";
import { DEFAULT_STORE_PALETTE, getStoreDesign, type StoreDesign } from "@/modules/stores/design";
import { StoreAssets } from "@/components/dashboard/store-assets";
import { StoreDesignPanel } from "@/components/dashboard/store-design-panel";
import { StoreSocialFields } from "@/components/dashboard/store-social-fields";
import { ConfirmSubmitButton } from "@/components/dashboard/confirm-submit-button";
import { ActionFeedbackForm } from "@/components/feedback/action-feedback-form";
import { useMutationFeedback } from "@/components/feedback/mutation-feedback";
import type { Category, Product, ProductCategory, ProductImage, Store } from "@/types";

interface CatalogEditorProps {
  store: Store;
  products: Product[];
  images: ProductImage[];
  categories: Category[];
  assignments: ProductCategory[];
  isAdmin: boolean;
}

type Panel =
  | { kind: "store" }
  | { kind: "design" }
  | { kind: "social" }
  | { kind: "categories" }
  | { kind: "product"; productId: string | null };

function EditorDialog({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
      className="m-auto max-h-[95dvh] w-[calc(100%-1rem)] max-w-3xl border-0 bg-transparent p-0 text-foreground backdrop:bg-black/55"
    >
      <div className="flex max-h-[95dvh] flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
          <button type="button" aria-label="Cerrar" onClick={() => dialogRef.current?.close()} className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto p-5 sm:p-7">{children}</div>
      </div>
    </dialog>
  );
}

export function CatalogEditor({ store, products, images, categories, assignments, isAdmin }: CatalogEditorProps) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [designPreview, setDesignPreview] = useState<StoreDesign | null>(null);
  const product = panel?.kind === "product" && panel.productId
    ? products.find((item) => item.id === panel.productId) ?? null
    : null;
  const editorBackground = (designPreview ?? getStoreDesign(store)).background_color
    ?? DEFAULT_STORE_PALETTE.background_color;

  return (
    <div
      className="min-h-svh bg-background px-4 py-7 sm:px-6 sm:py-10"
      style={{ backgroundColor: editorBackground }}
    >
      <div className="mx-auto max-w-7xl space-y-4 sm:space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm sm:px-5">
          <Link href={isAdmin ? "/dashboard/admin" : `/dashboard/stores/${store.id}`} className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Volver al panel
          </Link>
          <div className="flex min-w-0 items-center gap-2">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            <p className="truncate text-sm font-semibold">Editor visual <span className="font-normal text-muted-foreground">· {store.name}</span></p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setPanel({ kind: "design" })}>
              <Palette className="size-4" aria-hidden="true" />
              Diseño
            </Button>
            {store.is_published ? (
              <Link href={`/catalog/${store.slug}`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-background px-3 text-xs font-medium transition-colors hover:bg-muted sm:text-sm">
                Ver catálogo <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">Vista previa · borrador</span>
            )}
          </div>
        </header>

        <StorefrontView
          store={store}
          tenant={store.slug}
          categories={categories}
          products={products}
          productImages={images}
          design={designPreview ?? undefined}
          editor={{
            onEditStore: () => setPanel({ kind: "store" }),
            onEditCover: () => setPanel({ kind: "store" }),
            onEditDesign: () => setPanel({ kind: "design" }),
            onEditCategories: () => setPanel({ kind: "categories" }),
            onEditProduct: (productId) => setPanel({ kind: "product", productId }),
            onCreateProduct: () => setPanel({ kind: "product", productId: null }),
          }}
        />
      </div>

      {panel?.kind === "store" ? (
        <StoreEditorPanel store={store} onClose={() => setPanel(null)} onRefresh={() => router.refresh()} />
      ) : null}
      {panel?.kind === "design" ? (
        <EditorDialog
          title="Diseño del catálogo"
          description="Personaliza la portada, el fondo y el estilo del texto. Los cambios se previsualizan mientras editas."
          onClose={() => {
            setPanel(null);
            setDesignPreview(null);
          }}
        >
          <StoreDesignPanel
            store={store}
            initialDesign={getStoreDesign(store)}
            onPreviewChange={setDesignPreview}
            onSaved={() => router.refresh()}
            onClose={() => {
              setPanel(null);
              setDesignPreview(null);
            }}
          />
        </EditorDialog>
      ) : null}
      {panel?.kind === "social" ? (
        <StoreSocialSettingsPanel store={store} onClose={() => setPanel(null)} onRefresh={() => router.refresh()} />
      ) : null}
      {panel?.kind === "categories" ? (
        <CategoryEditorPanel store={store} categories={categories} onClose={() => setPanel(null)} />
      ) : null}
      {panel?.kind === "product" ? (
        <ProductEditorPanel
          key="product-editor"
          store={store}
          product={product}
          categories={categories}
          categoryIds={product ? assignments.filter((item) => item.product_id === product.id).map((item) => item.category_id) : []}
          images={product ? images.filter((item) => item.product_id === product.id) : []}
          onClose={() => setPanel(null)}
          onConfigureSocial={() => setPanel({ kind: "social" })}
          onRefresh={() => router.refresh()}
          onProductCreated={(productId) => {
            setPanel({ kind: "product", productId });
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}

function StoreEditorPanel({ store, onClose, onRefresh }: { store: Store; onClose: () => void; onRefresh: () => void }) {
  const { notify } = useMutationFeedback();
  const [busy, setBusy] = useState(false);

  async function saveStore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await updateStore(new FormData(event.currentTarget));
      notify("success", "Cambios del negocio guardados.");
      onRefresh();
    } catch {
      notify("error", "No se pudo guardar el negocio. Revisa los datos e inténtalo nuevamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <EditorDialog title="Identidad del negocio" description="Ajusta los datos de marca y las imágenes que aparecen en tu página." onClose={onClose}>
      <div className="space-y-6">
        <form onSubmit={saveStore} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="storeId" value={store.id} />
          <label className="grid gap-1.5 text-sm font-medium">
            Nombre
            <Input name="name" defaultValue={store.name} required maxLength={100} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Dirección del catálogo
            <Input name="slug" defaultValue={store.slug} required maxLength={48} pattern="[a-z0-9]+(-[a-z0-9]+)*" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
            Descripción
            <textarea name="description" defaultValue={store.description ?? ""} maxLength={1000} rows={3} className="min-h-24 resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-base shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40 md:text-sm" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Moneda predeterminada
            <CurrencySelect name="currency" defaultValue={store.currency} required />
          </label>
          <StoreSocialFields store={store} />
          <div className="flex items-end">
            <Button type="submit" className="w-full sm:w-auto" disabled={busy}>
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : null}
              {busy ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </form>

        <div className="grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-2">
          <StoreAssets storeId={store.id} logoUrl={store.logo_url} coverUrl={store.cover_url} />
        </div>
      </div>
    </EditorDialog>
  );
}

function StoreSocialSettingsPanel({ store, onClose, onRefresh }: { store: Store; onClose: () => void; onRefresh: () => void }) {
  const { notify } = useMutationFeedback();
  const [busy, setBusy] = useState(false);

  async function saveSocialSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await updateStore(new FormData(event.currentTarget));
      notify("success", "Canales de compra guardados.");
      onRefresh();
    } catch {
      notify("error", "No se pudieron guardar los canales. Revisa los datos e inténtalo nuevamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <EditorDialog title="Canales de compra" description="Configúralos una sola vez; se mostrarán en las fichas de tus productos." onClose={onClose}>
      <form onSubmit={saveSocialSettings} className="space-y-5">
        <input type="hidden" name="storeId" value={store.id} />
        <input type="hidden" name="name" value={store.name} />
        <input type="hidden" name="slug" value={store.slug} />
        <input type="hidden" name="description" value={store.description ?? ""} />
        <input type="hidden" name="currency" value={store.currency} />
        <StoreSocialFields store={store} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" disabled={busy}>
            {busy ? <LoaderCircle className="size-4 animate-spin" /> : null}
            {busy ? "Guardando..." : "Guardar canales"}
          </Button>
        </div>
      </form>
    </EditorDialog>
  );
}

function CategoryEditorPanel({ store, categories, onClose }: { store: Store; categories: Category[]; onClose: () => void }) {
  return (
    <EditorDialog title="Categorías" description="Organiza los productos con etiquetas que tus clientes puedan explorar." onClose={onClose}>
      <div className="space-y-4">
        <ActionFeedbackForm action={createCategory} successMessage="Categoría agregada." errorMessage="No se pudo agregar la categoría. Revisa los datos e inténtalo nuevamente." resetOnSuccess className="flex flex-col gap-2 rounded-2xl border border-dashed border-border bg-muted/30 p-4 sm:flex-row">
          <input type="hidden" name="storeId" value={store.id} />
          <Input name="name" required maxLength={80} placeholder="Ej. Camisetas, Postres, Servicios" aria-label="Nombre de categoría" />
          <Button type="submit" className="shrink-0"><Plus className="size-4" />Agregar categoría</Button>
        </ActionFeedbackForm>
        {categories.map((category) => (
          <div key={category.id} className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center">
            <ActionFeedbackForm action={updateCategory} successMessage="Categoría actualizada." errorMessage="No se pudo actualizar la categoría." className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[minmax(0,1fr)_100px_auto]">
              <input type="hidden" name="storeId" value={store.id} />
              <input type="hidden" name="categoryId" value={category.id} />
              <input type="hidden" name="slug" value={category.slug} />
              <input type="hidden" name="description" value={category.description ?? ""} />
              <Input name="name" defaultValue={category.name} required maxLength={80} aria-label={`Nombre de ${category.name}`} />
              <Input name="sortOrder" type="number" min="0" defaultValue={category.sort_order} aria-label={`Orden de ${category.name}`} />
              <Button type="submit" variant="outline">Guardar</Button>
            </ActionFeedbackForm>
            <ActionFeedbackForm action={deleteCategory} successMessage="Categoría eliminada." errorMessage="No se pudo eliminar la categoría.">
              <input type="hidden" name="storeId" value={store.id} />
              <input type="hidden" name="categoryId" value={category.id} />
              <ConfirmSubmitButton confirmation={`¿Eliminar la categoría “${category.name}”?`} type="submit" variant="ghost" size="icon" aria-label={`Eliminar ${category.name}`} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></ConfirmSubmitButton>
            </ActionFeedbackForm>
          </div>
        ))}
        {!categories.length ? <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">Aún no tienes categorías. Agrega una para organizar tu catálogo.</p> : null}
      </div>
    </EditorDialog>
  );
}

function ProductEditorPanel({
  store,
  product,
  categories,
  categoryIds,
  images,
  onClose,
  onConfigureSocial,
  onRefresh,
  onProductCreated,
}: {
  store: Store;
  product: Product | null;
  categories: Category[];
  categoryIds: string[];
  images: ProductImage[];
  onClose: () => void;
  onConfigureSocial: () => void;
  onRefresh: () => void;
  onProductCreated: (productId: string) => void;
}) {
  const router = useRouter();
  const [createdProductId, setCreatedProductId] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Array<{ file: File; url: string }>>([]);
  const [busy, setBusy] = useState(false);
  const { notify } = useMutationFeedback();
  const previewUrls = useRef<string[]>([]);
  const activeProductId = product?.id ?? createdProductId;

  useEffect(() => () => previewUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  function selectPhotos(files: File[]) {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    const selected = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    previewUrls.current = selected.map(({ url }) => url);
    setPreviews(selected);
  }

  function clearPhotos() {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current = [];
    setPreviews([]);
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const formData = new FormData(event.currentTarget);
    formData.set("storeId", store.id);
    const selectedFiles = previews.map(({ file }) => file);
    let newProductId: string | null = null;
    try {
      if (activeProductId) {
        formData.set("productId", activeProductId);
        await updateProduct(formData);
        notify("success", "Cambios del producto guardados.");
      } else {
        newProductId = await createProductForEditor(formData);
        setCreatedProductId(newProductId);
        if (selectedFiles.length) {
          await uploadImageFiles({ storeId: store.id, productId: newProductId, kind: "product", files: selectedFiles });
          clearPhotos();
          notify("success", "Producto creado y fotos subidas.");
        } else {
          notify("success", "Producto creado. Ya puedes agregarle fotos.");
        }
      }
      if (!newProductId) onRefresh();
    } catch (error) {
      notify(
        "error",
        error instanceof Error ? error.message : "No se pudo guardar el producto."
      );
    } finally {
      if (newProductId) {
        onProductCreated(newProductId);
        onRefresh();
      }
      setBusy(false);
    }
  }

  async function removeProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!window.confirm(`¿Eliminar “${product?.name}” y sus fotos?`)) return;
    setBusy(true);
    try {
      await deleteProduct(new FormData(event.currentTarget));
      notify("success", "Producto eliminado.");
      onClose();
      router.refresh();
    } catch {
      notify("error", "No se pudo eliminar el producto.");
    } finally {
      setBusy(false);
    }
  }

  const sortedImages = [...images].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <EditorDialog
      title={product ? "Editar producto" : "Agregar producto"}
      description="Edita el contenido que aparecerá en el catálogo, con vista previa en la página."
      onClose={onClose}
    >
      <div className="space-y-6">
        <form onSubmit={saveProduct} className="space-y-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Nombre
            <Input name="name" defaultValue={product?.name ?? ""} required maxLength={120} placeholder="Ej. Bolso tejido a mano" autoFocus={!product} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Descripción del producto
            <textarea name="description" defaultValue={product?.description ?? ""} maxLength={5000} rows={4} placeholder="Cuenta qué hace especial este producto..." className="min-h-28 resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-base shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40 md:text-sm" />
          </label>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
            <label className="grid gap-1.5 text-sm font-medium">
              Precio <span className="font-normal text-muted-foreground">(opcional)</span>
              <Input name="price" type="number" min="0" step="0.01" defaultValue={product?.price ?? ""} placeholder="Consultar" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Moneda
              <CurrencySelect name="currency" defaultValue={product?.currency ?? store.currency} required />
            </label>
          </div>
          <label className="flex min-h-11 items-center gap-2 rounded-xl border border-border/70 px-3 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked={product?.is_published ?? true} className="size-4 accent-primary" />
            Mostrar en el catálogo publicado
          </label>

          <details className="rounded-xl border border-border/70 bg-muted/20 p-3">
            <summary className="cursor-pointer text-sm font-medium">Categorías y opciones adicionales</summary>
            <div className="mt-4 space-y-4">
              <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-medium">Categorías</legend>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <label key={category.id} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-background px-3 text-sm">
                      <input type="checkbox" name="categoryIds" value={category.id} defaultChecked={categoryIds.includes(category.id)} className="size-3.5 accent-primary" />
                      {category.name}
                    </label>
                  ))}
                  {!categories.length ? <span className="text-sm text-muted-foreground">Aún no hay categorías.</span> : null}
                </div>
              </fieldset>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-medium">SKU<Input name="sku" defaultValue={product?.sku ?? ""} /></label>
                <label className="grid gap-1.5 text-sm font-medium">Orden<Input name="sortOrder" type="number" min="0" defaultValue={product?.sort_order ?? 0} /></label>
              </div>
              {product ? (
                <label className="grid gap-1.5 text-sm font-medium">Enlace del producto<Input name="slug" defaultValue={product.slug} required /></label>
              ) : null}
            </div>
          </details>

          {product || activeProductId ? null : (
            <div className="space-y-3 rounded-2xl border border-dashed border-border bg-muted/20 p-4">
              <ImageDropzone
                label="Elegir fotos del producto"
                hint={`Arrastra y suelta hasta ${MAX_PRODUCT_IMAGES} fotos o haz clic para elegir.`}
                multiple
                maxFiles={MAX_PRODUCT_IMAGES}
                disabled={busy}
                onFilesSelected={selectPhotos}
              />
              {previews.length ? (
                <div className="grid grid-cols-3 gap-2">
                  {previews.map(({ file, url }) => <Image key={url} src={url} alt={file.name} width={160} height={120} unoptimized className="aspect-[4/3] w-full rounded-lg object-cover" />)}
                </div>
              ) : null}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button type="submit" disabled={busy} className="w-full sm:w-auto">
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : null}
              {busy ? "Guardando..." : product || activeProductId ? "Guardar cambios" : "Crear producto"}
            </Button>
            {previews.length ? <span className="text-xs text-muted-foreground">{previews.length} fotos seleccionadas</span> : null}
          </div>
        </form>

        {activeProductId ? (
          <>
            <section className="space-y-3 border-t border-border/70 pt-5">
              <div>
                <h3 className="font-semibold">Fotos del producto</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {sortedImages.length} de {MAX_PRODUCT_IMAGES} fotos. Puedes ordenarlas y elegir la portada.
                </p>
              </div>
              <ImageUpload
                storeId={store.id}
                productId={activeProductId}
                kind="product"
                multiple
                maxFiles={Math.max(0, MAX_PRODUCT_IMAGES - sortedImages.length)}
              />
              {sortedImages.length ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {sortedImages.map((image) => (
                    <div key={image.id} className="overflow-hidden rounded-xl border border-border/70 bg-background">
                      <Image src={image.url} alt={image.alt_text ?? product?.name ?? "Foto del producto"} width={480} height={360} unoptimized className="aspect-[4/3] w-full object-cover" />
                      <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                        {image.is_primary ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary"><Star className="size-3.5 fill-current" /> Portada</span>
                        ) : (
                          <ActionFeedbackForm action={setPrimaryProductImage} successMessage="Foto principal actualizada." errorMessage="No se pudo cambiar la foto principal.">
                            <input type="hidden" name="storeId" value={store.id} />
                            <input type="hidden" name="productId" value={activeProductId} />
                            <input type="hidden" name="imageId" value={image.id} />
                            <button type="submit" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"><Star className="size-3.5" /> Usar como portada</button>
                          </ActionFeedbackForm>
                        )}
                        <ActionFeedbackForm action={deleteProductImage} successMessage="Foto eliminada." errorMessage="No se pudo eliminar la foto.">
                          <input type="hidden" name="storeId" value={store.id} />
                          <input type="hidden" name="productId" value={activeProductId} />
                          <input type="hidden" name="imageId" value={image.id} />
                          <button type="submit" aria-label="Eliminar foto" className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /></button>
                        </ActionFeedbackForm>
                      </div>
                      <ActionFeedbackForm action={updateProductImage} successMessage="Foto actualizada." errorMessage="No se pudo guardar la foto." className="grid grid-cols-[80px_minmax(0,1fr)_auto] gap-2 border-t border-border/70 p-3">
                        <input type="hidden" name="storeId" value={store.id} />
                        <input type="hidden" name="productId" value={activeProductId} />
                        <input type="hidden" name="imageId" value={image.id} />
                        <Input name="sortOrder" type="number" min="0" defaultValue={image.sort_order} aria-label="Orden de imagen" />
                        <Input name="altText" defaultValue={image.alt_text ?? ""} placeholder="Texto alternativo" aria-label="Texto alternativo" />
                        <Button type="submit" size="sm" variant="outline" aria-label="Guardar imagen">Guardar</Button>
                      </ActionFeedbackForm>
                    </div>
                  ))}
                </div>
              ) : <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">Todavía no hay fotos. Sube algunas para completar la ficha del producto.</p>}
            </section>

            <section className="space-y-3 border-t border-border/70 pt-5">
              <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
                <h3 className="font-semibold">Compra por tus redes</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Configura WhatsApp o Instagram una sola vez. Los botones aparecerán automáticamente en las fichas de tus productos.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {store.whatsapp_number ? <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">WhatsApp configurado</span> : null}
                  {store.instagram_username ? <span className="rounded-full bg-pink-500/10 px-3 py-1.5 text-xs font-medium text-pink-700 dark:text-pink-300">Instagram configurado</span> : null}
                  {!store.whatsapp_number && !store.instagram_username ? <span className="text-xs text-muted-foreground">Aún no hay redes configuradas.</span> : null}
                </div>
                <Button type="button" variant="outline" size="sm" className="mt-4" onClick={onConfigureSocial}>
                  Configurar redes
                </Button>
              </div>
            </section>
          </>
        ) : null}

        {product ? (
          <form onSubmit={removeProduct} className="border-t border-destructive/20 pt-5">
            <input type="hidden" name="storeId" value={store.id} />
            <input type="hidden" name="productId" value={product.id} />
            <Button type="submit" variant="destructive" size="sm"><Trash2 className="size-4" />Eliminar producto</Button>
          </form>
        ) : null}
      </div>
    </EditorDialog>
  );
}
