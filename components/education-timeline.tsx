"use client";

import { motion } from "framer-motion";
import { education } from "@/data/resume";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export function EducationTimeline() {
  return (
    <section id="education" className="mx-auto max-w-5xl px-6 py-24">
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mb-14 text-center"
      >
        <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">
          Academic Journey
        </p>
        <h2 className="font-heading text-4xl font-bold text-text-primary">
          Education
        </h2>
      </motion.div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[38px] top-0 bottom-0 w-px bg-gradient-to-b from-accent via-border to-transparent" />

        <div className="space-y-8 pl-16">
          {education.map((item, index) => (
            <motion.div
              key={item.degree}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative"
            >
              {/* Dot */}
              <div
                className={cn(
                  "absolute -left-[42px] top-6 flex h-8 w-8 items-center justify-center rounded-full border",
                  item.current
                    ? "border-accent bg-accent/10"
                    : "border-border bg-surface"
                )}
              >
                <GraduationCap
                  className={cn(
                    "h-4 w-4",
                    item.current ? "text-accent" : "text-text-muted"
                  )}
                />
              </div>

              {/* Card */}
              <div
                className={cn(
                  "rounded-2xl border bg-surface p-6 transition-colors hover:border-accent/30",
                  item.current ? "border-accent/30" : "border-border"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    {item.current && (
                      <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                        Current
                      </span>
                    )}
                    <h3 className="mt-1 font-heading text-lg font-semibold text-text-primary">
                      {item.degree}
                    </h3>
                    <p className="mt-1 text-sm text-text-secondary">
                      {item.institution} · {item.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-text-muted">{item.period}</p>
                    <p className="mt-1 text-sm font-semibold text-accent">
                      {item.score}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
