import Link from "next/link";
import { ArrowUp, Contact, FileText, Github, Linkedin, Phone } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Reveal } from "@/components/reveal";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/resume";

export function ContactSection() {
  return (
    <Section
      id="contact"
      title="Contact"
      note="Write to me about research collaborations, internships, or just engineering."
      className="flex min-h-svh flex-col justify-between pb-8 md:pb-8"
    >
      <Reveal>
        <a
          href={`mailto:${siteConfig.email}`}
          className="font-display text-[clamp(1rem,5.4vw,4.75rem)] font-semibold tracking-[-0.03em] underline decoration-border decoration-2 underline-offset-[0.18em] transition-colors hover:decoration-foreground"
        >
          {siteConfig.email}
        </a>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap [&>*]:px-4 sm:[&>*]:px-6">
          <CopyButton value={siteConfig.email} label="Copy email" />
          <Button asChild variant="outline" size="lg">
            <Link href="/resume">
              <FileText /> Resume
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href="/contact.vcf" download>
              <Contact /> Save contact
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="col-span-2">
            <a href={`tel:${siteConfig.phone}`}>
              <Phone /> {siteConfig.phone}
            </a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={siteConfig.linkedin.url} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn: ${siteConfig.linkedin.username}`}>
              <Linkedin /> {siteConfig.linkedin.username}
            </a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={siteConfig.github.url} target="_blank" rel="noopener noreferrer" aria-label={`GitHub: ${siteConfig.github.username}`}>
              <Github /> {siteConfig.github.username}
            </a>
          </Button>
        </div>
      </Reveal>
      <footer className="mt-24 flex flex-wrap justify-between gap-2 border-t pt-6 text-sm text-muted-foreground">
        <p>
          © {new Date().getFullYear()} {siteConfig.name}
        </p>
        <p>{siteConfig.location}</p>
        <a href="#home" className="-my-2 flex items-center gap-1.5 py-2 transition-colors hover:text-foreground">
          Back to top <ArrowUp className="size-4" />
        </a>
      </footer>
    </Section>
  );
}
