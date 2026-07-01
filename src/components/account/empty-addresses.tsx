import { Plus } from "lucide-react";

/** Premium empty state for a member with no saved addresses. */
export function EmptyAddresses({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-20 text-center">
      <PinLineArt className="h-20 w-20 text-primary/70" />
      <h2 className="mt-6 font-display text-2xl font-medium tracking-tight">
        No saved addresses yet
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Add a delivery address to check out faster and keep your orders on their
        way across Egypt.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Plus className="size-4" />
        Add your first address
      </button>
    </div>
  );
}

/** Minimal map-pin illustration. */
function PinLineArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M32 6c-9.4 0-17 7.4-17 16.6 0 11.6 14.5 30.4 16 32.3a1.3 1.3 0 0 0 2 0c1.5-1.9 16-20.7 16-32.3C49 13.4 41.4 6 32 6z" />
      <circle cx="32" cy="22" r="6" />
      <ellipse cx="32" cy="58" rx="9" ry="2" strokeOpacity="0.5" />
    </svg>
  );
}
