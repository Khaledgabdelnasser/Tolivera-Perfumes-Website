"use client";

import { useState } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { clientFetch } from "@/lib/actions/clientFetch";
import type { Address } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface AddressFormProps {
  /** When provided, the form edits this address (PATCH) instead of creating one (POST). */
  address?: Address;
  onSaved: (address: Address) => void;
  onCancel?: () => void;
}

const REQUIRED = ["full_name", "phone", "street", "city", "postal_code"] as const;

export function AddressForm({ address, onSaved, onCancel }: AddressFormProps) {
  const isEdit = Boolean(address);
  const [form, setForm] = useState({
    full_name: address?.full_name ?? "",
    phone: address?.phone ?? "",
    street: address?.street ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "",
    postal_code: address?.postal_code ?? "",
    label: address?.label ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const key of REQUIRED) {
      if (!form[key].trim()) errs[key] = "Required";
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      const res = await clientFetch<Address>({
        endpoint: isEdit ? `/addresses/${address!.id}` : "/addresses",
        method: isEdit ? "PATCH" : "POST",
        includeAuth: true,
        data: { ...form, country: "EG" },
      });
      if (res.error || !res.data) {
        toast.error(res.error?.error?.message ?? "Couldn't save the address.");
        return;
      }
      toast.success(isEdit ? "Address updated." : "Address saved.");
      onSaved(res.data);
    } catch {
      toast.error("Couldn't save the address.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Full name" error={errors.full_name} className="sm:col-span-2">
        <input
          value={form.full_name}
          onChange={(e) => set("full_name", e.target.value)}
          className={inputClass(Boolean(errors.full_name))}
          autoComplete="name"
        />
      </Field>
      <Field label="Phone" error={errors.phone}>
        <input
          value={form.phone}
          onChange={(e) => set("phone", e.target.value)}
          className={inputClass(Boolean(errors.phone))}
          inputMode="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
        />
      </Field>
      <Field label="Label (optional)" error={errors.label}>
        <input
          value={form.label}
          onChange={(e) => set("label", e.target.value)}
          className={inputClass(false)}
          placeholder="Home, Work…"
        />
      </Field>
      <Field label="Street address" error={errors.street} className="sm:col-span-2">
        <input
          value={form.street}
          onChange={(e) => set("street", e.target.value)}
          className={inputClass(Boolean(errors.street))}
          autoComplete="street-address"
        />
      </Field>
      <Field label="City" error={errors.city}>
        <input
          value={form.city}
          onChange={(e) => set("city", e.target.value)}
          className={inputClass(Boolean(errors.city))}
          autoComplete="address-level2"
        />
      </Field>
      <Field label="Governorate" error={errors.state}>
        <input
          value={form.state}
          onChange={(e) => set("state", e.target.value)}
          className={inputClass(false)}
          autoComplete="address-level1"
        />
      </Field>
      <Field label="Postal code" error={errors.postal_code}>
        <input
          value={form.postal_code}
          onChange={(e) => set("postal_code", e.target.value)}
          className={inputClass(Boolean(errors.postal_code))}
          inputMode="numeric"
          autoComplete="postal-code"
        />
      </Field>
      <Field label="Country">
        <input value="Egypt" disabled className={cn(inputClass(false), "opacity-60")} />
      </Field>

      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : isEdit ? "Save changes" : "Save address"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function inputClass(hasError: boolean): string {
  return cn(
    "h-11 w-full rounded-md border bg-card px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring/40",
    hasError ? "border-destructive" : "border-input focus-visible:border-ring"
  );
}

function Field({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="text-sm font-medium">{label}</label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
