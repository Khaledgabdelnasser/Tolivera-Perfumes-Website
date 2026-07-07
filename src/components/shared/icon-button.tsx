import { cn } from "@/lib/utils";

/** Shared visual for round icon controls — reuse on <Link> for navigation icons. */
export const iconButtonClass = cn(
  "relative inline-flex size-10 items-center justify-center rounded-full text-foreground",
  "transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
);

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible label (icon-only control). */
  label: string;
  /** Optional count badge (e.g. cart items). Hidden when 0. */
  badge?: number;
}

export function IconButton({
  label,
  badge,
  className,
  children,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(iconButtonClass, className)}
      {...props}
    >
      {children}
      {badge != null && badge > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-primary px-1 text-[0.62rem] font-semibold text-primary-foreground">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </button>
  );
}
