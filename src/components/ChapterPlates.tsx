import type { ReactNode } from "react";
import {
  CHAPTERS,
  CLASSIFIER_FACTS,
  CLASSIFIER_NOTE,
  CLOUD_LAYERS,
  INTAKE_STAGES,
  SYNC_SHEET,
} from "@/data/portfolio";
import { ACCENT } from "@/lib/reel-math";

const TOTAL = String(CHAPTERS.length).padStart(2, "0");

/**
 * Los cuatro capítulos del recorrido, apilados en vertical (`#cap-01`…`#cap-04`).
 * ScrollReel mide su posición para decidir el tiempo del vídeo y escribe en los
 * nodos «vivos» de la ficha del capítulo 03 (`data-live`, `data-sheet-row`); aquí
 * solo hay marcado. `active` es el capítulo que el monitor está mostrando.
 */
export function ChapterPlates({ active }: { active: number }) {
  return (
    <>
      <Plate index={0} active={active} title={<>Entrada web {AMP.cyan} Cola idempotente</>}>
        <Rows items={INTAKE_STAGES} numberClass="text-sky-300" />
      </Plate>

      <Plate
        index={1}
        active={active}
        title={<>MisioNero {AMP.violet} Clasificador Determinista</>}
      >
        <dl className="border-t border-white/10">
          {CLASSIFIER_FACTS.map((fact) => (
            <div
              key={fact.value}
              className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-x-4 border-b border-white/10 py-3"
            >
              <dd className="reel-layer font-display font-bold text-fg">{fact.value}</dd>
              <dt className="text-[13px] leading-snug text-fg-soft">{fact.label}</dt>
            </div>
          ))}
        </dl>
        <p
          className={`mt-5 border-l-2 pl-3 text-[13px] leading-snug text-slate-300 ${ACCENT.violet.rule}`}
        >
          <span className="reel-label mb-1 block text-fg">{CLASSIFIER_NOTE.label}</span>
          {CLASSIFIER_NOTE.text}
        </p>
        <PillLinks label="Probar el clasificador" links={[{ href: "#demo", label: "Demo en vivo" }]} />
      </Plate>

      <Plate
        index={2}
        active={active}
        title={<>Multi-CLI Zero-Drift {AMP.amber} Puerta Cruzada</>}
      >
        <LiveSheet />
      </Plate>

      <Plate index={3} active={active} title={<>Nube Self-Hosted {AMP.emerald} Automatización</>}>
        <Rows items={CLOUD_LAYERS} numberClass="text-emerald-300" />
        <PillLinks label="Continuar tras el recorrido" links={NEXT_LINKS} />
      </Plate>
    </>
  );
}

// ───────────────────────── Piezas comunes ─────────────────────────

const AMP_BASE = "bg-gradient-to-r bg-clip-text text-transparent";
const AMP = {
  cyan: <span className={`${AMP_BASE} from-sky-300 to-violet-300`}>&amp;</span>,
  violet: <span className={`${AMP_BASE} from-violet-300 to-sky-300`}>&amp;</span>,
  amber: <span className={`${AMP_BASE} from-amber-300 to-rose-300`}>&amp;</span>,
  emerald: <span className={`${AMP_BASE} from-emerald-300 to-sky-300`}>&amp;</span>,
};

/**
 * Margen de anclaje de `#cap-0N`. Móvil: el alto del monitor fijo (hueco de la barra +
 * vídeo + controles) menos el `scroll-padding-top` de la página, para que el capítulo
 * quede justo debajo. Escritorio: se anula ese `scroll-padding-top`, así el capítulo
 * ocupa la pantalla entera y queda centrado frente al monitor.
 */
const SCROLL_MARGIN = "scroll-mt-[calc(6.25rem+min(56.25vw,36svh))] lg:-scroll-mt-4";

function Plate({
  index,
  active,
  title,
  children,
}: {
  index: number;
  active: number;
  title: ReactNode;
  children: ReactNode;
}) {
  const chapter = CHAPTERS[index];
  const accent = ACCENT[chapter.accent];
  const current = index === active;
  return (
    <article
      id={chapter.anchor}
      data-plate={index}
      aria-labelledby={`${chapter.anchor}-titulo`}
      className={`relative border-t border-white/10 first:border-t-0 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:border-t-0 ${SCROLL_MARGIN}`}
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-0 lg:py-20">
        <header className="reel-label flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
          <span className={accent.text}>
            Capítulo {chapter.number} <span className="text-fg-soft">/ {TOTAL}</span>
          </span>
          <span className="flex items-center gap-2 text-right text-fg-soft">
            {current && <span aria-hidden className={`h-2 w-2 rounded-full ${accent.dot}`} />}
            {chapter.plate}
          </span>
        </header>
        <p className={`reel-label mt-6 ${accent.text}`}>
          {chapter.number} — {chapter.short}
        </p>
        <h3 id={`${chapter.anchor}-titulo`} className="reel-title mt-3 font-bold tracking-tight text-fg">
          {title}
        </h3>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-300">{chapter.body}</p>
        <div className="mt-8">{children}</div>
      </div>
    </article>
  );
}

function Rows({
  items,
  numberClass,
}: {
  items: { name: string; detail: string }[];
  numberClass: string;
}) {
  return (
    <ul className="border-t border-white/10">
      {items.map((item, i) => (
        <li
          key={item.name}
          className="grid grid-cols-[1.75rem_auto_minmax(0,1fr)] items-baseline gap-x-3 border-b border-white/10 py-3"
        >
          <span className={`reel-label ${numberClass}`}>{String(i + 1).padStart(2, "0")}</span>
          <p className="reel-layer font-display font-bold text-fg">{item.name}</p>
          <p className="text-right text-[13px] leading-snug text-fg-soft">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}

const NEXT_LINKS = [
  { href: "#demo", label: "Demo" },
  { href: "#productos", label: "Productos" },
  { href: "#proyectos", label: "Sistemas" },
  { href: "#arquitectura", label: "Arquitectura" },
  { href: "#stack", label: "Stack" },
  { href: "#contacto", label: "Contacto" },
];

function PillLinks({ label, links }: { label: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={label} className="mt-6 flex flex-wrap gap-2">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="glass-pill reel-label rounded-full px-3.5 py-2 text-fg transition-colors hover:bg-white/10"
        >
          {link.label} ↓
        </a>
      ))}
    </nav>
  );
}

// ───────────────────────── 03 · Ficha viva ─────────────────────────

/** Ficha técnica cuyos campos escribe ScrollReel en cada fotograma. */
function LiveSheet() {
  const accent = ACCENT[CHAPTERS[2].accent];
  return (
    <section
      aria-label="Ficha técnica viva"
      className="overflow-hidden rounded-2xl border border-white/10 bg-surface"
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
          <span className="hidden sm:inline lg:hidden xl:inline">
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
      <dl>
        {SYNC_SHEET.map((row) => (
          <div
            key={row.key}
            data-sheet-row
            className="group/row grid grid-cols-[0.5rem_6.5rem_minmax(0,1fr)] items-baseline gap-x-3 border-b border-white/10 px-3 py-[0.45rem] last:border-b-0 sm:grid-cols-[0.5rem_8rem_minmax(0,1fr)]"
          >
            <span
              aria-hidden
              className={`h-2 w-2 self-center rounded-full border border-slate-400 transition-colors duration-300 ${accent.on}`}
            />
            <dt className="reel-label text-fg-soft">{row.key}</dt>
            <dd className="text-[13px] leading-snug text-fg-soft transition-colors duration-300 group-data-[on=true]/row:text-fg">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
