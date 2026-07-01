"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { AuthBrandPanel } from "./auth-brand-panel";
import { AuthBenefits } from "./auth-benefits";
import { AuthTrustIndicators } from "./auth-trust-indicators";
import { PasswordStrengthIndicator } from "./password-strength-indicator";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const params = useSearchParams();

  // Only honor internal redirect targets (avoid open-redirect).
  const redirectParam = params.get("redirect");
  const redirect =
    redirectParam && redirectParam.startsWith("/")
      ? redirectParam
      : pageRoutes.ACCOUNT;
  const redirectSuffix = redirectParam
    ? `?redirect=${encodeURIComponent(redirectParam)}`
    : "";

  const { login, register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const errs: Record<string, string> = {};
    if (isRegister && name.trim().length < 2) errs.name = "Please enter your full name.";
    if (!EMAIL_RE.test(email.trim())) errs.email = "Enter a valid email address.";
    if (password.length < 8) errs.password = "Use at least 8 characters.";
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const res = isRegister
        ? await register({ name: name.trim(), email: email.trim(), password })
        : await login(email.trim(), password);

      if (res.ok) {
        // Brief success state, then a smooth redirect.
        setSucceeded(true);
        toast.success(isRegister ? "Welcome to Tolivera." : "Welcome back.");
        setTimeout(() => {
          router.push(redirect);
          router.refresh();
        }, 650);
        return;
      }

      const serverFieldErrors: Record<string, string> = {};
      res.fieldErrors?.forEach((f) => {
        serverFieldErrors[f.field] = f.message;
      });
      if (Object.keys(serverFieldErrors).length > 0) setFieldErrors(serverFieldErrors);

      setFormError(
        res.status === 401
          ? "Email or password is incorrect."
          : res.status === 409
            ? "That email is already registered. Try signing in."
            : res.message || "Something went wrong. Please try again."
      );
      setSubmitting(false);
    } catch {
      setFormError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  const busy = submitting || succeeded;

  return (
    <div className="grid lg:min-h-screen lg:grid-cols-2">
      <AuthBrandPanel mode={mode} />

      {/* Form */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-10">
        <style>{`
          .auth-enter { animation: auth-enter 0.55s cubic-bezier(0.22,1,0.36,1) both; }
          @keyframes auth-enter { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
          @media (prefers-reduced-motion: reduce) { .auth-enter { animation: none; } }
        `}</style>

        <div className="auth-enter w-full max-w-sm">
          <h1 className="font-display text-4xl font-semibold tracking-tight">
            {isRegister ? "Begin your fragrance journey" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isRegister
              ? "Create your account to save favorites, track orders, and check out faster."
              : "Continue your fragrance journey."}
          </p>

          <AuthBenefits mode={mode} className="mt-5" />

          {formError && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {formError}
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            {isRegister && (
              <Field label="Full name" htmlFor="name" error={fieldErrors.name}>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass(Boolean(fieldErrors.name))}
                />
              </Field>
            )}

            <Field label="Email" htmlFor="email" error={fieldErrors.email}>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass(Boolean(fieldErrors.email))}
              />
            </Field>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                {!isRegister && (
                  <Link
                    href={pageRoutes.CONTACT_US}
                    className="text-xs text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(inputClass(Boolean(fieldErrors.password)), "pr-10")}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-destructive">{fieldErrors.password}</p>
              )}
              {isRegister && <PasswordStrengthIndicator value={password} />}
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={busy}
              className="h-12 w-full rounded-full text-base transition-transform duration-300 hover:-translate-y-0.5"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {isRegister ? "Creating…" : "Signing in…"}
                </>
              ) : succeeded ? (
                <>
                  <Check className="size-4" />
                  {isRegister ? "Welcome to Tolivera" : "Welcome back"}
                </>
              ) : isRegister ? (
                "Create account"
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <AuthTrustIndicators className="mt-6" />

          <p className="mt-6 text-sm text-muted-foreground">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link
                  href={`${pageRoutes.LOGIN}${redirectSuffix}`}
                  className="text-primary underline underline-offset-4"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to Tolivera?{" "}
                <Link
                  href={`${pageRoutes.SIGNUP}${redirectSuffix}`}
                  className="text-primary underline underline-offset-4"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function inputClass(hasError: boolean): string {
  return cn(
    "h-11 w-full rounded-xl border bg-card px-3.5 text-sm outline-none transition focus-visible:ring-2",
    hasError
      ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/30"
      : "border-input focus-visible:border-[var(--champagne)] focus-visible:ring-[var(--champagne)]/30"
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
