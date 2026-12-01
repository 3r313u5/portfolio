"use client";

import { Sparkles } from "lucide-react";
import { GitHubIcon, LinkedInIcon, InstagramIcon } from "@/components/BrandIcons";
import { SOCIAL_LINKS } from "@/data/portfolio";

const NAV_ITEMS = [
  { label: "Recorrido", href: "#recorrido" },
  { label: "Proyectos", href: "#proyectos" },
  { label: "Arquitectura", href: "#arquitectura" },
  { label: "Stack", href: "#stack" },
  { label: "Canales", href: "#canales" },
];

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-4 z-40 mx-auto max-w-6xl px-4 sm:px-6">
      <nav
        aria-label="Navegación principal"
        className="glass-pill glass-pill-nav flex items-center justify-between rounded-full px-4 py-2.5 sm:px-6"
      >
        <a
          href="#"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-violet-400 to-rose-400 text-slate-950 shadow-md shadow-sky-500/20 transition-transform duration-300 group-hover:rotate-12">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span>Daniel Martín</span>
          <span className="hidden rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-sky-300 sm:inline-block">
            @3r313u5
          </span>
        </a>

        <div className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub de Daniel Martín"
            className="rounded-full p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>
          <a
            href={SOCIAL_LINKS.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn de Daniel Martín"
            className="rounded-full p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-sky-300"
          >
            <LinkedInIcon className="h-4 w-4" />
          </a>
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram de Daniel Martín"
            className="rounded-full p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-rose-300"
          >
            <InstagramIcon className="h-4 w-4" />
          </a>
        </div>
      </nav>
    </header>
  );
}
