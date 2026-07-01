import Link from "next/link";
import { Instagram, Facebook, Twitter } from "lucide-react";

import { pageRoutes } from "@/constants";
import type { Category } from "@/lib/types";
import { NewsletterForm } from "./newsletter-form";

export function SiteFooter({ categories = [] }: { categories?: Category[] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="container grid grid-cols-2 gap-10 py-16 md:grid-cols-4 lg:grid-cols-5">
        {/* Brand */}
        <div className="col-span-2 lg:col-span-1">
          <span className="font-display text-xl font-semibold tracking-tight text-primary">
            TOLIVERA
          </span>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Botanical luxury fragrances — composed with restraint, worn with
            intent.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <SocialLink href="https://instagram.com" label="Instagram" icon={Instagram} />
            <SocialLink href="https://facebook.com" label="Facebook" icon={Facebook} />
            <SocialLink href="https://twitter.com" label="Twitter" icon={Twitter} />
          </div>
        </div>

        {/* Shop */}
        <FooterCol title="Shop">
          <FooterLink href={pageRoutes.SHOP}>All Fragrances</FooterLink>
          <FooterLink href={`${pageRoutes.SHOP}?sort=new_arrivals`}>New Arrivals</FooterLink>
          <FooterLink href={`${pageRoutes.SHOP}?sort=best_sellers`}>Best Sellers</FooterLink>
          {categories.slice(0, 4).map((cat) => (
            <FooterLink key={cat.id} href={`${pageRoutes.SHOP}?category=${cat.id}`}>
              {cat.name}
            </FooterLink>
          ))}
        </FooterCol>

        {/* Help */}
        <FooterCol title="Help">
          <FooterLink href={pageRoutes.FAQ}>FAQ</FooterLink>
          <FooterLink href={pageRoutes.SHIPPING_RETURNS}>Shipping &amp; Returns</FooterLink>
          <FooterLink href={pageRoutes.CONTACT_US}>Contact</FooterLink>
          <FooterLink href={pageRoutes.ACCOUNT}>My Account</FooterLink>
        </FooterCol>

        {/* Company */}
        <FooterCol title="Company">
          <FooterLink href={pageRoutes.ABOUT_US}>About</FooterLink>
          <FooterLink href={pageRoutes.PRIVACY}>Privacy</FooterLink>
          <FooterLink href={pageRoutes.TERMS}>Terms</FooterLink>
        </FooterCol>

        {/* Newsletter */}
        <div className="col-span-2 md:col-span-2 lg:col-span-1">
          <h4 className="mb-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Newsletter
          </h4>
          <p className="mb-3 text-sm text-muted-foreground">
            New arrivals and quiet stories, now and then.
          </p>
          <NewsletterForm />
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {year} Tolivera Perfume. All rights reserved.</p>
          <p>Secure payments · Cash on delivery · Easy returns</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h4 className="mb-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">
        {title}
      </h4>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-muted-foreground transition hover:text-foreground"
      >
        {children}
      </Link>
    </li>
  );
}

function SocialLink({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:border-primary/40 hover:text-primary"
    >
      <Icon className="size-4" />
    </a>
  );
}
