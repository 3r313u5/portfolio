"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Briefcase, Rocket, Terminal, ExternalLink } from "lucide-react";
import { HERO_LENS, type LensMode } from "@/data/portfolio";

export function HeroSection() {
  const [lens, setLens] = useState<LensMode>("recruiter");
  const content = HERO_LENS[lens];
  const isExternal = content.secondaryHref.startsWith("http");

  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
      <div className="flex flex-col items-start gap-8">
        {/* Interactive Lens Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Enfoque del portfolio"
            className="glass-pill relative inline-flex rounded-full p-1"
          >
            {(
              [
                { id: "recruiter", label: "Soy Recruiter / Tech Lead", icon: Briefcase },
                { id: "product", label: "Busco Producto / Build in Public", icon: Rocket },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = lens === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setLens(tab.id)}
                  className={`relative z-10 flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active ? "text-slate-950" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-lens-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-sky-300 via-cyan-200 to-violet-300 shadow-lg shadow-sky-500/25"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            {content.badge}
          </span>
        </div>

        {/* Expressive Animated Headline & Copy */}
        <AnimatePresence mode="wait">
          <motion.div
            key={lens}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl space-y-6"
          >
            <h1 className="text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl">
              {content.headlineTop}{" "}
              <span className="bg-gradient-to-r from-sky-300 via-violet-300 to-rose-300 bg-clip-text text-transparent">
                {content.headlineAccent}
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-xl">
              {content.subhead}
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                href={content.primaryHref}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-xl shadow-white/10 transition-colors hover:bg-sky-100"
              >
                <Terminal className="h-4 w-4" />
                <span>{content.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </motion.a>

              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                href={content.secondaryHref}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noreferrer" : undefined}
                className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/25 hover:bg-white/10"
              >
                <span>{content.secondaryCta}</span>
                {isExternal && <ExternalLink className="h-3.5 w-3.5 text-slate-400" />}
              </motion.a>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Proof strip */}
        <div className="grid w-full grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
          {content.proofs.map((proof, idx) => (
            <motion.div
              key={`${lens}-${proof.label}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * idx, duration: 0.3 }}
              className="glass-panel rounded-2xl p-5"
            >
              <div className="font-mono text-xs uppercase tracking-wider text-slate-400">
                {proof.label}
              </div>
              <div className="mt-1.5 font-display text-2xl font-bold text-white">
                {proof.value}
              </div>
              <div className="mt-1 text-sm text-slate-300">{proof.detail}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
