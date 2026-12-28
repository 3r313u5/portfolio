"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, Play, Sparkles, X } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SOCIAL_LINKS } from "@/data/portfolio";

/** Secciones de la página, en el orden en que se recorren en vertical. */
const NAV_ITEMS = [
  { id: "inicio", label: "Inicio" },
  { id: "trayectoria", label: "Trayectoria" },
  { id: "servicios", label: "Servicios" },
  { id: "productos", label: "Productos" },
  { id: "laboratorio", label: "Laboratorio" },
  { id: "stack", label: "Stack" },
  { id: "contacto", label: "Contacto" },
] as const;

const SOCIALS = [
  { href: SOCIAL_LINKS.github, label: "GitHub de Daniel Martín", icon: GitHubIcon, hover: "hover:text-white" },
  { href: SOCIAL_LINKS.linkedin, label: "LinkedIn de Daniel Martín", icon: LinkedInIcon, hover: "hover:text-sky-300" },
] as const;

const MENU_ID = "menu-secciones";

function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`items-center gap-1 ${className}`}>
      {SOCIALS.map((social) => {
        const Icon = social.icon;
        return (
          <a
            key={social.href}
            href={social.href}
            target="_blank"
            rel="noreferrer"
            aria-label={social.label}
            className={`rounded-full p-2 text-slate-300 transition-colors hover:bg-white/10 ${social.hover}`}
          >
            <Icon className="h-4 w-4" />
          </a>
        );
      })}
    </div>
  );
}

export function Navbar() {
  const menuButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string>(NAV_ITEMS[0].id);

  // Sección en curso: la que cruza la línea media del viewport.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(entry.target.id);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    for (const item of NAV_ITEMS) {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  // Menú móvil: Escape lo cierra.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-4 z-40 mx-auto max-w-6xl px-4 sm:px-6">
      <nav
        aria-label="Navegación principal"
        className="glass-pill glass-pill-nav @container/nav rounded-[1.75rem] px-3 py-2 sm:px-4"
      >
        <div className="flex items-center justify-between gap-2 @max-[10rem]/nav:flex-wrap">
          <a
            href="#inicio"
            className="group flex min-w-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-violet-400 to-rose-400 text-slate-950 shadow-md shadow-sky-500/20 transition-transform duration-300 group-hover:rotate-12">
              <Sparkles aria-hidden className="h-3.5 w-3.5" />
            </span>
            <span className="@max-[15rem]/nav:sr-only">Daniel Martín</span>
            <span className="hidden rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-sky-300 2xl:@[65rem]/nav:inline-block">
              @3r313u5
            </span>
          </a>

          <ul className="hidden items-center gap-0.5 @[59rem]/nav:flex">
            {NAV_ITEMS.map((item) => {
              const active = current === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active ? "location" : undefined}
                    className={`inline-flex min-h-8 items-center whitespace-nowrap rounded-sm px-1.5 py-1 text-[13px] font-medium transition-colors hover:text-white ${
                      active ? "text-sky-300 underline decoration-2 underline-offset-[6px]" : "text-slate-300"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1.5 @max-[10rem]/nav:gap-0">
            <Link
              href="/tour"
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-sky-400/40 bg-sky-400/15 px-3 py-1 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-400/25 @[33rem]/nav:inline-flex"
            >
              <Play aria-hidden className="h-3 w-3" />
              <span>Modo cine</span>
            </Link>
            <SocialLinks className="hidden @[33rem]/nav:flex" />
            <ThemeToggle />
            <button
              type="button"
              ref={menuButton}
              aria-expanded={open}
              aria-controls={MENU_ID}
              aria-label={open ? "Cerrar el menú de secciones" : "Abrir el menú de secciones"}
              onClick={() => setOpen((value) => !value)}
              className="cursor-pointer rounded-full p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white @[59rem]/nav:hidden"
            >
              {open ? <X aria-hidden className="h-4 w-4" /> : <Menu aria-hidden className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Menú vertical (móvil y tableta). `hidden` lo saca también del árbol de accesibilidad. */}
        <div id={MENU_ID} hidden={!open} className="max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain px-1 pb-1 @[59rem]/nav:hidden">
          <ul className="mt-2 flex flex-col border-t border-white/10 pt-2">
            {NAV_ITEMS.map((item) => {
              const active = current === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active ? "location" : undefined}
                    onClick={() => setOpen(false)}
                    className={`block min-h-11 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-white/10 hover:text-white ${
                      active ? "text-sky-300 underline decoration-2 underline-offset-[6px]" : "text-slate-300"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 @[33rem]/nav:hidden">
            <SocialLinks className="flex" />
            <Link
              href="/tour"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/15 px-3 py-1.5 text-xs font-semibold text-sky-200"
            >
              <Play aria-hidden className="h-3 w-3" />
              <span>Modo cine</span>
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
