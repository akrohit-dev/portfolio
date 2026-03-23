"use client";

import { motion } from "framer-motion";
import { skills } from "@/data/resume";
import { cn } from "@/lib/utils";

const categoryColors: Record<string, string> = {
  "Design & Analysis": "text-accent",
  "Practical & Testing": "text-sky-accent",
  "Programming & Tools": "text-purple-400",
};

const barColors: Record<string, string> = {
  "Design & Analysis": "bg-accent",
  "Practical & Testing": "bg-sky-accent",
  "Programming & Tools": "bg-purple-400",
};

export function SkillsSection() {
  return (
    <section id="skills" className="relative mx-auto max-w-5xl px-6 py-24">
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mb-14 text-center"
      >
        <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">
          Capabilities
        </p>
        <h2 className="font-heading text-4xl font-bold text-text-primary">
          Skills & Expertise
        </h2>
      </motion.div>

      {/* Skill categories */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {Object.entries(skills).map(([category, items], catIndex) => (
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: catIndex * 0.1 }}
            className="rounded-2xl border border-border bg-surface p-6"
          >
            {/* Category label */}
            <h3
              className={cn(
                "mb-5 font-heading text-sm font-semibold uppercase tracking-widest",
                categoryColors[category]
              )}
            >
              {category}
            </h3>

            {/* Skill bars */}
            <div className="space-y-4">
              {items.map((skill, idx) => (
                <div key={skill.name}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-sm text-text-primary">{skill.name}</span>
                    <span className="text-xs text-text-muted">{skill.level}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 1,
                        delay: catIndex * 0.1 + idx * 0.07,
                        ease: "easeOut",
                      }}
                      className={cn("h-full rounded-full", barColors[category])}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pill cloud */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-10 flex flex-wrap justify-center gap-3"
      >
        {Object.values(skills)
          .flat()
          .map((skill) => (
            <motion.span
              key={skill.name}
              whileHover={{ scale: 1.05 }}
              className="cursor-default rounded-full border border-border bg-surface-2 px-3 py-1 text-xs text-text-secondary transition-colors hover:border-accent/40 hover:text-accent"
            >
              {skill.name}
            </motion.span>
          ))}
      </motion.div>
    </section>
  );
}
