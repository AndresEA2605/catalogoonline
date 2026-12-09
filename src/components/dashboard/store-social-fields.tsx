import { Phone } from "lucide-react";
import { InstagramGlyph } from "@/components/catalog/instagram-glyph";
import { Input } from "@/components/ui/input";
import type { Store } from "@/types";

export function StoreSocialFields({
  store,
}: {
  store: Pick<Store, "instagram_username" | "whatsapp_number">;
}) {
  return (
    <fieldset className="grid gap-3 border-t border-border/70 pt-4 sm:col-span-2 sm:grid-cols-2">
      <legend className="pb-1 text-sm font-semibold sm:col-span-2">Canales de compra</legend>
      <label className="grid gap-1.5 text-sm font-medium">
        <span className="inline-flex items-center gap-2">
          <InstagramGlyph className="size-4 text-pink-600" />
          Instagram
        </span>
        <Input
          name="instagramUsername"
          defaultValue={store.instagram_username ?? ""}
          placeholder="@tu_tienda"
          autoComplete="username"
        />
        <span className="text-xs font-normal text-muted-foreground">Escribe tu nombre de usuario; aparecerá en las fichas de tus productos.</span>
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        <span className="inline-flex items-center gap-2">
          <Phone className="size-4 text-emerald-600" aria-hidden="true" />
          WhatsApp
        </span>
        <Input
          name="whatsappNumber"
          type="tel"
          defaultValue={store.whatsapp_number ? `+${store.whatsapp_number}` : ""}
          placeholder="+57 300 123 4567"
          autoComplete="tel"
          inputMode="tel"
        />
        <span className="text-xs font-normal text-muted-foreground">Incluye el código de país; se generará el enlace por producto.</span>
      </label>
    </fieldset>
  );
}
