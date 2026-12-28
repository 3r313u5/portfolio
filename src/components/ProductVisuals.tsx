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

function OpenRepSvg() {
  return (
    <svg viewBox="0 0 320 180" className="h-full w-full select-none">
      <defs>
        <pattern id="openrep-null-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" className="stroke-slate-400/60" strokeWidth="1.5" />
        </pattern>
      </defs>

      {/* Cabecera */}
      <rect x="10" y="10" width="300" height="22" rx="8" className="fill-white/5 stroke-white/10" strokeWidth="1" />
      <text x="20" y="24" className="fill-sky-300 font-mono text-[7.5px]">MAPA 15 GRUPOS · null !== 0</text>
      <rect x="226" y="15" width="76" height="12" rx="6" className="fill-sky-400/15 stroke-sky-400/40" strokeWidth="0.8" />
      <text x="264" y="23.5" textAnchor="middle" className="fill-sky-200 font-mono text-[6.5px]">1 + 0,5 · AA</text>

      {/* Silueta frontal simplificada */}
      <g transform="translate(26, 40)">
        <rect x="0" y="0" width="72" height="128" rx="12" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
        <circle cx="36" cy="18" r="7" className="fill-white/10 stroke-white/20" strokeWidth="1" />
        {/* Hombros / pecho alto */}
        <rect x="18" y="30" width="36" height="16" rx="5" className="fill-sky-400/60 stroke-sky-300" strokeWidth="0.9" />
        {/* Brazos */}
        <rect x="9" y="32" width="7" height="32" rx="3.5" className="fill-sky-400/35 stroke-sky-300/70" strokeWidth="0.8" />
        <rect x="56" y="32" width="7" height="32" rx="3.5" className="fill-sky-400/35 stroke-sky-300/70" strokeWidth="0.8" />
        {/* Core: explicit 0 */}
        <rect x="23" y="49" width="26" height="20" rx="4" className="fill-slate-400/25 stroke-slate-300/60" strokeWidth="0.9" />
        {/* Piernas: izquierda registrada, derecha null (trama discontinua) */}
        <rect x="21" y="74" width="12" height="42" rx="5" className="fill-emerald-400/45 stroke-emerald-300" strokeWidth="0.9" />
        <rect
          x="39"
          y="74"
          width="12"
          height="42"
          rx="5"
          fill="url(#openrep-null-hatch)"
          className="stroke-slate-300/70"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <text x="36" y="124" textAnchor="middle" className="fill-fg-soft font-mono text-[6.5px]">FRONTAL</text>
      </g>

      {/* Silueta trasera simplificada */}
      <g transform="translate(106, 40)">
        <rect x="0" y="0" width="72" height="128" rx="12" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
        <circle cx="36" cy="18" r="7" className="fill-white/10 stroke-white/20" strokeWidth="1" />
        {/* Dorsal */}
        <polygon points="18,30 54,30 48,54 24,54" className="fill-sky-400/75 stroke-sky-200" strokeWidth="0.9" />
        {/* Lumbar */}
        <rect x="25" y="56" width="22" height="13" rx="3" className="fill-sky-400/30 stroke-sky-300/70" strokeWidth="0.8" />
        {/* Isquios / gemelos */}
        <rect x="21" y="74" width="12" height="24" rx="4" className="fill-sky-400/50 stroke-sky-300" strokeWidth="0.8" />
        <rect x="39" y="74" width="12" height="24" rx="4" className="fill-sky-400/50 stroke-sky-300" strokeWidth="0.8" />
        <rect x="22" y="101" width="10" height="15" rx="3.5" className="fill-slate-400/25 stroke-slate-300/60" strokeWidth="0.8" />
        <rect x="40" y="101" width="10" height="15" rx="3.5" className="fill-slate-400/25 stroke-slate-300/60" strokeWidth="0.8" />
        <text x="36" y="124" textAnchor="middle" className="fill-fg-soft font-mono text-[6.5px]">TRASERA</text>
      </g>

      {/* Panel derecho: leyenda null/0/>0 y barras */}
      <g transform="translate(188, 40)">
        <rect x="0" y="0" width="122" height="128" rx="12" className="fill-white/[0.03] stroke-white/10" strokeWidth="1" />
        <text x="10" y="16" className="fill-fg font-mono text-[7px] font-bold">SEMÁNTICA ESTRICTA</text>

        <rect x="10" y="24" width="12" height="10" rx="3" fill="url(#openrep-null-hatch)" className="stroke-slate-300/70" strokeWidth="0.9" strokeDasharray="2.5 1.5" />
        <text x="28" y="31.5" className="fill-fg-soft font-mono text-[7px]">null · sin dato</text>

        <rect x="10" y="39" width="12" height="10" rx="3" className="fill-slate-400/30 stroke-slate-300/60" strokeWidth="0.9" />
        <text x="28" y="46.5" className="fill-fg-soft font-mono text-[7px]">0 · descanso</text>

        <rect x="10" y="54" width="12" height="10" rx="3" className="fill-sky-400/70 stroke-sky-200" strokeWidth="0.9" />
        <text x="28" y="61.5" className="fill-sky-200 font-mono text-[7px]">&gt;0 · series (0,5)</text>

        {/* Mini barras de volumen */}
        <line x1="10" y1="73" x2="112" y2="73" className="stroke-white/10" strokeWidth="1" />
        <text x="10" y="85" className="fill-fg-soft font-mono text-[6.5px]">6 PILARES DE SALUD</text>
        <rect x="10" y="92" width="98" height="6" rx="3" className="fill-white/10" />
        <rect x="10" y="92" width="76" height="6" rx="3" className="fill-sky-400/80" />
        <rect x="10" y="103" width="98" height="6" rx="3" className="fill-white/10" />
        <rect x="10" y="103" width="58" height="6" rx="3" className="fill-emerald-400/80" />
        <rect x="10" y="114" width="98" height="6" rx="3" className="fill-white/10" />
        <rect x="10" y="114" width="84" height="6" rx="3" className="fill-violet-400/80" />
      </g>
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
