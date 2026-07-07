import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/shared/logo";
import { pageRoutes } from "@/constants";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-20 text-center">
      <LogoMark className="size-16 text-primary/30" />
      <div>
        <p className="eyebrow mb-2">404</p>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Page not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild className="label-caps">
          <Link href={pageRoutes.HOME}>Back home</Link>
        </Button>
        <Button asChild variant="outline" className="label-caps">
          <Link href={pageRoutes.SHOP}>Shop the collection</Link>
        </Button>
      </div>
    </div>
  );
}
