import { AccountShell } from "@/components/account/account-shell";

/**
 * Personal area (the `(profile)` route group). Hosts the account shell — auth
 * guard + sidebar nav — for every /account/* page. The group doesn't affect
 * URLs, so routes stay /account, /account/orders, etc.
 */
export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AccountShell>{children}</AccountShell>;
}
