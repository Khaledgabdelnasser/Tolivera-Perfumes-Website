import { TRUST_BADGES } from "@/constants";

/** Reassurance strip that sits over the base of the hero. */
export function TrustBadges() {
  return (
    <section className="container relative z-10  py-6">
      <div className="grid grid-cols-2 gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:grid-cols-4">
        {TRUST_BADGES.map((badge) => {
          const Icon = badge.icon;
          return (
            <div key={badge.title} className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-primary">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{badge.title}</p>
                <p className="text-xs text-muted-foreground">{badge.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
