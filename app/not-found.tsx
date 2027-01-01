import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-svh max-w-7xl flex-col items-start justify-center px-6">
      <h1 className="text-5xl font-bold tracking-[-0.035em] md:text-7xl">Page not found</h1>
      <p className="mt-4 text-lg text-muted-foreground">This address doesn&apos;t lead anywhere on this site.</p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/">Go to the home page</Link>
      </Button>
    </main>
  );
}
