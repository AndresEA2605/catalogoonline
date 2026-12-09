"use client";

import { useState, type FormEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { useMutationFeedback } from "@/components/feedback/mutation-feedback";
import {
  DEFAULT_STORE_DESIGN,
  STORE_COLOR_PRESETS,
  STORE_PALETTE_KEYS,
  type StoreDesign,
  type StoreFont,
} from "@/modules/stores/design";
import { updateStoreDesign } from "@/modules/stores/actions";
import type { Store } from "@/types";
import { ImageUpload } from "@/components/dashboard/image-upload";

const FONT_OPTIONS: Array<{ value: StoreFont; label: string }> = [
  { value: "sans", label: "Moderna" },
  { value: "serif", label: "Serif" },
  { value: "rounded", label: "Redondeada" },
  { value: "mono", label: "Monoespaciada" },
];

function ColorField({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value: string | null;
  fallback: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border/70 bg-background px-3 text-sm">
      <span>{label}</span>
      <input
        type="color"
        value={value ?? fallback}
        onChange={(event) => onChange(event.currentTarget.value)}
        aria-label={label}
        className="size-8 cursor-pointer rounded-md border-0 bg-transparent p-0"
      />
    </label>
  );
}

function FontField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: StoreFont;
  onChange: (value: StoreFont) => void;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <select
        value={value}
        onChange={(event) => {
          const option = FONT_OPTIONS.find((item) => item.value === event.currentTarget.value);
          if (option) onChange(option.value);
        }}
        className="h-11 rounded-xl border border-input bg-background px-3 text-sm"
      >
        {FONT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

export function StoreDesignPanel({
  store,
  initialDesign,
  onClose,
  onPreviewChange,
  onSaved,
}: {
  store: Store;
  initialDesign: StoreDesign;
  onClose: () => void;
  onPreviewChange: (design: StoreDesign) => void;
  onSaved: () => void;
}) {
  const [design, setDesign] = useState(initialDesign);
  const [busy, setBusy] = useState(false);
  const [draggingCover, setDraggingCover] = useState(false);
  const { notify } = useMutationFeedback();
  const activePresetId = STORE_COLOR_PRESETS.find((preset) =>
    STORE_PALETTE_KEYS.every((key) => design[key] === preset.palette[key]),
  )?.id;

  function applyDesign(next: StoreDesign) {
    setDesign(next);
    onPreviewChange(next);
  }

  function updateDesign<K extends keyof StoreDesign>(key: K, value: StoreDesign[K]) {
    applyDesign({ ...design, [key]: value });
  }

  function resetDesign() {
    applyDesign(DEFAULT_STORE_DESIGN);
  }

  function setCoverPosition(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - bounds.left) / bounds.width) * 100);
    const y = Math.round(((event.clientY - bounds.top) / bounds.height) * 100);
    applyDesign({
      ...design,
      cover_position_x: Math.max(0, Math.min(100, x)),
      cover_position_y: Math.max(0, Math.min(100, y)),
    });
  }

  function startCoverDrag(event: PointerEvent<HTMLDivElement>) {
    if (!store.cover_url || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingCover(true);
    setCoverPosition(event);
  }

  function moveCover(event: PointerEvent<HTMLDivElement>) {
    if (draggingCover) setCoverPosition(event);
  }

  async function saveDesign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const formData = new FormData();
    formData.set("storeId", store.id);
    formData.set("coverPositionX", String(design.cover_position_x));
    formData.set("coverPositionY", String(design.cover_position_y));
    formData.set("backgroundColor", design.background_color ?? "");
    formData.set("surfaceColor", design.surface_color ?? "");
    formData.set("bodyColor", design.body_color ?? "");
    formData.set("headingColor", design.heading_color ?? "");
    formData.set("subtitleColor", design.subtitle_color ?? "");
    formData.set("mutedColor", design.muted_color ?? "");
    formData.set("mutedTextColor", design.muted_text_color ?? "");
    formData.set("primaryColor", design.primary_color ?? "");
    formData.set("primaryTextColor", design.primary_text_color ?? "");
    formData.set("accentColor", design.accent_color ?? "");
    formData.set("borderColor", design.border_color ?? "");
    formData.set("headingFont", design.heading_font);
    formData.set("subtitleFont", design.subtitle_font);

    try {
      await updateStoreDesign(formData);
      notify("success", "Diseño del catálogo guardado.");
      onSaved();
    } catch (error) {
      notify("error", error instanceof Error ? error.message : "No se pudo guardar el diseño.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={saveDesign} className="space-y-5">
        <input type="hidden" name="storeId" value={store.id} />

        <section className="space-y-3">
          <div>
            <h3 className="font-semibold">Paletas de color</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Elige una combinación y luego ajusta cualquier color a tu gusto. Solo se guarda al pulsar «Guardar diseño».
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {STORE_COLOR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                aria-pressed={activePresetId === preset.id}
                onClick={() => applyDesign({ ...design, ...preset.palette })}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  activePresetId === preset.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border/70 bg-background hover:border-primary/50"
                }`}
              >
                <span className="mb-2 flex h-6 overflow-hidden rounded-md border border-black/10">
                  {[preset.palette.background_color, preset.palette.surface_color, preset.palette.primary_color, preset.palette.accent_color].map((color, index) => (
                    <span
                      key={`${preset.id}-${index}`}
                      className="flex-1"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                  ))}
                </span>
                <span className="block text-sm font-medium">{preset.name}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{preset.description}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Paletas inspiradas en combinaciones de{" "}
            <a
              href="https://coloratrix.com/es/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Coloratrix
            </a>{" "}
            y{" "}
            <a
              href="https://www.renderforest.com/es/blog/website-color-schemes"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Renderforest
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <div>
            <h3 className="font-semibold">Posición de la portada</h3>
            <p className="mt-1 text-sm text-muted-foreground">Arrastra sobre la imagen para encuadrarla; también puedes usar los controles.</p>
          </div>
          {store.cover_url ? (
            <div
              onPointerDown={startCoverDrag}
              onPointerMove={moveCover}
              onPointerUp={() => setDraggingCover(false)}
              onPointerCancel={() => setDraggingCover(false)}
              className={`relative aspect-[16/7] overflow-hidden rounded-xl border border-border bg-muted touch-none ${draggingCover ? "cursor-grabbing" : "cursor-crosshair"}`}
              style={{
                backgroundImage: `url("${store.cover_url}")`,
                backgroundPosition: `${design.cover_position_x}% ${design.cover_position_y}%`,
                backgroundSize: "cover",
              }}
              aria-label="Arrastra para ajustar la posición de la portada"
            >
              <span className="absolute inset-0 bg-black/10" aria-hidden="true" />
              <span
                className="absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-primary/70 shadow-lg"
                style={{ left: `${design.cover_position_x}%`, top: `${design.cover_position_y}%` }}
                aria-hidden="true"
              />
              <span className="absolute bottom-2 left-2 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
                Arrastra para encuadrar
              </span>
            </div>
          ) : (
            <div className="flex aspect-[16/7] items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 px-4 text-center text-sm text-muted-foreground">
              Sube una portada para ver y ajustar su encuadre aquí.
            </div>
          )}
          <label className="grid gap-2 text-sm">
            Horizontal <span className="text-muted-foreground">{design.cover_position_x}%</span>
            <input
              type="range"
              min="0"
              max="100"
              value={design.cover_position_x}
              onChange={(event) => updateDesign("cover_position_x", Number(event.currentTarget.value))}
              aria-label="Posición horizontal de la portada"
              className="w-full accent-primary"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Vertical <span className="text-muted-foreground">{design.cover_position_y}%</span>
            <input
              type="range"
              min="0"
              max="100"
              value={design.cover_position_y}
              onChange={(event) => updateDesign("cover_position_y", Number(event.currentTarget.value))}
              aria-label="Posición vertical de la portada"
              className="w-full accent-primary"
            />
          </label>
            <div className="border-t border-border/70 pt-3">
              <p className="mb-3 text-sm font-medium">Subir o cambiar portada</p>
              <ImageUpload storeId={store.id} kind="cover" />
            </div>
        </section>

        <section className="space-y-3 border-t border-border/70 pt-5">
          <div>
            <h3 className="font-semibold">Fondo</h3>
            <p className="mt-1 text-sm text-muted-foreground">Elige un color para el fondo del catálogo.</p>
          </div>
          <ColorField
            label="Color de fondo"
            value={design.background_color}
            fallback="#f8fafc"
            onChange={(value) => updateDesign("background_color", value)}
          />
          <ColorField
            label="Fondo de tarjetas y paneles"
            value={design.surface_color}
            fallback="#ffffff"
            onChange={(value) => updateDesign("surface_color", value)}
          />
          <ColorField
            label="Bordes"
            value={design.border_color}
            fallback="#e2e8f0"
            onChange={(value) => updateDesign("border_color", value)}
          />
        </section>

        <section className="space-y-3 border-t border-border/70 pt-5">
          <div>
            <h3 className="font-semibold">Títulos</h3>
            <p className="mt-1 text-sm text-muted-foreground">Nombre de la tienda y títulos de las secciones y los productos.</p>
          </div>
          <FontField
            label="Tipografía de títulos"
            value={design.heading_font}
            onChange={(value) => updateDesign("heading_font", value)}
          />
          <ColorField
            label="Color de títulos"
            value={design.heading_color}
            fallback="#1f2937"
            onChange={(value) => updateDesign("heading_color", value)}
          />
        </section>

        <section className="space-y-3 border-t border-border/70 pt-5">
          <div>
            <h3 className="font-semibold">Subtítulos y descripciones</h3>
            <p className="mt-1 text-sm text-muted-foreground">Descripciones del negocio y de los productos, precios y otros textos secundarios.</p>
          </div>
          <FontField
            label="Tipografía de subtítulos"
            value={design.subtitle_font}
            onChange={(value) => updateDesign("subtitle_font", value)}
          />
          <ColorField
            label="Color de subtítulos"
            value={design.subtitle_color}
            fallback="#64748b"
            onChange={(value) => updateDesign("subtitle_color", value)}
          />
          <ColorField
            label="Color del texto general"
            value={design.body_color}
            fallback="#1f2937"
            onChange={(value) => updateDesign("body_color", value)}
          />
        </section>

        <section className="space-y-3 border-t border-border/70 pt-5">
          <div>
            <h3 className="font-semibold">Botones y elementos destacados</h3>
            <p className="mt-1 text-sm text-muted-foreground">Personaliza botones, categorías activas, enlaces y zonas secundarias.</p>
          </div>
          <ColorField
            label="Color principal"
            value={design.primary_color}
            fallback="#15803d"
            onChange={(value) => updateDesign("primary_color", value)}
          />
          <ColorField
            label="Texto sobre el color principal"
            value={design.primary_text_color}
            fallback="#ffffff"
            onChange={(value) => updateDesign("primary_text_color", value)}
          />
          <ColorField
            label="Color de acento"
            value={design.accent_color}
            fallback="#dcfce7"
            onChange={(value) => updateDesign("accent_color", value)}
          />
          <ColorField
            label="Fondo secundario"
            value={design.muted_color}
            fallback="#f1f5f9"
            onChange={(value) => updateDesign("muted_color", value)}
          />
          <ColorField
            label="Texto secundario"
            value={design.muted_text_color}
            fallback="#64748b"
            onChange={(value) => updateDesign("muted_text_color", value)}
          />
        </section>

        <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-5 sm:flex-row sm:justify-between">
          <Button type="button" variant="ghost" onClick={resetDesign} disabled={busy}>
            Restablecer
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cerrar</Button>
            <Button type="submit" disabled={busy}>{busy ? "Guardando..." : "Guardar diseño"}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
