import type { ChapterAccent, VideoChapterTiming } from "@/data/portfolio";

/**
 * Escritorio: dos columnas (capítulos + monitor `sticky`). Debe coincidir con el
 * breakpoint `lg` de Tailwind, que es quien decide el layout en CSS.
 */
export const DESKTOP_QUERY = "(min-width: 1024px)";

export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Móvil: fracción del paso de un capítulo en la que su acto termina de dibujarse.
 * El capítulo se lee bajo el monitor fijo, así que el acto se completa cerca del final.
 */
export const HOLD_MOBILE = 0.8;

/**
 * Escritorio: posición (px desde el borde superior del viewport) en la que un capítulo
 * de alto `height` queda «en reposo»: centrado si cabe, alineado arriba si no.
 * La comparten el salto a capítulo y el bucle de scroll, de modo que un salto siempre
 * aterriza en el fotograma con el acto completo.
 */
export const desktopRest = (viewport: number, height: number) =>
  Math.max(0, (viewport - height) / 2);

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Tiempo de vídeo para un avance `frac` dentro de un capítulo: el acto se dibuja
 * (start → still) hasta `hold` y se despide (still → end) en el resto.
 */
export function chapterTime(ch: VideoChapterTiming, frac: number, hold: number): number {
  if (frac <= hold) return lerp(ch.start, ch.still, hold > 0 ? frac / hold : 1);
  return lerp(ch.still, ch.end, (frac - hold) / (1 - hold));
}

/** Índice del capítulo al que pertenece el instante `t`. */
export function chapterAt(chapters: VideoChapterTiming[], t: number): number {
  for (let i = chapters.length - 1; i >= 0; i--) {
    if (t >= chapters[i].start) return i;
  }
  return 0;
}

/** MM:SS:FF */
export function formatTimecode(seconds: number, fps: number): string {
  const frames = Math.max(0, Math.floor(seconds * fps + 1e-6));
  const ff = frames % fps;
  const total = Math.floor(frames / fps);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}:${pad(ff)}`;
}

/**
 * Clases de acento por capítulo. Son literales completos (no se componen por
 * interpolación) para que Tailwind las detecte. Todos los tonos de texto son
 * de la gama 300 sobre fondo `#06080f` / `#0a0f1d`: contraste > 9:1.
 */
export const ACCENT: Record<
  ChapterAccent,
  { text: string; bar: string; dot: string; rule: string; on: string }
> = {
  cyan: {
    text: "text-sky-300",
    bar: "bg-sky-400",
    dot: "bg-sky-400",
    rule: "border-sky-400",
    on: "group-data-[on=true]/row:border-sky-400 group-data-[on=true]/row:bg-sky-400",
  },
  violet: {
    text: "text-violet-300",
    bar: "bg-violet-400",
    dot: "bg-violet-400",
    rule: "border-violet-400",
    on: "group-data-[on=true]/row:border-violet-400 group-data-[on=true]/row:bg-violet-400",
  },
  amber: {
    text: "text-amber-300",
    bar: "bg-amber-400",
    dot: "bg-amber-400",
    rule: "border-amber-400",
    on: "group-data-[on=true]/row:border-amber-400 group-data-[on=true]/row:bg-amber-400",
  },
  emerald: {
    text: "text-emerald-300",
    bar: "bg-emerald-400",
    dot: "bg-emerald-400",
    rule: "border-emerald-400",
    on: "group-data-[on=true]/row:border-emerald-400 group-data-[on=true]/row:bg-emerald-400",
  },
};
