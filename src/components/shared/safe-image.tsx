"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SafeImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  alt: string;
  /** Classes for the outer wrapper (aspect ratio, rounding, etc.). */
  wrapperClassName?: string;
  fit?: "cover" | "contain";
}

/**
 * Product/banner images come from arbitrary admin-managed hosts, so we use a
 * plain <img> (no next/image host allow-list) and fall back to a placeholder
 * when the URL is missing or fails to load.
 */
export function SafeImage({
  src,
  alt,
  className,
  wrapperClassName,
  fit = "cover",
  ...props
}: SafeImageProps) {
  const [errored, setErrored] = useState(false);
  const canShow = Boolean(src) && !errored;

  return (
    <div className={cn("relative overflow-hidden bg-muted", wrapperClassName)}>
      {canShow ? (
        // eslint-disable-next-line @next/next/no-img-element -- external hosts; see SafeImage doc
        <img
          src={src as string}
          alt={alt}
          loading="lazy"
          onError={() => setErrored(true)}
          className={cn(
            "h-full w-full",
            fit === "cover" ? "object-cover" : "object-contain",
            className,
          )}
          {...props}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-secondary text-muted-foreground">
          <ImageOff className="size-8 opacity-40" aria-hidden />
          <span className="sr-only">{alt}</span>
        </div>
      )}
    </div>
  );
}
