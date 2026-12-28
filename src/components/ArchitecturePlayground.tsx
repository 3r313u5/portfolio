"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CheckCircle2, Cpu, ShieldCheck, ArrowRight } from "lucide-react";
import { ARCHITECTURE_NODES } from "@/data/portfolio";

const ACCENT_STYLES = {
  cyan: {
    ring: "border-sky-400/50 bg-sky-400/15 text-sky-200",
    glow: "shadow-sky-500/20",
    dot: "bg-sky-400",
  },
  violet: {
    ring: "border-violet-400/50 bg-violet-400/15 text-violet-200",
    glow: "shadow-violet-500/20",
    dot: "bg-violet-400",
  },
  amber: {
    ring: "border-amber-400/50 bg-amber-400/15 text-amber-200",
    glow: "shadow-amber-500/20",
    dot: "bg-amber-400",
  },
  coral: {
    ring: "border-rose-400/50 bg-rose-400/15 text-rose-200",
    glow: "shadow-rose-500/20",
    dot: "bg-rose-400",
  },
  emerald: {
    ring: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
    glow: "shadow-emerald-500/20",
    dot: "bg-emerald-400",
  },
};

export function ArchitecturePlayground({
  embedded = false,
}: {
  embedded?: boolean;
} = {}) {
  const reduceMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(ARCHITECTURE_NODES[1].id);
  const active =
    ARCHITECTURE_NODES.find((n) => n.id === selectedId) ?? ARCHITECTURE_NODES[0];
  const style = ACCENT_STYLES[active.accent];

  return (
    <section
      id={embedded ? undefined : "arquitectura"}
      className={
        embedded
          ? "w-full py-2"
          : "portfolio-section"
      }
    >
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <span className="reel-label text-sky-300">
            Arquitectura interactiva
          </span>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Cómo pasa una petición a producción sin perder control
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-slate-300">
          Haz clic en cada etapa del flujo para inspeccionar el problema real, la
          decisión técnica y las garantías que aplica el sistema.
        </p>
      </div>

      {/* Interactive Node Pipeline */}
      <div className="border-t border-white/15 pt-5">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
          {ARCHITECTURE_NODES.map((node, index) => {
            const isSelected = node.id === active.id;
            const nodeStyle = ACCENT_STYLES[node.accent];
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(node.id)}
                className={`group relative flex cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? `${nodeStyle.ring} shadow-lg ${nodeStyle.glow}`
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06]"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-xs">{node.step}</span>
                  {index < ARCHITECTURE_NODES.length - 1 && (
                    <ArrowRight aria-hidden className="hidden h-3.5 w-3.5 text-slate-400 lg:block" />
                  )}
                </div>
                <span className="mt-2 font-display text-sm font-semibold text-white">
                  {node.shortTitle}
                </span>
                {isSelected && (
                  <motion.span
                    layoutId={reduceMotion ? undefined : "arch-active-bar"}
                    className={`mt-2.5 h-1 w-8 rounded-full ${nodeStyle.dot}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Detail Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.22 }}
            className="mt-8 grid grid-cols-1 gap-6 border-t border-white/10 pt-8 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full border px-3 py-1 font-mono text-xs ${style.ring}`}
                >
                  Paso {active.step}
                </span>
                <h3 className="text-2xl font-bold text-white">{active.title}</h3>
              </div>
              <p className="text-base leading-relaxed text-slate-200">
                {active.summary}
              </p>

              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                  <div className="flex items-center gap-2 font-mono text-xs text-rose-300">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>Problema resuelto</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {active.problem}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                  <div className="flex items-center gap-2 font-mono text-xs text-sky-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Decisión de ingeniería</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {active.decision}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 lg:col-span-5">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  Stack de esta etapa
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {active.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Garantía verificable</span>
                </div>
                <p className="mt-1.5 text-sm text-emerald-100/90">
                  {active.guarantee}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
