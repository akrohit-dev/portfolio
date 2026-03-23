"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AuroraBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  showRadialGradient?: boolean;
}

export function AuroraBackground({
  className,
  children,
  showRadialGradient = true,
  ...props
}: AuroraBackgroundProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background",
        className
      )}
      {...props}
    >
      {/* Aurora layers */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className={cn(
            `
            pointer-events-none absolute -inset-[10px] opacity-40
            [--aurora:repeating-linear-gradient(100deg,#10b981_10%,#065f46_15%,#0f172a_20%,#0e7490_25%,#38bdf8_30%)]
            [background-image:var(--aurora)]
            [background-size:300%_300%]
            [background-position:50%_50%]
            animate-aurora
            blur-[10px]
            invert-0
            `,
            showRadialGradient &&
              "[mask-image:radial-gradient(ellipse_at_100%_0%,black_10%,transparent_70%)]"
          )}
        />
      </div>

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.5) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
}

interface TextShimmerProps {
  children: string;
  className?: string;
  duration?: number;
}

export function TextShimmer({
  children,
  className,
  duration = 2,
}: TextShimmerProps) {
  return (
    <span
      className={cn(
        "inline-block bg-[length:200%_auto] bg-clip-text text-transparent",
        "bg-[linear-gradient(110deg,#10b981_0%,#38bdf8_30%,#f8fafc_50%,#38bdf8_70%,#10b981_100%)]",
        "animate-shimmer",
        className
      )}
      style={{ animationDuration: `${duration}s` }}
    >
      {children}
    </span>
  );
}

interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
  colorFrom?: string;
  colorTo?: string;
}

export function BorderBeam({
  className,
  size = 200,
  duration = 15,
  colorFrom = "#10b981",
  colorTo = "#38bdf8",
}: BorderBeamProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit]",
        "[border:1px_solid_transparent]",
        "[background:linear-gradient(var(--bg),var(--bg))_padding-box,linear-gradient(var(--angle),transparent_20%,var(--color-from),var(--color-to),transparent_80%)_border-box]",
        "animate-[border-spin_4s_linear_infinite]",
        className
      )}
      style={
        {
          "--color-from": colorFrom,
          "--color-to": colorTo,
          "--bg": "#0f172a",
          "--angle": "0deg",
          "--size": `${size}px`,
          "--duration": duration,
        } as React.CSSProperties
      }
    />
  );
}

interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

export function GlowCard({
  children,
  className,
  glowColor = "rgba(16,185,129,0.15)",
}: GlowCardProps) {
  return (
    <motion.div
      className={cn(
        "group relative rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:border-accent/40",
        className
      )}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      {/* Glow on hover */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${glowColor}, transparent 40%)`,
        }}
      />
      {children}
    </motion.div>
  );
}
