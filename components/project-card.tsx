"use client";

import { motion } from "framer-motion";
import { projects } from "@/data/resume";
import { Badge } from "@/components/ui/badge";
import { GlowCard } from "@/components/magic-ui";
import { ExternalLink } from "lucide-react";

export function ProjectCard({
  project,
  index,
}: {
  project: (typeof projects)[number];
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
    >
      <GlowCard className="h-full">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{project.icon}</span>
            <h3 className="font-heading text-lg font-semibold text-text-primary leading-snug">
              {project.title}
            </h3>
          </div>
          <ExternalLink className="h-4 w-4 shrink-0 text-text-muted transition-colors group-hover:text-accent" />
        </div>

        {/* Highlight pill */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span className="text-xs font-medium text-accent">
            {project.highlight}
          </span>
        </div>

        {/* Description */}
        <p className="mb-5 font-body text-sm leading-relaxed text-text-secondary">
          {project.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      </GlowCard>
    </motion.div>
  );
}

export function ProjectsSection() {
  return (
    <section id="projects" className="mx-auto max-w-5xl px-6 py-24">
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mb-12 text-center"
      >
        <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">
          Research & Projects
        </p>
        <h2 className="font-heading text-4xl font-bold text-text-primary">
          My Work
        </h2>
        <p className="mx-auto mt-4 max-w-xl font-body text-base text-text-secondary">
          Engineering projects grounded in rigorous experimentation and
          data-driven analysis.
        </p>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {projects.map((project, i) => (
          <ProjectCard key={project.title} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}
