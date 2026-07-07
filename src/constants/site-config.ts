import {
  Award,
  Leaf,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { pageRoutes, shopPath } from "./global-constants";

// ---------------------------------------------------------------------------
// Brand
// ---------------------------------------------------------------------------

export const BRAND = {
  name: "TOLIVERA",
  suffix: "PERFUMES",
  tagline: "The Art of Luxury Fragrance",
  description:
    "Redefining luxury with every scent. Crafted for those who live unforgettably.",
} as const;

/** Marketing thresholds (minor units, AED). Display copy only. */
export const FREE_SHIPPING_LABEL = "Free delivery on all orders over AED 250";

/** Order subtotal (minor units) that unlocks free shipping. */
export const FREE_SHIPPING_THRESHOLD = 25000;

/** Demo promo codes → percent off subtotal (client-side preview until the coupon API is wired). */
export const DEMO_PROMOS: Record<string, number> = {
  WELCOME10: 10,
  TOLIVERA15: 15,
  LUXE20: 20,
};

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

export interface NavItem {
  label: string;
  href: string;
}

export const MAIN_NAV: NavItem[] = [
  { label: "Home", href: pageRoutes.HOME },
  { label: "Collections", href: pageRoutes.SHOP },
  { label: "Men", href: shopPath({ category: "men" }) },
  { label: "Women", href: shopPath({ category: "women" }) },
  { label: "Luxury", href: shopPath({ category: "luxury" }) },
  { label: "Gift Sets", href: shopPath({ category: "gift-sets" }) },
];

// ---------------------------------------------------------------------------
// Trust badges (below the hero)
// ---------------------------------------------------------------------------

export interface FeatureItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const TRUST_BADGES: FeatureItem[] = [
  { icon: Truck, title: "Free Delivery", description: "On qualifying orders" },
  { icon: ShieldCheck, title: "Secure Payment", description: "100% secure checkout" },
  { icon: Award, title: "Premium Quality", description: "Finest ingredients" },
  { icon: RefreshCw, title: "Easy Returns", description: "Hassle free returns" },
];

// ---------------------------------------------------------------------------
// Feature strip (dark green band between sections)
// ---------------------------------------------------------------------------

export const BRAND_FEATURES: FeatureItem[] = [
  { icon: Sparkles, title: "Long Lasting", description: "Premium concentration" },
  { icon: Award, title: "Made in France", description: "Crafted with excellence" },
  { icon: Leaf, title: "Cruelty Free", description: "Not tested on animals" },
  { icon: PackageCheck, title: "Unique Blends", description: "Inspired by nature" },
];

// ---------------------------------------------------------------------------
// Category showcase (static fallback — backend categories may be empty)
// ---------------------------------------------------------------------------

export interface CategoryTile {
  slug: string;
  title: string;
  description: string;
  href: string;
}

export const CATEGORY_SHOWCASE: CategoryTile[] = [
  {
    slug: "men",
    title: "Men",
    description: "Bold. Confident. Unforgettable.",
    href: shopPath({ category: "men" }),
  },
  {
    slug: "women",
    title: "Women",
    description: "Elegant. Timeless. Irresistible.",
    href: shopPath({ category: "women" }),
  },
  {
    slug: "luxury",
    title: "Luxury",
    description: "The finest ingredients. The rarest blends.",
    href: shopPath({ category: "luxury" }),
  },
];

// ---------------------------------------------------------------------------
// Fragrance families (finder / filters)
// ---------------------------------------------------------------------------

export const FRAGRANCE_FAMILIES = [
  "Woody",
  "Fresh",
  "Floral",
  "Spicy",
  "Oriental",
  "Citrus",
] as const;

// ---------------------------------------------------------------------------
// Shop filters (left sidebar on /shop)
// ---------------------------------------------------------------------------

/** Price slider bounds in **major** AED units (converted to minor for the API). */
export const PRICE_BOUNDS = { min: 0, max: 500 } as const;

export interface FilterOption {
  value: string;
  label: string;
  /** Decorative facet count shown next to the label. */
  count?: number;
}

export interface FilterFacet {
  /** URL query-param key (multi-value, comma separated). */
  key: string;
  title: string;
  options: FilterOption[];
}

/**
 * Facet filters shown in the shop sidebar. Category + price + availability are
 * wired to the catalog API; the facets below are URL/UI state (reflected in the
 * active-filter chips), ready to pass through once the backend supports them.
 */
export const SHOP_FACETS: FilterFacet[] = [
  {
    key: "concentration",
    title: "Concentration",
    options: [
      { value: "extrait-de-parfum", label: "Extrait de Parfum", count: 24 },
      { value: "eau-de-parfum", label: "Eau de Parfum", count: 36 },
      { value: "eau-de-toilette", label: "Eau de Toilette", count: 18 },
      { value: "cologne", label: "Cologne", count: 8 },
    ],
  },
  {
    key: "scent",
    title: "Scent Family",
    options: [
      { value: "woody", label: "Woody", count: 28 },
      { value: "fresh", label: "Fresh", count: 22 },
      { value: "floral", label: "Floral", count: 16 },
      { value: "oriental", label: "Oriental", count: 32 },
      { value: "spicy", label: "Spicy", count: 18 },
    ],
  },
  {
    key: "size",
    title: "Size",
    options: [
      { value: "50ml", label: "50ml", count: 24 },
      { value: "100ml", label: "100ml", count: 52 },
      { value: "150ml", label: "150ml", count: 10 },
    ],
  },
];

/** Static categories shown when the backend catalog has none yet. */
export const FALLBACK_CATEGORIES: FilterOption[] = [
  { value: "men", label: "Men", count: 32 },
  { value: "women", label: "Women", count: 28 },
  { value: "unisex", label: "Unisex", count: 26 },
];

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Discover",
    links: [
      { label: "About Us", href: pageRoutes.ABOUT_US },
      { label: "Our Story", href: pageRoutes.ABOUT_US },
      { label: "Ingredients", href: "#" },
      { label: "Sustainability", href: "#" },
      { label: "Fragrance Finder", href: shopPath() },
    ],
  },
  {
    title: "Collections",
    links: [
      { label: "Men", href: shopPath({ category: "men" }) },
      { label: "Women", href: shopPath({ category: "women" }) },
      { label: "Luxury", href: shopPath({ category: "luxury" }) },
      { label: "Gift Sets", href: shopPath({ category: "gift-sets" }) },
      { label: "Best Sellers", href: shopPath({ sort: "best_sellers" }) },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { label: "Shipping & Delivery", href: "#" },
      { label: "Returns", href: "#" },
      { label: "FAQ", href: "#" },
      { label: "Contact Us", href: pageRoutes.CONTACT_US },
      { label: "Size Guide", href: "#" },
    ],
  },
  {
    title: "My Account",
    links: [
      { label: "Dashboard", href: pageRoutes.ACCOUNT },
      { label: "My Orders", href: pageRoutes.ORDERS },
      { label: "Wishlist", href: pageRoutes.WISHLIST },
      { label: "Addresses", href: pageRoutes.ADDRESSES },
      { label: "Account Settings", href: pageRoutes.SETTINGS },
    ],
  },
];

export type SocialKey = "facebook" | "instagram" | "tiktok" | "youtube";

export interface SocialLink {
  label: string;
  href: string;
  key: SocialKey;
}

export const SOCIAL_LINKS: SocialLink[] = [
  { label: "Facebook", href: "#", key: "facebook" },
  { label: "Instagram", href: "#", key: "instagram" },
  { label: "TikTok", href: "#", key: "tiktok" },
  { label: "YouTube", href: "#", key: "youtube" },
];
