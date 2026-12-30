import Image from "next/image";
import type { ProductStatusTone, ProductVisualId } from "@/lib/product-manifest";

interface ProductVisualProps {
  visual: ProductVisualId;
  tone: ProductStatusTone;
  title: string;
}

const FRAME_ACCENT: Record<ProductStatusTone, string> = {
  cyan: "border-sky-400/25",
  emerald: "border-emerald-400/25",
  violet: "border-violet-400/25",
  amber: "border-amber-400/25",
};

const TONE_FILL: Record<ProductStatusTone, { soft: string; stroke: string; solid: string }> = {
  cyan: { soft: "fill-sky-400/15", stroke: "stroke-sky-400/50", solid: "fill-sky-400" },
  emerald: {
    soft: "fill-emerald-400/15",
    stroke: "stroke-emerald-400/50",
    solid: "fill-emerald-400",
  },
  violet: {
    soft: "fill-violet-400/15",
    stroke: "stroke-violet-400/50",
    solid: "fill-violet-400",
  },
  amber: { soft: "fill-amber-400/15", stroke: "stroke-amber-400/50", solid: "fill-amber-400" },
};

/** Iconos publicados por cada app, por `id` del catálogo. Sin entrada, la ficha va sin icono. */
const PRODUCT_ICONS: Record<string, string> = {
  openrep: "/media/products/set2sweat-icon-192.png",
  timetuck: "/icons/timetuck.png",
};

/** Icono de la app. Acompaña siempre al nombre escrito, por eso va sin texto alternativo. */
export function ProductIcon({ productId }: { productId: string }) {
  const src = PRODUCT_ICONS[productId];
  if (!src) return null;
  return <Image src={src} alt="" width={48} height={48} className="mt-1 size-12 shrink-0" />;
}

/**
 * Mini-previsualización SVG temáticamente adaptativa (`dark` y `light` vía tokens
 * remapeados en `globals.css`). No usa hexadecimales fijos ni tonos sin remapear.
 */
export function ProductVisual({ visual, tone, title }: ProductVisualProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative aspect-[16/9] w-full overflow-hidden rounded-2xl border bg-surface ${FRAME_ACCENT[tone]}`}
    >
      {visual === "timetuck" && <TimeTuckSvg />}
      {visual === "openrep" && <OpenRepSvg />}
      {visual === "tracelane" && <TraceLaneSvg />}
      {visual === "generic" && <GenericSvg tone={tone} label={title} />}
    </div>
  );
}

function TimeTuckSvg() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full select-none">
      {/* Cabecera barra superior */}
      <rect x="10" y="10" width="300" height="24" rx="8" className="fill-white/5 stroke-white/10" strokeWidth="1" />
      <circle cx="23" cy="22" r="4" className="fill-emerald-400" />
      <rect x="33" y="19" width="46" height="6" rx="3" className="fill-fg" />
      <rect x="150" y="16" width="76" height="12" rx="6" className="fill-emerald-400/15 stroke-emerald-400/40" strokeWidth="0.8" />
      <text x="188" y="24.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[7px]">
        Europe/Madrid
      </text>
      <rect x="234" y="16" width="68" height="12" rx="6" className="fill-sky-400/15 stroke-sky-400/40" strokeWidth="0.8" />
      <text x="268" y="24.5" textAnchor="middle" className="fill-sky-300 font-mono text-[7px]">
        PG + Valkey
      </text>

      {/* Banda semanal: L M [HOY destacado] J V */}
      <rect x="10" y="42" width="38" height="126" rx="10" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <text x="29" y="57" textAnchor="middle" className="fill-fg-soft font-mono text-[7px]">LUN</text>
      <circle cx="29" cy="70" r="3" className="fill-sky-400/60" />
      <circle cx="29" cy="80" r="3" className="fill-emerald-400/60" />

      <rect x="54" y="42" width="38" height="126" rx="10" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <text x="73" y="57" textAnchor="middle" className="fill-fg-soft font-mono text-[7px]">MAR</text>
      <circle cx="73" cy="70" r="3" className="fill-violet-400/60" />

      {/* Columna HOY ampliada */}
      <rect x="98" y="42" width="124" height="126" rx="12" className="fill-emerald-400/[0.08] stroke-emerald-400/50" strokeWidth="1.2" />
      <text x="110" y="57" className="fill-emerald-300 font-mono text-[7.5px] font-bold">HOY · IANA / DST</text>
      <rect x="192" y="48" width="22" height="11" rx="5.5" className="fill-emerald-400/20" />
      <text x="203" y="56" textAnchor="middle" className="fill-emerald-200 font-mono text-[6.5px]">3/3</text>

      {/* Bloque 1: Profesional */}
      <rect x="106" y="66" width="108" height="28" rx="7" className="fill-sky-400/15 stroke-sky-400/45" strokeWidth="0.9" />
      <rect x="106" y="66" width="4" height="28" rx="2" className="fill-sky-400" />
      <rect x="116" y="73" width="54" height="5" rx="2.5" className="fill-fg" />
      <rect x="116" y="82" width="34" height="4" rx="2" className="fill-sky-300/80" />
      <rect x="186" y="74" width="22" height="10" rx="5" className="fill-sky-400/20" />

      {/* Bloque 2: Entrenamiento (OpenRep) */}
      <rect x="106" y="100" width="108" height="28" rx="7" className="fill-emerald-400/15 stroke-emerald-400/45" strokeWidth="0.9" />
      <rect x="106" y="100" width="4" height="28" rx="2" className="fill-emerald-400" />
      <rect x="116" y="107" width="60" height="5" rx="2.5" className="fill-fg" />
      <rect x="116" y="116" width="40" height="4" rx="2" className="fill-emerald-300/80" />
      <circle cx="202" cy="114" r="4" className="fill-emerald-400/80" />

      {/* Bloque 3: Personal / Tiempo libre */}
      <rect x="106" y="134" width="108" height="26" rx="7" className="fill-violet-400/15 stroke-violet-400/45" strokeWidth="0.9" />
      <rect x="106" y="134" width="4" height="26" rx="2" className="fill-violet-400" />
      <rect x="116" y="141" width="48" height="5" rx="2.5" className="fill-fg" />
      <rect x="116" y="150" width="28" height="4" rx="2" className="fill-violet-300/80" />

      {/* Jueves & Viernes */}
      <rect x="228" y="42" width="38" height="126" rx="10" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <text x="247" y="57" textAnchor="middle" className="fill-fg-soft font-mono text-[7px]">JUE</text>
      <circle cx="247" cy="70" r="3" className="fill-sky-400/60" />
      <circle cx="247" cy="80" r="3" className="fill-amber-400/60" />

      <rect x="272" y="42" width="38" height="126" rx="10" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <text x="291" y="57" textAnchor="middle" className="fill-fg-soft font-mono text-[7px]">VIE</text>
      <circle cx="291" cy="70" r="3" className="fill-emerald-400/60" />
    </svg>
  );
}

/** Silueta del mapa muscular de Set2Sweat: media figura, reflejada sobre x = 100. */
const BODY_HALF =
  "M100 50 L91 50 C91 62 90 69 86 72 C78 75 68 75 60 78 C51 81 46 90 46 102 " +
  "C45 118 43 134 42 150 C41 164 38 176 37 190 C36 204 36 218 37 228 " +
  "C34 236 33 248 35 256 C37 262 44 262 46 256 C48 248 49 238 49 228 " +
  "C52 212 57 196 59 180 C61 164 65 146 67 124 C68 138 70 156 72 170 " +
  "C73 184 69 198 66 212 C62 230 60 252 61 274 C62 296 65 312 67 326 " +
  "C65 338 63 352 64 368 C65 386 70 400 72 414 C71 422 65 428 65 432 " +
  "C65 437 86 437 88 432 C89 424 86 418 86 412 C88 396 91 378 91 362 " +
  "C91 348 89 338 90 326 C92 300 96 262 100 234 Z";
const BODY_SHOULDER =
  "M62 80.5 C54 82 49 90 49 102 C49 110 49.5 116 50.5 121 C56 117 62 109 66 99 C67 91 66.5 85 62 80.5 Z";
const BODY_UPPER_ARM =
  "M49 127 C55 125 61 120 65 113 C66 127 63.5 147 60 162 C56 166 50 166 46 162 C45 150 46 137 49 127 Z";

/** Más series en la semana, color más intenso. */
const LOAD = { low: "fill-sky-400/35", mid: "fill-sky-400/65", high: "fill-sky-400" } as const;

type BodyZone = { d: string; load: keyof typeof LOAD };

const BODY_FRONT: BodyZone[] = [
  { d: BODY_SHOULDER, load: "mid" },
  {
    d: "M71 84 C80 82 92 83 98.5 86 L98.5 119 C92 125 80 125 73 119 C69 113 68 105 68 99 C68.5 93 69 88 71 84 Z",
    load: "high",
  },
  { d: BODY_UPPER_ARM, load: "low" },
  {
    d: "M68 224 C73 230 78 234 83 236.5 C85.5 262 87.5 290 87 316 C82 321 74 321 69.5 316 C65.5 298 63.5 270 64.5 250 C64.5 240 66 231 68 224 Z",
    load: "mid",
  },
];

const BODY_BACK: BodyZone[] = [
  { d: BODY_SHOULDER, load: "mid" },
  {
    d: "M70 91 C77 91.5 84.5 94.5 90 100.5 C93 115 96 131 98 147 C96 157 93 166 89 174 C81.5 170 76.5 164 73.5 156 C71.5 140 70 122 69.5 108 C69.2 102 69.4 96 70 91 Z",
    load: "high",
  },
  { d: BODY_UPPER_ARM, load: "mid" },
  {
    d: "M69 213.5 C77 207.5 90 207.5 98 213.5 L98 240 C92 250 78 251 70 244 C66 235 66 222 69 213.5 Z",
    load: "low",
  },
  {
    d: "M66.5 251 C74 257.5 89 257.5 95.5 250 C94.5 272 91.5 298 88.5 318 C83.5 322 74.5 322 69.5 318 C66 298 64 272 66.5 251 Z",
    load: "low",
  },
];

function BodyFigure({ x, zones }: { x: number; zones: BodyZone[] }) {
  const half = (
    <>
      <path d={BODY_HALF} className="fill-slate-400/30" />
      {zones.map((zone) => (
        <path key={zone.d} d={zone.d} className={LOAD[zone.load]} />
      ))}
    </>
  );
  return (
    <svg x={x} y="37" width="43" height="124.5" viewBox="24 4 152 440">
      <ellipse cx="100" cy="34" rx="16" ry="22" className="fill-slate-400/30" />
      {half}
      <g transform="translate(200 0) scale(-1 1)">{half}</g>
    </svg>
  );
}

/** Ejemplo inventado: dos series hechas y la tercera en curso. */
const SAMPLE_SETS = [
  { weight: "60 kg", reps: "10 reps", done: true },
  { weight: "60 kg", reps: "10 reps", done: true },
  { weight: "62,5 kg", reps: "8 reps", done: false },
];

function OpenRepSvg() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full select-none">
      {/* Sesión de la rutina: ejercicio y series con peso y repeticiones */}
      <rect x="10" y="10" width="182" height="160" rx="12" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <text x="20" y="28" className="fill-sky-300 font-mono text-[10px]">RUTINA · EMPUJE</text>
      <text x="20" y="46" className="fill-fg font-display text-[15px] font-bold">Press de banca</text>
      {SAMPLE_SETS.map((set, index) => (
        <g key={index} transform={`translate(20 ${56 + index * 35})`}>
          <rect
            width="162"
            height="30"
            rx="8"
            className={set.done ? "fill-white/5 stroke-white/10" : "fill-sky-400/15 stroke-sky-400"}
            strokeWidth={set.done ? 1 : 1.4}
          />
          {set.done ? (
            <>
              <circle cx="17" cy="15" r="8" className="fill-emerald-400/20" />
              <path d="M13.2 15.2 L16 18 L21 12.4" fill="none" className="stroke-emerald-300" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </>
          ) : (
            <>
              <circle cx="17" cy="15" r="8" className="fill-sky-400/25" />
              <text x="17" y="18.6" textAnchor="middle" className="fill-sky-200 font-mono text-[10px] font-bold">{index + 1}</text>
            </>
          )}
          <text x="34" y="19.2" className="fill-fg font-mono text-[12px] font-bold">{set.weight}</text>
          <text x="152" y="19.2" textAnchor="end" className="fill-fg font-mono text-[12px]">{set.reps}</text>
        </g>
      ))}

      {/* Mapa semanal por grupo muscular, de frente y de espalda */}
      <rect x="200" y="10" width="110" height="160" rx="12" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <text x="255" y="28" textAnchor="middle" className="fill-sky-300 font-mono text-[10px]">MAPA SEMANAL</text>
      <BodyFigure x={209} zones={BODY_FRONT} />
      <BodyFigure x={258} zones={BODY_BACK} />
    </svg>
  );
}

function TraceLaneSvg() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full select-none">
      {/* Cabecera */}
      <rect x="10" y="10" width="300" height="22" rx="8" className="fill-white/5 stroke-white/10" strokeWidth="1" />
      <circle cx="22" cy="21" r="3.5" className="fill-violet-400" />
      <text x="32" y="23.5" className="fill-violet-200 font-mono text-[7px]">ROUTERENGINE · 3 CAPAS · MATRIZ 0–100</text>

      {/* Panel izquierdo: Hilo integrado único */}
      <rect x="10" y="39" width="114" height="129" rx="11" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <text x="19" y="53" className="fill-fg font-mono text-[7px] font-bold">HILO ÚNICO</text>
      <rect x="18" y="61" width="98" height="20" rx="6" className="fill-violet-400/15 stroke-violet-400/45" strokeWidth="0.9" />
      <rect x="24" y="67" width="52" height="4" rx="2" className="fill-fg" />
      <rect x="24" y="74" width="76" height="3.5" rx="1.75" className="fill-violet-300/80" />

      <rect x="18" y="87" width="98" height="22" rx="6" className="fill-amber-400/15 stroke-amber-400/45" strokeWidth="0.9" />
      <text x="24" y="99" className="fill-amber-200 font-mono text-[6.5px]">PARADA DE PLAN</text>
      <rect x="24" y="102" width="44" height="3.5" rx="1.75" className="fill-fg-soft" />

      <rect x="18" y="115" width="98" height="22" rx="6" className="fill-emerald-400/15 stroke-emerald-400/45" strokeWidth="0.9" />
      <text x="24" y="127" className="fill-emerald-200 font-mono text-[6.5px]">PUERTA CRUZADA</text>
      <rect x="24" y="130" width="60" height="3.5" rx="1.75" className="fill-emerald-300/80" />

      <rect x="18" y="143" width="46" height="16" rx="8" className="fill-white/15" />
      <text x="41" y="153.5" textAnchor="middle" className="fill-fg font-mono text-[6.5px]">Aprobar</text>
      <rect x="69" y="143" width="47" height="16" rx="8" className="fill-white/[0.04] stroke-white/15" strokeWidth="0.8" />
      <text x="92.5" y="153.5" textAnchor="middle" className="fill-fg-soft font-mono text-[6.5px]">Diff</text>

      {/* Paneles paralelos CLI */}
      <rect x="132" y="39" width="84" height="60" rx="10" className="fill-sky-400/[0.08] stroke-sky-400/40" strokeWidth="1" />
      <text x="140" y="52" className="fill-sky-200 font-mono text-[7px] font-bold">CLAUDE</text>
      <rect x="140" y="59" width="62" height="4" rx="2" className="fill-fg/75" />
      <rect x="140" y="67" width="48" height="4" rx="2" className="fill-fg-soft" />
      <rect x="140" y="75" width="68" height="4" rx="2" className="fill-sky-300/70" />
      <rect x="140" y="84" width="54" height="8" rx="4" className="fill-sky-400/20" />

      <rect x="224" y="39" width="86" height="60" rx="10" className="fill-emerald-400/[0.08] stroke-emerald-400/40" strokeWidth="1" />
      <text x="232" y="52" className="fill-emerald-200 font-mono text-[7px] font-bold">CODEX</text>
      <rect x="232" y="59" width="64" height="4" rx="2" className="fill-fg/75" />
      <rect x="232" y="67" width="44" height="4" rx="2" className="fill-fg-soft" />
      <rect x="232" y="75" width="58" height="4" rx="2" className="fill-emerald-300/70" />
      <rect x="232" y="84" width="58" height="8" rx="4" className="fill-emerald-400/20" />

      {/* Runner saliente + Worktrees */}
      <rect x="132" y="107" width="178" height="61" rx="10" className="fill-white/[0.03] stroke-white/15" strokeWidth="1" />
      <text x="142" y="122" className="fill-fg font-mono text-[7px] font-bold">RUNNER LOCAL · 1 COMANDO</text>
      <text x="142" y="133" className="fill-fg-soft font-mono text-[6.5px]">Conexión saliente · 0 puertos abiertos</text>
      <rect x="142" y="141" width="76" height="18" rx="6" className="fill-violet-400/15 stroke-violet-400/40" strokeWidth="0.8" />
      <text x="180" y="152.5" textAnchor="middle" className="fill-violet-200 font-mono text-[6.5px]">git worktree #1</text>
      <rect x="224" y="141" width="76" height="18" rx="6" className="fill-amber-400/15 stroke-amber-400/40" strokeWidth="0.8" />
      <text x="262" y="152.5" textAnchor="middle" className="fill-amber-200 font-mono text-[6.5px]">read-only gate</text>
    </svg>
  );
}

function GenericSvg({ tone, label }: { tone: ProductStatusTone; label: string }) {
  const accent = TONE_FILL[tone];
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full select-none">
      <rect x="12" y="12" width="296" height="24" rx="8" className="fill-white/5 stroke-white/10" strokeWidth="1" />
      <circle cx="25" cy="24" r="4" className={accent.solid} />
      <text x="36" y="26.5" className="fill-fg font-mono text-[7.5px]">
        {label.toUpperCase()} · MANIFIESTO EN VIVO
      </text>
      <rect x="12" y="46" width="142" height="122" rx="12" className={`${accent.soft} ${accent.stroke}`} strokeWidth="1" />
      <rect x="24" y="60" width="90" height="7" rx="3.5" className="fill-fg" />
      <rect x="24" y="75" width="112" height="5" rx="2.5" className="fill-fg-soft" />
      <rect x="24" y="86" width="84" height="5" rx="2.5" className="fill-fg-soft" />
      <rect x="24" y="132" width="72" height="22" rx="11" className="fill-white/15" />

      <rect x="164" y="46" width="144" height="56" rx="12" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <rect x="176" y="60" width="80" height="6" rx="3" className="fill-fg" />
      <rect x="176" y="72" width="116" height="5" rx="2.5" className="fill-fg-soft" />

      <rect x="164" y="112" width="144" height="56" rx="12" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
      <rect x="176" y="126" width="66" height="6" rx="3" className="fill-fg" />
      <rect x="176" y="138" width="104" height="5" rx="2.5" className="fill-fg-soft" />
    </svg>
  );
}
