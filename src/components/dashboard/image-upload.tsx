"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadImageFiles } from "@/modules/media/client-upload";
import { Button } from "@/components/ui/button";
import { useMutationFeedback } from "@/components/feedback/mutation-feedback";
import { ImageDropzone } from "@/components/dashboard/image-dropzone";
import { MAX_PRODUCT_IMAGES } from "@/modules/catalog/constants";

interface ImageUploadProps {
  storeId: string;
  kind: "logo" | "cover" | "product";
  productId?: string;
  multiple?: boolean;
  maxFiles?: number;
  disabled?: boolean;
  onFilesSelected?: (files: File[]) => void;
  onUploadComplete?: () => void;
}

export function ImageUpload({
  storeId,
  kind,
  productId,
  multiple = false,
  maxFiles,
  disabled = false,
  onFilesSelected,
  onUploadComplete,
}: ImageUploadProps) {
  const router = useRouter();
  const { notify } = useMutationFeedback();
  const [busy, setBusy] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  async function upload(files: File[]) {
    if (!files.length) {
      notify("error", "Selecciona al menos una imagen.");
      return;
    }
    setBusy(true);
    try {
      await uploadImageFiles({ storeId, kind, productId, files });
      notify("success", files.length === 1 ? "Imagen subida correctamente." : `${files.length} imágenes subidas correctamente.`);
      setSelectedFiles([]);
      onFilesSelected?.([]);
      onUploadComplete?.();
    } catch (error) {
      notify(
        "error",
        error instanceof Error ? error.message : "No se pudo subir la imagen."
      );
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  const fileLimit = Math.max(0, maxFiles ?? (multiple ? MAX_PRODUCT_IMAGES : 1));

  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <ImageDropzone
        label={kind === "product" ? "Añadir fotos" : kind === "logo" ? "Elegir logo" : "Elegir portada"}
        hint="Arrastra y suelta para subir al instante, o haz clic para elegir."
        multiple={multiple}
        maxFiles={multiple ? fileLimit : Math.min(fileLimit, 1)}
        disabled={busy || disabled || fileLimit === 0}
        onFilesSelected={(files) => {
          setSelectedFiles(files);
          onFilesSelected?.(files);
        }}
        onFilesDropped={(files) => void upload(files)}
      />
      <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => void upload(selectedFiles)} disabled={busy || disabled || !selectedFiles.length}>
        {busy ? "Subiendo..." : `Subir ${selectedFiles.length || "imagen"}`}
      </Button>
    </div>
  );
}
