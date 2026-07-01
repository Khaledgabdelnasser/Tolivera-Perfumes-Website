import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";

export interface FragranceNotes {
  top?: string[];
  heart?: string[];
  base?: string[];
}

/**
 * "The Composition" — a luxury scent pyramid with note cards. Fully prop-driven
 * and self-hiding: the API has no structured note data, so the page passes
 * `notes={undefined}` today and this renders nothing. Wire real `notes` here
 * when the backend adds them and the section lights up unchanged.
 */
export function FragranceProfile({ notes }: { notes?: FragranceNotes }) {
  const tiers = [
    { key: "top", label: "Top notes", caption: "First impression", items: notes?.top },
    { key: "heart", label: "Heart notes", caption: "The character", items: notes?.heart },
    { key: "base", label: "Base notes", caption: "The lasting trail", items: notes?.base },
  ].filter((t) => t.items && t.items.length > 0);

  if (tiers.length === 0) return null;

  return (
    <section className="border-t border-border bg-card">
      <Reveal className="container py-16 sm:py-24">
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            Fragrance profile
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            The composition
          </h2>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          {/* Visual pyramid */}
          <div className="mx-auto flex w-full max-w-xs flex-col items-center gap-2">
            {tiers.map((tier, i) => (
              <div
                key={tier.key}
                className="flex items-center justify-center rounded-xl bg-primary/10 py-4 text-center text-primary transition-colors"
                style={{ width: `${60 + i * 20}%` }}
              >
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  {tier.label.replace(" notes", "")}
                </span>
              </div>
            ))}
          </div>

          {/* Note cards */}
          <div className="space-y-4">
            {tiers.map((tier) => (
              <div
                key={tier.key}
                className="rounded-2xl bg-background p-5 ring-1 ring-border/60 transition-transform duration-300 hover:-translate-y-1 sm:p-6"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg font-medium">{tier.label}</h3>
                  <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    {tier.caption}
                  </span>
                </div>
                <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-foreground/90">
                  {tier.items!.map((note, i) => (
                    <span key={note} className={cn(i > 0 && "before:mr-2 before:text-accent before:content-['•']")}>
                      {note}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
