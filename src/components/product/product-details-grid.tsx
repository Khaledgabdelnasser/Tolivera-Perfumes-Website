import { Reveal } from "@/components/shared/reveal";

export interface ProductDetail {
  label: string;
  value: string;
}

/**
 * "Fragrance details" grid (family / longevity / projection / occasion / season
 * / gender). Prop-driven and self-hiding: the API exposes none of these scent
 * attributes, so the page passes `details={undefined}` today and this renders
 * nothing. Pass real details once the backend provides them.
 */
export function ProductDetailsGrid({ details }: { details?: ProductDetail[] }) {
  if (!details || details.length === 0) return null;

  return (
    <section className="container py-16 sm:py-24">
      <Reveal>
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            At a glance
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Fragrance details
          </h2>
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {details.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-2xl bg-card p-6 text-center ring-1 ring-border/60"
            >
              <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {label}
              </dt>
              <dd className="mt-2 font-display text-xl font-medium tracking-tight text-foreground">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
