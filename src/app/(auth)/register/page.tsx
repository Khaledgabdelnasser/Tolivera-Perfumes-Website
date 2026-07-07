import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCookie } from "@/lib/session/CookiesActions";
import { CookiesNames } from "@/lib/types";
import { AuthAside, RegisterForm } from "@/components/routes/auth";
import { Logo } from "@/components/shared/logo";
import { pageRoutes } from "@/constants";

export const metadata: Metadata = { title: "Create Account" };

export default async function RegisterPage() {
  const session = await getCookie(CookiesNames.USER_SESSION);
  if (session?.access_token) redirect(pageRoutes.ACCOUNT);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthAside
        title="Join TOLIVERA"
        subtitle="Create your account to unlock exclusive rewards and a personalised fragrance experience."
      />

      <div className="flex items-center justify-center bg-background p-6 py-12 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
}
