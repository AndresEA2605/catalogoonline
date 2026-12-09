import type { CSSProperties } from "react";
import type { Store } from "@/types";

export const STORE_FONTS = {
  sans: "var(--font-geist-sans), Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  rounded: "'Trebuchet MS', Arial, sans-serif",
  mono: "'Courier New', monospace",
} as const;

export type StoreFont = keyof typeof STORE_FONTS;
export type StoreDesign = Pick<
  Store,
  | "cover_position_x"
  | "cover_position_y"
  | "background_color"
  | "surface_color"
  | "body_color"
  | "heading_color"
  | "subtitle_color"
  | "muted_color"
  | "muted_text_color"
  | "primary_color"
  | "primary_text_color"
  | "accent_color"
  | "border_color"
  | "heading_font"
  | "subtitle_font"
>;

export const STORE_PALETTE_KEYS = [
  "background_color",
  "surface_color",
  "body_color",
  "heading_color",
  "subtitle_color",
  "muted_color",
  "muted_text_color",
  "primary_color",
  "primary_text_color",
  "accent_color",
  "border_color",
] as const;

export type StoreColorPalette = {
  [Key in (typeof STORE_PALETTE_KEYS)[number]]: NonNullable<StoreDesign[Key]>;
};

export interface StoreColorPreset {
  id: string;
  name: string;
  description: string;
  palette: StoreColorPalette;
}

export const STORE_COLOR_PRESETS: StoreColorPreset[] = [
  {
    id: "azul-electrico",
    name: "Azul eléctrico",
    description: "Limpio, moderno y confiable",
    palette: {
      background_color: "#f5f7fc",
      surface_color: "#ffffff",
      body_color: "#1f2937",
      heading_color: "#111827",
      subtitle_color: "#5b6473",
      muted_color: "#f1f4fa",
      muted_text_color: "#606d80",
      primary_color: "#2563eb",
      primary_text_color: "#ffffff",
      accent_color: "#dbeafe",
      border_color: "#dee5f0",
    },
  },
  {
    id: "violeta-vibrante",
    name: "Violeta vibrante",
    description: "Creativo, expresivo y actual",
    palette: {
      background_color: "#f8f5ff",
      surface_color: "#ffffff",
      body_color: "#2d2440",
      heading_color: "#4c1d95",
      subtitle_color: "#6d6182",
      muted_color: "#f0eafe",
      muted_text_color: "#766a8f",
      primary_color: "#7c3aed",
      primary_text_color: "#ffffff",
      accent_color: "#ede9fe",
      border_color: "#ded5f0",
    },
  },
  {
    id: "cielo-y-limon",
    name: "Cielo y limón",
    description: "Fresco, optimista y luminoso",
    palette: {
      background_color: "#f1fafd",
      surface_color: "#ffffff",
      body_color: "#243746",
      heading_color: "#075985",
      subtitle_color: "#577383",
      muted_color: "#e6f5fa",
      muted_text_color: "#557184",
      primary_color: "#f4c84a",
      primary_text_color: "#332600",
      accent_color: "#d7f2fa",
      border_color: "#cae4ec",
    },
  },
  {
    id: "menta-y-durazno",
    name: "Menta y durazno",
    description: "Suave, cálido y artesanal",
    palette: {
      background_color: "#f5faf7",
      surface_color: "#fffcf7",
      body_color: "#263a35",
      heading_color: "#155e63",
      subtitle_color: "#5b726d",
      muted_color: "#eaf4f0",
      muted_text_color: "#5b756f",
      primary_color: "#0f8a83",
      primary_text_color: "#ffffff",
      accent_color: "#fbe1d2",
      border_color: "#d6e6e0",
    },
  },
  {
    id: "verde-natural",
    name: "Verde natural",
    description: "Sereno, orgánico y equilibrado",
    palette: {
      background_color: "#f5faf4",
      surface_color: "#ffffff",
      body_color: "#26352a",
      heading_color: "#1b4332",
      subtitle_color: "#5f7565",
      muted_color: "#eaf3e9",
      muted_text_color: "#617566",
      primary_color: "#2f855a",
      primary_text_color: "#ffffff",
      accent_color: "#d8f3dc",
      border_color: "#d8e7d7",
    },
  },
  {
    id: "rosa-pop",
    name: "Rosa pop",
    description: "Alegre, atrevido y dulce",
    palette: {
      background_color: "#ffedf5",
      surface_color: "#ffffff",
      body_color: "#422b36",
      heading_color: "#9d174d",
      subtitle_color: "#795e6d",
      muted_color: "#fceaf1",
      muted_text_color: "#806979",
      primary_color: "#db2777",
      primary_text_color: "#ffffff",
      accent_color: "#fbcfe8",
      border_color: "#f0d8e3",
    },
  },
  {
    id: "noche-neon",
    name: "Noche neón",
    description: "Oscuro, vibrante y con mucho contraste",
    palette: {
      background_color: "#171426",
      surface_color: "#211b35",
      body_color: "#f4eef9",
      heading_color: "#f0abfc",
      subtitle_color: "#c6b9d7",
      muted_color: "#2c2540",
      muted_text_color: "#c9bce0",
      primary_color: "#a3e635",
      primary_text_color: "#1a2410",
      accent_color: "#4c3370",
      border_color: "#4c4263",
    },
  },
  {
    id: "aqua-splash-nocturno",
    name: "Aqua Splash nocturno",
    description: "Azul petróleo y aqua con acento mostaza",
    palette: {
      background_color: "#0b1e26",
      surface_color: "#102b35",
      body_color: "#e9f4f4",
      heading_color: "#85ced1",
      subtitle_color: "#adc5c7",
      muted_color: "#1b3a43",
      muted_text_color: "#a3c4c6",
      primary_color: "#f2b544",
      primary_text_color: "#1b1b1f",
      accent_color: "#2f5d62",
      border_color: "#34515a",
    },
  },
  {
    id: "azul-profundo",
    name: "Azul profundo",
    description: "Índigo elegante con azul brillante",
    palette: {
      background_color: "#080c1f",
      surface_color: "#111a36",
      body_color: "#edf0ff",
      heading_color: "#c8d1ff",
      subtitle_color: "#b4bcd9",
      muted_color: "#1b2748",
      muted_text_color: "#a4b0d1",
      primary_color: "#4169e1",
      primary_text_color: "#ffffff",
      accent_color: "#4b0082",
      border_color: "#303c62",
    },
  },
  {
    id: "bosque-nocturno",
    name: "Bosque nocturno",
    description: "Verde esmeralda sobre tonos profundos",
    palette: {
      background_color: "#0f1e1a",
      surface_color: "#172a23",
      body_color: "#ecf4ee",
      heading_color: "#9cd6a8",
      subtitle_color: "#b6c7bb",
      muted_color: "#23382e",
      muted_text_color: "#a9bcaf",
      primary_color: "#50c878",
      primary_text_color: "#0e2416",
      accent_color: "#134e5e",
      border_color: "#365346",
    },
  },
  {
    id: "volcan-nocturno",
    name: "Volcán nocturno",
    description: "Rojo volcánico y naranja encendido",
    palette: {
      background_color: "#1f1113",
      surface_color: "#2d191a",
      body_color: "#f8eae5",
      heading_color: "#ffa17d",
      subtitle_color: "#d8b8ac",
      muted_color: "#3d2424",
      muted_text_color: "#d0a89b",
      primary_color: "#ff4500",
      primary_text_color: "#1f0a00",
      accent_color: "#8b0000",
      border_color: "#573332",
    },
  },
  {
    id: "neon-magenta",
    name: "Neón magenta",
    description: "Fucsia eléctrico y cian luminoso",
    palette: {
      background_color: "#0e1020",
      surface_color: "#191c2e",
      body_color: "#eff4f7",
      heading_color: "#ff69b4",
      subtitle_color: "#b8c2d3",
      muted_color: "#252b3f",
      muted_text_color: "#aab7ca",
      primary_color: "#ff0080",
      primary_text_color: "#1a0711",
      accent_color: "#00ced1",
      border_color: "#3b4659",
    },
  },
  {
    id: "cacao-y-mandarina",
    name: "Cacao y mandarina",
    description: "Acogedor, delicioso y energético",
    palette: {
      background_color: "#fff8f1",
      surface_color: "#ffffff",
      body_color: "#382b22",
      heading_color: "#5b321f",
      subtitle_color: "#806759",
      muted_color: "#f7ede3",
      muted_text_color: "#806a5b",
      primary_color: "#e86a33",
      primary_text_color: "#241008",
      accent_color: "#ffd6b3",
      border_color: "#ebd9c8",
    },
  },
];

export const DEFAULT_STORE_PALETTE: StoreColorPalette = {
  background_color: "#f8fafc",
  surface_color: "#ffffff",
  body_color: "#1f2937",
  heading_color: "#1f2937",
  subtitle_color: "#475569",
  muted_color: "#f1f5f9",
  muted_text_color: "#64748b",
  primary_color: "#15803d",
  primary_text_color: "#ffffff",
  accent_color: "#dcfce7",
  border_color: "#e2e8f0",
};

export const DEFAULT_STORE_DESIGN: StoreDesign = {
  cover_position_x: 50,
  cover_position_y: 50,
  ...DEFAULT_STORE_PALETTE,
  heading_font: "sans",
  subtitle_font: "sans",
};

export function getStoreDesign(store: Store): StoreDesign {
  return {
    cover_position_x: store.cover_position_x ?? DEFAULT_STORE_DESIGN.cover_position_x,
    cover_position_y: store.cover_position_y ?? DEFAULT_STORE_DESIGN.cover_position_y,
    background_color: store.background_color ?? DEFAULT_STORE_PALETTE.background_color,
    surface_color: store.surface_color ?? DEFAULT_STORE_PALETTE.surface_color,
    body_color: store.body_color ?? DEFAULT_STORE_PALETTE.body_color,
    heading_color: store.heading_color ?? DEFAULT_STORE_PALETTE.heading_color,
    subtitle_color: store.subtitle_color ?? DEFAULT_STORE_PALETTE.subtitle_color,
    muted_color: store.muted_color ?? DEFAULT_STORE_PALETTE.muted_color,
    muted_text_color: store.muted_text_color ?? DEFAULT_STORE_PALETTE.muted_text_color,
    primary_color: store.primary_color ?? DEFAULT_STORE_PALETTE.primary_color,
    primary_text_color: store.primary_text_color ?? DEFAULT_STORE_PALETTE.primary_text_color,
    accent_color: store.accent_color ?? DEFAULT_STORE_PALETTE.accent_color,
    border_color: store.border_color ?? DEFAULT_STORE_PALETTE.border_color,
    heading_font: store.heading_font ?? DEFAULT_STORE_DESIGN.heading_font,
    subtitle_font: store.subtitle_font ?? DEFAULT_STORE_DESIGN.subtitle_font,
  };
}

function getColorScheme(hexColor: string): CSSProperties["colorScheme"] {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hexColor);
  if (!match) return "light";

  const hex = match[1];
  const channels = hex.length === 3
    ? hex.split("").map((channel) => Number.parseInt(channel + channel, 16))
    : [0, 2, 4].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
  const [red, green, blue] = channels.map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;

  return luminance < 0.45 ? "dark" : "light";
}

export function getStoreThemeStyle(design: StoreDesign): CSSProperties {
  return {
    "--background": design.background_color ?? DEFAULT_STORE_PALETTE.background_color,
    "--foreground": design.body_color ?? DEFAULT_STORE_PALETTE.body_color,
    "--card": design.surface_color ?? DEFAULT_STORE_PALETTE.surface_color,
    "--card-foreground": design.body_color ?? DEFAULT_STORE_PALETTE.body_color,
    "--popover": design.surface_color ?? DEFAULT_STORE_PALETTE.surface_color,
    "--popover-foreground": design.body_color ?? DEFAULT_STORE_PALETTE.body_color,
    "--muted": design.muted_color ?? DEFAULT_STORE_PALETTE.muted_color,
    "--muted-foreground": design.muted_text_color ?? DEFAULT_STORE_PALETTE.muted_text_color,
    "--primary": design.primary_color ?? DEFAULT_STORE_PALETTE.primary_color,
    "--primary-foreground": design.primary_text_color ?? DEFAULT_STORE_PALETTE.primary_text_color,
    "--secondary": design.muted_color ?? DEFAULT_STORE_PALETTE.muted_color,
    "--secondary-foreground": design.body_color ?? DEFAULT_STORE_PALETTE.body_color,
    "--accent": design.accent_color ?? DEFAULT_STORE_PALETTE.accent_color,
    "--accent-foreground": design.body_color ?? DEFAULT_STORE_PALETTE.body_color,
    "--border": design.border_color ?? DEFAULT_STORE_PALETTE.border_color,
    "--input": design.border_color ?? DEFAULT_STORE_PALETTE.border_color,
    "--ring": design.primary_color ?? DEFAULT_STORE_PALETTE.primary_color,
    colorScheme: getColorScheme(design.background_color ?? DEFAULT_STORE_PALETTE.background_color),
  } as CSSProperties;
}
