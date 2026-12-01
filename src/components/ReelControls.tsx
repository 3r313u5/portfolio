import { CHAPTERS, VIDEO_CONFIG } from "@/data/portfolio";
import { ACCENT, formatTimecode } from "@/lib/reel-math";

export type ReelMode = "sync" | "play";

interface ReelControlsProps {
  active: number;
  mode: ReelMode;
  onJump: (index: number) => void;
  onModeChange: (mode: ReelMode) => void;
}

const MODES: { id: ReelMode; short: string; long: string; label: string }[] = [
  { id: "sync", short: "Scroll", long: "Sigue el scroll", label: "El vídeo sigue el scroll" },
  { id: "play", short: "Play", long: "Reproducción", label: "Reproducción continua del vídeo" },
];

/**
 * Barra de control del visor. Es puramente presentacional: el código de tiempo
 * (`data-live="tc"`) y el relleno de cada capítulo (`data-live-bar`) los escribe
 * el bucle de ScrollReel directamente en el DOM, sin re-render por fotograma.
 *
 * Las barras arrancan con `style={{ transform: "scaleX(0)" }}` y el bucle solo
 * toca `transform`. No se usa la clase `scale-x-0`: en Tailwind v4 escribe la
 * propiedad CSS independiente `scale`, que se multiplica con `transform` y
 * dejaría la barra a cero para siempre.
 */
export function ReelControls({ active, mode, onJump, onModeChange }: ReelControlsProps) {
  return (
    <div
      role="group"
      aria-label="Controles del vídeo"
      className="flex h-11 items-stretch border-t border-white/10 bg-surface text-fg tour:absolute tour:inset-x-0 tour:bottom-4 tour:z-20 tour:mx-auto tour:h-14 tour:w-[calc(100%-5rem)] tour:max-w-[1360px] tour:overflow-hidden tour:rounded-2xl tour:border tour:bg-surface/90 tour:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] tour:backdrop-blur-xl"
    >
      <div className="flex items-center gap-2 border-r border-white/10 px-3 sm:px-5">
        <span className="reel-label hidden text-fg-soft sm:inline">TC</span>
        <span data-live="tc" className="font-mono text-[13px] tabular-nums text-fg tour:text-sm">
          00:00:00
        </span>
        <span className="hidden font-mono text-xs tabular-nums text-fg-soft lg:inline">
          / {formatTimecode(VIDEO_CONFIG.duration, VIDEO_CONFIG.fps)}
        </span>
      </div>

      <ol className="flex min-w-0 flex-1" aria-label="Capítulos">
        {CHAPTERS.map((chapter, i) => {
          const current = i === active;
          const accent = ACCENT[chapter.accent];
          return (
            <li key={chapter.id} className="min-w-0 flex-1 border-r border-white/10 last:border-r-0">
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-current={current ? "step" : undefined}
                aria-label={`Ir a la lámina ${chapter.number}: ${chapter.short}`}
                className={`relative flex h-full w-full cursor-pointer items-center justify-center gap-2.5 px-2 transition-colors hover:bg-white/[0.06] lg:justify-start lg:px-4 ${
                  current ? "bg-white/[0.03] text-fg" : "text-fg-soft"
                }`}
              >
                <span className={`font-mono text-xs ${current ? accent.text : ""}`}>
                  {chapter.number}
                </span>
                <span className="hidden truncate text-sm font-medium lg:inline">{chapter.short}</span>
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
                  <span
                    data-live-bar={i}
                    style={{ transform: "scaleX(0)" }}
                    className={`block h-full origin-left ${accent.bar}`}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div
        role="group"
        aria-label="Modo de reproducción"
        className="flex items-center gap-1 border-l border-white/10 px-1.5 sm:px-2"
      >
        {MODES.map((m) => {
          const on = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={on}
              aria-label={m.label}
              onClick={() => onModeChange(m.id)}
              className={`reel-label cursor-pointer rounded-full px-2.5 py-1.5 transition-colors sm:px-3 ${
                on
                  ? "bg-white text-slate-950"
                  : "text-fg-soft hover:bg-white/10 hover:text-fg"
              }`}
            >
              <span className="xl:hidden">{m.short}</span>
              <span className="hidden xl:inline">{m.long}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
