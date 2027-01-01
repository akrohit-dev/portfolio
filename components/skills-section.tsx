import { Reveal } from "@/components/reveal";
import { Section } from "@/components/section";
import { projects, skills } from "@/data/resume";

export function SkillsSection() {
  return (
    <Section id="skills" title="Skills" note="Underlined skills link to the project where I used them.">
      {Object.entries(skills).map(([category, items]) => (
        <Reveal key={category} className="reveal-row grid gap-3 py-8 md:grid-cols-12 md:py-10">
          <h3 className="text-base font-semibold text-muted-foreground md:col-span-3 md:pt-2">{category}</h3>
          <ul className="flex flex-wrap gap-x-7 gap-y-2 font-display text-2xl font-medium tracking-tight md:col-span-9 md:text-4xl md:leading-tight">
            {items.map((name) => {
              const project = projects.find((p) => p.skills.includes(name));
              return (
                <li key={name}>
                  {project ? (
                    <a
                      href={`#${project.id}`}
                      title={project.title}
                      className="underline decoration-primary decoration-2 underline-offset-[6px] transition-colors hover:text-primary"
                    >
                      {name}
                    </a>
                  ) : (
                    name
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>
      ))}
    </Section>
  );
}
