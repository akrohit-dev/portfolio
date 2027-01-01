import { Reveal } from "@/components/reveal";
import { Section } from "@/components/section";
import { education } from "@/data/resume";

export function EducationSection() {
  return (
    <Section id="education" title="Education">
      <ol>
        {education.map((item) => (
          <li key={item.degree}>
            <Reveal className="reveal-row grid gap-2 py-8 md:grid-cols-12 md:items-baseline md:gap-6">
              <p className="tabular-nums text-muted-foreground md:col-span-3">{item.period}</p>
              <div className="md:col-span-6">
                <h3 className="text-xl font-semibold tracking-tight md:text-2xl">{item.degree}</h3>
                <p className="mt-1 text-muted-foreground">
                  {item.institution}, {item.location}
                </p>
              </div>
              <p className="whitespace-nowrap font-display text-3xl font-semibold tracking-tight md:col-span-3 md:text-2xl lg:text-3xl md:text-right">
                {item.scoreLabel && (
                  <span className="mr-2 font-sans text-base font-normal tracking-normal text-muted-foreground">
                    {item.scoreLabel}
                  </span>
                )}
                {item.score}
              </p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
