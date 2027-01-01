import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { Button } from "@/components/ui/button";
import previewImage from "@/app/opengraph-image.png";
import { education, projects, siteConfig, skills } from "@/data/resume";

const description = `One-page resume of ${siteConfig.name}: education, projects and skills in mechanical engineering.`;

const title = `Resume | ${siteConfig.name}`;
const images = [
  {
    url: "/opengraph-image.png",
    width: previewImage.width,
    height: previewImage.height,
    alt: `${siteConfig.name}, mechanical engineering student, beside a 3D planetary gearbox`,
  },
];

// A page's openGraph and twitter objects replace the layout's whole, so the picture is named again here
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/resume" },
  openGraph: { type: "profile", url: "/resume", title, description, siteName: siteConfig.name, images },
  twitter: { card: "summary_large_image", title, description, images },
};

const contact = [
  { href: `mailto:${siteConfig.email}`, text: siteConfig.email },
  { href: `tel:${siteConfig.phone}`, text: siteConfig.phone },
  { href: siteConfig.linkedin.url, text: `linkedin.com/in/${siteConfig.linkedin.username}` },
  { href: siteConfig.github.url, text: `github.com/${siteConfig.github.username}` },
];

const heading = "border-b border-foreground pb-1.5 text-lg font-semibold print:text-[11pt]";

/** The same facts as the home page, on one sheet of A4 when printed. */
export default function Resume() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-6 py-8 print:max-w-none print:p-0 print:text-[9.5pt] print:leading-snug">
      <div className="mb-12 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button asChild variant="ghost" className="-ml-4 hover:[&_svg]:-translate-x-0.5">
          <Link href="/">
            <ArrowLeft /> Portfolio
          </Link>
        </Button>
        <PrintButton />
      </div>

      <header>
        <h1 className="text-5xl font-bold tracking-[-0.035em] print:text-[24pt]">{siteConfig.name}</h1>
        <p className="mt-2 text-lg text-muted-foreground print:mt-1 print:text-[10.5pt]">
          Mechanical engineering student, {siteConfig.location}
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm print:mt-2 print:gap-x-4 print:gap-y-0 print:text-[9pt]">
          {contact.map(({ href, text }) => (
            <li key={href}>
              <a href={href} className="underline decoration-border underline-offset-4 hover:decoration-foreground">
                {text}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <section aria-labelledby="education" className="mt-12 print:mt-5">
        <h2 id="education" className={heading}>Education</h2>
        {education.map((item) => (
          <div key={item.degree} className="mt-4 grid gap-x-6 sm:grid-cols-[1fr_auto] print:mt-2 print:grid-cols-[1fr_auto]">
            <h3 className="font-semibold">{item.degree}</h3>
            <p className="tabular-nums text-muted-foreground sm:text-right print:text-right">{item.period}</p>
            <p>
              {item.institution}, {item.location}
            </p>
            <p className="font-medium tabular-nums sm:text-right print:text-right">
              {item.scoreLabel && `${item.scoreLabel} `}
              {item.score}
            </p>
          </div>
        ))}
      </section>

      <section aria-labelledby="projects" className="mt-10 print:mt-5">
        <h2 id="projects" className={heading}>Projects</h2>
        {projects.map((project) => (
          <div key={project.id} className="mt-4 break-inside-avoid print:mt-2">
            <h3 className="font-semibold">{project.title}</h3>
            <p className="mt-1">{project.description}</p>
            <ul className="mt-1 list-disc pl-5">
              <li>
                {project.change} {project.measure}
              </li>
              <li>{project.role}</li>
            </ul>
          </div>
        ))}
      </section>

      <section aria-labelledby="skills" className="mt-10 print:mt-5">
        <h2 id="skills" className={heading}>Skills</h2>
        <dl className="mt-4 space-y-2 print:mt-2 print:space-y-1">
          {Object.entries(skills).map(([category, items]) => (
            <div key={category} className="grid gap-x-6 sm:grid-cols-[11rem_1fr] print:grid-cols-[11rem_1fr]">
              <dt className="font-semibold">{category}</dt>
              <dd>{items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
