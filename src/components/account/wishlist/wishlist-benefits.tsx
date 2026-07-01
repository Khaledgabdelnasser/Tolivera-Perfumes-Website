import { RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";

/** Trust strip beneath the wishlist (Secure payments · COD · Fast delivery · Easy returns). */
const ITEMS = [
  { icon: ShieldCheck, title: "Secure payments", desc: "100% safe & encrypted" },
  { icon: Wallet, title: "Cash on delivery", desc: "Pay when you receive" },
  { icon: Truck, title: "Fast delivery", desc: "Across Egypt" },
  { icon: RotateCcw, title: "Easy returns", desc: "14-day hassle-free" },
];

export function WishlistBenefits() {
  return (
    <section className="grid grid-cols-2 gap-4 rounded-3xl border border-border bg-card p-6 lg:grid-cols-4">
      {ITEMS.map(({ icon: Icon, title, desc }) => (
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
  );
}
