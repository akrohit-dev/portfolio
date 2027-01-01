"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { education, siteConfig } from "@/data/resume";

const Gearbox = dynamic(() => import("@/components/three/gearbox"), { ssr: false });

// Gearbox positions these by index, so keep the order. `below` hangs the label under the part
const labels = [
  { name: "Sun gear", detail: "24 teeth, input", below: true },
  { name: "Planet gears", detail: "3 × 18 teeth", below: false },
  { name: "Ring gear", detail: "60 teeth, held", below: true },
  { name: "Carrier", detail: "output, 3.5 : 1", below: false },
];

const [degree] = education;
const facts = [
  { label: "CGPA", value: degree.score },
  { label: "Studying at", value: degree.institution },
  { label: "Based in", value: siteConfig.location },
];

const column =
  "pointer-events-none absolute inset-x-0 bottom-0 top-[44%] mx-auto flex max-w-7xl flex-col justify-center px-6 side:top-16";

/** Hero and About share one pinned scene: scrolling takes the gearbox apart. */
export function Intro() {
  const section = useRef<HTMLElement>(null);
  const labelElements = useRef<(HTMLElement | null)[]>([]);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  const explode = useTransform(scrollYProgress, [0.06, 0.7], [0, 1]);
  const heroOpacity = useTransform(scrollYProgress, [0.08, 0.32], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0.08, 0.32], [0, reduceMotion ? 0 : -70]);
  const aboutOpacity = useTransform(scrollYProgress, [0.42, 0.66], [0, 1]);
  const aboutY = useTransform(scrollYProgress, [0.42, 0.66], [reduceMotion ? 0 : 70, 0]);
  // Hidden text must not be clickable or focusable
  const heroVisibility = useTransform(heroOpacity, (o) => (o === 0 ? "hidden" : "visible"));
  const aboutVisibility = useTransform(aboutOpacity, (o) => (o === 0 ? "hidden" : "visible"));

  return (
    <section ref={section} className="relative h-[280vh]">
      <div id="home" className="absolute inset-x-0 top-0 h-1/2" />
      <div id="about" className="absolute inset-x-0 bottom-0 h-1/2" />

      <div className="sticky top-0 h-svh overflow-hidden">
        <Gearbox progress={explode} labels={labelElements} animate={!reduceMotion} />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 short:hidden compact:hidden">
          {labels.map(({ name, detail, below }, i) => (
            <div
              key={name}
              ref={(element) => void (labelElements.current[i] = element)}
              className="absolute left-0 top-0 opacity-0 will-change-transform"
            >
              <div
                className={`absolute left-0 flex -translate-x-1/2 items-center whitespace-nowrap text-center text-xs leading-tight sm:text-sm ${
                  below ? "top-1 flex-col-reverse" : "bottom-1 flex-col"
                }`}
              >
                <span className="py-1">
                  <span className="block font-semibold">{name}</span>
                  <span className="text-muted-foreground">{detail}</span>
                </span>
                <span className="h-5 w-px bg-foreground lg:h-9" />
              </div>
            </div>
          ))}
        </div>

        <motion.div style={{ opacity: heroOpacity, y: heroY, visibility: heroVisibility }} className={column}>
          <div className="pointer-events-auto w-fit max-w-xl">
            <h1 className="text-[clamp(3rem,min(15vw,17svh),4.5rem)] side:text-[min(9.5vw,19svh)] 2xl:text-[min(9.5rem,19svh)] font-bold leading-[0.86] tracking-[-0.045em]">
              AK
              <br />
              Rohit
            </h1>
            <p className="mt-6 max-w-md text-lg leading-snug short:mt-3 short:max-w-xs short:text-sm compact:mt-4 compact:text-base compact:leading-snug lg:mt-8 lg:text-xl">
              Mechanical engineering student working on component design, FEA, and CFD and thermal analysis. Open to
              research opportunities.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 short:mt-3 compact:mt-4 compact:[&>*]:px-4 lg:mt-8">
              <Button asChild size="lg">
                <a href="#projects">
                  See projects <ArrowDown />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#contact">Contact</a>
              </Button>
            </div>
          </div>
        </motion.div>

        <motion.div style={{ opacity: aboutOpacity, y: aboutY, visibility: aboutVisibility }} className={column}>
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
        </motion.div>
      </div>
    </section>
  );
}
