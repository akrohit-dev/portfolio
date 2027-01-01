"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useInView, useReducedMotion } from "framer-motion";
import { Slider } from "@/components/ui/slider";

const Nanofluid = dynamic(() => import("@/components/three/nanofluid"), { ssr: false });
const WireRope = dynamic(() => import("@/components/three/wire-rope"), { ssr: false });

/**
 * The 3D illustration beside a project. It is prepared while the visitor is still on the
 * intro, one model at a time, or sooner if they scroll towards it.
 */
export function ProjectModel({ id, order }: { id: string; order: number }) {
  const figure = useRef<HTMLElement>(null);
  const near = useInView(figure, { once: true, margin: "1400px" });
  const [idle, setIdle] = useState(false);
  const load = near || idle;
  const animate = !useReducedMotion();
  const [open, setOpen] = useState(35);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const loadAfter = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), ms + order * 700);
    };
    const onScroll = () => loadAfter(400); // building a model mid-scroll would drop frames
    loadAfter(1500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [order]);

  return (
    <figure ref={figure}>
      <div className={id === "wire-rope" ? "-mr-6 h-[340px] md:h-[560px] xl:-mr-20" : "h-[380px] md:h-[560px]"}>
        {load && id === "nanofluid" && <Nanofluid animate={animate} />}
        {load && id === "wire-rope" && <WireRope open={open / 100} animate={animate} />}
      </div>
      <figcaption className="text-sm text-muted-foreground">
        {id === "wire-rope" ? (
          <div className="flex items-center gap-4">
            <span className="shrink-0">Unlay the strands</span>
            <Slider
              className="max-w-xs"
              thumbLabel="Unlay the strands"
              value={[open]}
              onValueChange={([value]) => setOpen(value)}
            />
          </div>
        ) : (
          "Alumina particles circulating in warm fluid. An illustration, not to scale."
        )}
      </figcaption>
    </figure>
  );
}
