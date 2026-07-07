"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  LogIn,
  Lock,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Trash2,
  Upload,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TextField } from "@/components/shared/forms";
import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { SafeImage } from "@/components/shared/safe-image";
import { EmptyState } from "@/components/shared/empty-state";
import { useAuth, useCart } from "@/components/providers";
import {
  applyCoupon,
  checkout,
  createAddress,
  getAddresses,
  uploadInstapayProof,
  type AddressInput,
} from "@/lib/api/account";
import { apiErrorMessage, formatPrice } from "@/lib/helpers";
import { pageRoutes } from "@/constants";
import { cn } from "@/lib/utils";
import type { Address, CouponPreview, PaymentMethod } from "@/lib/types";

/** Demo merchant handle shown in the Instapay instructions. */
const INSTAPAY_NUMBER = "0103 456 7890";

const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  hint: string;
  icon: LucideIcon;
}[] = [
  {
    value: "CARD",
    label: "Credit / Debit Card (Stripe)",
    hint: "Pay securely using your card via Stripe.",
    icon: CreditCard,
  },
  {
    value: "INSTAPAY",
    label: "Instapay",
    hint: "Pay easily using your Instapay app.",
    icon: Smartphone,
  },
  {
    value: "CASH",
    label: "Cash on Delivery",
    hint: "Pay when you receive your order.",
    icon: Wallet,
  },
];

const EMPTY_ADDRESS: AddressInput = {
  full_name: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postal_code: "",
  country: "EG",
};

const STEPS = ["Shipping", "Payment", "Review"];

function Stepper({
  current,
  onStep,
}: {
  current: number;
  onStep: (step: number) => void;
}) {
  return (
    <ol className="flex items-center">
      {STEPS.map((label, index) => {
        const n = index + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex items-center">
            <button
              type="button"
              onClick={() => onStep(n)}
              disabled={n >= current}
              className="flex items-center gap-2 disabled:cursor-default"
            >
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full text-sm font-semibold transition-colors",
                  done || active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="size-4" /> : n}
              </span>
              <span
                className={cn(
                  "hidden text-sm font-medium sm:block",
                  active || done ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </button>
            {n < STEPS.length && (
              <span
                className={cn(
                  "mx-2 h-px w-6 sm:w-10",
                  done ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function CheckoutView() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { cart, updateItem, refresh } = useCart();

  const [step, setStep] = useState(1);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AddressInput>(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  const [payment, setPayment] = useState<PaymentMethod>("CARD");
  const [receipt, setReceipt] = useState<File | null>(null);
  const receiptInput = useRef<HTMLInputElement>(null);

  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<CouponPreview | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let active = true;
    void getAddresses().then((res) => {
      if (!active || !res.data) return;
      setAddresses(res.data);
      const preferred = res.data.find((a) => a.is_default) ?? res.data[0];
      setSelectedId(preferred?.id ?? null);
      setShowForm(res.data.length === 0);
      setForm((prev) => ({ ...prev, full_name: user?.name ?? prev.full_name }));
    });
    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, user?.name]);

  if (authLoading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-secondary" />;
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        icon={LogIn}
        title="Sign in to check out"
        description="You need an account to place an order."
        action={
          <Button asChild className="label-caps">
            <Link href={pageRoutes.LOGIN}>Sign in</Link>
          </Button>
        }
      />
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="Add a few fragrances before checking out."
        action={
          <Button asChild className="label-caps">
            <Link href={pageRoutes.SHOP}>Shop the collection</Link>
          </Button>
        }
      />
    );
  }

  const currency = cart.items[0]?.product.currency ?? "AED";
  const totals = applied ?? cart;
  const selectedAddress = addresses.find((a) => a.id === selectedId) ?? null;
  const paymentLabel = PAYMENT_METHODS.find((m) => m.value === payment)?.label ?? "";

  const updateField =
    (key: keyof AddressInput) =>
    (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const saveAddress = async () => {
    const required: (keyof AddressInput)[] = [
      "full_name",
      "phone",
      "street",
      "city",
      "postal_code",
      "country",
    ];
    if (required.some((key) => !form[key]?.toString().trim())) {
      toast.error("Please fill in all required address fields.");
      return;
    }
    setSavingAddress(true);
    const res = await createAddress(form);
    setSavingAddress(false);
    if (res.data) {
      setAddresses((prev) => [...prev, res.data as Address]);
      setSelectedId(res.data.id);
      setShowForm(false);
      setForm(EMPTY_ADDRESS);
      toast.success("Address saved.");
    } else {
      toast.error(apiErrorMessage(res.error, "Could not save the address."));
    }
  };

  const handleApplyCoupon = async () => {
    const code = coupon.trim();
    if (!code) return;
    setApplyingCoupon(true);
    const res = await applyCoupon(code);
    setApplyingCoupon(false);
    if (res.data) {
      setApplied(res.data);
      toast.success(`Coupon ${res.data.coupon.code} applied.`);
    } else {
      setApplied(null);
      toast.error(apiErrorMessage(res.error, "That coupon can't be used."));
    }
  };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(INSTAPAY_NUMBER.replace(/\s/g, ""));
      toast.success("Merchant number copied.");
    } catch {
      toast.error("Couldn’t copy the number.");
    }
  };

  // Step navigation with per-step validation.
  const goNext = () => {
    if (step === 1) {
      if (!selectedId) {
        toast.error("Please select a shipping address.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (payment === "INSTAPAY" && !receipt) {
        toast.error("Please upload your Instapay payment receipt.");
        return;
      }
      setStep(3);
    }
  };
  const goPrev = () => setStep((s) => Math.max(1, s - 1));

  const placeOrder = async () => {
    if (!selectedId) {
      toast.error("Please select a shipping address.");
      setStep(1);
      return;
    }
    if (payment === "INSTAPAY" && !receipt) {
      toast.error("Please upload your Instapay payment receipt.");
      setStep(2);
      return;
    }
    setPlacing(true);

    // INSTAPAY: upload the receipt to the multipart endpoint first, then send its URL.
    let proofUrl: string | undefined;
    if (payment === "INSTAPAY" && receipt) {
      const upload = await uploadInstapayProof(receipt);
      if (!upload.data?.url) {
        setPlacing(false);
        toast.error(
          apiErrorMessage(upload.error, "Couldn't upload your receipt. Please try again."),
        );
        return;
      }
      proofUrl = upload.data.url;
    }

    const res = await checkout({
      address_id: selectedId,
      payment_method: payment,
      coupon_code: applied?.coupon.code,
      instapay_proof_image: proofUrl,
    });

    if (res.data) {
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
        return;
      }
      await refresh();
      toast.success("Order placed! Thank you for shopping with TOLIVERA.");
      router.push(pageRoutes.ACCOUNT);
      return;
    }
    setPlacing(false);
    // Surface the real backend reason (empty cart, bad coupon, missing proof, …).
    toast.error(apiErrorMessage(res.error, "We couldn't place your order."));
  };

  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
              Checkout
            </h1>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              <ShieldCheck className="size-4" />
              Secure checkout
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Complete your order safely and securely.
          </p>
        </div>
        <Stepper current={step} onStep={(n) => n < step && setStep(n)} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Step 1 — Shipping */}
          {step === 1 && (
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-serif text-xl font-semibold text-foreground">
                Shipping Address
              </h2>

              {addresses.length > 0 && (
                <div className="mt-4 space-y-3">
                  {addresses.map((address) => {
                    const selected = selectedId === address.id;
                    return (
                      <button
                        key={address.id}
                        type="button"
                        onClick={() => setSelectedId(address.id)}
                        className={cn(
                          "flex w-full gap-3 rounded-xl border p-4 text-left transition-colors",
                          selected
                            ? "border-primary bg-accent"
                            : "border-border hover:border-primary/40",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                            selected ? "border-primary" : "border-muted-foreground/40",
                          )}
                        >
                          {selected && <span className="size-2 rounded-full bg-primary" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-foreground">
                              {address.full_name}
                            </span>
                            {address.is_default && (
                              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                                Default
                              </span>
                            )}
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {address.street}, {address.city}
                            {address.state ? `, ${address.state}` : ""} {address.postal_code}
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {address.phone}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {addresses.length > 0 && !showForm && (
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Plus className="size-4" />
                  Add New Address
                </button>
              )}

              {showForm && (
                <div className="mt-4 grid gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
                  <TextField
                    label="Full name"
                    required
                    value={form.full_name}
                    onChange={updateField("full_name")}
                  />
                  <TextField
                    label="Phone"
                    required
                    value={form.phone}
                    onChange={updateField("phone")}
                  />
                  <TextField
                    label="Street address"
                    required
                    wrapperClassName="sm:col-span-2"
                    value={form.street}
                    onChange={updateField("street")}
                  />
                  <TextField
                    label="City"
                    required
                    value={form.city}
                    onChange={updateField("city")}
                  />
                  <TextField
                    label="State / Governorate"
                    value={form.state ?? ""}
                    onChange={updateField("state")}
                  />
                  <TextField
                    label="Postal code"
                    required
                    value={form.postal_code}
                    onChange={updateField("postal_code")}
                  />
                  <TextField
                    label="Country"
                    required
                    value={form.country}
                    onChange={updateField("country")}
                  />
                  <div className="flex gap-2 sm:col-span-2">
                    <Button
                      type="button"
                      onClick={saveAddress}
                      disabled={savingAddress}
                      className="label-caps"
                    >
                      {savingAddress ? "Saving…" : "Save address"}
                    </Button>
                    {addresses.length > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setShowForm(false)}
                        className="label-caps"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-5 flex items-start gap-3 rounded-xl bg-muted/50 p-4">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">Secure Checkout</p>
                  <p className="text-xs text-muted-foreground">
                    Your data is protected with 256-bit SSL encryption.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Step 2 — Payment */}
          {step === 2 && (
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-serif text-xl font-semibold text-foreground">
                Payment Method
              </h2>

              <div className="mt-4 space-y-3">
                {PAYMENT_METHODS.map((method) => {
                  const selected = payment === method.value;
                  const Icon = method.icon;
                  return (
                    <div
                      key={method.value}
                      className={cn(
                        "rounded-xl border transition-colors",
                        selected ? "border-primary bg-accent/40" : "border-border",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setPayment(method.value)}
                        className="flex w-full items-center gap-3 p-4 text-left"
                      >
                        <span
                          className={cn(
                            "grid size-4 shrink-0 place-items-center rounded-full border",
                            selected ? "border-primary" : "border-muted-foreground/40",
                          )}
                        >
                          {selected && <span className="size-2 rounded-full bg-primary" />}
                        </span>
                        <Icon className="size-5 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-foreground">
                            {method.label}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {method.hint}
                          </span>
                        </span>
                        {method.value === "CARD" && (
                          <span className="hidden shrink-0 gap-1 sm:flex">
                            {["VISA", "MC", "Pay"].map((brand) => (
                              <span
                                key={brand}
                                className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground"
                              >
                                {brand}
                              </span>
                            ))}
                          </span>
                        )}
                      </button>

                      {selected && method.value === "INSTAPAY" && (
                        <div className="space-y-4 px-4 pb-4">
                          <div className="rounded-lg bg-muted/60 p-4">
                            <p className="text-sm font-medium text-foreground">
                              How to pay with Instapay
                            </p>
                            <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                              {[
                                "Open your Instapay app",
                                "Choose “Transfer Money”",
                                "Enter the merchant mobile number",
                              ].map((s, i) => (
                                <li key={s} className="flex items-center gap-2">
                                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-background text-[11px] font-semibold text-foreground">
                                    {i + 1}
                                  </span>
                                  {s}
                                </li>
                              ))}
                            </ol>
                            <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2">
                              <span className="font-mono text-sm font-medium text-foreground">
                                {INSTAPAY_NUMBER}
                              </span>
                              <button
                                type="button"
                                onClick={copyNumber}
                                aria-label="Copy merchant number"
                                className="text-muted-foreground transition-colors hover:text-primary"
                              >
                                <Copy className="size-4" />
                              </button>
                            </div>
                            <ol
                              start={4}
                              className="mt-3 space-y-2 text-sm text-muted-foreground"
                            >
                              <li className="flex items-center gap-2">
                                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-background text-[11px] font-semibold text-foreground">
                                  4
                                </span>
                                Enter the amount:{" "}
                                <span className="font-medium text-foreground">
                                  {formatPrice(totals.total_amount, currency)}
                                </span>
                              </li>
                              <li className="flex items-center gap-2">
                                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-background text-[11px] font-semibold text-foreground">
                                  5
                                </span>
                                Complete the transfer
                              </li>
                            </ol>
                          </div>

                          <div>
                            <p className="text-sm font-medium text-foreground">
                              Upload Payment Receipt
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Please upload the receipt after payment.
                            </p>
                            <input
                              ref={receiptInput}
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(event) =>
                                setReceipt(event.target.files?.[0] ?? null)
                              }
                            />
                            {receipt ? (
                              <div className="mt-2 flex items-center gap-3 rounded-lg border border-border p-3">
                                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                                  <Check className="size-4 text-success" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-medium text-foreground">
                                    {receipt.name}
                                  </span>
                                  <span className="block text-xs text-muted-foreground">
                                    {(receipt.size / 1024).toFixed(0)} KB
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => receiptInput.current?.click()}
                                  className="text-xs font-medium text-primary hover:underline"
                                >
                                  Change
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setReceipt(null)}
                                  aria-label="Remove receipt"
                                  className="text-muted-foreground transition-colors hover:text-destructive"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => receiptInput.current?.click()}
                                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border py-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                              >
                                <Upload className="size-4" />
                                Upload receipt
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Step 3 — Review */}
          {step === 3 && (
            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-serif text-xl font-semibold text-foreground">
                Review Your Order
              </h2>

              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-foreground">
                      Shipping Address
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  {selectedAddress ? (
                    <div className="mt-2 text-sm text-muted-foreground">
                      <p className="font-medium text-foreground">
                        {selectedAddress.full_name}
                      </p>
                      <p>
                        {selectedAddress.street}, {selectedAddress.city}
                        {selectedAddress.state ? `, ${selectedAddress.state}` : ""}{" "}
                        {selectedAddress.postal_code}
                      </p>
                      <p>{selectedAddress.phone}</p>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      No address selected.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-foreground">
                      Payment Method
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {paymentLabel}
                    {payment === "INSTAPAY" && receipt ? ` · ${receipt.name}` : ""}
                  </p>
                </div>

                <p className="text-xs text-muted-foreground">
                  By placing your order you agree to our Terms of Service and Refund Policy.
                </p>
              </div>
            </section>
          )}

          {/* Step navigation */}
          <div className="flex items-center justify-between gap-3">
            {step > 1 ? (
              <Button variant="outline" onClick={goPrev} className="label-caps">
                <ChevronLeft className="size-4" />
                Back
              </Button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <Button onClick={goNext} className="label-caps">
                {step === 1 ? "Continue to Payment" : "Continue to Review"}
                <ChevronRight className="size-4" />
              </Button>
            ) : (
              <span />
            )}
          </div>
        </div>

        {/* Order Summary */}
        <aside className="h-fit rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-foreground">
              Order Summary
            </h2>
            <span className="text-sm text-muted-foreground">
              {cart.items.length} {cart.items.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="mt-5 space-y-4 border-b border-border pb-5">
            {cart.items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <SafeImage
                  src={item.product.images?.[0]}
                  alt={item.product.name}
                  fit="contain"
                  wrapperClassName="size-16 shrink-0 rounded-md border border-border bg-secondary p-1"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="line-clamp-1 text-sm font-medium text-foreground">
                    {item.product.name}
                  </p>
                  {item.size && (
                    <p className="text-xs text-muted-foreground">{item.size}</p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(item.unit_price, currency)}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <QuantityStepper
                      size="sm"
                      value={item.quantity}
                      min={1}
                      max={item.product.quantity > 0 ? item.product.quantity : 999}
                      onChange={(quantity) => updateItem(item, quantity)}
                    />
                    <span className="text-sm font-semibold text-foreground">
                      {formatPrice(item.line_total, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2 border-b border-border py-5">
            <Input
              placeholder="Enter promo code"
              value={coupon}
              onChange={(event) => setCoupon(event.target.value)}
            />
            <Button
              onClick={handleApplyCoupon}
              disabled={applyingCoupon || !coupon.trim()}
              className="label-caps shrink-0"
            >
              Apply
            </Button>
          </div>

          <dl className="space-y-3 py-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-medium text-foreground">
                {formatPrice(totals.items_total, currency)}
              </dd>
            </div>
            {totals.discount_total > 0 && (
              <div className="flex justify-between text-success">
                <dt>Discount</dt>
                <dd>−{formatPrice(totals.discount_total, currency)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd
                className={cn(
                  "font-medium",
                  totals.shipping_fee > 0 ? "text-foreground" : "text-success",
                )}
              >
                {totals.shipping_fee > 0
                  ? formatPrice(totals.shipping_fee, currency)
                  : "Free"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="font-medium text-foreground">{formatPrice(0, currency)}</dd>
            </div>
          </dl>

          <div className="flex items-center justify-between border-t border-border pt-5">
            <span className="font-semibold text-foreground">Total</span>
            <span className="font-serif text-2xl font-semibold text-foreground">
              {formatPrice(totals.total_amount, currency)}
            </span>
          </div>

          <Button
            size="lg"
            className="label-caps mt-5 w-full"
            onClick={placeOrder}
            disabled={placing}
          >
            <Lock className="size-4" />
            {placing ? "Placing order…" : "Secure Checkout"}
          </Button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3.5" />
            100% Secure Payment
          </p>
        </aside>
      </div>
    </div>
  );
}
