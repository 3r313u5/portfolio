"use client";

import type { KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Briefcase, Rocket, Terminal, ExternalLink } from "lucide-react";
import { HERO_LENS, type LensMode } from "@/data/portfolio";

/**
 * Piezas del selector de lente Recruiter / Product (antes `HeroSection`).
 * El estado vive en la lámina 01, que las compone junto al visor del vídeo:
 * al cambiar de lente cambian al vuelo insignia, titular, subtítulo, CTA y pruebas.
 */

const TABS = [
  { id: "recruiter", lead: "Soy Recruiter", tail: " / Tech Lead", icon: Briefcase },
  { id: "product", lead: "Busco Producto", tail: " / Build in Public", icon: Rocket },
] as const;

export const LENS_PANEL_ID = "lente-panel";
export const lensTabId = (id: LensMode) => `lente-tab-${id}`;

interface LensSwitcherProps {
  lens: LensMode;
  onChange: (lens: LensMode) => void;
}

export function LensSwitcher({ lens, onChange }: LensSwitcherProps) {
  // Patrón de pestañas: las flechas cambian de lente y mueven el foco con ella.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next: LensMode = lens === "recruiter" ? "product" : "recruiter";
    onChange(next);
    document.getElementById(lensTabId(next))?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Enfoque del portfolio"
      onKeyDown={onKeyDown}
      className="glass-pill relative inline-flex max-w-full rounded-full p-1"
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
            className={`relative z-10 flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-left text-xs font-semibold transition-colors sm:text-sm ${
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
            <span>
              {tab.lead}
              <span className="hidden min-[480px]:max-lg:inline">
                {tab.tail}
              </span>
            </span>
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

/** Titular, subtítulo y CTA de la lente activa. El `<h1>` de la página vive aquí. */
export function LensCopy({ lens, headingId }: { lens: LensMode; headingId: string }) {
  const content = HERO_LENS[lens];
  const isExternal = content.secondaryHref.startsWith("http");

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={lens}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-5 tour:space-y-[2.2svh]"
      >
        <h1 id={headingId} className="reel-hero font-bold tracking-tight text-fg">
          {content.headlineTop}{" "}
          <span className="bg-gradient-to-r from-sky-300 via-violet-300 to-rose-300 bg-clip-text text-transparent">
            {content.headlineAccent}
          </span>
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-slate-300 tour-short:line-clamp-3 tour-short:text-sm">
          {content.subhead}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            href={content.primaryHref}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-xl shadow-white/10 transition-colors hover:bg-sky-100"
          >
            <Terminal aria-hidden className="h-4 w-4" />
            <span>{content.primaryCta}</span>
            <ArrowRight aria-hidden className="h-4 w-4" />
          </motion.a>

          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            href={content.secondaryHref}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noreferrer" : undefined}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white/25 hover:bg-white/10"
          >
            <span>{content.secondaryCta}</span>
            {isExternal && <ExternalLink aria-hidden className="h-3.5 w-3.5 text-slate-300" />}
          </motion.a>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/** Tira de pruebas de la lente activa. */
export function LensProofs({ lens }: { lens: LensMode }) {
  return (
    <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 tour:gap-4">
      {HERO_LENS[lens].proofs.map((proof, idx) => (
        <motion.li
          key={`${lens}-${proof.label}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * idx, duration: 0.3 }}
          className="glass-panel rounded-2xl p-4 tour:px-5 tour:py-[1.6svh]"
        >
          <div className="font-mono text-xs uppercase tracking-wider text-fg-soft">
            {proof.label}
          </div>
          <div className="mt-1 font-display text-xl font-bold text-fg tour:text-[clamp(1.1rem,2.6svh,1.5rem)]">
            {proof.value}
          </div>
          <div className="mt-0.5 text-sm text-slate-300 tour-short:hidden">{proof.detail}</div>
        </motion.li>
      ))}
    </ul>
  );
}
