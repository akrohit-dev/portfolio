import { ProjectModel } from "@/components/project-model";
import { ResultChart } from "@/components/result-chart";
import { Reveal } from "@/components/reveal";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { projects } from "@/data/resume";
import { cn } from "@/lib/utils";

export function ProjectsSection() {
  return (
    <Section id="projects" title="Projects">
      <div className="space-y-28 md:space-y-44">
        {projects.map((project, i) => (
          <article
            key={project.id}
            id={project.id}
            className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-12 lg:gap-16"
          >
            <div className={cn("lg:col-span-7", i % 2 === 1 && "lg:order-last")}>
              <ProjectModel id={project.id} order={i} />
            </div>
            <Reveal className="lg:col-span-5">
              <h3 className="text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{project.title}</h3>
              <p className="mt-4 leading-relaxed text-muted-foreground">{project.description}</p>

              <p className="mt-8">
                <span className="block font-display text-6xl font-bold tracking-[-0.04em] text-primary md:text-7xl">
                  {project.change}
                </span>
                <span className="mt-2 block">{project.measure}</span>
              </p>
              <div className="mt-6">
                <ResultChart bars={project.bars} unit={project.unit} />
              </div>

              <h4 className="mt-8 font-semibold">My part</h4>
              <p className="mt-1 leading-relaxed text-muted-foreground">{project.role}</p>

              <ul className="mt-6 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li key={tag}>
                    <Badge variant="outline">{tag}</Badge>
                  </li>
                ))}
              </ul>
            </Reveal>
          </article>
        ))}
      </div>
    </Section>
  );
}
