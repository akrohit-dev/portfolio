"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & { thumbLabel?: string; thumbText?: string }
>(({ className, thumbLabel, thumbText, ...props }, ref) => {
  const before = React.useRef(props.value);
  return (
    <SliderPrimitive.Root
      ref={ref}
      // A swipe up or down that starts here scrolls the page: the browser takes the touch over
      // and cancels it, so the value it changed on the way is put back. (Radix blocks scrolling inline, hence the !)
      onPointerDown={() => void (before.current = props.value)}
      onPointerCancel={() => before.current && props.onValueChange?.(before.current)}
      className={cn("relative flex w-full !touch-pan-y select-none items-center py-4", className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1 w-full grow bg-border">
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={thumbLabel}
        aria-valuetext={thumbText}
        className="relative block h-5 w-5 cursor-grab rounded-sm border-2 border-primary bg-background transition-transform duration-200 after:absolute hover:scale-110 active:scale-125 active:cursor-grabbing after:-inset-3"
      />
    </SliderPrimitive.Root>
  );
});
Slider.displayName = "Slider";

export { Slider };
