"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Hand, PauseCircle, Timer, UserCheck } from "lucide-react";
import {
  PRESETS,
  RULE_COUNT,
  classify,
  type Dimension,
  type LaneId,
} from "@/lib/router-demo";

/** Evaluaciones por medición: una sola dura menos que la resolución de `performance.now()`. */
const SAMPLE_RUNS = 25;
const MAX_LENGTH = 600;

interface Latency {
  /** Media por evaluación, en milisegundos. */
  perRunMs: number;
  /** Tiempo total de las `SAMPLE_RUNS` evaluaciones, en milisegundos. */
  totalMs: number;
}

/**
 * Mide de verdad cuánto tarda `classify` con este texto en este navegador: ejecuta
 * `SAMPLE_RUNS` evaluaciones seguidas entre dos lecturas de `performance.now()` y
 * devuelve la media. No hay esperas simuladas ni cifras fijas.
 */
function measure(text: string): Latency {
  let checksum = 0; // usa el resultado para que el motor JS no descarte el bucle
  const started = performance.now();
  for (let i = 0; i < SAMPLE_RUNS; i++) checksum += classify(text)?.fired.length ?? 0;
  const totalMs = performance.now() - started;
  return { perRunMs: checksum >= 0 ? totalMs / SAMPLE_RUNS : 0, totalMs };
}

const decimal = (value: number, digits: number) => value.toFixed(digits).replace(".", ",");

const LANE_TONE: Record<LaneId, string> = {
  researcher: "border-sky-400/40 bg-sky-400/10 text-sky-200",
  worker: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200",
  arquitecto: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  "linea-roja": "border-rose-400/40 bg-rose-400/10 text-rose-200",
};

const DIMENSION_TONE: Record<Dimension, string> = {
  Riesgo: "text-rose-300",
  Complejidad: "text-amber-300",
  Dominio: "text-violet-300",
  Intención: "text-sky-300",
};

interface AgentRouterDemoProps {
  embedded?: boolean;
  onExploreProducts?: () => void;
}

/**
 * Mini-demo viva del clasificador determinista. La decisión se calcula con la función
 * pura `classify` (también en el servidor, así el primer render ya trae un resultado);
 * la latencia solo existe en el cliente y se mide en cada evaluación.
 */
export function AgentRouterDemo({
  embedded = false,
  onExploreProducts,
}: AgentRouterDemoProps = {}) {
  const [text, setText] = useState(PRESETS[0].text);
  const [latency, setLatency] = useState<Latency | null>(null);
  const [approved, setApproved] = useState(false);
  const decision = useMemo(() => classify(text), [text]);

  const evaluate = (next: string) => {
    setText(next);
    setLatency(next.trim() === "" ? null : measure(next));
    setApproved(false);
  };

  // Primera medición: tras hidratar, porque el servidor no puede medir este navegador.
  useEffect(() => {
    const id = requestAnimationFrame(() => setLatency(measure(PRESETS[0].text)));
    return () => cancelAnimationFrame(id);
  }, []);

  const lane = decision?.lane ?? null;
  const headingId = embedded ? "demo-embebida-titulo" : "demo-titulo";

  return (
    <section
      id={embedded ? undefined : "demo"}
      aria-labelledby={headingId}
      className={
        embedded
          ? "w-full py-2"
          : "mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
      }
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-amber-300">
            Demo en vivo · sin modelos
          </span>
          <h2 id={headingId} className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Clasifica una petición antes de gastar un token
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-300">
          Versión reducida del clasificador determinista: {RULE_COUNT} reglas puras en
          TypeScript que se ejecutan en tu navegador. Elige un ejemplo o escribe tu
          propia petición.
        </p>
      </div>

      <div className="glass-panel grid gap-8 rounded-3xl p-5 sm:p-8 lg:grid-cols-12">
        {/* Entrada */}
        <div className="lg:col-span-5">
          <div role="group" aria-label="Peticiones de ejemplo" className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => {
              const on = text === preset.text;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => evaluate(preset.text)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    on
                      ? "bg-white text-slate-950 shadow-lg shadow-white/10"
                      : "glass-pill text-slate-300 hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <label
            htmlFor="demo-peticion"
            className="mt-6 block font-mono text-xs uppercase tracking-wider text-slate-300"
          >
            Petición · texto libre
          </label>
          <textarea
            id="demo-peticion"
            rows={5}
            maxLength={MAX_LENGTH}
            value={text}
            onChange={(event) => evaluate(event.target.value)}
            placeholder="Escribe cualquier petición…"
            spellCheck={false}
            className="mt-2 block w-full resize-y rounded-2xl border border-white/15 bg-white/5 p-3.5 text-sm leading-relaxed text-white placeholder:text-slate-400"
          />
          <p className="mt-3 text-[13px] leading-relaxed text-slate-300">
            Nada sale de esta página: no hay llamada a ningún modelo ni a ningún servidor.
            La misma petición produce siempre el mismo carril y la misma traza.
          </p>
        </div>

        {/* Resultado */}
        <div className="lg:col-span-7">
          {lane === null || decision === null ? (
            <p
              role="status"
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-slate-300"
            >
              Escribe una petición para clasificarla.
            </p>
          ) : (
            <div className="space-y-5">
              <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-mono text-xs uppercase tracking-wider text-slate-300">
                  Carril asignado
                </span>
                <span
                  className={`rounded-full border px-4 py-1.5 font-display text-lg font-bold ${LANE_TONE[lane.id]}`}
                >
                  {lane.label}
                </span>
                <span className="basis-full text-sm text-slate-200">{lane.summary}</span>
              </div>

              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Fact label="Autor" value={lane.author} />
                <Fact
                  label="Revisor cruzado"
                  value={lane.reviewer ?? "No aplica"}
                  detail={lane.reviewer ? "Otro proveedor · solo lectura" : "No se escribe código"}
                />
                <Fact
                  label="Parada humana"
                  value={lane.humanStop ? "Sí" : "No"}
                  detail={lane.humanStop ? "Espera un «sí» explícito" : "Pasa directo a ejecución"}
                />
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                  <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-300">
                    <Timer aria-hidden className="h-3.5 w-3.5" />
                    Latencia medida
                  </dt>
                  <dd className="mt-1 font-display text-lg font-bold tabular-nums text-white">
                    {latency === null
                      ? "midiendo…"
                      : latency.totalMs > 0
                        ? `${decimal(latency.perRunMs, 4)} ms`
                        : "< reloj"}
                  </dd>
                  <dd className="mt-0.5 text-xs leading-snug text-slate-300">
                    {latency === null
                      ? "Se mide en tu navegador"
                      : latency.totalMs > 0
                        ? `Media de ${SAMPLE_RUNS} pasadas (${decimal(latency.totalMs, 1)} ms en total)`
                        : `${SAMPLE_RUNS} pasadas por debajo de la resolución del reloj`}
                  </dd>
                </div>
              </dl>

              {lane.humanStop && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p
                      role="status"
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold ${
                        approved
                          ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                          : "border-amber-400/40 bg-amber-400/10 text-amber-200"
                      }`}
                    >
                      {approved ? (
                        <CheckCircle2 aria-hidden className="h-4 w-4 shrink-0" />
                      ) : (
                        <PauseCircle aria-hidden className="h-4 w-4 shrink-0" />
                      )}
                      {approved ? "Aprobado · listo para puerta cruzada" : "En espera de aprobación"}
                    </p>
                    {approved ? (
                      <button
                        type="button"
                        onClick={() => setApproved(false)}
                        className="glass-pill cursor-pointer rounded-full px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:text-white"
                      >
                        Volver a la espera
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setApproved(true)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-white/10 transition-colors hover:bg-sky-100"
                      >
                        <UserCheck aria-hidden className="h-4 w-4" />
                        Simular aprobación explícita
                      </button>
                    )}
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-[13px] leading-relaxed text-slate-300">
                    <Hand aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      {lane.id === "linea-roja"
                        ? "Línea roja: en el sistema real esta operación no se ejecuta ni se delega sin una autorización expresa y vigente. Aquí solo se simula el cambio de estado."
                        : "En el sistema real la espera vive en PostgreSQL (pg-boss) y sobrevive a reinicios. Aquí solo se simula el cambio de estado."}
                    </span>
                  </p>
                </div>
              )}

              <div>
                <h3 className="font-mono text-xs uppercase tracking-wider text-slate-300">
                  Reglas disparadas · {decision.fired.length}
                </h3>
                <ul className="mt-2 divide-y divide-white/10 rounded-2xl border border-white/10">
                  {decision.fired.map((rule) => (
                    <li
                      key={rule.id}
                      className="grid grid-cols-1 gap-x-4 gap-y-1 px-3.5 py-2.5 sm:grid-cols-[12.5rem_minmax(0,1fr)]"
                    >
                      <span className="font-mono text-xs">
                        <span className="whitespace-nowrap text-white">{rule.id}</span>
                        <span className={`block ${DIMENSION_TONE[rule.dimension]}`}>{rule.dimension}</span>
                      </span>
                      <span className="text-sm text-slate-200">
                        {rule.label}
                        {rule.evidence !== "—" && (
                          <span className="ml-2 font-mono text-xs text-slate-300">«{rule.evidence}»</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-mono uppercase tracking-wider">Dominios detectados</span>
                  {decision.domains.length === 0 ? (
                    <span>ninguno</span>
                  ) : (
                    decision.domains.map((domain) => (
                      <span
                        key={domain}
                        className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs text-slate-200"
                      >
                        {domain}
                      </span>
                    ))
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Enlace evolutivo hacia TraceLane */}
        <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center lg:col-span-12">
          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            <span className="font-mono text-xs uppercase tracking-wider text-violet-300">
              Evolución a TraceLane · RouterEngine
            </span>{" "}
            — Este clasificador determinista escala allí a un pipeline en 3 capas (reglas 0 ms +
            Embeddings ONNX en ARM64 &lt; 25 ms + desempate opcional), matriz 0–100 y puerta cruzada
            estricta.
          </p>
          {onExploreProducts ? (
            <button
              type="button"
              onClick={onExploreProducts}
              className="inline-flex shrink-0 cursor-pointer items-center self-start rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-sky-200 hover:border-sky-400/60 hover:bg-sky-400/20 sm:self-auto"
            >
              Ver TraceLane →
            </button>
          ) : (
            <a
              href="#productos"
              className="inline-flex shrink-0 items-center self-start rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-sky-200 hover:border-sky-400/60 hover:bg-sky-400/20 sm:self-auto"
            >
              Ver TraceLane ↓
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function Fact({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
      <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-300">{label}</dt>
      <dd className="mt-1 font-display text-lg font-bold text-white">{value}</dd>
      {detail && <dd className="mt-0.5 text-xs leading-snug text-slate-300">{detail}</dd>}
    </div>
  );
}
