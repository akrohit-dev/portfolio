"use client";

import { motion, useReducedMotion } from "framer-motion";

interface ResultChartProps {
  bars: { label: string; value: number; display: string }[];
  unit: string;
}

/** Before and after bars, drawn from zero so their lengths compare honestly. */
export function ResultChart({ bars, unit }: ResultChartProps) {
  const reduceMotion = useReducedMotion();
  const max = Math.max(...bars.map((b) => b.value));

  return (
    <figure>
      <dl className="space-y-3">
        {bars.map((bar, i) => (
          <div key={bar.label} className="grid grid-cols-[6rem_1fr_4rem] items-center gap-3 text-sm">
            <dt>{bar.label}</dt>
            <dd aria-hidden="true" className="h-3">
              <motion.div
                className={`h-full origin-left ${i === bars.length - 1 ? "bg-primary" : "bg-muted-foreground"}`}
                style={{ width: `${(bar.value / max) * 100}%` }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: reduceMotion ? 0 : 1.1, delay: reduceMotion ? 0 : 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
              />
            </dd>
            <dd className="text-right font-medium tabular-nums">{bar.display}</dd>
          </div>
        ))}
      </dl>
      <figcaption className="mt-3 text-sm text-muted-foreground">{unit}</figcaption>
    </figure>
  );
}
