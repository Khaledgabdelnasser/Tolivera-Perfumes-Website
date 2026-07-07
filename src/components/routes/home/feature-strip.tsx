import { BRAND_FEATURES } from "@/constants";

/** Brand-values band shown between the product rails. */
export function FeatureStrip() {
  return (
    <section className="border-y border-border bg-secondary">
      <div className="container grid grid-cols-2 gap-8 py-10 md:grid-cols-4">
        {BRAND_FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className="flex flex-col items-center gap-2 text-center"
            >
              <span className="grid size-12 place-items-center rounded-full border border-border text-gold">
                <Icon className="size-5" />
              </span>
              <p className="text-sm font-semibold uppercase tracking-wider text-foreground">
                {feature.title}
              </p>
              <p className="text-xs text-muted-foreground">{feature.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
