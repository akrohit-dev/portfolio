"use client";

import { motion } from "framer-motion";
import { MapPin, GraduationCap, Linkedin, Mail, Phone, Star } from "lucide-react";
import { siteConfig, education } from "@/data/resume";
import { cn } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

interface BentoCardProps {
  className?: string;
  children: React.ReactNode;
}

function BentoCard({ className, children }: BentoCardProps) {
  return (
    <motion.div
      variants={itemVariants}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:border-accent/30",
        className
      )}
    >
      {/* Hover glow */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-accent/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

export function BentoGrid() {
  const currentEdu = education.find((e) => e.current);

  return (
    <section id="about" className="mx-auto max-w-5xl px-6 py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        {/* Section heading */}
        <motion.div variants={itemVariants} className="mb-12 text-center">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">
            About Me
          </p>
          <h2 className="font-heading text-4xl font-bold text-text-primary">
            Who I Am
          </h2>
        </motion.div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Bio – wide */}
          <BentoCard className="md:col-span-2">
            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-accent">
              Background
            </p>
            <p className="font-body text-base leading-relaxed text-text-secondary">
              I&apos;m a passionate{" "}
              <span className="text-text-primary font-medium">
                Mechanical Engineering student
              </span>{" "}
              at TKM College of Engineering, Kerala — driven by curiosity at the
              intersection of{" "}
              <span className="text-accent">thermal sciences</span>,{" "}
              <span className="text-accent">materials research</span>, and{" "}
              <span className="text-accent">advanced manufacturing</span>.
            </p>
            <p className="mt-3 font-body text-base leading-relaxed text-text-secondary">
              My research interests include nanofluid synthesis, heat transfer
              optimization, and investigating material behavior under extreme
              mechanical stress.
            </p>
          </BentoCard>

          {/* CGPA */}
          <BentoCard className="flex flex-col justify-between">
            <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-accent">
              <Star className="h-3.5 w-3.5" />
              Academic Standing
            </div>
            <div>
              <div className="font-heading text-5xl font-bold text-text-primary">
                8.91
              </div>
              <div className="mt-1 text-sm text-text-secondary">CGPA / 10.0</div>
              <div className="mt-3 text-xs text-text-muted">
                {currentEdu?.institution}
              </div>
            </div>
          </BentoCard>

          {/* Location */}
          <BentoCard className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10">
              <MapPin className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">Location</p>
              <p className="text-sm text-text-secondary">{siteConfig.location}</p>
            </div>
          </BentoCard>

          {/* Education */}
          <BentoCard className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-accent/10">
              <GraduationCap className="h-5 w-5 text-sky-accent" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">Currently at</p>
              <p className="text-sm text-text-secondary">TKMCE, Kerala</p>
              <p className="text-xs text-text-muted">B.Tech Mech. Eng.</p>
            </div>
          </BentoCard>

          {/* Contact */}
          <BentoCard>
            <p className="mb-4 text-xs font-medium uppercase tracking-widest text-accent">
              Get in Touch
            </p>
            <div className="space-y-3">
              <a
                href={`mailto:${siteConfig.email}`}
                className="flex items-center gap-3 text-sm text-text-secondary transition-colors hover:text-accent"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span className="break-all">{siteConfig.email}</span>
              </a>
              <a
                href={`tel:${siteConfig.phone}`}
                className="flex items-center gap-3 text-sm text-text-secondary transition-colors hover:text-accent"
              >
                <Phone className="h-4 w-4 shrink-0" />
                {siteConfig.phone}
              </a>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-text-secondary transition-colors hover:text-accent"
              >
                <Linkedin className="h-4 w-4 shrink-0" />
                linkedin.com/in/ak-rohit
              </a>
            </div>
          </BentoCard>
        </div>
      </motion.div>
    </section>
  );
}
