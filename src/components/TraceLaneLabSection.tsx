"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Layers, Play, Terminal, Workflow } from "lucide-react";
import { AgentRouterDemo } from "@/components/AgentRouterDemo";
import { ArchitecturePlayground } from "@/components/ArchitecturePlayground";
import { ProjectsBento } from "@/components/ProjectsBento";
import type { PublicRepo } from "@/lib/github";

type LabTabId = "router" | "arquitectura" | "sistemas";

const LAB_TABS: { id: LabTabId; label: string; icon: typeof Terminal }[] = [
  { id: "router", label: "Demo del enrutador", icon: Terminal },
  { id: "arquitectura", label: "Arquitectura en 6 etapas", icon: Workflow },
  { id: "sistemas", label: "Sistemas internos y GitHub", icon: Layers },
];

interface TraceLaneLabSectionProps {
  repos: PublicRepo[];
  githubLive: boolean;
}

export function TraceLaneLabSection({ repos, githubLive }: TraceLaneLabSectionProps) {
  const [tab, setTab] = useState<LabTabId>("router");

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const cur = LAB_TABS.findIndex((t) => t.id === tab);
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = LAB_TABS[(cur + delta + LAB_TABS.length) % LAB_TABS.length];
    setTab(next.id);
    document.getElementById(`lab-tab-${next.id}`)?.focus();
  };

  return (
    <section
      id="laboratorio"
      aria-labelledby="laboratorio-titulo"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-violet-300">
            Laboratorio técnico · Bajo el capó de TraceLane y MisioNero
          </span>
          <h2 id="laboratorio-titulo" className="mt-2 text-3xl font-bold text-white sm:text-4xl">
            Cómo funciona mi laboratorio multi-CLI por dentro
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Inmersión técnica opcional centrada en la arquitectura de{" "}
            <strong className="font-semibold text-white">TraceLane</strong> y{" "}
            <strong className="font-semibold text-white">MisioNero</strong>: enrutado
            determinista previo, paradas humanas duraderas, worktrees e infraestructura propia.
          </p>
        </div>

        <Link
          href="/tour#laboratorio-tracelane"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-violet-400/40 bg-violet-400/15 px-4 py-2 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-400/25 sm:self-auto"
        >
          <Play aria-hidden className="h-3.5 w-3.5" />
          <span>Ver en modo cine</span>
        </Link>
      </div>

      {/* Pestañas de inmersión técnica */}
      <div
        role="tablist"
        aria-label="Secciones del laboratorio técnico"
        onKeyDown={onKeyDown}
        className="mb-6 flex flex-wrap gap-2"
      >
        {LAB_TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              id={`lab-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`lab-panel-${item.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setTab(item.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? "bg-white text-slate-950 shadow-lg shadow-white/10"
                  : "glass-pill text-slate-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon aria-hidden className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`lab-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`lab-tab-${tab}`}
      >
        {tab === "router" && <AgentRouterDemo embedded />}
        {tab === "arquitectura" && <ArchitecturePlayground embedded />}
        {tab === "sistemas" && (
          <ProjectsBento repos={repos} githubLive={githubLive} embedded />
        )}
      </div>
    </section>
  );
}
