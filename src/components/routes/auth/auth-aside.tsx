import { Gift, Heart, Tag, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { SafeImage } from "@/components/shared/safe-image";

const BENEFITS: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Gift,
    title: "Exclusive Rewards",
    description: "Earn points and unlock special member offers.",
  },
  {
    icon: Tag,
    title: "Faster Checkout",
    description: "Save your details for a smooth and quick shopping experience.",
  },
  {
    icon: Heart,
    title: "Your Favorites",
    description: "Save your favorite fragrances and access them anytime.",
  },
];

/** Brand + member-benefits panel shown beside the auth forms (login / register). */
export function AuthAside({
  title,
  subtitle,
}: {
  title: string;
  subtitle: React.ReactNode;
}) {
  return (
    <div className="relative hidden overflow-hidden bg-surface lg:flex lg:flex-col lg:justify-center">
      <SafeImage
        src="/assets/journey.jpg"
        alt=""
        fit="cover"
        wrapperClassName="pointer-events-none absolute inset-0 h-full w-full opacity-30"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-surface via-surface/85 to-surface/40"
      />

      <div className="relative z-10 max-w-md px-12 xl:px-16">
        <Logo />
        <h1 className="mt-10 font-serif text-4xl font-semibold text-foreground xl:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-xs text-muted-foreground">{subtitle}</p>

        <ul className="mt-10 space-y-6">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <li key={benefit.title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-background/70 text-primary backdrop-blur">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">{benefit.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
