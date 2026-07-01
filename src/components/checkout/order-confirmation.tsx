"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

import { formatEGP } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Order } from "@/lib/types";
import { clientFetch } from "@/lib/actions/clientFetch";
import { Button } from "@/components/ui/button";

type Phase = "polling" | "paid" | "pending" | "error";

const MAX_POLLS = 8;
const POLL_INTERVAL_MS = 2500;

export function OrderConfirmation() {
  const params = useSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [phase, setPhase] = useState<Phase>("polling");
  const attempts = useRef(0);

  useEffect(() => {
    const orderId =
      params.get("order") ??
      (typeof window !== "undefined"
        ? sessionStorage.getItem("tolivera_last_order")
        : null);

    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      if (!orderId) {
        setPhase("error");
        return;
      }
      const { data, error } = await clientFetch<Order>({
        endpoint: `/orders/${orderId}`,
        method: "GET",
        includeAuth: true,
        skipCache: true,
      });

      if (!active) return;

      if (data) {
        setOrder(data);
        // CASH orders are placed as PENDING (pay on delivery) — that's success.
        if (data.status === "PAID" || data.payment_method === "CASH") {
          setPhase("paid");
          return;
        }
        // CARD: keep polling for the webhook to mark it PAID, then give up
        // gracefully into a "processing" state.
        if (attempts.current >= MAX_POLLS) {
          setPhase("pending");
          return;
        }
      } else if (error && attempts.current >= 3) {
        setPhase("error");
        return;
      }

      attempts.current += 1;
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    }

    poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [params]);

  if (phase === "error") {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="font-display text-2xl font-semibold">We couldn&apos;t find that order</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          If you completed payment, it may still be processing. Check your account
          for the latest status.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild className="rounded-full">
            <Link href={pageRoutes.ORDERS}>View orders</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={pageRoutes.SHOP}>Continue shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isCash = order?.payment_method === "CASH";

  return (
    <div className="mx-auto max-w-lg py-12 text-center">
      {phase === "polling" ? (
        <Loader2 className="mx-auto size-10 animate-spin text-muted-foreground" />
      ) : (
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-6" />
        </span>
      )}

      <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight">
        {phase === "polling"
          ? "Confirming your order…"
          : isCash
            ? "Order placed"
            : phase === "paid"
              ? "Thank you for your order"
              : "Payment processing"}
      </h1>

      <p className="mt-2 text-sm text-muted-foreground">
        {phase === "polling"
          ? "Just a moment while we confirm your payment."
          : isCash
            ? "Pay in cash when your order arrives."
            : phase === "paid"
              ? "A confirmation is on its way."
              : "Your payment is still being confirmed — we'll update your order shortly."}
      </p>

      {order && (
        <div className="mt-8 rounded-2xl bg-card p-6 text-left text-sm shadow-sm ring-1 ring-border/60">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Order</span>
            <span className="font-medium">#{order.id.slice(-8)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-muted-foreground">Status</span>
            <span className="font-medium">{order.status}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-muted-foreground">Total</span>
            <span className="font-medium">{formatEGP(order.total_amount)}</span>
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-center gap-3">
        <Button asChild className="rounded-full">
          <Link href={pageRoutes.ORDERS}>View order</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link href={pageRoutes.SHOP}>Continue shopping</Link>
        </Button>
      </div>
    </div>
  );
}
