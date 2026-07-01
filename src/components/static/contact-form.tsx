"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

const INPUT =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

/**
 * Presentational contact form. There's no contact endpoint yet (backend ask),
 * so on submit we acknowledge locally rather than dropping the message silently.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim() || !email.trim() || !message.trim()) return;
        toast.success("Thanks for reaching out — we'll be in touch.");
        setName("");
        setEmail("");
        setMessage("");
      }}
      className="space-y-4"
    >
      <div>
        <label htmlFor="c-name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="c-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`${INPUT} mt-1.5`}
          autoComplete="name"
          required
        />
      </div>
      <div>
        <label htmlFor="c-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="c-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${INPUT} mt-1.5`}
          autoComplete="email"
          required
        />
      </div>
      <div>
        <label htmlFor="c-message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="c-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          className={`${INPUT} mt-1.5 h-auto py-2.5`}
          required
        />
      </div>
      <Button type="submit">Send message</Button>
    </form>
  );
}
