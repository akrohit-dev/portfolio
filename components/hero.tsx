"use client";

import { motion } from "framer-motion";
import { AuroraBackground, TextShimmer } from "@/components/magic-ui";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/resume";
import { ArrowDown, Download, Linkedin, Mail } from "lucide-react";

export function Hero() {
  const scrollToProjects = () => {
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <AuroraBackground className="min-h-screen" id="home">
      <div className="mx-auto max-w-5xl px-6 py-24 text-center">
        {/* Badge pill */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          <span className="text-xs font-medium text-accent">
            Open to Research Opportunities
          </span>
        </motion.div>

        {/* Name */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-heading text-6xl font-bold leading-tight text-text-primary sm:text-7xl md:text-8xl"
        >
          <TextShimmer duration={3}>AK Rohit</TextShimmer>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl font-body text-lg text-text-secondary"
        >
          Mechanical Engineering Student at{" "}
          <span className="text-accent">TKMCE</span> · Thermal Analysis ·
          Materials Science · Innovative Problem Solver
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Button size="lg" onClick={scrollToProjects}>
            View Projects <ArrowDown className="h-4 w-4" />
          </Button>
          <a
            href="/resume.pdf"
            download
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-base rounded-xl border border-accent/60 text-accent bg-transparent hover:bg-accent/10 transition-all duration-200 font-medium"
          >
            <Download className="h-4 w-4" /> Download Resume
          </a>
        </motion.div>

        {/* Social links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-8 flex items-center justify-center gap-4"
        >
          <a
            href={siteConfig.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-text-secondary transition-colors hover:text-accent"
          >
            <Linkedin className="h-4 w-4" />
            LinkedIn
          </a>
          <span className="h-1 w-1 rounded-full bg-border" />
          <a
            href={`mailto:${siteConfig.email}`}
            className="flex items-center gap-2 text-sm text-text-secondary transition-colors hover:text-accent"
          >
            <Mail className="h-4 w-4" />
            Email
          </a>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-20 flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2 text-text-muted"
          >
            <span className="text-xs tracking-widest uppercase">Scroll</span>
            <div className="h-10 w-px bg-gradient-to-b from-accent/60 to-transparent" />
          </motion.div>
        </motion.div>
      </div>
    </AuroraBackground>
  );
}
