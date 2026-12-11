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
      className="glass-pill relative inline-flex max-w-full flex-wrap rounded-full p-1"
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
            className={`relative z-10 flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-left text-xs font-semibold transition-colors sm:text-sm ${
              active ? "text-slate-950" : "text-slate-200 hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId="hero-lens-pill"
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-sky-300 via-cyan-200 to-violet-300 shadow-lg shadow-sky-500/25"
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
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-300">
      <span aria-hidden className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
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
          className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-fg text-balance sm:text-4xl xl:text-[2.65rem]"
        >
          {content.headlineTop}{" "}
          <span className="bg-gradient-to-r from-sky-300 via-violet-300 to-rose-300 bg-clip-text text-transparent">
            {content.headlineAccent}
          </span>
        </h1>

        <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {content.subhead}
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            href={content.primaryHref}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-xl shadow-white/10 transition-colors hover:bg-sky-100 sm:px-5 sm:text-sm"
          >
            <span>{content.primaryCta}</span>
            <ArrowRight aria-hidden className="h-4 w-4" />
          </motion.a>

          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            href={content.sectionHref}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 sm:px-5 sm:text-sm"
          >
            {content.sectionCta}
          </motion.a>

          <a
            href={content.secondaryHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-xs font-semibold text-sky-300 underline-offset-4 transition-colors hover:text-sky-200 hover:underline sm:text-sm"
          >
            <span>{content.secondaryCta}</span>
            <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/** Banda horizontal de tres pruebas clave de la lente activa. */
export function LensProofs({ lens }: { lens: LensMode }) {
  return (
    <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
      {HERO_LENS[lens].proofs.map((proof, idx) => (
        <motion.li
          key={`${lens}-${proof.label}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 * idx, duration: 0.25 }}
          className="glass-panel rounded-2xl px-4 py-3.5"
        >
          <div className="font-mono text-[11px] uppercase tracking-wider text-fg-soft">
            {proof.label}
          </div>
          <div className="mt-1 font-display text-lg font-bold text-fg">{proof.value}</div>
          <div className="mt-0.5 text-xs leading-snug text-slate-300">{proof.detail}</div>
        </motion.li>
      ))}
    </ul>
  );
}
