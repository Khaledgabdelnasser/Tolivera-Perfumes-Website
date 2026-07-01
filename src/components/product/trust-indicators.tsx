import { RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";

import { cn } from "@/lib/utils";

/** Icon row of purchase reassurances, shown directly under the CTAs. */
const ITEMS = [
  { icon: ShieldCheck, label: "Authentic product" },
  { icon: Wallet, label: "Cash on delivery" },
  { icon: RotateCcw, label: "Easy returns" },
  { icon: Truck, label: "Fast shipping" },
];

export function TrustIndicators({ className }: { className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-2.5 sm:grid-cols-4", className)}>
      {ITEMS.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="flex flex-col items-center gap-1.5 rounded-2xl bg-secondary/40 px-2 py-3 text-center"
        >
          <Icon className="size-4 text-accent" />
          <span className="text-[11px] font-medium leading-tight text-muted-foreground">
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}
