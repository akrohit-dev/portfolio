import { cn } from "@/lib/utils";

/**
 * Page background. Each colour is a fixed layer and only opacity changes between sections,
 * which the GPU can animate alone. Animating the colour tokens restyles the whole page every frame.
 * The header draws the same layers again, so the two always change together.
 */
export function Backdrop({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh bg-[#e6e9e8]", className)}>
      <div data-layer="projects" className="backdrop-layer bg-[#14181c]" />
      <div data-layer="contact" className="backdrop-layer bg-[#1d3bb3]" />
    </div>
  );
}
