import { Backdrop } from "@/components/backdrop";
import { ContactSection } from "@/components/contact-section";
import { EducationSection } from "@/components/education-section";
import { Intro } from "@/components/intro";
import { Motion } from "@/components/motion";
import { Navbar } from "@/components/navbar";
import { ProjectsSection } from "@/components/projects-section";
import { SkillsSection } from "@/components/skills-section";
import { SmoothScroll } from "@/components/smooth-scroll";

export default function Home() {
  return (
    <Motion>
      <SmoothScroll />
      <Backdrop />
      <Navbar />
      <main id="main">
        <Intro />
        <SkillsSection />
        <ProjectsSection />
        <EducationSection />
        <ContactSection />
      </main>
      <noscript>
        {/* The intro overlays two texts and swaps them while scrolling; without scripts, list them instead */}
        <style>{`
          .intro, .intro-stage { height: auto !important; position: relative !important; }
          .intro-stage { padding-top: 46svh; }
          .intro-text { position: relative !important; inset: auto !important; opacity: 1 !important; visibility: visible !important; transform: none !important; padding-block: 2rem; }
          .needs-script { display: none; }
        `}</style>
      </noscript>
    </Motion>
  );
}
