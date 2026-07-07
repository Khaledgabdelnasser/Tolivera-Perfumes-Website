import type { Brand, Product } from "@/lib/types";

/**
 * Demo showroom content so the storefront looks like the design even while the
 * backend catalog is nearly empty. Real backend data always takes precedence —
 * these only *fill in* (rails pad up to a target count; images are fallbacks).
 *
 * Images are branded, logo-free TOLIVERA product renders under /public/assets
 * (green / amber / rose glass sharing one gold cap + gypsophila set), so the
 * showroom reads as one cohesive brand. Swap them for real CMS imagery later.
 */

/** Bottle renders keyed by glass colour — green (men), amber (luxury), rose (women). */
const BOTTLE = {
  green: "/assets/bottle-green.jpg",
  amber: "/assets/bottle-amber.jpg",
  rose: "/assets/bottle-rose.jpg",
} as const;

export const DEMO_IMAGES = {
  hero: "/assets/hero-banner.jpg",
  categories: {
    men: "/assets/cat-green.jpg",
    women: "/assets/cat-rose.jpg",
    luxury: "/assets/cat-amber.jpg",
  },
  gift: "/assets/gift.jpg",
  finder: "/assets/finder.jpg",
  instagram: [
    BOTTLE.green,
    BOTTLE.amber,
    BOTTLE.rose,
    "/assets/finder.jpg",
    "/assets/gift.jpg",
    "/assets/hero-banner.jpg",
  ],
};

interface DemoSeed {
  name: string;
  /** Price in major AED units (converted to minor below). */
  price: number;
  rating: number;
  count: number;
  /** Branded bottle render that best fits the scent family. */
  image: string;
}

const SEEDS: DemoSeed[] = [
  { name: "Royal Oud", price: 220, rating: 5, count: 128, image: BOTTLE.amber },
  { name: "Velvet Musk", price: 190, rating: 5, count: 96, image: BOTTLE.rose },
  { name: "Amber Gold", price: 210, rating: 4, count: 156, image: BOTTLE.amber },
  { name: "Noir Essence", price: 180, rating: 5, count: 93, image: BOTTLE.green },
  { name: "Desert Oud", price: 230, rating: 4, count: 74, image: BOTTLE.amber },
  { name: "Blossom Musk", price: 200, rating: 5, count: 61, image: BOTTLE.rose },
  { name: "Saffron Oud", price: 240, rating: 4, count: 52, image: BOTTLE.amber },
  { name: "White Amber", price: 210, rating: 5, count: 88, image: BOTTLE.green },
  { name: "Midnight Rose", price: 220, rating: 4, count: 40, image: BOTTLE.rose },
];

/** Demo products carry a `demo-` id so ProductCard routes them to /shop instead of a dead PDP. */
export const DEMO_PRODUCTS: Product[] = SEEDS.map((seed, index) => {
  const minor = seed.price * 100;
  return {
    id: `demo-${index}`,
    name: seed.name,
    slug: `demo-${index}`,
    description: null,
    price: minor,
    currency: "aed",
    discount_percent: null,
    discount_starts_at: null,
    discount_ends_at: null,
    effective_price: minor,
    on_sale: false,
    quantity: 25,
    is_active: true,
    images: [seed.image],
    category_id: null,
    sub_category_id: null,
    brand_id: null,
    rating_avg: seed.rating,
    rating_count: seed.count,
    sold_count: 0,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    category: null,
    sub_category: null,
    brand: null,
  };
});

/** Demo fragrance houses so the "Shop by Brand" strip looks full when the backend has none. */
export const DEMO_BRANDS: Brand[] = [
  { id: "demo-brand-0", name: "Maison Noir", slug: "maison-noir", products_count: 24 },
  { id: "demo-brand-1", name: "Élise Paris", slug: "elise-paris", products_count: 18 },
  { id: "demo-brand-2", name: "Oud Royale", slug: "oud-royale", products_count: 15 },
  { id: "demo-brand-3", name: "Verdant Co", slug: "verdant-co", products_count: 12 },
  { id: "demo-brand-4", name: "Aurum", slug: "aurum", products_count: 20 },
  { id: "demo-brand-5", name: "Lumière", slug: "lumiere", products_count: 9 },
];

/** Real products first; pad with demo products up to `count` for a full rail. */
export function fillRail(real: Product[], count: number, offset = 0): Product[] {
  if (real.length >= count) return real.slice(0, count);
  const padding = DEMO_PRODUCTS.slice(offset, offset + (count - real.length));
  return [...real, ...padding];
}
