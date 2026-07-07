"use client";

import { useEffect, useState } from "react";
import { Home, MapPin, Pencil, Plus, ShieldCheck, Star, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckboxField, TextField } from "@/components/shared/forms";
import { EmptyState } from "@/components/shared/empty-state";
import {
  createAddress,
  deleteAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
  type AddressInput,
} from "@/lib/api/account";
import { apiErrorMessage } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import type { Address } from "@/lib/types";

const EMPTY: AddressInput = {
  full_name: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postal_code: "",
  country: "EG",
  label: "",
  is_default: false,
};

function AddressCard({
  address,
  busy,
  onEdit,
  onSetDefault,
  onDelete,
}: {
  address: Address;
  busy: boolean;
  onEdit: (address: Address) => void;
  onSetDefault: (address: Address) => void;
  onDelete: (address: Address) => void;
}) {
  const region = [address.city, address.state].filter(Boolean).join(", ");

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
            <Home className="size-5" />
          </span>
          <div>
            <p className="font-serif text-lg font-semibold text-foreground">
              {address.label ?? address.full_name}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">{address.phone}</p>
          </div>
        </div>
        {address.is_default && (
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Default
          </span>
        )}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {address.street}
        <br />
        {region} {address.postal_code}
        {address.country ? `, ${address.country}` : ""}
      </p>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4 text-sm">
        <button
          type="button"
          onClick={() => onEdit(address)}
          className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary"
        >
          <Pencil className="size-4" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onSetDefault(address)}
          disabled={address.is_default || busy}
          className={cn(
            "inline-flex items-center gap-1.5 font-medium transition-colors",
            address.is_default
              ? "cursor-default text-muted-foreground/50"
              : "text-foreground hover:text-primary",
          )}
        >
          <Star className={cn("size-4", address.is_default && "fill-current")} />
          Set as Default
        </button>
        <button
          type="button"
          onClick={() => onDelete(address)}
          disabled={busy}
          className="inline-flex items-center gap-1.5 font-medium text-destructive transition-opacity hover:opacity-80 disabled:opacity-50"
        >
          <Trash2 className="size-4" />
          Delete
        </button>
      </div>
    </div>
  );
}

function AddressDialog({
  open,
  onOpenChange,
  address,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address: Address | null;
  onSaved: (address: Address, isNew: boolean) => void;
}) {
  // Keyed by the parent, so this remounts (and re-seeds) whenever the target changes.
  const [form, setForm] = useState<AddressInput>(() =>
    address
      ? {
          full_name: address.full_name,
          phone: address.phone,
          street: address.street,
          city: address.city,
          state: address.state ?? "",
          postal_code: address.postal_code,
          country: address.country,
          label: address.label ?? "",
          is_default: address.is_default,
        }
      : EMPTY,
  );
  const [saving, setSaving] = useState(false);

  const set =
    (key: keyof AddressInput) => (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async () => {
    const required: (keyof AddressInput)[] = [
      "full_name",
      "phone",
      "street",
      "city",
      "postal_code",
      "country",
    ];
    if (required.some((key) => !form[key]?.toString().trim())) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setSaving(true);
    const res = address
      ? await updateAddress(address.id, form)
      : await createAddress(form);
    setSaving(false);
    if (res.data) {
      onSaved(res.data, !address);
      toast.success(address ? "Address updated." : "Address added.");
    } else {
      toast.error(apiErrorMessage(res.error, "Couldn't save the address."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {address ? "Edit Address" : "Add New Address"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Label (optional)"
            placeholder="Home, Work…"
            wrapperClassName="sm:col-span-2"
            value={form.label ?? ""}
            onChange={set("label")}
          />
          <TextField label="Full name" required value={form.full_name} onChange={set("full_name")} />
          <TextField label="Phone" required value={form.phone} onChange={set("phone")} />
          <TextField
            label="Street address"
            required
            wrapperClassName="sm:col-span-2"
            value={form.street}
            onChange={set("street")}
          />
          <TextField label="City" required value={form.city} onChange={set("city")} />
          <TextField label="State / Governorate" value={form.state ?? ""} onChange={set("state")} />
          <TextField label="Postal code" required value={form.postal_code} onChange={set("postal_code")} />
          <TextField label="Country" required value={form.country} onChange={set("country")} />
          <CheckboxField
            className="sm:col-span-2"
            label="Set as default address"
            checked={form.is_default ?? false}
            onCheckedChange={(checked) => setForm((prev) => ({ ...prev, is_default: checked }))}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="label-caps"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button className="label-caps" onClick={submit} disabled={saving}>
            {saving ? "Saving…" : address ? "Save changes" : "Add address"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AddressBook() {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getAddresses().then((res) => {
      if (active) setAddresses(res.data ?? []);
    });
    return () => {
      active = false;
    };
  }, []);

  const openAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (address: Address) => {
    setEditing(address);
    setDialogOpen(true);
  };

  const handleSaved = (saved: Address, isNew: boolean) => {
    setAddresses((prev) => {
      const list = prev ?? [];
      // When the saved address is default, clear the flag on the others.
      const cleared = saved.is_default
        ? list.map((a) => ({ ...a, is_default: false }))
        : list;
      return isNew
        ? [...cleared, saved]
        : cleared.map((a) => (a.id === saved.id ? saved : a));
    });
    setDialogOpen(false);
  };

  const handleSetDefault = async (address: Address) => {
    setBusyId(address.id);
    const res = await setDefaultAddress(address.id);
    setBusyId(null);
    if (res.data) {
      setAddresses((prev) =>
        prev?.map((a) => ({ ...a, is_default: a.id === address.id })) ?? prev,
      );
      toast.success("Default address updated.");
    } else {
      toast.error(apiErrorMessage(res.error, "Couldn't update the default address."));
    }
  };

  const handleDelete = async (address: Address) => {
    setBusyId(address.id);
    const res = await deleteAddress(address.id);
    setBusyId(null);
    if (res.data?.success) {
      setAddresses((prev) => prev?.filter((a) => a.id !== address.id) ?? prev);
      toast.success("Address deleted.");
    } else {
      toast.error(apiErrorMessage(res.error, "Couldn't delete the address."));
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <MapPin className="size-7 shrink-0 text-primary" />
            <h1 className="font-serif text-3xl font-semibold text-foreground">
              My Addresses
            </h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage your delivery addresses for a faster checkout experience.
          </p>
        </div>
        <Button onClick={openAdd} className="label-caps">
          <Plus className="size-4" />
          Add New Address
        </Button>
      </div>

      {addresses === null ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            // eslint-disable-next-line react/no-array-index-key -- static skeletons
            <Skeleton key={index} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : addresses.length > 0 ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              busy={busyId === address.id}
              onEdit={openEdit}
              onSetDefault={handleSetDefault}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-10"
          icon={MapPin}
          title="No addresses yet"
          description="Add a delivery address to speed up checkout."
          action={
            <Button onClick={openAdd} className="label-caps">
              <Plus className="size-4" />
              Add New Address
            </Button>
          }
        />
      )}

      <div className="mt-6 flex items-center gap-4 rounded-2xl border border-border bg-secondary/40 p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-background text-primary">
          <ShieldCheck className="size-5" />
        </span>
        <div className="flex-1">
          <p className="font-medium text-foreground">Secure &amp; Reliable Delivery</p>
          <p className="text-sm text-muted-foreground">
            Your addresses are safe with us. We ensure secure and on-time delivery every time.
          </p>
        </div>
        <Truck className="hidden size-10 shrink-0 text-muted-foreground/30 sm:block" />
      </div>

      <AddressDialog
        key={editing?.id ?? "new"}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        address={editing}
        onSaved={handleSaved}
      />
    </div>
  );
}
