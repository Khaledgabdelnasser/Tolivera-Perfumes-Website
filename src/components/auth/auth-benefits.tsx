import { Heart, Package, Sparkles, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

/** Small horizontal benefits row beneath the auth subtitle. Mode-aware. */
export function AuthBenefits({
  mode,
  className,
}: {
  mode: "login" | "register";
  className?: string;
}) {
  const items =
    mode === "register"
      ? [
          { icon: Heart, label: "Save your favorites" },
          { icon: Package, label: "Track orders" },
          { icon: Zap, label: "Faster checkout" },
          { icon: Sparkles, label: "Exclusive launches" },
        ]
      : [
          { icon: Package, label: "Track orders" },
          { icon: Heart, label: "Save favorites" },
          { icon: Zap, label: "Faster checkout" },
        ];

  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-2", className)}>
      {items.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Icon className="size-3.5 text-accent" />
          {label}
        </li>
      ))}
    </ul>
  );
}
