import Link from "next/link";
import { ArrowRight, MapPin, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Address } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

/** Saved-addresses preview (up to 2) + an add-address tile. */
export function AddressBook({ addresses }: { addresses: Address[] | null }) {
  const preview = addresses?.slice(0, 2) ?? [];

  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
          Saved addresses
        </h2>
        {addresses && addresses.length > 0 && (
          <Link
            href={pageRoutes.ADDRESSES}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            Manage
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {addresses === null ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-40 rounded-3xl" />
          <Skeleton className="h-40 rounded-3xl" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {preview.map((a) => (
            <div
              key={a.id}
              className={cn(
                "rounded-3xl border bg-card p-5 sm:p-6",
                a.is_default ? "border-primary/40" : "border-border"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <MapPin className="size-5" />
                </span>
                {a.is_default && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    Default
                  </span>
                )}
              </div>
              <p className="mt-4 font-medium">{a.label ?? a.full_name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {[a.street, a.city, a.state, "Egypt"].filter(Boolean).join(", ")}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">{a.phone}</p>
            </div>
          ))}

          <Link
            href={pageRoutes.ADDRESSES}
            className="flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-border text-sm font-medium text-muted-foreground transition hover:border-primary/40 hover:text-primary"
          >
            <Plus className="size-5" />
            Add address
          </Link>
        </div>
      )}
    </section>
  );
}
