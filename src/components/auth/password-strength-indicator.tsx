import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Live password strength meter + requirement checklist. Pure render from the
 * current value — shows once the user starts typing. Advisory only (it does not
 * block submission, which stays aligned with the API's rules).
 */
export function PasswordStrengthIndicator({ value }: { value: string }) {
  if (!value) return null;

  const reqs = [
    { label: "8+ characters", met: value.length >= 8 },
    { label: "1 number", met: /\d/.test(value) },
    { label: "1 symbol", met: /[^A-Za-z0-9]/.test(value) },
  ];
  const met = reqs.filter((r) => r.met).length;

  const level =
    met <= 1
      ? { label: "Weak", segs: 1, bar: "bg-destructive", text: "text-destructive" }
      : met === 2
        ? { label: "Good", segs: 2, bar: "bg-warning", text: "text-[var(--warning)]" }
        : { label: "Strong", segs: 3, bar: "bg-success", text: "text-success" };

  return (
    <div className="mt-2.5" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-300",
                i < level.segs ? level.bar : "bg-secondary"
              )}
            />
          ))}
        </div>
        <span className={cn("text-xs font-medium", level.text)}>{level.label}</span>
      </div>

      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {reqs.map((r) => (
          <li
            key={r.label}
            className={cn(
              "flex items-center gap-1 text-[11px] transition-colors",
              r.met ? "text-success" : "text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "flex size-3.5 items-center justify-center rounded-full",
                r.met ? "bg-success/15" : "bg-secondary"
              )}
            >
              {r.met && <Check className="size-2.5" />}
            </span>
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
