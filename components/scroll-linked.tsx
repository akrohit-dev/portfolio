"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { MotionValue } from "framer-motion";

/**
 * Ties a block's opacity and height offset to scrolling. Unlike framer-motion's own elements it
 * doesn't wait for the animation engine, so the text can't stay hidden if that fails to download.
 */
export function ScrollLinked({ opacity, y, className, children }: {
  opacity: MotionValue<number>;
  y?: MotionValue<number>;
  className?: string;
  children: React.ReactNode;
}) {
  const block = useRef<HTMLDivElement>(null);
  // Hidden blocks must not be clickable or focusable
  const style = () => ({
    opacity: String(opacity.get()),
    visibility: opacity.get() === 0 ? ("hidden" as const) : ("visible" as const),
    transform: y ? `translateY(${y.get()}px)` : "none",
  });
  const [initial] = useState(style);

  useLayoutEffect(() => {
    const apply = () => void Object.assign(block.current!.style, style());
    apply();
    const stops = [opacity.on("change", apply), y?.on("change", apply)];
    return () => stops.forEach((stop) => stop?.());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `style` only reads these two
  }, [opacity, y]);

  return (
    <div ref={block} style={initial} className={className}>
      {children}
    </div>
  );
}
