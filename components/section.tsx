import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  title: string;
  note?: string;
  className?: string;
  children: React.ReactNode;
}

export function Section({ id, title, note, className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("mx-auto max-w-7xl px-6 py-24 md:py-36", className)}>
      <Reveal className="reveal-title mb-12 md:mb-20">
        <h2 id={`${id}-title`} className="text-5xl font-bold tracking-[-0.035em] md:text-7xl">
          <span>{title}</span>
        </h2>
        {note && <p className="mt-4 max-w-md text-lg text-muted-foreground">{note}</p>}
      </Reveal>
      {children}
    </section>
  );
}
