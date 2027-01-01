"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { m, useReducedMotion, useScroll } from "framer-motion";
import { Github, Linkedin, Mail, Menu } from "lucide-react";
import { Backdrop } from "@/components/backdrop";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { siteConfig } from "@/data/resume";
import { cn } from "@/lib/utils";

const links = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

const profiles = [
  { href: `mailto:${siteConfig.email}`, label: "Email", icon: Mail },
  { href: siteConfig.linkedin.url, label: "LinkedIn", icon: Linkedin },
  { href: siteConfig.github.url, label: "GitHub", icon: Github },
];

// Browser bar colour on phones; the same backgrounds as in globals.css
const barColors: Record<string, string> = { projects: "#14181c", contact: "#1d3bb3" };

export function Navbar() {
  const [active, setActive] = useState("");
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    let swap: ReturnType<typeof setTimeout>;
    const root = document.documentElement;
    // A section is current while it crosses the middle of the screen
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          setActive(target.id);
          root.dataset.backdrop = target.id; // starts the background fade
          clearTimeout(swap);
          swap = setTimeout(() => (root.dataset.section = target.id), 180); // text follows midway
          document.querySelector('meta[name="theme-color"]')?.setAttribute("content", barColors[target.id] ?? "#e6e9e8");
        }),
      { rootMargin: "-50% 0px -50% 0px" }
    );
    ["home", ...links.map((l) => l.id)].forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => {
      clearTimeout(swap);
      observer.disconnect();
      delete root.dataset.section;
      delete root.dataset.backdrop;
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <Backdrop className="absolute h-20 [mask-image:linear-gradient(black_72%,transparent)]" />
      <m.div aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left bg-primary" style={{ scaleX: scrollYProgress }} />
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a href="#home" className="font-display text-lg font-semibold transition-colors duration-300">
          {siteConfig.name}
        </a>
        <ul className="hidden items-center gap-8 text-sm md:flex">
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                className={cn(
                  "relative block py-2 transition-colors duration-300 hover:text-foreground",
                  active === id ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {label}
                {active === id && (
                  <m.span
                    layoutId="nav-marker"
                    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                  />
                )}
              </a>
            </li>
          ))}
          <li>
            <Button asChild variant="outline" size="sm">
              <Link href="/resume">Resume</Link>
            </Button>
          </li>
        </ul>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="-mr-3 md:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent className="flex flex-col">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <ul className="mt-12">
              {links.map(({ id, label }, i) => (
                <li key={id} className="menu-item border-b" style={{ animationDelay: `${90 + i * 45}ms` }}>
                  <SheetClose asChild>
                    <a
                      href={`#${id}`}
                      aria-current={active === id ? "true" : undefined}
                      className={cn("block py-4 font-display text-2xl font-semibold tracking-tight", active === id && "text-primary")}
                    >
                      {label}
                    </a>
                  </SheetClose>
                </li>
              ))}
              <li className="menu-item" style={{ animationDelay: `${90 + links.length * 45}ms` }}>
                <Link href="/resume" className="block py-4 font-display text-2xl font-semibold tracking-tight">
                  Resume
                </Link>
              </li>
            </ul>
            <ul className="menu-item mt-auto flex gap-2 short:hidden" style={{ animationDelay: "400ms" }}>
              {profiles.map(({ href, label, icon: Icon }) => (
                <li key={label}>
                  <Button asChild variant="outline" size="icon">
                    <a href={href} aria-label={label} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
                      <Icon />
                    </a>
                  </Button>
                </li>
              ))}
            </ul>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
