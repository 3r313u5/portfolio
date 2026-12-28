"use client";

import type { KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Briefcase, ExternalLink, Rocket, Sparkles } from "lucide-react";
import { HERO_LENS, type LensMode } from "@/data/portfolio";

/**
 * Selector de enfoque Empleo / Freelance / Productos.
 * El estado vive en `HeroSection`, que sincroniza este bloque con `InlineTourPlayer`.
 */

const TABS = [
  { id: "recruiter", lead: "Empleo", tail: " / Tech Lead", icon: Briefcase },
  { id: "freelance", lead: "Freelance", tail: " / Negocio", icon: Sparkles },
  { id: "product", lead: "Productos", tail: " / Apps", icon: Rocket },
] as const;

const LENS_ORDER: LensMode[] = ["recruiter", "freelance", "product"];

export const LENS_PANEL_ID = "lente-panel";
export const lensTabId = (id: LensMode) => `lente-tab-${id}`;

interface LensSwitcherProps {
  lens: LensMode;
  onChange: (lens: LensMode) => void;
}

export function LensSwitcher({ lens, onChange }: LensSwitcherProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const cur = LENS_ORDER.indexOf(lens);
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = LENS_ORDER[(cur + delta + LENS_ORDER.length) % LENS_ORDER.length];
    onChange(next);
    document.getElementById(lensTabId(next))?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Enfoque del portfolio"
      onKeyDown={onKeyDown}
      className="flex flex-wrap gap-x-3 border-b border-white/15 sm:gap-x-6"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = lens === tab.id;
        return (
          <button
            key={tab.id}
            id={lensTabId(tab.id)}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={LENS_PANEL_ID}
            aria-label={`${tab.lead}${tab.tail}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={`relative flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm px-0.5 text-xs font-semibold transition-colors min-[360px]:text-sm ${
              active ? "text-sky-300" : "text-slate-300 hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId="hero-lens-pill"
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="absolute inset-x-0 -bottom-px h-0.5 bg-sky-300"
              />
            )}
            <Icon aria-hidden className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">{tab.lead}</span>
          </button>
        );
      })}
    </div>
  );
}

export function LensBadge({ lens }: { lens: LensMode }) {
  return (
    <span className="flex items-start gap-2 font-mono text-[11px] leading-5 text-balance text-emerald-300 sm:text-xs">
      <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-400" />
      {HERO_LENS[lens].badge}
    </span>
  );
}

/** Titular, subtítulo y CTAs de la lente activa. El `<h1>` de la página vive aquí. */
export function LensCopy({ lens, headingId }: { lens: LensMode; headingId: string }) {
  const content = HERO_LENS[lens];

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={lens}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-4"
      >
        <h1
          id={headingId}
          className="font-display text-[clamp(2.25rem,12vw,3.75rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance text-fg lg:text-[clamp(3rem,5vw,3.75rem)]"
        >
          {content.headlineTop}{" "}
          <span className="mt-2 block max-w-[25ch] bg-linear-to-r from-sky-300 via-violet-300 to-rose-300 bg-clip-text text-2xl leading-[1.15] font-semibold tracking-tight text-transparent sm:text-3xl forced-colors:text-fg">
            {content.headlineAccent}
          </span>
        </h1>

        <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {content.subhead}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            href={content.primaryHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-300 px-4 py-2.5 text-sm font-bold text-slate-950 transition-[background-color] hover:bg-sky-200 sm:px-5"
          >
            <span>{content.primaryCta}</span>
            <ArrowRight aria-hidden className="h-4 w-4" />
          </motion.a>

          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            href={content.sectionHref}
            className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:px-4"
          >
            {content.sectionCta}
          </motion.a>

          <a
            href={content.secondaryHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-sky-300 underline-offset-4 transition-colors hover:text-sky-200 hover:underline"
          >
            <span>{content.secondaryCta}</span>
            <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/** Las tres pruebas de la lente se leen en columnas o como un árbol en móvil. */
export function LensProofs({ lens }: { lens: LensMode }) {
  return (
    <ul data-lens-proofs className="grid grid-cols-1 sm:grid-cols-3 sm:gap-6 sm:border-t sm:border-white/15 sm:pt-5 lg:col-span-2">
      {HERO_LENS[lens].proofs.map((proof, idx) => (
        <motion.li
          key={`${lens}-${proof.label}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 * idx, duration: 0.25 }}
          className="group relative pb-6 pl-6 last:pb-0 max-sm:first:pb-16 sm:p-0"
        >
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 w-4 border-l border-sky-300/50 group-last:h-2 after:absolute after:top-2 after:w-full after:border-t after:border-inherit sm:hidden"
          />
          <div className="reel-label text-sky-300">
            {proof.label}
          </div>
          <div className="mt-1 font-display text-xl font-bold text-fg">{proof.value}</div>
          <div className="mt-1 text-sm leading-snug text-pretty text-slate-300">{proof.detail}</div>
        </motion.li>
      ))}
    </ul>
  );
}
