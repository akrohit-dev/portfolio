"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Menu } from "lucide-react";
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

// Browser bar colour on phones; the same backgrounds as in globals.css
const barColors: Record<string, string> = { projects: "#14181c", contact: "#1d3bb3" };

export function Navbar() {
  const [active, setActive] = useState("");

  useEffect(() => {
    let swap: ReturnType<typeof setTimeout>;
    // A section is current while it crosses the middle of the screen
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          setActive(target.id);
          const root = document.documentElement;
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
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-background/95 transition-colors duration-300">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a href="#home" className="font-display text-lg font-semibold">
          {siteConfig.name}
        </a>
        <ul className="hidden gap-8 text-sm md:flex">
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                className={cn(
                  "relative block py-2 transition-colors hover:text-foreground",
                  active === id ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {label}
                {active === id && <motion.span layoutId="nav-marker" className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" />}
              </a>
            </li>
          ))}
        </ul>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <ul className="mt-12">
              {links.map(({ id, label }) => (
                <li key={id}>
                  <SheetClose asChild>
                    <a
                      href={`#${id}`}
                      aria-current={active === id ? "true" : undefined}
                      className={cn(
                        "block border-b py-4 font-display text-2xl font-semibold tracking-tight",
                        active === id && "text-primary"
                      )}
                    >
                      {label}
                    </a>
                  </SheetClose>
                </li>
              ))}
            </ul>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
