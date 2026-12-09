"use client";

import { useState } from "react";
import { ImagePlus, Upload } from "lucide-react";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export function ImageDropzone({
  label,
  hint,
  multiple = false,
  maxFiles = 1,
  disabled = false,
  onFilesSelected,
  onFilesDropped,
}: {
  label: string;
  hint: string;
  multiple?: boolean;
  maxFiles?: number;
  disabled?: boolean;
  onFilesSelected: (files: File[]) => void;
  onFilesDropped?: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function receiveFiles(files: FileList | File[], source: "picker" | "drop") {
    const selected = Array.from(files).filter((file) => ACCEPTED_IMAGE_TYPES.includes(file.type));
    if (!selected.length) {
      setErrorMessage("Usa imágenes JPEG, PNG, WebP o AVIF.");
      return;
    }
    if (selected.length > maxFiles) {
      setErrorMessage(`Puedes seleccionar hasta ${maxFiles} ${maxFiles === 1 ? "imagen" : "imágenes"}.`);
      return;
    }

    setErrorMessage("");
    onFilesSelected(selected);
    if (source === "drop") onFilesDropped?.(selected);
  }

  return (
    <div className="space-y-2">
      <label
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          const nextTarget = event.relatedTarget;
          if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled && maxFiles > 0) receiveFiles(event.dataTransfer.files, "drop");
        }}
        className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-4 py-4 text-center transition-colors focus-within:ring-2 focus-within:ring-ring/40 ${
          disabled
            ? "cursor-not-allowed border-border/60 bg-muted/20 text-muted-foreground/70"
            : dragging
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-muted/20 text-muted-foreground hover:border-primary/50 hover:bg-primary/5"
        }`}
      >
        <input
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple={multiple && maxFiles > 1}
          disabled={disabled || maxFiles < 1}
          onChange={(event) => {
            receiveFiles(event.currentTarget.files ?? [], "picker");
            event.currentTarget.value = "";
          }}
          className="sr-only"
        />
        {dragging ? <Upload className="size-5" aria-hidden="true" /> : <ImagePlus className="size-5" aria-hidden="true" />}
        <span className="text-sm font-semibold">{dragging ? "Suelta las imágenes aquí" : label}</span>
        <span className="text-xs">{disabled || maxFiles < 1 ? "Ya alcanzaste el límite de imágenes." : hint}</span>
      </label>
      {errorMessage ? <p role="alert" className="text-xs text-destructive">{errorMessage}</p> : null}
    </div>
  );
}
