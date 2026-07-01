import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ChevronRight,
  Citrus,
  Droplet,
  Flame,
  Flower,
  Flower2,
  Search,
  Sparkles,
  TreePine,
  X,
} from "lucide-react";

import { pageRoutes } from "@/constants";
import type { Category, Product } from "@/lib/types";
import { clientFetch } from "@/lib/actions/clientFetch";
import { pickList } from "@/lib/api/list";
import { Price } from "@/components/commerce/price";

/** Popular fragrance terms — clicking runs a real product search. */
const POPULAR = ["Bergamot", "Rose", "Amber", "Musk", "Vanilla", "Woody", "Citrus", "Floral"];

const NOTE_ICONS: Record<string, typeof Citrus> = {
  Bergamot: Citrus,
  Rose: Flower2,
  Amber: Sparkles,
  Musk: Droplet,
  Vanilla: Flower,
  Woody: TreePine,
  Citrus: Citrus,
  Floral: Flower2,
};

const PROMO_IMAGE =
  "https://images.pexels.com/photos/4110343/pexels-photo-4110343.jpeg?auto=compress&cs=tinysrgb&w=600";

export function SearchOverlay({
  onClose,
  categories,
}: {
  onClose: () => void;
  categories: Category[];
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [trending, setTrending] = useState<Product[] | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Trending (best-sellers) shown before typing.
  useEffect(() => {
    let active = true;
    (async () => {
      const res = await clientFetch<unknown>({
        endpoint: "/products?sort=best_sellers&limit=6",
        method: "GET",
      });
      if (active) setTrending(pickList<Product>(res.data));
    })();
    return () => {
      active = false;
    };
  }, []);

  // Scroll lock + autofocus + ESC + focus trap (native — no dependency on onClose
  // identity so it runs once and doesn't steal focus on re-render).
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && overlayRef.current) {
        const nodes = overlayRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function runSearch(value: string) {
    setQuery(value);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const q = value.trim();
    if (!q) {
      setResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    timeoutRef.current = setTimeout(async () => {
      const res = await clientFetch<unknown>({
        endpoint: `/products?search=${encodeURIComponent(q)}&limit=6`,
        method: "GET",
      });
      setResults(pickList<Product>(res.data));
      setSearching(false);
    }, 300);
  }

  const hasQuery = query.trim().length > 0;
  const shown = hasQuery ? results : trending;
  const collections = categories.filter((c) => c.is_active !== false).slice(0, 3);
  const viewAllHref = hasQuery
    ? `${pageRoutes.SHOP}?search=${encodeURIComponent(query.trim())}`
    : pageRoutes.SHOP;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-[var(--ivory)]/[0.98] backdrop-blur-xl duration-300 animate-in fade-in slide-in-from-top-4"
    >
      <div className="container py-8 sm:py-10">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            Search fragrances, notes, collections…
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-foreground ring-1 ring-border transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* ---------------- Left ---------------- */}
          <div className="min-w-0">
            {/* Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => runSearch(e.target.value)}
                placeholder="Search by name, note, collection or keyword…"
                aria-label="Search fragrances"
                className="h-14 w-full rounded-2xl border border-border bg-card pl-12 pr-12 text-base outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => runSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            {/* Popular searches (before typing) */}
            {!hasQuery && (
              <div className="mt-6">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Flame className="size-4 text-accent" />
                  Popular searches
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {POPULAR.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => runSearch(term)}
                      className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Results / trending */}
            <div className="mt-7">
              <p className="text-sm font-semibold">
                {hasQuery ? "Results" : "Top results"}
              </p>

              {searching ? (
                <p className="mt-4 text-sm text-muted-foreground">Searching…</p>
              ) : shown && shown.length > 0 ? (
                <>
                  <div className="mt-3 rounded-3xl border border-border bg-card p-2 sm:p-3">
                    <ul className="divide-y divide-border/70">
                      {shown.map((product) => (
                        <li key={product.id}>
                          <ResultRow product={product} onNavigate={onClose} />
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={viewAllHref}
                      onClick={onClose}
                      className="mt-1 flex items-center justify-center gap-2 rounded-2xl border border-border py-3.5 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      View all results
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </>
              ) : hasQuery ? (
                <NoResults onClose={onClose} />
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  Start typing to search the collection.
                </p>
              )}
            </div>
          </div>

          {/* ---------------- Right ---------------- */}
          <aside className="space-y-8">
            {/* Collections */}
            {collections.length > 0 && (
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Collections</p>
                  <Link
                    href={pageRoutes.SHOP}
                    onClick={onClose}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="mt-3 space-y-2.5">
                  {collections.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`${pageRoutes.SHOP}?category=${cat.id}`}
                      onClick={onClose}
                      className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-2.5 pr-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-secondary">
                        {cat.image ? (
                          <Image
                            src={cat.image}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center font-display text-lg text-muted-foreground">
                            {cat.name.charAt(0)}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {cat.name}
                        </span>
                        {typeof cat._count?.products === "number" && (
                          <span className="block text-xs text-muted-foreground">
                            {cat._count.products} fragrances
                          </span>
                        )}
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Top notes */}
            <div>
              <p className="text-sm font-semibold">Top notes</p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {POPULAR.map((note) => {
                  const Icon = NOTE_ICONS[note] ?? Sparkles;
                  return (
                    <button
                      key={note}
                      type="button"
                      onClick={() => runSearch(note)}
                      className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card px-1 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30"
                    >
                      <Icon className="size-5 text-primary" />
                      <span className="text-[11px] font-medium">{note}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Promo */}
            <div className="relative overflow-hidden rounded-3xl bg-secondary/50 p-5">
              <div className="relative z-10 max-w-[60%]">
                <p className="font-display text-lg font-medium leading-tight">
                  Not sure what you&apos;re looking for?
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Explore our collections and find your perfect scent.
                </p>
                <Link
                  href={pageRoutes.SHOP}
                  onClick={onClose}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                >
                  Explore all fragrances
                  <ArrowRight className="size-4" />
                </Link>
              </div>
              <span className="pointer-events-none absolute -bottom-2 right-0 h-full w-2/5">
                <Image
                  src={PROMO_IMAGE}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover object-left opacity-90"
                />
              </span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ResultRow({
  product,
  onNavigate,
}: {
  product: Product;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={`/product/${product.slug}`}
      onClick={onNavigate}
      className="group flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-secondary/40"
    >
      <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-secondary ring-1 ring-border/60">
        {product.images?.[0] && (
          <Image
            src={product.images[0]}
            alt=""
            fill
            sizes="56px"
            className="object-cover"
          />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{product.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {product.category?.name ?? "Eau de parfum"}
        </p>
      </div>
      <Price
        className="text-sm"
        price={product.price}
        effectivePrice={product.effective_price}
        onSale={product.on_sale}
      />
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" />
    </Link>
  );
}

function NoResults({ onClose }: { onClose: () => void }) {
  return (
    <div className="mt-3 rounded-3xl border border-dashed border-border px-6 py-12 text-center">
      <p className="font-display text-xl">No fragrances found</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Check your spelling, or explore our collections and best sellers.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link
          href={`${pageRoutes.SHOP}?sort=best_sellers`}
          onClick={onClose}
          className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          Browse best sellers
        </Link>
        <Link
          href={pageRoutes.SHOP}
          onClick={onClose}
          className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-medium transition hover:border-primary/40"
        >
          All fragrances
        </Link>
      </div>
    </div>
  );
}
