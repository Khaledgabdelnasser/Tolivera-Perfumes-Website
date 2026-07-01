import { cn } from "@/lib/utils";
import Link from "next/link";

export function SocialIcon({
  href,
  label,
  children,
  className,
}: {
  href: string;
  label: string;
  children: React.ReactNode; // icon svg
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full",
        "border border-border bg-background hover:bg-muted transition",
        className
      )}
    >
      {children}
    </Link>
  );
}
