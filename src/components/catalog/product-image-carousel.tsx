"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

type CarouselImage = {
  url: string;
  alt_text: string | null;
};

export function ProductImageCarousel({
  images,
  productName,
  href,
  eager = false,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
}: {
  images: CarouselImage[];
  productName: string;
  href?: string;
  eager?: boolean;
  sizes?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];

  function move(delta: number) {
    setActiveIndex((current) => (current + delta + images.length) % images.length);
  }

  return (
    <div className="group/carousel relative aspect-[4/3] overflow-hidden bg-muted">
      {activeImage ? (
        <Image
          key={activeImage.url}
          src={activeImage.url}
          alt={activeImage.alt_text ?? productName}
          fill
          sizes={sizes}
          loading={eager ? "eager" : undefined}
          unoptimized
          className="object-cover transition-transform duration-300 group-hover/carousel:scale-[1.03]"
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/10 via-accent to-secondary text-primary">
          <span className="text-sm">Sin imagen</span>
        </div>
      )}
      {href ? (
        <Link
          href={href}
          aria-label={`Ver ${productName}`}
          className="absolute inset-0 z-10"
        />
      ) : null}
      {images.length > 1 ? (
        <>
          <button
            type="button"
            aria-label="Imagen anterior"
            onClick={() => move(-1)}
            className="absolute left-2 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition-opacity hover:bg-background sm:opacity-0 sm:group-hover/carousel:opacity-100 sm:focus-visible:opacity-100"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Imagen siguiente"
            onClick={() => move(1)}
            className="absolute right-2 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-sm transition-opacity hover:bg-background sm:opacity-0 sm:group-hover/carousel:opacity-100 sm:focus-visible:opacity-100"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
          <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-background/90 px-2 py-1">
            {images.map((image, index) => (
              <button
                key={`${image.url}-${index}`}
                type="button"
                aria-label={`Ver imagen ${index + 1} de ${images.length}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
                className={`size-2 rounded-full transition-colors ${
                  index === activeIndex ? "bg-primary" : "bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
