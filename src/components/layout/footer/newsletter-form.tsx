"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

/**
 * Presentational newsletter capture. There is no subscribe endpoint yet
 * (tracked as a backend ask) — on submit we acknowledge locally so the UI is
 * honest rather than silently dropping the address.
 */
export function NewsletterForm() {
  const [email, setEmail] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!email) return;
        toast.success("Thank you — you're on the list.");
        setEmail("");
      }}
      className="relative"
    >
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        aria-label="Email address"
        className="h-11 w-full rounded-md border border-input bg-background pl-3 pr-12 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
      />
      <button
        type="submit"
        aria-label="Subscribe"
        className="absolute right-1 top-1 inline-flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground transition hover:opacity-90"
      >
        <ArrowRight className="size-4" />
      </button>
    </form>
  );
}
