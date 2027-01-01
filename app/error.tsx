"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/resume";

/** Shown if something on a page breaks, in place of a blank screen. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <main id="main" className="mx-auto flex min-h-svh max-w-7xl flex-col items-start justify-center px-6">
      <h1 className="text-5xl font-bold tracking-[-0.035em] md:text-7xl">This page stopped working</h1>
      <p className="mt-4 max-w-lg text-lg text-muted-foreground">
        Try loading it again. If that doesn&apos;t help, you can still reach me at{" "}
        <a href={`mailto:${siteConfig.email}`} className="text-foreground underline underline-offset-4">
          {siteConfig.email}
        </a>
        .
      </p>
      <Button size="lg" className="mt-8" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
