import type { Metadata } from "next";

import { ProfileHub } from "@/components/account/profile-hub";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfilePage() {
  return <ProfileHub />;
}
