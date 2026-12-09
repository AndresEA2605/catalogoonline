"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadImageFiles } from "@/modules/media/client-upload";
import { Button } from "@/components/ui/button";

interface ImageUploadProps {
  storeId: string;
  kind: "logo" | "cover" | "product";
  productId?: string;
  multiple?: boolean;
  disabled?: boolean;
  onFilesSelected?: (files: File[]) => void;
  onUploadComplete?: () => void;
}

export function ImageUpload({
  storeId,
  kind,
  productId,
  multiple = false,
  disabled = false,
  onFilesSelected,
  onUploadComplete,
}: ImageUploadProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function upload(formData: FormData) {
    const files = formData
      .getAll("image")
      .filter((file): file is File => file instanceof File && file.size > 0);
    if (!files.length) {
      setMessage("Selecciona una imagen.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await uploadImageFiles({ storeId, kind, productId, files });
      setMessage(files.length === 1 ? "Imagen subida correctamente." : `${files.length} imágenes subidas correctamente.`);
      onUploadComplete?.();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo subir la imagen.");
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  return (
    <form action={upload} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <label className="grid min-w-0 gap-2 text-xs font-medium text-muted-foreground">
        {kind === "product" ? "Añadir fotos" : kind === "logo" ? "Elegir logo" : "Elegir portada"}
        <input
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={multiple}
          required
          disabled={busy || disabled}
          onChange={(event) => onFilesSelected?.(Array.from(event.currentTarget.files ?? []))}
          className="block min-h-11 w-full min-w-0 cursor-pointer rounded-xl border border-dashed border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary hover:border-primary/40"
        />
      </label>
      <Button type="submit" variant="outline" className="w-full sm:w-auto" disabled={busy || disabled}>
        {busy ? "Subiendo..." : "Subir imagen"}
      </Button>
      {message ? <p role="status" className="text-xs leading-5 text-muted-foreground sm:col-span-2">{message}</p> : null}
    </form>
  );
}
