import type { Metadata } from "next";
import { SettingsSection } from "@/components/routes/account";

export const metadata: Metadata = { title: "Account Settings" };

export default function SettingsPage() {
  return <SettingsSection />;
}
