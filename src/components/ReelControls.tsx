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
  { id: "sync", short: "Sync", long: "Scroll-sync", label: "Scroll-sync: el vídeo sigue el scroll" },
  { id: "play", short: "Play", long: "Reproducción continua", label: "Reproducción continua del vídeo" },
];

/**
 * Barra de control del monitor. Es puramente presentacional: el código de tiempo
 * (`data-live="tc"`) y el relleno de cada capítulo (`data-live-bar`) los escribe
 * el bucle de ScrollReel directamente en el DOM, sin re-render por fotograma.
 *
 * Las barras arrancan con `style={{ transform: "scaleX(0)" }}` y el bucle solo
 * toca `transform`. No se usa la clase `scale-x-0`: en Tailwind v4 escribe la
 * propiedad CSS independiente `scale`, que se multiplica con `transform` y
 * dejaría la barra a cero para siempre.
 *
 * En móvil es una sola fila bajo el vídeo; en escritorio el selector de modo baja
 * a una segunda fila para poder mostrar sus nombres completos.
 */
export function ReelControls({ active, mode, onJump, onModeChange }: ReelControlsProps) {
  return (
    <div
      role="group"
      aria-label="Controles del vídeo"
      className="flex flex-wrap items-stretch border-t border-white/10 bg-surface text-fg"
    >
      <div className="flex h-11 items-center gap-2 border-r border-white/10 px-3 sm:px-4 lg:h-12">
        <span className="reel-label hidden text-fg-soft sm:inline">TC</span>
        <span data-live="tc" className="font-mono text-[13px] tabular-nums text-fg">
          00:00:00
        </span>
        <span className="hidden font-mono text-xs tabular-nums text-fg-soft xl:inline">
          / {formatTimecode(VIDEO_CONFIG.duration, VIDEO_CONFIG.fps)}
        </span>
      </div>

      <ol className="flex h-11 min-w-0 flex-1 lg:h-12" aria-label="Capítulos">
        {CHAPTERS.map((chapter, i) => {
          const current = i === active;
          const accent = ACCENT[chapter.accent];
          return (
            <li key={chapter.id} className="min-w-0 flex-1 border-r border-white/10 last:border-r-0">
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-current={current ? "step" : undefined}
                aria-label={`Ir al capítulo ${chapter.number}: ${chapter.short}`}
                className={`relative flex h-full w-full cursor-pointer items-center justify-center gap-2 px-2 transition-colors hover:bg-white/[0.06] ${
                  current ? "bg-white/[0.04] text-fg" : "text-fg-soft"
                }`}
              >
                <span className={`font-mono text-xs ${current ? accent.text : ""}`}>
                  {chapter.number}
                </span>
                <span className="hidden truncate text-sm font-medium xl:inline">{chapter.short}</span>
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
        className="flex h-11 items-center gap-1 border-l border-white/10 px-1.5 sm:px-2 lg:h-12 lg:basis-full lg:border-l-0 lg:border-t lg:px-3"
      >
        <span className="reel-label mr-auto hidden text-fg-soft lg:inline">Modo del vídeo</span>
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
                on ? "bg-white text-slate-950" : "text-fg-soft hover:bg-white/10 hover:text-fg"
              }`}
            >
              <span className="lg:hidden">{m.short}</span>
              <span className="hidden lg:inline">{m.long}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
