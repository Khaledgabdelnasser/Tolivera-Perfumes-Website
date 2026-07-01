"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Lock, RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import { clientFetch } from "@/lib/actions/clientFetch";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { PasswordStrengthIndicator } from "@/components/auth/password-strength-indicator";

/**
 * Security & password settings. Follows the reference: a header + a single
 * premium "Change password" card with a tips column. The change-password flow
 * is real (PATCH /users/me/password → sign out of all devices). The PRD's
 * security-score / change-email / sessions / danger-zone sections are omitted:
 * they have no backend and the image drops them too — no fabricated UI.
 */
export function SettingsForm() {
  const { logout } = useAuth();
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mismatch = confirm.length > 0 && next !== confirm;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (next !== confirm) {
      setError("New passwords don't match.");
      return;
    }
    setSaving(true);
    try {
      const res = await clientFetch({
        endpoint: "/users/me/password",
        method: "PATCH",
        includeAuth: true,
        data: { current_password: current, new_password: next },
      });
      if (res.error) {
        setError(
          res.status === 401
            ? "Your current password is incorrect."
            : res.error.error?.message ?? "Couldn't change your password."
        );
        return;
      }
      // The API revokes all sessions on password change — sign out and re-login.
      toast.success("Password changed. Please sign in again.");
      await logout();
      router.push(pageRoutes.LOGIN);
      router.refresh();
    } catch {
      setError("Couldn't change your password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Header */}
      <header className="relative overflow-hidden">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-accent" />
          Account settings
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          Security &amp; password
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Keep your account secure with a strong password.
        </p>
        <ShieldGraphic className="pointer-events-none absolute -right-2 -top-4 hidden h-32 w-32 text-primary/20 sm:block" />
      </header>

      {/* Change password card */}
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Lock className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Change password
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Changing your password signs you out of all devices.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
          {/* Form */}
          <form onSubmit={submit} className="space-y-5" noValidate>
            <PasswordField
              id="current"
              label="Current password"
              placeholder="Enter current password"
              value={current}
              onChange={setCurrent}
              autoComplete="current-password"
            />
            <div>
              <PasswordField
                id="new"
                label="New password"
                placeholder="Enter new password"
                value={next}
                onChange={setNext}
                autoComplete="new-password"
              />
              <PasswordStrengthIndicator value={next} />
            </div>
            <PasswordField
              id="confirm"
              label="Confirm new password"
              placeholder="Confirm new password"
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
              error={mismatch ? "Passwords don't match." : undefined}
            />
            <Button
              type="submit"
              disabled={saving}
              className="h-[52px] w-full rounded-[14px] text-base sm:w-auto sm:px-8"
            >
              {saving ? "Saving…" : "Change password"}
            </Button>
          </form>

          {/* Tips */}
          <aside className="rounded-2xl bg-secondary/40 p-5 sm:p-6">
            <p className="text-sm font-semibold text-foreground">Password tips</p>
            <ul className="mt-3 space-y-2.5">
              {[
                "Use 8 or more characters",
                "Mix uppercase & lowercase",
                "Include a number",
                "Add a special character",
              ].map((tip) => (
                <li key={tip} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="size-4 shrink-0 text-primary" />
                  {tip}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-start gap-2.5 border-t border-border/60 pt-5 text-xs text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0" />
              <span>Your security is our priority. We never share your data.</span>
            </div>
          </aside>
        </div>
      </section>

      {/* Trust strip */}
      <section className="grid grid-cols-2 gap-4 rounded-3xl border border-border bg-card p-6 lg:grid-cols-4">
        {[
          { icon: ShieldCheck, title: "Secure payments", desc: "100% safe & encrypted" },
          { icon: Wallet, title: "Cash on delivery", desc: "Pay when you receive" },
          { icon: Truck, title: "Fast delivery", desc: "Across Egypt" },
          { icon: RotateCcw, title: "Easy returns", desc: "14-day hassle-free" },
        ].map(({ icon: Icon, title, desc }) => (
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
    </div>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  autoComplete,
  error,
}: {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  error?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={cn(
            "h-[52px] w-full rounded-[14px] border bg-card px-4 pr-11 text-sm outline-none transition-all duration-200 focus-visible:ring-2",
            error
              ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              : "border-input focus-visible:border-primary focus-visible:ring-primary/20"
          )}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

/** Decorative shield-lock backdrop for the header. */
function ShieldGraphic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M32 5l20 7v14c0 12.5-8.5 24-20 28-11.5-4-20-15.5-20-28V12z" />
      <rect x="24" y="30" width="16" height="13" rx="2" />
      <path d="M27 30v-3a5 5 0 0 1 10 0v3" />
      <circle cx="32" cy="36.5" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
