"use client";

import { useEffect, useState } from "react";

import type { Address, Order } from "@/lib/types";
import { clientFetch } from "@/lib/actions/clientFetch";
import { pickList } from "@/lib/api/list";
import { useAuth } from "@/components/providers/auth-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { Reveal } from "@/components/shared/reveal";
import { AccountHero } from "./account-hero";
import { QuickActionCards } from "./quick-action-cards";
import { AccountStats } from "./account-stats";
import { RecentOrdersSection } from "./recent-orders-section";
import { WishlistPreview } from "./wishlist-preview";
import { AddressBook } from "./address-book";
import { ProfileCard } from "./profile-card";

/**
 * Account overview — the member lounge. Assembles the hero, quick actions,
 * account stats, recent orders, wishlist preview, address book and profile
 * card from real account data (orders, addresses, wishlist).
 */
export function ProfileHub() {
  const { user } = useAuth();
  const { items: wishlistItems, count: wishlistCount, status: wishlistStatus } =
    useWishlist();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [addresses, setAddresses] = useState<Address[] | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [ordersRes, addrRes] = await Promise.all([
        clientFetch<unknown>({
          endpoint: "/orders",
          method: "GET",
          includeAuth: true,
          skipCache: true,
        }),
        clientFetch<Address[]>({
          endpoint: "/addresses",
          method: "GET",
          includeAuth: true,
          skipCache: true,
        }),
      ]);
      if (!active) return;
      setOrders(pickList<Order>(ordersRes.data));
      setAddresses(addrRes.data ?? []);
    })();
    return () => {
      active = false;
    };
  }, []);

  const memberSince = user?.created_at
    ? new Date(user.created_at).getFullYear()
    : null;
  const totalOrders = orders?.length ?? null;
  const lifetimeSpend = orders
    ? orders.reduce((sum, o) => sum + (o.total_amount ?? 0), 0)
    : null;
  const addressCount = addresses?.length ?? null;
  const savedCount = wishlistStatus === "ready" ? wishlistCount : null;

  return (
    <div className="space-y-12 sm:space-y-16">
      <AccountHero name={user?.name} email={user?.email} memberSince={memberSince} />

      <Reveal>
        <QuickActionCards
          ordersCount={totalOrders}
          addressCount={addressCount}
          wishlistCount={wishlistStatus === "ready" ? wishlistCount : null}
        />
      </Reveal>

      <Reveal>
        <AccountStats
          totalOrders={totalOrders}
          lifetimeSpend={lifetimeSpend}
          savedCount={savedCount}
          addressCount={addressCount}
        />
      </Reveal>

      <Reveal>
        <RecentOrdersSection orders={orders} />
      </Reveal>

      <Reveal>
        <WishlistPreview items={wishlistItems} />
      </Reveal>

      <Reveal>
        <AddressBook addresses={addresses} />
      </Reveal>

      <Reveal>
        <ProfileCard />
      </Reveal>
    </div>
  );
}
