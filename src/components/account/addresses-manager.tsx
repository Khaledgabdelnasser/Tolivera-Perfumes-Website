"use client";

import { useEffect, useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import type { Address } from "@/lib/types";
import { clientFetch } from "@/lib/actions/clientFetch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/shared/reveal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AddressForm } from "@/components/checkout/address-form";
import { AddAddressButton } from "./add-address-button";
import { AddressCard } from "./address-card";
import { EmptyAddresses } from "./empty-addresses";

/** Premium address book — header, stats, address cards, and add/edit/delete flows. */
export function AddressesManager() {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Address | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await clientFetch<Address[]>({
        endpoint: "/addresses",
        method: "GET",
        includeAuth: true,
        skipCache: true,
      });
      if (active) setAddresses(res.data ?? []);
    })();
    return () => {
      active = false;
    };
  }, []);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(address: Address) {
    setEditing(address);
    setFormOpen(true);
  }

  function handleSaved(saved: Address) {
    setAddresses((prev) => {
      const list = prev ?? [];
      const exists = list.some((a) => a.id === saved.id);
      // A new/updated default demotes the others.
      const next = exists
        ? list.map((a) => (a.id === saved.id ? saved : a))
        : [saved, ...list];
      return saved.is_default
        ? next.map((a) => ({ ...a, is_default: a.id === saved.id }))
        : next;
    });
    setFormOpen(false);
  }

  async function setDefault(id: string) {
    const res = await clientFetch<Address>({
      endpoint: `/addresses/${id}/default`,
      method: "PATCH",
      includeAuth: true,
    });
    if (res.error) {
      toast.error("Couldn't update the default address.");
      return;
    }
    setAddresses((prev) =>
      (prev ?? []).map((a) => ({ ...a, is_default: a.id === id }))
    );
    toast.success("Default address updated.");
  }

  async function confirmDelete() {
    const target = pendingDelete;
    if (!target) return;
    setDeleting(true);
    const res = await clientFetch({
      endpoint: `/addresses/${target.id}`,
      method: "DELETE",
      includeAuth: true,
    });
    setDeleting(false);
    if (res.error) {
      toast.error("Couldn't delete the address.");
      return;
    }
    setAddresses((prev) => (prev ?? []).filter((a) => a.id !== target.id));
    setPendingDelete(null);
    toast.success("Address removed.");
  }

  const hasAddresses = addresses !== null && addresses.length > 0;

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            Your addresses
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Addresses
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Manage your delivery addresses for a seamless experience.
          </p>
        </div>
        {hasAddresses && <AddAddressButton onClick={openAdd} />}
      </div>

      {/* Cards */}
      {addresses === null ? (
        <div className="grid gap-6 sm:grid-cols-2">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      ) : addresses.length === 0 ? (
        <EmptyAddresses onAdd={openAdd} />
      ) : (
        <Reveal className="grid gap-6 sm:grid-cols-2">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={() => openEdit(address)}
              onDelete={() => setPendingDelete(address)}
              onSetDefault={() => setDefault(address.id)}
            />
          ))}
        </Reveal>
      )}

      {/* Reassurance */}
      {hasAddresses && (
        <div className="flex items-center gap-4 rounded-3xl border border-border bg-card p-5 sm:p-6">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
            <ShieldCheck className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">
              Your addresses are secure
            </p>
            <p className="text-sm text-muted-foreground">
              We use industry-standard encryption to keep your information protected.
            </p>
          </div>
          <span className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground sm:flex">
            <Lock className="size-5" />
          </span>
        </div>
      )}

      {/* Add / edit dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editing ? "Edit address" : "Add a new address"}
            </DialogTitle>
            <DialogDescription>
              Deliveries are available across Egypt.
            </DialogDescription>
          </DialogHeader>
          <AddressForm
            address={editing ?? undefined}
            onSaved={handleSaved}
            onCancel={() => setFormOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete address?</DialogTitle>
            <DialogDescription>
              {pendingDelete ? (
                <>
                  <span className="font-medium text-foreground">
                    {pendingDelete.label || pendingDelete.full_name}
                  </span>{" "}
                  will be permanently removed from your address book. This
                  can&apos;t be undone.
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPendingDelete(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
