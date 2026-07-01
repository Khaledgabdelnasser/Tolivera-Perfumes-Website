import { Fingerprint, Lock, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

/** Muted reassurance row beneath the auth form. */
const ITEMS = [
  { icon: ShieldCheck, label: "Secure authentication" },
  { icon: Lock, label: "Encrypted connection" },
  { icon: Fingerprint, label: "Privacy protected" },
];

export function AuthTrustIndicators({ className }: { className?: string }) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground",
        className
      )}
    >
      {ITEMS.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-1.5 text-[11px]">
          <Icon className="size-3.5" />
          {label}
        </li>
      ))}
    </ul>
  );
}
