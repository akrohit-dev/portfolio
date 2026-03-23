"use client";

import { motion } from "framer-motion";
import { siteConfig } from "@/data/resume";
import { Mail, Linkedin, MapPin, Heart } from "lucide-react";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative border-t border-border bg-surface"
    >
      {/* Subtle top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />

      <div className="mx-auto max-w-5xl px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">
            Get In Touch
          </p>
          <h2 className="font-heading text-4xl font-bold text-text-primary">
            Let&apos;s Connect
          </h2>
          <p className="mx-auto mt-4 max-w-lg font-body text-base text-text-secondary">
            Whether it&apos;s a research collaboration, internship opportunity,
            or just a conversation about engineering — my inbox is always open.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={`mailto:${siteConfig.email}`}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-base rounded-xl bg-accent text-background font-semibold hover:bg-accent-hover shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all duration-200"
            >
              <Mail className="h-4 w-4" />
              Send an Email
            </a>
            <a
              href={siteConfig.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-base rounded-xl border border-accent/60 text-accent bg-transparent hover:bg-accent/10 transition-all duration-200 font-medium"
            >
              <Linkedin className="h-4 w-4" />
              Connect on LinkedIn
            </a>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-text-muted">
            <MapPin className="h-3.5 w-3.5" />
            {siteConfig.location}
          </div>
        </motion.div>

        {/* Footer */}
        <div className="mt-20 flex flex-col items-center gap-2 border-t border-border pt-8">
          <p className="flex items-center gap-1.5 text-xs text-text-muted">
            Built with <Heart className="h-3 w-3 fill-accent text-accent" /> by
            AK Rohit · {new Date().getFullYear()}
          </p>
          <p className="text-xs text-text-muted">
            Powered by Next.js · Designed for performance & beauty
          </p>
        </div>
      </div>
    </section>
  );
}
