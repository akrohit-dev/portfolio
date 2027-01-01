"use client";

import { useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Eases mouse-wheel scrolling and in-page links. Touch screens already scroll smoothly,
 * so they use the browser's own scrolling, as do visitors who prefer reduced motion.
 */
export function SmoothScroll() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
    return () => lenis.destroy();
  }, [reduceMotion]);

  return null;
}
