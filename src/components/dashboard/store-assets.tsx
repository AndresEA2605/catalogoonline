import { ImageUpload } from "@/components/dashboard/image-upload";
import { ImagePlus } from "lucide-react";
import Image from "next/image";

export function StoreAssets({
  storeId,
  logoUrl,
  coverUrl,
}: {
  storeId: string;
  logoUrl: string | null;
  coverUrl: string | null;
}) {
  return (
    <>
      <div className="space-y-4 rounded-2xl border border-border/70 bg-background/70 p-4">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            <Image src={logoUrl} alt="Logo actual" width={56} height={56} unoptimized className="size-14 rounded-xl border border-border/70 object-cover" />
          ) : (
            <span className="flex size-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ImagePlus className="size-5" aria-hidden="true" />
            </span>
          )}
          <div>
            <p className="text-sm font-semibold">Logo de tienda</p>
            <p className="text-xs text-muted-foreground">Identifica tu marca</p>
          </div>
        </div>
        <ImageUpload storeId={storeId} kind="logo" />
      </div>
      <div className="space-y-4 rounded-2xl border border-border/70 bg-background/70 p-4">
        {coverUrl ? (
          <Image src={coverUrl} alt="Portada actual" width={640} height={280} unoptimized className="aspect-[16/7] w-full rounded-xl border border-border/70 object-cover" />
        ) : (
          <div className="flex aspect-[16/7] w-full items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 via-accent to-secondary text-primary">
            <ImagePlus className="size-6" aria-hidden="true" />
          </div>
        )}
        <div>
          <p className="text-sm font-semibold">Portada</p>
          <p className="text-xs text-muted-foreground">Una imagen panorámica para tu catálogo</p>
        </div>
        <ImageUpload storeId={storeId} kind="cover" />
      </div>
    </>
  );
}
