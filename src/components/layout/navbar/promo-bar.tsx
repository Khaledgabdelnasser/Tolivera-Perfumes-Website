import { FREE_SHIPPING_LABEL } from "@/constants";

/** Slim announcement strip at the very top of the header. */
export function PromoBar() {
  return (
    <div className="bg-primary text-primary-foreground">
      <div className="container flex h-9 items-center justify-center">
        <p className="label-caps text-center text-[0.66rem] text-primary-foreground/90">
          {FREE_SHIPPING_LABEL}
        </p>
      </div>
    </div>
  );
}
