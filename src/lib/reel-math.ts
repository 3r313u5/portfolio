import type { ChapterAccent, VideoChapterTiming } from "@/data/portfolio";

/**
 * Condición del modo «recorrido horizontal». Debe coincidir carácter a carácter
 * con la variante `tour` de globals.css: CSS decide el layout y JS decide el
 * comportamiento con la misma media query, así nunca se desincronizan.
 * `scripting: enabled` hace que sin JavaScript se sirva el layout vertical.
 */
export const TOUR_QUERY =
  "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";

export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** Fracción del scroll de cada capítulo en la que la lámina permanece quieta. */
export const HOLD = 0.6;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** 0 mientras la lámina reposa; después transición suavizada hacia 1. */
export function plateau(frac: number, hold = HOLD): number {
  if (frac <= hold) return 0;
  return smoother(clamp((frac - hold) / (1 - hold)));
}

/**
 * Tiempo de vídeo para un avance `frac` dentro de un capítulo:
 * el acto se dibuja (start → still) durante el reposo y se despide
 * (still → end) durante el paso de lámina.
 */
export function chapterTime(ch: VideoChapterTiming, frac: number, hold = HOLD): number {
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
 * Clases de acento por lámina. Son literales completos (no se componen por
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
