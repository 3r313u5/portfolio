"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import {
  CHAPTERS,
  CLASSIFIER_FACTS,
  CLASSIFIER_NOTE,
  CLOUD_LAYERS,
  SYNC_SHEET,
  VIDEO_CONFIG,
  type LensMode,
} from "@/data/portfolio";
import { ACCENT } from "@/lib/reel-math";
import {
  LENS_PANEL_ID,
  LensBadge,
  LensCopy,
  LensProofs,
  LensSwitcher,
  lensTabId,
} from "@/components/LensPanel";

const TOTAL = String(CHAPTERS.length).padStart(2, "0");

/**
 * Las cuatro láminas del recorrido. ScrollReel las mueve y escribe en sus nodos
 * «vivos» (`data-live`, `data-sheet-row`); aquí solo hay marcado y el estado de
 * la lente de la lámina 01.
 *
 * Cada lámina reserva un hueco `data-visor-slot` con el encuadre que le toca
 * (panorámica → columna 4:5 → 16:9 con ficha → 16:9 de cierre); el visor de
 * vídeo viaja de un hueco al siguiente. En vertical los huecos se ocultan y el
 * visor queda fijo arriba.
 */
export function ChapterPlates() {
  return (
    <>
      <PlateOpening />
      <PlateClassifier />
      <PlateSync />
      <PlateCloud />
    </>
  );
}

// ───────────────────────── Piezas comunes ─────────────────────────

function Plate({ index, children }: { index: number; children: ReactNode }) {
  const chapter = CHAPTERS[index];
  return (
    <article
      data-plate={index}
      aria-labelledby={`lamina-${chapter.number}`}
      className="relative border-t border-white/10 first:border-t-0 tour:h-full tour:w-full tour:shrink-0 tour:border-t-0"
    >
      <div className="mx-auto flex min-h-[64svh] w-full max-w-[1440px] flex-col px-4 pb-14 pt-8 sm:px-6 tour:h-full tour:min-h-0 tour:px-10 tour:pb-[6rem] tour:pt-[5.25rem]">
        <header className="reel-label flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
          <span className={ACCENT[chapter.accent].text}>
            Lámina {chapter.number} <span className="text-fg-soft">/ {TOTAL}</span>
          </span>
          <span className="text-right text-fg-soft">{chapter.plate}</span>
        </header>
        {children}
      </div>
    </article>
  );
}

function VisorSlot({
  ratio,
  className = "",
  poster = false,
  veil = false,
}: {
  ratio?: string;
  className?: string;
  poster?: boolean;
  /**
   * Encuadre que recorta en horizontal la cabecera y el pie rotulados del vídeo:
   * el visor los cubre con un velo para no dejar textos a medias.
   */
  veil?: boolean;
}) {
  const style = {
    ...(ratio ? { "--slot-ratio": ratio } : {}),
    // La primera lámina muestra el póster hasta que el visor se coloca encima.
    ...(poster ? { backgroundImage: `url(${VIDEO_CONFIG.poster})` } : {}),
  } as CSSProperties;
  return (
    <div
      data-visor-slot
      data-visor-veil={veil ? "1" : "0"}
      aria-hidden
      style={style}
      className={`relative rounded-2xl border border-white/10 bg-surface bg-cover bg-center ${className}`}
    >
      <i className="crop crop-tl" />
      <i className="crop crop-tr" />
      <i className="crop crop-bl" />
      <i className="crop crop-br" />
    </div>
  );
}

function Kicker({ index }: { index: number }) {
  const chapter = CHAPTERS[index];
  return (
    <p className={`reel-label ${ACCENT[chapter.accent].text}`}>
      {chapter.number} — {chapter.short}
    </p>
  );
}

const BODY = "text-[15px] leading-relaxed text-slate-300";
const TITLE = "reel-title mt-3 font-bold tracking-tight text-fg";
const AMP = "bg-gradient-to-r bg-clip-text text-transparent";

// ───────────────────────── 01 · Apertura panorámica + lente ─────────────────────────

function PlateOpening() {
  const [lens, setLens] = useState<LensMode>("recruiter");

  return (
    <Plate index={0}>
      <MotionConfig reducedMotion="user">
        <div className="grid gap-8 py-8 tour:min-h-0 tour:flex-1 tour:grid-cols-12 tour:grid-rows-[minmax(0,1fr)] tour:items-center tour:gap-x-10 tour:py-[2.5svh]">
          <div className="flex flex-col items-start gap-5 tour:col-span-5 tour:gap-[2.2svh]">
            <LensSwitcher lens={lens} onChange={setLens} />
            <div className="tour-short:hidden">
              <LensBadge lens={lens} />
            </div>
            <div
              id={LENS_PANEL_ID}
              role="tabpanel"
              aria-labelledby={lensTabId(lens)}
              className="w-full"
            >
              <LensCopy lens={lens} headingId="lamina-01" />
            </div>
          </div>

          <div className="slot-box hidden tour:col-span-7 tour:flex tour:h-full tour:items-center tour:justify-end">
            <VisorSlot className="slot-pan" poster />
          </div>
        </div>

        <LensProofs lens={lens} />
      </MotionConfig>

      <p className="reel-label mt-8 text-fg-soft tour:hidden">El visor de arriba acompaña cada lámina ↓</p>
    </Plate>
  );
}

// ───────────────────────── 02 · Visor en columna 4:5 ─────────────────────────

function PlateClassifier() {
  const chapter = CHAPTERS[1];
  const accent = ACCENT[chapter.accent];
  return (
    <Plate index={1}>
      <div className="py-8 tour:grid tour:min-h-0 tour:flex-1 tour:grid-cols-[auto_minmax(0,1fr)] tour:grid-rows-[minmax(0,1fr)] tour:gap-x-[4vw] tour:pb-0 tour:pt-[3svh]">
        <div className="slot-box hidden tour:block tour:h-full tour:w-[min(34vw,calc((100svh-15rem)*0.8))]">
          <VisorSlot className="slot-fit" ratio="4 / 5" veil />
        </div>

        <div className="flex flex-col tour:min-h-0 tour:justify-between">
          <div>
            <Kicker index={1} />
            <h2 id="lamina-02" className={TITLE}>
              MisioNero <span className={`${AMP} from-violet-300 to-sky-300`}>&amp;</span>{" "}
              Clasificador Determinista
            </h2>
            <p className={`mt-4 max-w-xl ${BODY}`}>{chapter.body}</p>
          </div>

          <div className="mt-9 tour:mt-4">
            <dl className="grid gap-3 sm:grid-cols-3">
              {CLASSIFIER_FACTS.map((fact) => (
                <div
                  key={fact.value}
                  className="flex flex-col-reverse justify-end gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4 tour:py-[1.8svh]"
                >
                  <dt className="text-[13px] leading-snug text-fg-soft">{fact.label}</dt>
                  <dd className="reel-figure font-display font-bold text-fg">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p
              className={`mt-4 border-l-2 pl-3 text-[13px] leading-snug text-slate-300 tour:mt-[2.5svh] ${accent.rule}`}
            >
              <span className="reel-label mb-1 block text-fg">{CLASSIFIER_NOTE.label}</span>
              {CLASSIFIER_NOTE.text}
            </p>
          </div>
        </div>
      </div>
    </Plate>
  );
}

// ───────────────────────── 03 · Split 16:9 con ficha viva ─────────────────────────

function PlateSync() {
  const chapter = CHAPTERS[2];
  return (
    <Plate index={2}>
      <div className="py-8 tour:grid tour:min-h-0 tour:flex-1 tour:grid-cols-12 tour:grid-rows-[minmax(0,1fr)] tour:gap-x-10 tour:pb-0 tour:pt-[3svh]">
        <div className="tour:col-span-5">
          <Kicker index={2} />
          <h2 id="lamina-03" className={TITLE}>
            Multi-CLI Zero-Drift{" "}
            <span className={`${AMP} from-amber-300 to-rose-300`}>&amp;</span> Puerta Cruzada
          </h2>
          <p className={`mt-4 max-w-md ${BODY}`}>{chapter.body}</p>
        </div>

        <div className="mt-9 flex flex-col tour:col-span-7 tour:mt-0 tour:min-h-0">
          <div className="slot-box hidden min-h-0 flex-1 tour:flex tour:items-start tour:justify-end">
            <VisorSlot className="slot-fit" ratio="16 / 9" />
          </div>
          <LiveSheet />
        </div>
      </div>
    </Plate>
  );
}

/** Ficha técnica cuyos campos escribe ScrollReel en cada fotograma. */
function LiveSheet() {
  const accent = ACCENT[CHAPTERS[2].accent];
  return (
    <section
      aria-label="Ficha técnica viva"
      className="overflow-hidden rounded-2xl border border-white/10 bg-surface tour:mt-4"
    >
      <header className="reel-label flex items-center justify-between gap-4 border-b border-white/10 px-3 py-2 text-fg">
        <span className="flex items-center gap-2">
          <span aria-hidden className={`h-2 w-2 rounded-full ${accent.dot}`} />
          Ficha viva
        </span>
        <span className="flex gap-4 tabular-nums text-fg-soft">
          <span>
            TC{" "}
            <span data-live="tc" className="text-fg">
              00:00:00
            </span>
          </span>
          <span className="hidden sm:inline">
            Fotograma{" "}
            <span data-live="frame" className="text-fg">
              000
            </span>
          </span>
          <span>
            Avance{" "}
            <span data-live="sheet-pct" className="text-fg">
              000
            </span>{" "}
            %
          </span>
        </span>
      </header>
      <dl className="tour-short:grid tour-short:grid-cols-3">
        {SYNC_SHEET.map((row) => (
          <div
            key={row.key}
            data-sheet-row
            className="group/row grid grid-cols-[0.5rem_6.5rem_minmax(0,1fr)] items-baseline gap-x-3 border-b border-white/10 px-3 py-[0.45rem] last:border-b-0 sm:grid-cols-[0.5rem_8rem_minmax(0,1fr)] tour-short:grid-cols-[0.5rem_minmax(0,1fr)] tour-short:border-r tour-short:[&:nth-child(3n)]:border-r-0 tour-short:[&:nth-last-child(-n+3)]:border-b-0"
          >
            <span
              aria-hidden
              className={`h-2 w-2 self-center rounded-full border border-slate-400 transition-colors duration-300 ${accent.on}`}
            />
            <dt className="reel-label text-fg-soft">{row.key}</dt>
            <dd className="text-[13px] leading-snug text-fg-soft transition-colors duration-300 group-data-[on=true]/row:text-fg tour-short:col-start-2">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// ───────────────────────── 04 · Cierre ─────────────────────────

const NEXT_LINKS = [
  { href: "#proyectos", label: "Proyectos" },
  { href: "#arquitectura", label: "Arquitectura" },
  { href: "#stack", label: "Stack" },
  { href: "#canales", label: "Canales" },
];

function PlateCloud() {
  const chapter = CHAPTERS[3];
  return (
    <Plate index={3}>
      <div className="py-8 tour:grid tour:min-h-0 tour:flex-1 tour:grid-cols-12 tour:grid-rows-[minmax(0,1fr)] tour:gap-x-10 tour:pb-0 tour:pt-[3svh]">
        <div className="flex flex-col tour:col-span-7 tour:min-h-0">
          <Kicker index={3} />
          <h2 id="lamina-04" className={TITLE}>
            Nube Self-Hosted{" "}
            <span className={`${AMP} from-emerald-300 to-sky-300`}>&amp;</span> Automatización
          </h2>
          <div className="slot-box mt-[3svh] hidden min-h-0 flex-1 tour:flex tour:items-end">
            <VisorSlot className="slot-fit" ratio="16 / 9" />
          </div>
        </div>

        <div className="mt-5 flex flex-col tour:col-span-5 tour:mt-0 tour:min-h-0 tour:justify-between">
          <p className={`max-w-md ${BODY}`}>{chapter.body}</p>

          <div className="mt-9 tour:mt-4">
            <ul className="border-t border-white/10">
              {CLOUD_LAYERS.map((layer, i) => (
                <li
                  key={layer.name}
                  className="grid grid-cols-[1.75rem_auto_minmax(0,1fr)] items-baseline gap-x-3 border-b border-white/10 py-3 tour:py-[1.5svh]"
                >
                  <span className="reel-label text-emerald-300">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="reel-layer font-display font-bold text-fg">{layer.name}</p>
                  <p className="text-right text-[13px] leading-snug text-fg-soft">{layer.detail}</p>
                </li>
              ))}
            </ul>
            <nav
              aria-label="Continuar tras el recorrido"
              className="mt-6 flex flex-wrap gap-2 tour:mt-[2.5svh]"
            >
              {NEXT_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="glass-pill reel-label rounded-full px-3.5 py-2 text-fg transition-colors hover:border-white/30 hover:bg-white/10"
                >
                  {link.label} ↓
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </Plate>
  );
}
