"use client";

import { useState } from "react";
import { ArrowRight, GitBranch, Layers, Server } from "lucide-react";
import {
  ECOSYSTEM_LINKS,
  ECOSYSTEM_NODES,
  type EcosystemNode,
  type EcosystemNodeId,
} from "@/data/portfolio";

const NODE_ACCENT: Record<
  EcosystemNode["accent"],
  { ring: string; dot: string; tag: string }
> = {
  cyan: {
    ring: "border-sky-400/50 bg-sky-400/10 text-sky-200",
    dot: "bg-sky-400",
    tag: "text-sky-300",
  },
  emerald: {
    ring: "border-emerald-400/50 bg-emerald-400/10 text-emerald-200",
    dot: "bg-emerald-400",
    tag: "text-emerald-300",
  },
  amber: {
    ring: "border-amber-400/50 bg-amber-400/10 text-amber-200",
    dot: "bg-amber-400",
    tag: "text-amber-300",
  },
  violet: {
    ring: "border-violet-400/50 bg-violet-400/10 text-violet-200",
    dot: "bg-violet-400",
    tag: "text-violet-300",
  },
};

interface EcosystemDiagramProps {
  onSelectProduct?: (productId: string) => void;
  productPhases?: ReadonlyMap<string, string>;
}

export function EcosystemDiagram({
  onSelectProduct,
  productPhases,
}: EcosystemDiagramProps) {
  const [selectedId, setSelectedId] = useState<EcosystemNodeId>("timetuck");

  const nodes = ECOSYSTEM_NODES.map((node) => {
    const phase = node.productId ? productPhases?.get(node.productId) : undefined;
    return phase ? { ...node, badge: phase } : node;
  });
  const active = nodes.find((node) => node.id === selectedId) ?? nodes[0];
  const style = NODE_ACCENT[active.accent];

  const openrep = nodes.find((n) => n.id === "openrep")!;
  const timetuck = nodes.find((n) => n.id === "timetuck")!;
  const misionero = nodes.find((n) => n.id === "misionero")!;
  const tracelane = nodes.find((n) => n.id === "tracelane")!;
  const infra = nodes.find((n) => n.id === "infra")!;

  const canOpenProduct =
    Boolean(active.productId) &&
    Boolean(onSelectProduct) &&
    (!productPhases || productPhases.has(active.productId!));

  const relatedLinks = ECOSYSTEM_LINKS.filter(
    (link) =>
      link.from === active.id ||
      link.to === active.id ||
      (active.id === "infra" && link.to === "infra")
  );

  return (
    <div className="glass-panel mt-10 rounded-3xl p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-sky-300">
            Mapa del ecosistema
          </span>
          <h3 className="mt-1.5 text-2xl font-bold text-white">
            Cómo encajan las apps y el núcleo técnico
          </h3>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-slate-300 sm:text-sm">
          Pulsa cualquier nodo para inspeccionar las fronteras limpias entre producto
          personal, herramientas de ingeniería e infraestructura común.
        </p>
      </div>

      {/* Dos líneas de producto + base compartida */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Línea 1: OpenRep <-> TimeTuck */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
              Línea 1 · Salud y planificación personal
            </span>
            <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
              Puente API + .ics
            </span>
          </div>
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <NodeButton
              node={openrep}
              selected={selectedId === openrep.id}
              onSelect={() => setSelectedId(openrep.id)}
            />
            <div className="flex items-center justify-center gap-1.5 font-mono text-[11px] text-sky-300 sm:flex-col">
              <span className="hidden text-[10px] text-slate-300 sm:inline">sesiones</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-center">
                ⇄
              </span>
              <span className="sm:hidden">Puente API + .ics</span>
            </div>
            <NodeButton
              node={timetuck}
              selected={selectedId === timetuck.id}
              onSelect={() => setSelectedId(timetuck.id)}
            />
          </div>
        </div>

        {/* Línea 2: MisioNero -> TraceLane */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-violet-300">
              Línea 2 · Ingeniería agéntica multi-CLI
            </span>
            <span className="rounded-full border border-violet-400/25 bg-violet-400/10 px-2 py-0.5 font-mono text-[10px] text-violet-200">
              Desacoplado
            </span>
          </div>
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <NodeButton
              node={misionero}
              selected={selectedId === misionero.id}
              onSelect={() => setSelectedId(misionero.id)}
            />
            <div className="flex items-center justify-center gap-1.5 font-mono text-[11px] text-violet-300 sm:flex-col">
              <span className="hidden text-[10px] text-slate-300 sm:inline">extrae</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1">
                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </span>
              <span className="sm:hidden">Extracción limpia</span>
            </div>
            <NodeButton
              node={tracelane}
              selected={selectedId === tracelane.id}
              onSelect={() => setSelectedId(tracelane.id)}
            />
          </div>
        </div>
      </div>

      {/* Base común: Infraestructura */}
      <div className="mt-4">
        <button
          type="button"
          aria-pressed={selectedId === infra.id}
          onClick={() => setSelectedId(infra.id)}
          className={`flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
            selectedId === infra.id
              ? NODE_ACCENT[infra.accent].ring
              : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:bg-white/[0.05]"
          }`}
        >
          <div className="flex items-center gap-3">
            <Server aria-hidden className="h-4 w-4 shrink-0 text-sky-300" />
            <div>
              <div className="font-display text-sm font-bold text-white">{infra.label}</div>
              <div className="font-mono text-xs text-slate-300">{infra.role}</div>
            </div>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
            {infra.badge}
          </span>
        </button>
      </div>

      {/* Panel de detalle del nodo activo */}
      <div className="mt-6 grid grid-cols-1 gap-5 rounded-2xl border border-white/10 bg-surface p-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} aria-hidden />
            <h4 className="font-display text-xl font-bold text-white">{active.label}</h4>
            <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${style.ring}`}>
              {active.badge}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-200">{active.detail}</p>
          <ul className="space-y-1.5 pt-1">
            {active.points.map((pt) => (
              <li key={pt} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-300">
              <GitBranch aria-hidden className="h-3.5 w-3.5 text-sky-300" />
              <span>Conexiones clave</span>
            </div>
            {relatedLinks.map((link) => (
              <div
                key={link.id}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-slate-300"
              >
                <div className="font-mono text-[11px] font-semibold text-white">{link.label}</div>
                <p className="mt-1">{link.summary}</p>
              </div>
            ))}
          </div>

          {canOpenProduct && (
            <button
              type="button"
              onClick={() => onSelectProduct?.(active.productId!)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-100"
            >
              <Layers aria-hidden className="h-3.5 w-3.5" />
              <span>Abrir ficha de {active.label}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function NodeButton({
  node,
  selected,
  onSelect,
}: {
  node: EcosystemNode;
  selected: boolean;
  onSelect: () => void;
}) {
  const accent = NODE_ACCENT[node.accent];
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex w-full cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition-colors ${
        selected
          ? accent.ring
          : "border-white/10 bg-surface text-slate-300 hover:border-white/25 hover:bg-white/[0.05]"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="font-display text-sm font-bold text-white">{node.label}</span>
        <span className={`h-2 w-2 shrink-0 rounded-full ${accent.dot}`} aria-hidden />
      </div>
      <span className={`mt-1 font-mono text-[10px] ${accent.tag}`}>{node.badge}</span>
      <span className="mt-1.5 text-xs leading-snug text-slate-300">{node.role}</span>
    </button>
  );
}
