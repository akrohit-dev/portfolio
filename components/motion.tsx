"use client";

import { LazyMotion } from "framer-motion";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Tries again after a dropped connection. Without the engine only small flourishes are missing. */
async function loadEngine() {
  for (let pause = 1000; ; pause *= 3) {
    try {
      return (await import("framer-motion")).domMax;
    } catch {
      if (pause > 9000) return new Promise<never>(() => {}); // give up quietly
      await wait(pause);
    }
  }
}

/** Loads the animation engine after the page itself, so it doesn't hold up the first view. */
export function Motion({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion strict features={loadEngine}>
      {children}
    </LazyMotion>
  );
}
