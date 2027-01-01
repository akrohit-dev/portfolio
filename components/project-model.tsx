"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useInView, useReducedMotion } from "framer-motion";
import nanofluidStill from "@/assets/nanofluid.webp";
import wireRopeStill from "@/assets/wire-rope.webp";
import { ModelFrame, type ModelStatus } from "@/components/model-frame";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const Nanofluid = dynamic(() => import("@/components/three/nanofluid"), { ssr: false });
const WireRope = dynamic(() => import("@/components/three/wire-rope"), { ssr: false });

const ROOM = 20; // °C

/** What steel looks like at a temperature: oxide tints first, then incandescence. */
function steelAt(celsius: number) {
  if (celsius < 190) return "bare steel";
  if (celsius < 245) return "straw oxide";
  if (celsius < 285) return "purple oxide";
  if (celsius < 340) return "blue oxide";
  if (celsius < 530) return "grey oxide";
  if (celsius < 700) return "dull red";
  if (celsius < 830) return "cherry red";
  return "orange";
}

function Control({ label, value, onChange, max = 100, min = 0, text }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  text: string;
}) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] items-center gap-x-4 sm:grid-cols-[7.5rem_minmax(0,18rem)_1fr]">
      <span>{label}</span>
      <Slider thumbLabel={label} thumbText={text} min={min} max={max} value={[value]} onValueChange={([v]) => onChange(v)} />
      <span aria-hidden="true" className="col-start-2 tabular-nums text-foreground sm:col-start-3">
        {text}
      </span>
    </div>
  );
}

/** Controls keep their place while the model loads, and go if there will only be a picture. */
function Controls({ status, children }: { status: ModelStatus; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "needs-script transition-opacity duration-500",
        status === "loading" && "invisible opacity-0",
        status === "picture" && "hidden"
      )}
    >
      {children}
    </div>
  );
}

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
  const [celsius, setCelsius] = useState(ROOM);
  const [amount, setAmount] = useState(70);
  const [status, setStatus] = useState<ModelStatus>("loading");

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

  if (id === "wire-rope") {
    return (
      <figure ref={figure}>
        <ModelFrame
          label="3D model of a steel crane rope: six strands of nineteen wires round a core, held in a forged socket"
          picture={wireRopeStill}
          load={load}
          onStatus={setStatus}
          className="relative -mr-6 h-[320px] sm:h-[440px] lg:h-[560px]"
          pictureClassName="inset-0 h-full w-full"
        >
          {(events) => <WireRope {...events} open={open / 100} celsius={celsius} animate={animate} />}
        </ModelFrame>
        <figcaption className="mt-2 text-sm text-muted-foreground">
          <Controls status={status}>
            <Control label="Unlay strands" value={open} onChange={setOpen} text={`${open}%`} />
            <Control label="Heat the steel" value={celsius} onChange={setCelsius} min={ROOM} max={950} text={`${celsius} °C, ${steelAt(celsius)}`} />
            <p className="mt-3">Typical colours of heated steel. They are not the temperatures used in the project.</p>
          </Controls>
        </figcaption>
      </figure>
    );
  }

  return (
    <figure ref={figure}>
      <ModelFrame
        label="3D illustration of alumina particles circulating in a beaker of fluid on a hotplate"
        picture={nanofluidStill}
        load={load}
        onStatus={setStatus}
        className="relative h-[380px] sm:h-[460px] lg:h-[580px]"
        pictureClassName="inset-0 h-full w-full"
      >
        {(events) => <Nanofluid {...events} amount={amount / 100} animate={animate} />}
      </ModelFrame>
      <figcaption className="mt-2 text-sm text-muted-foreground">
        <Controls status={status}>
          <Control label="Add alumina" value={amount} onChange={setAmount} text={amount === 0 ? "base fluid only" : `${amount}%`} />
        </Controls>
        <p className="mt-3">Particles pick up heat at the plate and carry it round. An illustration, not to scale.</p>
      </figcaption>
    </figure>
  );
}
