"use client";

import { useState } from "react";
import { Mail, Pencil, Phone, User as UserIcon } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import type { PublicUser } from "@/lib/types";
import { clientFetch } from "@/lib/actions/clientFetch";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";

/**
 * Profile card — read mode by default, inline edit on demand. Email is fixed;
 * name and phone PATCH to /users/me.
 */
export function ProfileCard() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [saving, setSaving] = useState(false);

  function startEdit() {
    setName(user?.name ?? "");
    setPhone(user?.phone ?? "");
    setEditing(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    setSaving(true);
    try {
      const res = await clientFetch<PublicUser>({
        endpoint: "/users/me",
        method: "PATCH",
        includeAuth: true,
        data: { name: name.trim(), phone: phone.trim() || undefined },
      });
      if (res.error || !res.data) {
        toast.error(res.error?.error?.message ?? "Couldn't save your profile.");
        return;
      }
      updateUser(res.data);
      toast.success("Profile updated.");
      setEditing(false);
    } catch {
      toast.error("Couldn't save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      id="details"
      className="scroll-mt-24 rounded-3xl border border-border bg-card p-6 sm:p-8"
    >
      <form onSubmit={save}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
              Your details
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Keep your contact information up to date.
            </p>
          </div>
          {!editing && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={startEdit}
              className="rounded-full"
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <FieldTile icon={Mail} label="Email" value={user?.email} />
          <FieldTile
            icon={UserIcon}
            label="Full name"
            value={user?.name}
            editing={editing}
            input={
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                aria-label="Full name"
                className="mt-1.5 w-full bg-transparent text-sm font-medium outline-none"
              />
            }
          />
          <FieldTile
            icon={Phone}
            label="Phone"
            value={user?.phone || "—"}
            editing={editing}
            input={
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                autoComplete="tel"
                aria-label="Phone"
                placeholder="Add a phone number"
                className="mt-1.5 w-full bg-transparent text-sm font-medium outline-none placeholder:font-normal placeholder:text-muted-foreground"
              />
            }
          />
        </div>

        {editing && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button type="submit" disabled={saving} className="rounded-full">
              {saving ? "Saving…" : "Save changes"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditing(false)}
              disabled={saving}
              className="rounded-full"
            >
              Cancel
            </Button>
          </div>
        )}
      </form>
    </section>
  );
}

function FieldTile({
  icon: Icon,
  label,
  value,
  editing,
  input,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: string | null;
  editing?: boolean;
  input?: React.ReactNode;
}) {
  const isEditable = Boolean(input);
  return (
    <div
      className={cn(
        "rounded-2xl border bg-card px-4 py-3 transition-colors",
        editing && isEditable
          ? "border-[var(--champagne)] ring-2 ring-[var(--champagne)]/25"
          : "border-border"
      )}
    >
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </div>
      {editing && isEditable ? (
        input
      ) : (
        <p className="mt-1.5 truncate text-sm font-medium">{value || "—"}</p>
      )}
    </div>
  );
}
