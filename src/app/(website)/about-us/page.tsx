import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Eye,
  FlaskConical,
  Gem,
  Globe,
  Leaf,
  Package,
  Pipette,
  Sparkles,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/shared/safe-image";
import { BRAND, pageRoutes, shopPath } from "@/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "The story behind TOLIVERA — timeless luxury fragrances crafted with passion and the finest ingredients.",
};

interface Milestone {
  year: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

const TIMELINE: Milestone[] = [
  {
    year: "2020",
    icon: Leaf,
    title: "The Beginning",
    description:
      "Tolivera was born from a passion for fine fragrances and a dream to bring luxury within reach.",
  },
  {
    year: "2021",
    icon: FlaskConical,
    title: "First Collection",
    description:
      "We launched our first signature collection, crafted with the world's finest ingredients.",
  },
  {
    year: "2022",
    icon: Users,
    title: "Growing Together",
    description:
      "Your trust and love inspired us to expand our range and reach more fragrance lovers.",
  },
  {
    year: "Today",
    icon: Star,
    title: "Our Promise",
    description:
      "We continue to create timeless scents that celebrate individuality and leave a lasting impression.",
  },
];

const VALUES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Leaf,
    title: "Our Mission",
    description:
      "To create exceptional perfumes that elevate everyday moments and celebrate individuality.",
  },
  {
    icon: Eye,
    title: "Our Vision",
    description:
      "To be a global fragrance house recognized for quality, innovation, and timeless elegance.",
  },
  {
    icon: Gem,
    title: "Our Promise",
    description:
      "Premium ingredients, expert craftsmanship, and unforgettable scents—always delivered with care.",
  },
];

const WHY: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Award,
    title: "Premium Quality",
    description: "Finest ingredients sourced from around the world.",
  },
  {
    icon: Pipette,
    title: "Expert Craftsmanship",
    description: "Blended by master perfumers with years of experience.",
  },
  {
    icon: Leaf,
    title: "Sustainable & Ethical",
    description: "We care for the planet and use responsible practices.",
  },
  {
    icon: Package,
    title: "Luxury Experience",
    description: "Elegant packaging and exceptional service, every time.",
  },
];

const STATS: { icon: LucideIcon; value: string; label: string }[] = [
  { icon: Users, value: "50,000+", label: "Happy Customers" },
  { icon: Sparkles, value: "80+", label: "Signature Scents" },
  { icon: Globe, value: "25+", label: "Countries Delivered" },
  { icon: Star, value: "4.9/5", label: "Customer Rating" },
];

function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-4", className)}>
      <span className="h-px w-8 bg-border sm:w-12" />
      <h2 className="font-serif text-sm font-semibold uppercase tracking-[0.22em] text-foreground sm:text-base">
        {children}
      </h2>
      <span className="h-px w-8 bg-border sm:w-12" />
    </div>
  );
}

export default function AboutUsPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-surface">
        <div className="container pt-6">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={pageRoutes.HOME}>Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>About Us</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="container grid items-center gap-10 pb-14 pt-8 lg:grid-cols-2 lg:pb-20">
          <div>
            <p className="eyebrow mb-4">About Us</p>
            <h1 className="font-serif text-4xl font-semibold leading-[1.1] text-foreground sm:text-5xl lg:text-6xl">
              The Art of
              <br />
              Timeless <span className="text-sage">Scents</span>
            </h1>
            <p className="mt-6 max-w-md text-muted-foreground">
              At {BRAND.name}, we believe that a perfume is more than a fragrance—it&apos;s
              an expression of identity, elegance, and emotion. Crafted with passion.
              Inspired by nature. Made for unforgettable moments.
            </p>
            <Button asChild size="lg" className="label-caps mt-8">
              <Link href="#our-story">
                Our Story
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <SafeImage
            src="/assets/bottle-green.jpg"
            alt={`${BRAND.name} Extrait de Parfum`}
            fit="cover"
            wrapperClassName="aspect-[5/4] w-full rounded-3xl"
          />
        </div>
      </section>

      {/* Our Story timeline */}
      <section id="our-story" className="container scroll-mt-24 py-16 lg:py-20">
        <SectionLabel className="mb-12">Our Story</SectionLabel>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <SafeImage
            src="/assets/bottle-amber.jpg"
            alt="TOLIVERA signature fragrance"
            fit="cover"
            wrapperClassName="aspect-[4/3] w-full rounded-2xl"
          />
          <ol className="space-y-7">
            {TIMELINE.map((item, index) => {
              const Icon = item.icon;
              const last = index === TIMELINE.length - 1;
              return (
                <li key={item.title} className="flex gap-5">
                  <div className="flex flex-col items-center">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                      <Icon className="size-5" />
                    </span>
                    {!last && <span className="mt-2 w-px flex-1 bg-border" />}
                  </div>
                  <div className="pb-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {item.year}
                    </p>
                    <h3 className="mt-0.5 font-serif text-lg font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Mission / Vision / Promise */}
      <section className="container pb-16 lg:pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          {VALUES.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                className="rounded-2xl border border-border bg-secondary/40 p-8 text-center"
              >
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold text-foreground">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{value.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why choose */}
      <section className="container pb-16 lg:pb-20">
        <SectionLabel className="mb-12">Why Choose {BRAND.name}?</SectionLabel>
        <div className="grid grid-cols-2 gap-y-10 md:grid-cols-4 md:gap-0 md:divide-x md:divide-border">
          {WHY.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col items-center gap-2 px-4 text-center"
              >
                <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-1 font-semibold text-foreground">{item.title}</h3>
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stats band */}
      <section className="bg-surface-strong">
        <div className="container grid grid-cols-2 gap-8 py-12 md:grid-cols-4 md:gap-0 md:divide-x md:divide-white/10">
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-1 px-4 text-center"
              >
                <Icon className="size-6 text-gold" />
                <p className="font-serif text-3xl font-semibold text-gold">{stat.value}</p>
                <p className="text-xs uppercase tracking-wider text-white/70">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-16 lg:py-20">
        <div className="relative isolate overflow-hidden rounded-3xl border border-border bg-surface">
          <SafeImage
            src="/assets/journey.jpg"
            alt={`${BRAND.name} Extrait de Parfum`}
            fit="cover"
            wrapperClassName="absolute inset-0 h-full w-full"
            className="object-left"
          />
          <div className="relative flex min-h-[24rem] items-center justify-end p-6 sm:p-10 lg:p-14">
            <div className="max-w-sm rounded-2xl bg-background/70 p-6 backdrop-blur-sm sm:max-w-md sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
              <p className="eyebrow mb-3">Be Part of Our Journey</p>
              <h2 className="font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-5xl">
                Timeless Scents.
                <br />
                <span className="text-sage">Unforgettable You.</span>
              </h2>
              <p className="mt-4 max-w-sm text-muted-foreground">
                Join thousands of fragrance lovers who trust {BRAND.name} for their most
                memorable moments.
              </p>
              <Button asChild size="lg" className="label-caps mt-6">
                <Link href={shopPath()}>
                  Explore Collections
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
