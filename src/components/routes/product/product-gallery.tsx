"use client";

import { useState } from "react";
import { Play, ZoomIn } from "lucide-react";
import { SafeImage } from "@/components/shared/safe-image";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const gallery = images.length > 0 ? images : [""];
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      <div className="flex gap-3 lg:flex-col">
        {gallery.map((src, index) => (
          <button
            key={`${index}-${src}`}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`View image ${index + 1}`}
            aria-current={active === index}
            className={cn(
              "size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-secondary transition lg:size-[4.5rem]",
              active === index
                ? "border-primary"
                : "border-border hover:border-primary/40",
            )}
          >
            <SafeImage
              src={src}
              alt={`${name} thumbnail ${index + 1}`}
              fit="contain"
              wrapperClassName="h-full w-full bg-secondary p-1"
            />
          </button>
        ))}

        <a
          href="#"
          className="group mt-1 hidden items-center gap-2 lg:flex"
          aria-label="Watch product video"
        >
          <span className="grid size-9 place-items-center rounded-full border border-border text-foreground transition-colors group-hover:border-primary group-hover:text-primary">
            <Play className="size-3.5 fill-current" />
          </span>
          <span className="label-caps text-muted-foreground">Watch video</span>
        </a>
      </div>

      <div className="flex-1">
        <div className="relative">
          <SafeImage
            src={gallery[active]}
            alt={name}
            fit="contain"
            wrapperClassName="aspect-square w-full rounded-2xl border border-border bg-secondary p-4"
            className={cn(
              "cursor-zoom-in transition-transform duration-300",
              zoomed && "scale-150 cursor-zoom-out",
            )}
            onClick={() => setZoomed((z) => !z)}
          />
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur transition-colors hover:border-primary hover:text-primary"
          >
            <ZoomIn className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
