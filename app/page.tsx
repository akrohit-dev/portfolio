import { Hero } from "@/components/hero";
import { BentoGrid } from "@/components/bento-grid";
import { ProjectsSection } from "@/components/project-card";
import { SkillsSection } from "@/components/skills-section";
import { EducationTimeline } from "@/components/education-timeline";
import { ContactSection } from "@/components/contact-section";

export default function Home() {
  return (
    <main className="relative">
      <Hero />
      <BentoGrid />
      <ProjectsSection />
      <SkillsSection />
      <EducationTimeline />
      <ContactSection />
    </main>
  );
}
