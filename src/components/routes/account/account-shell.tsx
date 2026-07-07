"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { pageRoutes } from "@/constants";
import { AccountSidebar } from "./account-sidebar";

const TITLES: Record<string, string> = {
  [pageRoutes.ACCOUNT]: "Dashboard",
  [pageRoutes.ORDERS]: "Orders",
  [pageRoutes.ADDRESSES]: "Addresses",
  [pageRoutes.SETTINGS]: "Account Settings",
};

/** Shared layout for the account section pages + wishlist: breadcrumb, unified sidebar, content. */
export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const title = TITLES[pathname] ?? "My Account";

  return (
    <div className="container py-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={pageRoutes.HOME}>Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-6 gap-8 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <div className="mb-8 lg:mb-0">
          <AccountSidebar />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
