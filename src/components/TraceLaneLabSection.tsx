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
      className="portfolio-section"
    >
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <span className="reel-label text-sky-300">
            Laboratorio técnico · Bajo el capó de TraceLane y MisioNero
          </span>
          <h2 id="laboratorio-titulo" className="section-title">
            Cómo funciona mi laboratorio multi-CLI por dentro
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Inmersión técnica opcional centrada en la arquitectura de{" "}
            <strong className="font-semibold text-white">TraceLane</strong> y{" "}
            <strong className="font-semibold text-white">MisioNero</strong>: enrutado
            determinista previo, paradas humanas duraderas, worktrees e infraestructura propia.
          </p>
        </div>

        <Link
          href="/tour#laboratorio-tracelane"
          className="action-secondary shrink-0 self-start lg:self-auto"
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
        className="mb-8 flex flex-col items-start gap-x-6 border-b border-white/15 md:flex-row md:flex-wrap"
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
              className="section-choice gap-2"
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
