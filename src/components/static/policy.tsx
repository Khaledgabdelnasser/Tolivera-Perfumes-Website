/** Shared layout for prose/legal pages (Privacy, Terms, Shipping & Returns). */
export function PolicyPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated?: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-accent" />
          Tolivera
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        {updated && (
          <p className="mt-2 text-xs text-muted-foreground">Last updated {updated}</p>
        )}
        {intro && (
          <p className="mt-4 leading-relaxed text-muted-foreground">{intro}</p>
        )}
        <div className="mt-8 rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border/60 sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

export function PolicySection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 border-t border-border pt-6 first:mt-0 first:border-t-0 first:pt-0">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}
