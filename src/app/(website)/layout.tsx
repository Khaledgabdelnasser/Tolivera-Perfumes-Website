import { Navbar } from "@/components/layout/navbar/navbar";
import { MobileTabBar } from "@/components/layout/navbar/mobile-tab-bar";
import { Footer } from "@/components/layout/footer/footer";
import { CartDrawer } from "@/components/layout/cart-drawer/cart-drawer";

/** Layout for the public storefront: full site chrome (nav, footer, cart, mobile tabs). */
export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      {/* Spacer so the fixed mobile tab bar never covers the footer's last row. */}
      <div aria-hidden className="h-16 lg:hidden" />
      <CartDrawer />
      <MobileTabBar />
    </>
  );
}
