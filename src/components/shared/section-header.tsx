import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  align?: "left" | "center";
  viewAllHref?: string;
  viewAllLabel?: string;
  /** Right-aligned slot, e.g. carousel arrows. */
  action?: React.ReactNode;
  className?: string;
}

/** Section title with an optional eyebrow, "View all" link, and action slot. */
export function SectionHeader({
  title,
  eyebrow,
  align = "left",
  viewAllHref,
  viewAllLabel = "View all",
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-4",
        align === "center" && "flex-col items-center text-center",
        className,
      )}
    >
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-2xl font-semibold text-foreground md:text-[1.75rem]">
          {title}
        </h2>
      </div>

      {(viewAllHref || action) && (
        <div className="flex items-center gap-3">
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="label-caps group inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-primary"
            >
              {viewAllLabel}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
