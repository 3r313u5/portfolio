"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { STACK_ITEMS, type StackCategory } from "@/data/portfolio";

const CATEGORIES: StackCategory[] = [
  "Todo",
  "Frontend",
  "Backend & Datos",
  "IA & Agentes",
  "Cloud & DevOps",
];

export function StackExplorer() {
  const reduceMotion = useReducedMotion();
  const [category, setCategory] = useState<StackCategory>("Todo");

  const items =
    category === "Todo"
      ? STACK_ITEMS
      : STACK_ITEMS.filter((item) => item.category === category);

  return (
    <section id="stack" className="portfolio-section">
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <span className="reel-label text-sky-300">
            Caja de herramientas
          </span>
          <h2 className="section-title">
            Stack técnico por capas
          </h2>
        </div>

        <div className="flex flex-wrap gap-x-4">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className="section-choice"
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <motion.div
        layout={!reduceMotion}
        className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <AnimatePresence mode="popLayout">
          {items.map((item) => (
            <motion.div
              key={item.name}
              layout={!reduceMotion}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="border-t border-white/20 pt-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-display text-lg font-bold text-white">
                  {item.name}
                </span>
                <span className="font-mono text-[11px] text-sky-300">
                  {item.category}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {item.role}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
