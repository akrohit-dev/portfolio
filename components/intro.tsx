"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import gearboxStill from "@/assets/gearbox.webp";
import { ModelFrame, type ModelStatus } from "@/components/model-frame";
import { ScrollLinked } from "@/components/scroll-linked";
import type { Held } from "@/components/three/gearbox";
import { Button } from "@/components/ui/button";
import { education, siteConfig } from "@/data/resume";
import { cn } from "@/lib/utils";

const Gearbox = dynamic(() => import("@/components/three/gearbox"), { ssr: false });

// Roles and ratios follow from the tooth counts: sun 24, ring 60
const modes: Record<Held, { name: string; result: string; sun: string; ring: string; carrier: string }> = {
  ring: { name: "Ring", result: "3.5 : 1 reduction", sun: "input", ring: "held", carrier: "output" },
  carrier: { name: "Carrier", result: "2.5 : 1, and the output reverses", sun: "input", ring: "output", carrier: "held" },
  sun: { name: "Sun", result: "1.4 : 1 reduction", sun: "held", ring: "input", carrier: "output" },
};

const [degree] = education;
const facts = [
  { label: "CGPA", value: degree.score },
  { label: "Studying at", value: degree.institution },
  { label: "Based in", value: siteConfig.location },
];

const column =
  "intro-text pointer-events-none absolute inset-x-0 bottom-0 top-[44%] mx-auto flex max-w-7xl flex-col justify-center px-6 side:top-16";

/** Hero and About share one pinned scene: scrolling takes the gearbox apart. */
export function Intro() {
  const section = useRef<HTMLElement>(null);
  const labelElements = useRef<(HTMLElement | null)[]>([]);
  const [held, setHeld] = useState<Held>("ring");
  const [status, setStatus] = useState<ModelStatus>("loading");
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  const explode = useTransform(scrollYProgress, [0.04, 0.72], [0, 1]);
  const heroOpacity = useTransform(scrollYProgress, [0.1, 0.34], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0.06, 0.36], [0, reduceMotion ? 0 : -90]);
  const aboutOpacity = useTransform(scrollYProgress, [0.33, 0.56], [0, 1]);
  const aboutY = useTransform(scrollYProgress, [0.33, 0.62], [reduceMotion ? 0 : 90, 0]);
  const controlOpacity = useTransform(scrollYProgress, [0.66, 0.8], [0, 1]);

  const mode = modes[held];
  // Gearbox positions these by index, so keep the order. `below` hangs the label under the part
  const labels = [
    { name: "Sun gear", detail: `24 teeth, ${mode.sun}`, below: true },
    { name: "Planet gears", detail: "3 × 18 teeth", below: false },
    { name: "Ring gear", detail: `60 teeth, ${mode.ring}`, below: true },
    { name: "Carrier", detail: mode.carrier, below: false },
    { name: "Cover", detail: "holds the bearing", below: true },
  ];

  return (
    <section ref={section} aria-label="Introduction" className="intro relative h-[280vh]">
      <div id="home" className="absolute inset-x-0 top-0 h-1/2" />
      <div id="about" className="absolute inset-x-0 bottom-0 h-1/2" />

      <div className="intro-stage sticky top-0 h-svh overflow-hidden">
        <ModelFrame
          label="3D model of a planetary gearbox: a blue sun gear, three planet gears, a ring gear, a carrier and a bearing in a cast cover"
          picture={gearboxStill}
          priority
          onStatus={setStatus}
          className="absolute inset-0"
          // The same place and size that gearbox.tsx gives the live model
          pictureClassName="left-1/2 top-[calc(23.52svh+28.2px)] size-[min(102vw,calc(51.66svh-78.7px))] max-w-none -translate-x-1/2 -translate-y-1/2 side:left-[73.5%] side:top-[calc(50%+32px)] side:size-[min(52.8vw,calc(96svh-61.4px))]"
        >
          {(events) => (
            <Gearbox {...events} progress={explode} labels={labelElements} held={held} animate={!reduceMotion} />
          )}
        </ModelFrame>

        {/* The live model positions these, so they make no sense beside the still picture */}
        <div
          aria-hidden="true"
          className={cn("pointer-events-none absolute inset-0 short:hidden compact:hidden", status !== "live" && "invisible")}
        >
          {labels.map(({ name, detail, below }, i) => (
            <div
              key={name}
              ref={(element) => void (labelElements.current[i] = element)}
              className="absolute left-0 top-0 opacity-0 will-change-transform"
            >
              <div
                className={cn(
                  "absolute left-0 flex -translate-x-1/2 items-center whitespace-nowrap text-center text-xs leading-tight sm:text-sm",
                  below ? "top-1 flex-col-reverse" : "bottom-1 flex-col"
                )}
              >
                <span className="py-1">
                  <span className="block font-semibold">{name}</span>
                  <span className="text-muted-foreground">{detail}</span>
                </span>
                <span className="h-[var(--leader,1.25rem)] w-px bg-foreground lg:h-[var(--leader,2.25rem)]" />
              </div>
            </div>
          ))}
        </div>

        <ScrollLinked opacity={heroOpacity} y={heroY} className={column}>
          <div className="intro-hero pointer-events-auto w-fit max-w-xl">
            <h1 className="text-[clamp(3rem,min(15vw,17svh),4.5rem)] font-bold leading-[0.86] tracking-[-0.045em] side:text-[min(9.5vw,19svh,9.5rem)]">
              AK
              <br />
              Rohit
            </h1>
            <p className="mt-6 max-w-md text-lg leading-snug short:mt-3 short:max-w-xs short:text-sm compact:mt-4 compact:text-base compact:leading-snug lg:mt-8 lg:text-xl">
              Mechanical engineering student working on component design, FEA, and CFD and thermal analysis. Open to
              research opportunities.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 short:mt-3 compact:mt-4 compact:[&>*]:px-4 lg:mt-8">
              <Button asChild size="lg" className="hover:[&_svg]:translate-y-0.5">
                <a href="#projects">
                  See projects <ArrowDown />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#contact">Contact</a>
              </Button>
            </div>
          </div>
        </ScrollLinked>

        <ScrollLinked opacity={aboutOpacity} y={aboutY} className={cn(column, "intro-about")}>
          <div className="pointer-events-auto side:max-w-[38vw] xl:max-w-md">
            <h2 className="sr-only">About</h2>
            <p className="font-display text-[clamp(1.2rem,min(6vw,3svh),2rem)] font-semibold leading-[1.15] tracking-tight side:text-[clamp(1.1rem,min(2.6vw,4.6svh),2.35rem)]">
              I enjoy taking a part from design through simulation to understand how it handles stress, flow and heat.
            </p>
            <p className="mt-3 leading-snug text-muted-foreground short:text-sm compact:text-sm lg:mt-6 lg:text-lg">
              My research interests also include nanofluid synthesis, heat transfer optimisation and material behaviour.
            </p>
            <dl className="mt-4 short:hidden compact:mt-3 compact:text-sm lg:mt-8">
              {facts.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-6 border-t py-1.5 lg:py-3">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </ScrollLinked>

        {/* Needs the room beside the text, so wide screens only */}
        <ScrollLinked
          opacity={controlOpacity}
          className="intro-control pointer-events-none absolute inset-x-0 bottom-6 hidden side:block short:hidden"
        >
          <div className={cn("mx-auto flex max-w-7xl justify-end px-6", status !== "live" && "hidden")}>
            <div role="group" aria-label="Gear to hold still" className="pointer-events-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm">
              <p aria-live="polite" className="text-muted-foreground">
                {mode.result}
              </p>
              <div className="flex items-center rounded-md border border-foreground/25 bg-background/80 p-1">
                <span className="px-2 text-muted-foreground">Hold</span>
                {(Object.keys(modes) as Held[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={held === key}
                    onClick={() => setHeld(key)}
                    className="relative rounded-sm px-3 py-1.5 font-medium transition-colors duration-300 aria-pressed:text-primary-foreground"
                  >
                    {held === key && (
                      <m.span layoutId="held-marker" className="absolute inset-0 rounded-sm bg-primary" transition={{ type: "spring", stiffness: 380, damping: 36 }} />
                    )}
                    <span className="relative">{modes[key].name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollLinked>
      </div>
    </section>
  );
}
