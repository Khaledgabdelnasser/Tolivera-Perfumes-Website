import { cn } from "@/lib/utils";

/**
 * Premium note chips for the auth brand panel — Bergamot · Rose · Amber · Musk.
 * Subtle, low-opacity glass chips that drift gently (CSS, reduced-motion safe).
 */
const NOTES = ["Bergamot", "Rose", "Amber", "Musk"];

export function FloatingFragranceNotes({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-2.5", className)}>
      <style>{`
        @keyframes auth-chip-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .auth-chip { animation: auth-chip-float 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .auth-chip { animation: none; }
        }
      `}</style>
      {NOTES.map((note, i) => (
        <span
          key={note}
          className="auth-chip inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/70 backdrop-blur"
          style={{ animationDelay: `${i * 0.7}s` }}
        >
          <span className="size-1 rounded-full bg-[var(--champagne)]" />
          {note}
        </span>
      ))}
    </div>
  );
}
