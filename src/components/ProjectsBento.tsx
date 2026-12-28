"use client";

import { useState } from "react";
import { PortfolioDialog } from "@/components/PortfolioDialog";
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

  return (
    <section
      id={embedded ? undefined : "proyectos"}
      className={
        embedded
          ? "w-full py-2"
          : "portfolio-section"
      }
    >
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <span className="reel-label text-sky-300">
            Sistemas internos · tooling e infraestructura
          </span>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Núcleo operativo, automatización y nube propia
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-slate-300">
          La base técnica sobre la que corren las apps públicas y las herramientas privadas.
          Haz clic en cualquier tarjeta para abrir su detalle técnico.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {CURATED_PROJECTS.map((project) => (
          <article
            key={project.id}
            className={`group relative flex flex-col justify-between border-t border-white/20 pt-5 transition-colors focus-within:border-sky-300 hover:border-sky-300 ${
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
              <p className="mt-1.5 text-sm font-medium text-sky-200">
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
              <div className="flex flex-wrap items-center gap-3">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="action-primary relative z-10"
                  >
                    Abrir demo
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  className="action-link after:absolute after:inset-0"
                >
                  <span>Detalle</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Live GitHub Public Feed */}
      <div className="mt-14">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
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
                className="group flex flex-col justify-between border-t border-white/20 py-4 transition-colors hover:border-sky-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-white group-hover:text-sky-300">
                      <Layers className="h-4 w-4 text-sky-400" />
                      {repo.name}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {repo.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-xs text-slate-300">
                  <span>{repo.language ?? "Lenguaje sin detectar"}</span>
                  <span className="inline-flex flex-wrap items-center gap-3">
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
      {selected && (
        <PortfolioDialog
          labelledBy="sistema-modal-titulo"
          onDismiss={() => setSelected(null)}
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Cerrar detalle"
            className="dialog-close"
          >
            <X className="h-4 w-4" />
          </button>

          <span
            className={`inline-block max-w-[calc(100%-3.5rem)] rounded-full border px-3 py-1 font-mono text-xs ${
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
                  className="action-primary"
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
                  className="action-secondary"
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
        </PortfolioDialog>
      )}
    </section>
  );
}
