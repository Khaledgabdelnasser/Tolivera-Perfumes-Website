"use client";

/** Recently-viewed products, tracked client-side in localStorage (newest first). */
export interface RecentItem {
  id: string;
  slug: string;
  name: string;
  image?: string;
  price: number;
  effective_price: number;
  on_sale: boolean;
}

const KEY = "tolivera_recently_viewed";
const MAX = 12;

function read(): RecentItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RecentItem[]) : [];
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(item: RecentItem): void {
  if (typeof window === "undefined") return;
  const next = [item, ...read().filter((i) => i.id !== item.id)].slice(0, MAX);
  window.localStorage.setItem(KEY, JSON.stringify(next));
}

export function getRecentlyViewed(): RecentItem[] {
  return read();
}
