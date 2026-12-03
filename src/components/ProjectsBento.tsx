"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Layers, Star, X } from "lucide-react";
import { GitHubIcon } from "@/components/BrandIcons";
import { CURATED_PROJECTS, type ProjectCard } from "@/data/portfolio";
import { REPO_SAMPLE_SIZE, type PublicRepo } from "@/lib/github";

const TONE_BADGE: Record<ProjectCard["statusTone"], string> = {
  cyan: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  amber: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  emerald: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  violet: "border-violet-400/30 bg-violet-400/10 text-violet-200",
};

interface ProjectsBentoProps {
  repos: PublicRepo[];
  githubLive: boolean;
  embedded?: boolean;
}

export function ProjectsBento({
  repos,
  githubLive,
  embedded = false,
}: ProjectsBentoProps) {
  const [selected, setSelected] = useState<ProjectCard | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section
      id={embedded ? undefined : "proyectos"}
      className={
        embedded
          ? "w-full py-2"
          : "mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
      }
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-rose-300">
            Sistemas internos · tooling e infraestructura
          </span>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Núcleo operativo, automatización y nube propia
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-300">
          La base técnica sobre la que corren las apps públicas y las herramientas privadas.
          Haz clic en cualquier tarjeta para abrir su detalle técnico.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {CURATED_PROJECTS.map((project) => (
          <motion.article
            key={project.id}
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            onClick={() => setSelected(project)}
            className={`glass-panel group relative flex cursor-pointer flex-col justify-between rounded-3xl p-6 transition-colors hover:border-white/25 ${
              project.span === "wide" ? "md:col-span-2" : "md:col-span-1"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-400">
                  {project.category}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                    TONE_BADGE[project.statusTone]
                  }`}
                >
                  {project.status}
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-bold text-white transition-colors group-hover:text-sky-200">
                {project.title}
              </h3>
              <p className="mt-1.5 text-sm font-medium text-sky-200/80">
                {project.tagline}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {project.summary}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-400/20"
                  >
                    Abrir demo
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/80 group-hover:text-white">
                  <span>Detalle</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Live GitHub Public Feed */}
      <div className="mt-14">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <GitHubIcon className="h-5 w-5 text-white" />
            <h3 className="text-xl font-bold text-white">
              Repositorios públicos en GitHub
            </h3>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                githubLive
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                  : "border-slate-400/40 bg-slate-400/10 text-slate-200"
              }`}
            >
              {githubLive
                ? "Fuente: API de GitHub · revalidación cada hora"
                : "Muestra estática · datos de GitHub no disponibles"}
            </span>
          </div>
          <a
            href="https://github.com/3r313u5?tab=repositories"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300 hover:text-sky-200"
          >
            <span>Ver todos en GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {repos.length === 0 ? (
          <p
            role="status"
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm leading-relaxed text-slate-300"
          >
            {githubLive ? (
              <>
                GitHub ha respondido, pero la muestra reciente consultada (los{" "}
                {REPO_SAMPLE_SIZE} repositorios públicos actualizados más recientemente) no
                incluye ninguno propio que no sea un fork. Esto solo describe esa muestra, no
                el conjunto de la cuenta: el listado completo está en GitHub.
              </>
            ) : (
              <>No hay repositorios que mostrar ahora mismo. El listado completo está en GitHub.</>
            )}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="glass-panel group flex flex-col justify-between rounded-2xl p-5 transition-all hover:border-sky-400/35 hover:bg-white/[0.06]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-white group-hover:text-sky-300">
                      <Layers className="h-4 w-4 text-sky-400" />
                      {repo.name}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </div>
                  <p className="mt-2.5 line-clamp-2 text-sm text-slate-300">
                    {repo.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-xs text-slate-300">
                  <span>{repo.language ?? "Lenguaje sin detectar"}</span>
                  <span className="inline-flex items-center gap-3">
                    {/* Fecha ISO recortada: mismo texto en servidor y cliente, sin depender del locale. */}
                    {repo.updatedAt !== null && (
                      <time dateTime={repo.updatedAt}>act. {repo.updatedAt.slice(0, 10)}</time>
                    )}
                    {repo.stars !== null ? (
                      <span className="inline-flex items-center gap-1">
                        <Star aria-hidden className="h-3.5 w-3.5" />
                        <span className="sr-only">Estrellas:</span>
                        {repo.stars}
                      </span>
                    ) : (
                      <span>sin métricas en vivo</span>
                    )}
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Expandable Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="sistema-modal-titulo"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="tour-popover relative w-full max-w-xl rounded-3xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Cerrar detalle"
                className="absolute right-5 top-5 cursor-pointer rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <span
                className={`inline-block rounded-full border px-3 py-1 font-mono text-xs ${
                  TONE_BADGE[selected.statusTone]
                }`}
              >
                {selected.status}
              </span>
              <h3 id="sistema-modal-titulo" className="mt-4 text-2xl font-bold text-white">
                {selected.title}
              </h3>
              <p className="mt-1 text-sm text-sky-300">{selected.tagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-200">
                {selected.summary}
              </p>

              <div className="mt-5 space-y-2">
                <div className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  Evidencias técnicas
                </div>
                <ul className="space-y-2">
                  {selected.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2.5 text-sm text-slate-200"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {(selected.demoUrl || selected.repoUrl) && (
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {selected.demoUrl && (
                    <a
                      href={selected.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300"
                    >
                      <span>Abrir demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {selected.repoUrl && (
                    <a
                      href={selected.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      <span>Ver código</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="font-mono text-xs text-slate-400">
                  {selected.liveHint}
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
