import type { Metadata } from "next";
import { DashboardSection } from "@/components/routes/account";

export const metadata: Metadata = { title: "My Account" };

export default function AccountPage() {
  return <DashboardSection />;
}
