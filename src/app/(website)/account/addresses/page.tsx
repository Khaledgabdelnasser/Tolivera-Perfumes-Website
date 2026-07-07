import type { Metadata } from "next";
import { AddressesSection } from "@/components/routes/account";

export const metadata: Metadata = { title: "Addresses" };

export default function AddressesPage() {
  return <AddressesSection />;
}
