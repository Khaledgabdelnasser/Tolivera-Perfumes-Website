"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/**
 * Luxury product gallery: a large main image with a cursor-following magnifier
 * zoom on hover, a soft crossfade between images, a thumbnail strip, and a
 * fullscreen lightbox. All native — transforms + opacity, no animation library.
 */
export function ProductGallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const list = images?.filter(Boolean) ?? [];
  const [active, setActive] = useState(0);
  const hasMany = list.length > 1;

  const go = (dir: 1 | -1) =>
    setActive((i) => (i + dir + list.length) % list.length);

  return (
    <div className="lg:sticky lg:top-24 lg:self-start">
      <Dialog>
        <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-secondary ring-1 ring-border/50">
          {list.length > 0 ? (
            list.map((img, i) => (
              <ZoomImage
                key={img}
                src={img}
                alt={i === active ? name : ""}
                active={i === active}
                priority={i === 0}
              />
            ))
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="font-display text-6xl text-muted-foreground/50">
                T
              </span>
            </div>
          )}

          {hasMany && (
            <>
              <GalleryArrow side="left" onClick={() => go(-1)} />
              <GalleryArrow side="right" onClick={() => go(1)} />
            </>
          )}

          {list.length > 0 && (
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="View fullscreen"
                className="absolute right-3 top-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm ring-1 ring-border/60 backdrop-blur transition hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:opacity-0 sm:group-hover:opacity-100"
              >
                <Expand className="size-4" />
              </button>
            </DialogTrigger>
          )}
        </div>

        {hasMany && (
          <div className="mt-3 flex gap-3 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
            {list.map((img, i) => (
              <button
                key={img}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`View image ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl border-2 transition sm:w-24",
                  i === active
                    ? "border-primary"
                    : "border-transparent ring-1 ring-border/60 hover:border-border"
                )}
              >
                <Image src={img} alt="" fill sizes="96px" className="object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Fullscreen lightbox */}
        <DialogContent
          aria-describedby={undefined}
          showCloseButton={false}
          className="max-w-[calc(100%-1.5rem)] gap-0 overflow-hidden border-0 bg-transparent p-0 shadow-none sm:max-w-4xl"
        >
          <DialogTitle className="sr-only">{name} — image gallery</DialogTitle>
          <div className="group relative aspect-square w-full overflow-hidden rounded-3xl bg-secondary">
            {list[active] && (
              <Image
                src={list[active]}
                alt={name}
                fill
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-contain"
              />
            )}
            {hasMany && (
              <>
                <GalleryArrow side="left" onClick={() => go(-1)} />
                <GalleryArrow side="right" onClick={() => go(1)} />
              </>
            )}
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="Close fullscreen"
                className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full bg-card/90 text-foreground shadow ring-1 ring-border/60 backdrop-blur transition hover:bg-card"
              >
                <X className="size-5" />
              </button>
            </DialogTrigger>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Single stacked image with a cursor-following magnifier zoom on hover. */
function ZoomImage({
  src,
  alt,
  active,
  priority,
}: {
  src: string;
  alt: string;
  active: boolean;
  priority: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.transformOrigin = `${x}% ${y}%`;
  };

  const reset = () => {
    if (ref.current) ref.current.style.transformOrigin = "center";
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={cn(
        "absolute inset-0 cursor-zoom-in transition-[opacity,transform] duration-500 ease-out hover:scale-[1.8] hover:duration-300 motion-reduce:hover:scale-100",
        active ? "z-[1] opacity-100" : "pointer-events-none z-0 opacity-0"
      )}
      aria-hidden={!active}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover"
      />
    </div>
  );
}

function GalleryArrow({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: () => void;
}) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous image" : "Next image"}
      className={cn(
        "absolute top-1/2 z-[2] flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm ring-1 ring-border/60 backdrop-blur transition hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:opacity-0 sm:group-hover:opacity-100",
        side === "left" ? "left-3" : "right-3"
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}
