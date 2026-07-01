"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  CreditCard,
  Lock,
  MapPin,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { cn, formatEGP } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Address, Order, PaymentMethod } from "@/lib/types";
import { clientFetch, type CustomError } from "@/lib/actions/clientFetch";
import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AddressForm } from "./address-form";

interface CouponPreview {
  code: string;
  items_total: number;
  discount_total: number;
  shipping_fee: number;
  total_amount: number;
}

type Step = 1 | 2 | 3;

export function CheckoutFlow() {
  const router = useRouter();
  const { status: authStatus, isAuthenticated } = useAuth();
  const { cart, status: cartStatus, refresh } = useCart();

  const [step, setStep] = useState<Step>(1);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressesLoaded, setAddressesLoaded] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<CouponPreview | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CARD");
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);

  // Auth gate — checkout requires a signed-in user (and an address_id).
  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace(`${pageRoutes.LOGIN}?redirect=${pageRoutes.CHECKOUT}`);
    }
  }, [authStatus, router]);

  // Load the address book.
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    (async () => {
      const res = await clientFetch<Address[]>({
        endpoint: "/addresses",
        method: "GET",
        includeAuth: true,
        skipCache: true,
      });
      if (!active) return;
      const list = res.data ?? [];
      setAddresses(list);
      const fallback = list.find((a) => a.is_default) ?? list[0];
      if (fallback) setSelectedAddressId(fallback.id);
      setShowAddressForm(list.length === 0);
      setAddressesLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  if (authStatus === "loading" || cartStatus === "loading") {
    return <Skeleton className="h-96 w-full rounded-3xl" />;
  }
  if (!isAuthenticated) {
    return (
      <p className="py-20 text-center text-sm text-muted-foreground">Redirecting…</p>
    );
  }
  if (!cart || cart.lines.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-20 text-center">
        <p className="font-display text-2xl">Your bag is empty</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Add a fragrance before checking out.
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link href={pageRoutes.SHOP}>Shop fragrances</Link>
        </Button>
      </div>
    );
  }

  // Totals: prefer the coupon preview when present, else the server cart.
  const itemsTotal = coupon?.items_total ?? cart.items_total;
  const discountTotal = coupon?.discount_total ?? cart.discount_total;
  const shippingFee = coupon?.shipping_fee ?? cart.shipping_fee ?? 0;
  const totalAmount = coupon?.total_amount ?? cart.total_amount;

  async function applyCoupon() {
    const code = couponInput.trim();
    if (!code) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await clientFetch<
        Omit<CouponPreview, "code"> & { coupon?: { code: string } }
      >({
        endpoint: "/coupons/apply",
        method: "POST",
        includeAuth: true,
        data: { code },
      });
      if (res.error || !res.data) {
        setCoupon(null);
        setCouponError(extractErrorMessage(res.error, "That code can't be applied."));
        return;
      }
      setCoupon({ ...res.data, code: res.data.coupon?.code ?? code });
      toast.success("Coupon applied.");
    } catch {
      setCouponError("That code can't be applied.");
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setCoupon(null);
    setCouponInput("");
    setCouponError(null);
  }

  async function placeOrder() {
    if (!selectedAddressId) {
      toast.error("Choose a delivery address.");
      setStep(1);
      return;
    }
    setPlacing(true);
    setPlaceError(null);
    try {
      const res = await clientFetch<{ order: Order; checkout_url: string | null }>({
        endpoint: "/orders/checkout",
        method: "POST",
        includeAuth: true,
        data: {
          address_id: selectedAddressId,
          payment_method: paymentMethod,
          coupon_code: coupon?.code,
        },
      });
      if (res.error || !res.data) {
        const message = extractErrorMessage(res.error, "Couldn't place your order.");
        setPlaceError(message);
        toast.error(message);
        return;
      }
      const { order, checkout_url } = res.data;
      // Remember the order so the success page can recover it after the Stripe
      // round-trip even if the return URL omits the id.
      sessionStorage.setItem("tolivera_last_order", order.id);
      await refresh();

      if (paymentMethod === "CARD" && checkout_url) {
        window.location.href = checkout_url;
      } else {
        router.push(`${pageRoutes.CHECKOUT}/success?order=${order.id}`);
      }
    } catch {
      const message = "Couldn't place your order.";
      setPlaceError(message);
      toast.error(message);
    } finally {
      setPlacing(false);
    }
  }

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      {/* ---------------- Left: steps ---------------- */}
      <div className="min-w-0">
        {/* Header */}
        <header>
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            Secure checkout
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Checkout
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            A few quick steps — your details are encrypted and never shared.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <HeaderBadge icon={Lock}>SSL secured</HeaderBadge>
            <HeaderBadge icon={Banknote}>Cash on delivery</HeaderBadge>
            <HeaderBadge icon={Truck}>Fast delivery</HeaderBadge>
          </div>
        </header>

        <Stepper step={step} />

        <div className="space-y-4">
          {/* Step 1 — Address */}
          <StepCard
            n={1}
            icon={MapPin}
            title="Delivery address"
            subtitle="Choose where you want your order delivered."
            step={step}
            summary={selectedAddress ? formatAddress(selectedAddress) : undefined}
            onEdit={() => setStep(1)}
          >
            {!addressesLoaded ? (
              <Skeleton className="h-24 w-full rounded-2xl" />
            ) : (
              <div className="space-y-3">
                {addresses.map((address) =>
                  editingId === address.id ? (
                    <div
                      key={address.id}
                      className="rounded-2xl border border-border p-5"
                    >
                      <h3 className="mb-4 font-display text-lg font-semibold">
                        Edit address
                      </h3>
                      <AddressForm
                        address={address}
                        onSaved={(updated) => {
                          setAddresses((prev) =>
                            prev.map((a) =>
                              a.id === updated.id ? { ...a, ...updated } : a
                            )
                          );
                          setEditingId(null);
                        }}
                        onCancel={() => setEditingId(null)}
                      />
                    </div>
                  ) : (
                    <AddressOption
                      key={address.id}
                      address={address}
                      selected={selectedAddressId === address.id}
                      onSelect={() => setSelectedAddressId(address.id)}
                      onEdit={() => {
                        setShowAddressForm(false);
                        setEditingId(address.id);
                      }}
                    />
                  )
                )}

                {showAddressForm ? (
                  <div className="rounded-2xl border border-border p-5">
                    <h3 className="mb-4 font-display text-lg font-semibold">
                      Add a new address
                    </h3>
                    <AddressForm
                      onSaved={(address) => {
                        setAddresses((prev) => [address, ...prev]);
                        setSelectedAddressId(address.id);
                        setShowAddressForm(false);
                      }}
                      onCancel={
                        addresses.length > 0 ? () => setShowAddressForm(false) : undefined
                      }
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setShowAddressForm(true);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-secondary/30 hover:text-foreground"
                  >
                    <Plus className="size-4" />
                    Add a new address
                  </button>
                )}

                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedAddressId || editingId !== null}
                  className="group h-14 w-full rounded-full text-base transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Continue to review
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </div>
            )}
          </StepCard>

          {/* Step 2 — Review & shipping */}
          <StepCard
            n={2}
            icon={Package}
            title="Review & shipping"
            subtitle="Confirm your items and delivery."
            step={step}
            summary={`${cart.lines.length} ${cart.lines.length === 1 ? "item" : "items"} · ${formatEGP(itemsTotal)}`}
            onEdit={() => setStep(2)}
          >
            <ul className="space-y-3">
              {cart.lines.map((line) => (
                <li
                  key={line.product_id}
                  className="flex items-center gap-3 rounded-2xl bg-secondary/30 p-3"
                >
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-secondary ring-1 ring-border/60">
                    {line.image && (
                      <Image
                        src={line.image}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{line.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Eau de parfum · Qty {line.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatEGP(line.line_total)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center gap-2.5 rounded-2xl bg-secondary/30 px-4 py-3">
              <Truck className="size-4 shrink-0 text-primary" />
              <span className="text-sm text-muted-foreground">Standard delivery</span>
              <span className="ml-auto text-sm font-medium">2–5 business days</span>
            </div>

            {/* Coupon */}
            <div className="mt-4">
              {coupon ? (
                <div className="flex items-center justify-between rounded-2xl border border-border bg-secondary/40 px-4 py-3 text-sm">
                  <span>
                    Coupon <span className="font-medium">{coupon.code}</span> applied
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code"
                      className="h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm uppercase outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={applyCoupon}
                      disabled={couponLoading || !couponInput.trim()}
                      className="rounded-xl"
                    >
                      {couponLoading ? "Applying…" : "Apply"}
                    </Button>
                  </div>
                  {couponError && (
                    <p className="mt-1.5 text-xs text-destructive">{couponError}</p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5 flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setStep(1)}
                className="rounded-full"
              >
                Back
              </Button>
              <Button
                onClick={() => setStep(3)}
                className="h-12 flex-1 rounded-full text-base"
              >
                Continue to payment
              </Button>
            </div>
          </StepCard>

          {/* Step 3 — Payment */}
          <StepCard
            n={3}
            icon={CreditCard}
            title="Payment"
            subtitle="Choose how you'd like to pay."
            step={step}
          >
            <div className="space-y-3">
              <PaymentOption
                icon={CreditCard}
                title="Pay by card"
                desc="Secure payment via Stripe."
                selected={paymentMethod === "CARD"}
                onSelect={() => {
                  setPaymentMethod("CARD");
                  setPlaceError(null);
                }}
              />
              <PaymentOption
                icon={Banknote}
                title="Cash on delivery"
                desc="Pay when your order arrives."
                selected={paymentMethod === "CASH"}
                onSelect={() => {
                  setPaymentMethod("CASH");
                  setPlaceError(null);
                }}
              />
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              {paymentMethod === "CARD"
                ? "You'll be redirected to Stripe's secure page to complete payment."
                : "Your order will be placed now and paid in cash on delivery."}
            </p>

            {placeError && (
              <p
                role="alert"
                className="mt-4 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                {placeError}
              </p>
            )}

            <div className="mt-5 flex gap-3">
              <Button
                variant="ghost"
                className="rounded-full"
                onClick={() => {
                  setPlaceError(null);
                  setStep(2);
                }}
              >
                Back
              </Button>
              <Button
                onClick={placeOrder}
                disabled={placing}
                className="group h-14 flex-1 rounded-full text-base transition-transform duration-200 hover:-translate-y-0.5"
              >
                {placing ? (
                  "Placing order…"
                ) : (
                  <>
                    <Lock className="size-4" />
                    {paymentMethod === "CARD" ? "Continue to payment" : "Place order"}
                  </>
                )}
              </Button>
            </div>
          </StepCard>
        </div>

        {/* Trust strip */}
        <CheckoutTrust className="mt-8" />
      </div>

      {/* ---------------- Right: summary ---------------- */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Order summary
            </h2>
            <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary">
              <ShoppingBag className="size-4" />
            </span>
          </div>

          <ul className="mt-5 space-y-4">
            {cart.lines.map((line) => (
              <li key={line.product_id} className="flex gap-3">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-secondary ring-1 ring-border/60">
                  {line.image && (
                    <Image
                      src={line.image}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{line.name}</p>
                  <p className="text-xs text-muted-foreground">Eau de parfum</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs text-muted-foreground">
                    {line.quantity} × {formatEGP(line.unit_price)}
                  </p>
                  <p className="text-sm font-semibold tabular-nums">
                    {formatEGP(line.line_total)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm">
            <Row label="Subtotal" value={formatEGP(itemsTotal)} />
            {discountTotal > 0 && (
              <Row label="Discount" value={`− ${formatEGP(discountTotal)}`} />
            )}
            <Row label="Shipping" value={formatEGP(shippingFee)} muted />
          </dl>

          <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Total
            </span>
            <span className="font-display text-3xl font-semibold tracking-tight">
              {formatEGP(totalAmount)}
            </span>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            Secure checkout · Cash on delivery available
          </p>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-primary/[0.06] px-4 py-3 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>Your data is protected with 256-bit SSL encryption.</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

function HeaderBadge({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
      <Icon className="size-3.5 text-primary" />
      {children}
    </span>
  );
}

function Stepper({ step }: { step: Step }) {
  const labels = ["Address", "Review", "Payment"];
  return (
    <ol className="my-8 flex items-center">
      {labels.map((label, i) => {
        const n = (i + 1) as Step;
        const active = n === step;
        const done = n < step;
        return (
          <li
            key={label}
            className={cn("flex items-center", i < labels.length - 1 && "flex-1")}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full text-sm font-medium transition-colors duration-200",
                  done
                    ? "bg-primary text-primary-foreground"
                    : active
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/15"
                      : "bg-secondary text-muted-foreground"
                )}
              >
                {done ? <Check className="size-4" /> : n}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-sm",
                  active || done ? "font-medium text-foreground" : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </div>
            {i < labels.length - 1 && (
              <span
                className={cn(
                  "mx-3 h-px flex-1 transition-colors duration-300",
                  done ? "bg-primary/40" : "bg-border"
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function StepCard({
  n,
  icon: Icon,
  title,
  subtitle,
  step,
  summary,
  onEdit,
  children,
}: {
  n: Step;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  step: Step;
  summary?: string;
  onEdit?: () => void;
  children: React.ReactNode;
}) {
  const active = step === n;
  const done = step > n;

  return (
    <section
      className={cn(
        "overflow-hidden rounded-3xl border bg-card transition-shadow duration-200",
        active ? "border-primary/30 shadow-sm" : "border-border"
      )}
    >
      <div className="flex items-center gap-3 p-5 sm:px-6">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl transition-colors",
            active || done ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-semibold tracking-tight">{title}</h2>
          {active ? (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          ) : done && summary ? (
            <p className="truncate text-sm text-muted-foreground">{summary}</p>
          ) : (
            <p className="text-sm text-muted-foreground/70">{subtitle}</p>
          )}
        </div>
        {done && onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Pencil className="size-3.5" />
            Edit
          </button>
        ) : (
          !active && (
            <ChevronDown className="size-5 shrink-0 text-muted-foreground/50" />
          )
        )}
      </div>

      {active && (
        <div className="border-t border-border px-5 pb-6 pt-5 duration-200 animate-in fade-in slide-in-from-top-1 sm:px-6">
          {children}
        </div>
      )}
    </section>
  );
}

function AddressOption({
  address,
  selected,
  onSelect,
  onEdit,
}: {
  address: Address;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl border p-4 transition-all duration-200",
        selected
          ? "border-primary bg-primary/[0.05]"
          : "border-border hover:border-primary/40 hover:shadow-sm"
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="flex min-w-0 flex-1 items-start gap-3 text-left"
      >
        <span
          className={cn(
            "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-muted-foreground/40"
          )}
        >
          {selected && <Check className="size-3.5" />}
        </span>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <MapPin className="size-5" />
        </span>
        <span className="min-w-0 text-sm">
          <span className="font-medium">
            {address.full_name}
            {address.label ? ` · ${address.label}` : ""}
          </span>
          <span className="mt-0.5 block text-muted-foreground">
            {formatAddress(address)}
          </span>
          {address.is_default && (
            <span className="mt-1.5 inline-flex rounded-full bg-[var(--champagne)]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--brass-600)]">
              Default
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        Edit
      </button>
    </div>
  );
}

function PaymentOption({
  icon: Icon,
  title,
  desc,
  selected,
  onSelect,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-200",
        selected
          ? "border-primary bg-primary/[0.05]"
          : "border-border hover:border-primary/40 hover:shadow-sm"
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
        <Icon className="size-5" />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{desc}</span>
      </span>
      <span
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          selected
            ? "border-primary bg-primary text-primary-foreground"
            : "border-muted-foreground/40"
        )}
      >
        {selected && <Check className="size-3.5" />}
      </span>
    </button>
  );
}

function CheckoutTrust({ className }: { className?: string }) {
  const items = [
    { icon: ShieldCheck, title: "Secure payments", desc: "100% safe & encrypted" },
    { icon: Banknote, title: "Cash on delivery", desc: "Pay when you receive" },
    { icon: Truck, title: "Fast delivery", desc: "Across Egypt" },
    { icon: RotateCcw, title: "Easy returns", desc: "14-day hassle-free" },
  ];
  return (
    <section
      className={cn(
        "grid grid-cols-2 gap-4 rounded-3xl border border-border bg-card p-6 lg:grid-cols-4",
        className
      )}
    >
      {items.map(({ icon: Icon, title, desc }) => (
        <div key={title} className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="size-5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

function Row({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={muted ? "text-muted-foreground" : "font-medium text-foreground"}>
        {value}
      </dd>
    </div>
  );
}

function formatAddress(a: Address): string {
  return [a.street, a.city, a.state, a.postal_code, "Egypt"]
    .filter(Boolean)
    .join(", ");
}

/**
 * Pull the human-readable message out of an API error. The backend returns one
 * of two shapes depending on the endpoint: the nested `CustomError`
 * (`{ error: { message } }`) or a flat NestJS-style body (`{ message }`, e.g.
 * "Order total is below the minimum payable amount"). Try both before falling
 * back so the real reason is never swallowed.
 */
function extractErrorMessage(
  error: CustomError | null | undefined,
  fallback: string
): string {
  const flat = error as ({ message?: string } & Partial<CustomError>) | null | undefined;
  return error?.error?.message || flat?.message || fallback;
}
