"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { STACK_ITEMS, type StackCategory } from "@/data/portfolio";

const CATEGORIES: StackCategory[] = [
  "Todo",
  "Frontend",
  "Backend & Datos",
  "IA & Agentes",
  "Cloud & DevOps",
];

export function StackExplorer() {
  const [category, setCategory] = useState<StackCategory>("Todo");

  const items =
    category === "Todo"
      ? STACK_ITEMS
      : STACK_ITEMS.filter((item) => item.category === category);

  return (
    <section id="stack" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-violet-300">
            Caja de herramientas
          </span>
          <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
            Stack técnico por capas
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`relative cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "bg-white text-slate-950 shadow-lg shadow-white/10"
                    : "glass-pill text-slate-300 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <motion.div
        layout
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <AnimatePresence mode="popLayout">
          {items.map((item) => (
            <motion.div
              key={item.name}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.2 }}
              className="glass-panel rounded-2xl p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base font-bold text-white">
                  {item.name}
                </span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                  {item.category}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {item.role}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
