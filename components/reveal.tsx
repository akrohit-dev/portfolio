"use client";

import { useEffect, useRef } from "react";

/**
 * Brings content in as it scrolls into view; the motion itself is CSS (see globals.css).
 * Content is only ever hidden here, after the page is running and while still off screen,
 * so it is readable without JavaScript.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number; // milliseconds
  className?: string;
}) {
  const block = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = block.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    element.dataset.reveal = "wait";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        element.dataset.reveal = "in";
      },
      { rootMargin: "0px 0px -9% 0px" }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, []);

  return (
    <div ref={block} className={className} style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}>
      {children}
    </div>
  );
}
