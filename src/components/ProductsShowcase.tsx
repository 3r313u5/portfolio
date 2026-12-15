"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Compass, Layers, Radio, Sparkles, X } from "lucide-react";
import { GitHubIcon } from "@/components/BrandIcons";
import { EcosystemDiagram } from "@/components/EcosystemDiagram";
import { ProductVisual } from "@/components/ProductVisuals";
import type { ProductStatusTone, ResolvedProduct } from "@/lib/product-manifest";

const TONE_BADGE: Record<ProductStatusTone, string> = {
  cyan: "border-sky-400/35 bg-sky-400/10 text-sky-200",
  amber: "border-amber-400/35 bg-amber-400/10 text-amber-200",
  emerald: "border-emerald-400/35 bg-emerald-400/10 text-emerald-200",
  violet: "border-violet-400/35 bg-violet-400/10 text-violet-200",
};

const TONE_DOT: Record<ProductStatusTone, string> = {
  cyan: "bg-sky-400",
  amber: "bg-amber-400",
  emerald: "bg-emerald-400",
  violet: "bg-violet-400",
};

interface ProductsShowcaseProps {
  products: ResolvedProduct[];
  githubLive: boolean;
  liveManifestCount: number;
  embedded?: boolean;
}

export function ProductsShowcase({
  products,
  githubLive,
  liveManifestCount,
  embedded = false,
}: ProductsShowcaseProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId]
  );

  const productPhases = useMemo(
    () => new Map(products.map((product) => [product.id, product.phase])),
    [products]
  );

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const syncLabel =
    liveManifestCount > 0
      ? `Auto-sync GitHub · ${liveManifestCount} ${
          liveManifestCount === 1 ? "manifiesto en vivo" : "manifiestos en vivo"
        }`
      : githubLive
        ? "Base local verificada · GitHub en vivo"
        : "Instantánea local verificada · sin red";

  const headingId = embedded ? "productos-embebido-titulo" : "productos-titulo";

  return (
    <section
      id={embedded ? undefined : "productos"}
      aria-labelledby={headingId}
      className={
        embedded
          ? "w-full py-2"
          : "mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
      }
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs uppercase tracking-widest text-emerald-300">
              Productos &amp; apps propias
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                liveManifestCount > 0
                  ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-200"
                  : "border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              <Radio aria-hidden className="h-3 w-3" />
              <span>{syncLabel}</span>
            </span>
          </div>
          <h2 id={headingId} className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            TimeTuck, OpenRep, TraceLane y MisioNero
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-300">
          Cada producto distingue qué está desplegado hoy, qué sigue en integración y cómo
          avanza la hoja de ruta. El catálogo lee automáticamente el{" "}
          <code className="font-mono text-xs text-sky-300">portfolio.manifest.json</code> de
          cada repositorio.
        </p>
      </div>

      {/* Rejilla de productos */}
      <div
        className={
          embedded
            ? "grid grid-cols-1 gap-5 md:grid-cols-2"
            : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        }
      >
        {products.map((product) => (
          <motion.article
            key={product.id}
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="glass-panel flex flex-col justify-between rounded-3xl p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-slate-300">{product.category}</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                    TONE_BADGE[product.statusTone]
                  }`}
                >
                  {product.status}
                </span>
              </div>

              <ProductVisual
                visual={product.visual}
                tone={product.statusTone}
                title={product.title}
              />

              <div className="mt-5">
                <div
                  className={
                    embedded
                      ? "flex flex-col gap-0.5"
                      : "flex items-baseline justify-between gap-2"
                  }
                >
                  <h3 className="text-2xl font-bold text-white">{product.title}</h3>
                  <span className="font-mono text-[11px] text-slate-300">{product.subtitle}</span>
                </div>
                <p className="mt-1 font-mono text-xs text-sky-300">{product.phase}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{product.summary}</p>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  Hoy
                </div>
                <ul className="mt-2 space-y-1.5">
                  {product.liveNow.slice(0, 2).map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-200"
                    >
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT[product.statusTone]}`}
                        aria-hidden
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
              <div className="flex flex-wrap gap-1.5">
                {product.stack.slice(0, 5).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {product.demoUrl ? (
                    <a
                      href={product.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-100"
                    >
                      <span>Abrir demo</span>
                      <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                      Repo local · Fase A
                    </span>
                  )}
                  {product.repoUrl && (
                    <a
                      href={product.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Ver código de ${product.title} en GitHub`}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      <span>Código</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedId(product.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:border-sky-400/40 hover:bg-sky-400/10"
                >
                  <Layers aria-hidden className="h-3.5 w-3.5" />
                  <span>Ver ficha</span>
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Esquema interactivo del ecosistema */}
      <EcosystemDiagram
        onSelectProduct={(id) => setSelectedId(id)}
        productPhases={productPhases}
      />

      {/* Modal de detalle del producto */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="producto-modal-titulo"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="tour-popover relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Cerrar ficha de producto"
                className="absolute right-5 top-5 cursor-pointer rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span
                  className={`rounded-full border px-3 py-1 font-mono text-xs ${
                    TONE_BADGE[selected.statusTone]
                  }`}
                >
                  {selected.status}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-slate-300">
                  {selected.phase}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-300">
                  {selected.dataSource === "github-live"
                    ? "Fuente: GitHub en vivo"
                    : "Fuente: Instantánea local"}
                </span>
              </div>

              <h3 id="producto-modal-titulo" className="mt-4 text-2xl font-bold text-white sm:text-3xl">
                {selected.title} · {selected.subtitle}
              </h3>
              <p className="mt-1 text-sm text-sky-300">{selected.tagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-200">{selected.summary}</p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-surface p-4">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-300">
                    <CheckCircle2 aria-hidden className="h-3.5 w-3.5" />
                    <span>Hoy en funcionamiento / cerrado</span>
                  </div>
                  <ul className="mt-2.5 space-y-2">
                    {selected.liveNow.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-surface p-4">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet-300">
                    <Compass aria-hidden className="h-3.5 w-3.5" />
                    <span>Siguiente evolución</span>
                  </div>
                  {selected.nextUp.length > 0 ? (
                    <ul className="mt-2.5 space-y-2">
                      {selected.nextUp.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" aria-hidden />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2.5 text-xs text-slate-300">Sin próximos hitos declarados.</p>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <div className="font-mono text-xs uppercase tracking-wider text-slate-300">
                  Evidencias técnicas
                </div>
                <ul className="space-y-2">
                  {selected.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" aria-hidden />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-300">
                  <Sparkles aria-hidden className="h-3.5 w-3.5" />
                  <span>Encaje en el ecosistema</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {selected.ecosystemRole}
                </p>
              </div>

              {(selected.demoUrl || selected.repoUrl) && (
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {selected.demoUrl && (
                    <a
                      href={selected.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-100"
                    >
                      <span>Abrir demo</span>
                      <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {selected.repoUrl && (
                    <a
                      href={selected.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      <span>Ver código</span>
                      <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="font-mono text-xs text-slate-300">
                  {selected.liveHint}
                  {selected.repoUpdatedAt && (
                    <> · act. {selected.repoUpdatedAt.slice(0, 10)}</>
                  )}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selected.stack.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs text-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
