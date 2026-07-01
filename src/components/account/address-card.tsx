import { Building2, Home, MapPin, Pencil, Star, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Address } from "@/lib/types";

function NicknameIcon({
  label,
  className,
}: {
  label?: string | null;
  className?: string;
}) {
  const l = (label ?? "").toLowerCase();
  if (l.includes("home")) return <Home className={className} />;
  if (l.includes("work") || l.includes("office"))
    return <Building2 className={className} />;
  return <MapPin className={className} />;
}

/**
 * Modern address card — circular nickname icon, dark "Default" tab, clean text
 * hierarchy, and icon+label actions. Hover lift + border highlight.
 */
export function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: {
  address: Address;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
}) {
  const title = address.label || address.full_name;

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-3xl border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md",
        address.is_default
          ? "border-primary/40"
          : "border-border hover:border-primary/30"
      )}
    >
      {address.is_default && (
        <span className="absolute left-6 top-0 inline-flex -translate-y-1/2 items-center rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground shadow-sm">
          Default
        </span>
      )}

      <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
        <NicknameIcon label={address.label} className="size-5" />
      </span>

      <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">
        {title}
      </h3>

      <p className="mt-1 text-sm font-medium text-foreground/90">
        {address.full_name}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {[address.street, address.city, address.postal_code]
          .filter(Boolean)
          .join(", ")}
        {address.state ? ` · ${address.state}` : ""}
        <br />
        Egypt
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{address.phone}</p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {!address.is_default && (
          <CardButton label="Set as default" icon={Star} onClick={onSetDefault} />
        )}
        <CardButton label="Edit" icon={Pencil} onClick={onEdit} />
        <CardButton label="Delete" icon={Trash2} onClick={onDelete} danger />
      </div>
    </article>
  );
}

function CardButton({
  label,
  icon: Icon,
  onClick,
  danger,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        danger
          ? "text-destructive hover:bg-destructive/10"
          : "border border-border text-foreground hover:border-primary/40 hover:bg-secondary/40"
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}
