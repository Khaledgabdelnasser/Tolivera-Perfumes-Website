import { cn } from "@/lib/utils";

/**
 * Consistent page heading: brass-dot eyebrow + display title + optional
 * subtitle. Ties secondary pages (cart, wishlist, contact, account) to the
 * homepage's section-header language.
 */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div className={cn(centered && "text-center", className)}>
      {eyebrow && (
        <p
          className={cn(
            "flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground",
            centered && "justify-center"
          )}
        >
          <span className="size-1.5 rounded-full bg-accent" />
          {eyebrow}
        </p>
      )}
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h1>
      {subtitle && (
        <p
          className={cn(
            "mt-3 max-w-xl text-muted-foreground",
            centered && "mx-auto"
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
