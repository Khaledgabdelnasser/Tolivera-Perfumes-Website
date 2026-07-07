"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Email capture block. No newsletter endpoint exists yet, so it acknowledges locally. */
export function Newsletter() {
  const [email, setEmail] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!value) return;
    setEmail("");
    toast.success("You're on the list. Welcome to TOLIVERA.");
  };

  return (
    <div>
      <h2 className="font-serif text-2xl font-semibold uppercase tracking-wide text-foreground md:text-3xl">
        Become part of TOLIVERA
      </h2>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        Subscribe and be the first to know about new launches, exclusive offers, and more.
      </p>
      <form onSubmit={submit} className="mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
        <Input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter your email"
          aria-label="Email address"
          className="h-11 flex-1 bg-card"
        />
        <Button type="submit" size="lg" className="label-caps shrink-0">
          Subscribe
        </Button>
      </form>
    </div>
  );
}
