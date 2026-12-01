"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAPTERS, VIDEO_CONFIG } from "@/data/portfolio";
import { ChapterPlates } from "@/components/ChapterPlates";
import { ReelControls, type ReelMode } from "@/components/ReelControls";
import {
  DESKTOP_QUERY,
  HOLD_MOBILE,
  REDUCED_QUERY,
  chapterAt,
  chapterTime,
  clamp,
  desktopRest,
  formatTimecode,
  lerp,
} from "@/lib/reel-math";

const TIMINGS = VIDEO_CONFIG.chapters;
const SHEET_TIMING = TIMINGS.find((c) => c.id === "multi-cli") ?? TIMINGS[0];
/** Umbral mínimo de salto: por debajo de ~1 fotograma de pantalla no merece la pena un seek. */
const SEEK_EPSILON = 0.016;
/** Margen bajo `duration`: se alcanza el último fotograma sin disparar `ended`. */
const END_GUARD = 0.005;
const LAST_FRAME_TIME = VIDEO_CONFIG.duration - 1 / VIDEO_CONFIG.fps;
/** Móvil: separación entre el monitor fijo y la línea que decide el capítulo en curso. */
const DOCK_GAP = 24;

/**
 * Único punto que escribe `currentTime` (bucle de scroll y saltos de capítulo).
 * Devuelve `false` si el vídeo todavía no admite el salto —sin fotograma decodificado,
 * sin duración válida o con otro seek en curso— para que quien llama lo reintente.
 * Un salto menor que `SEEK_EPSILON` se da por aplicado sin tocar el vídeo.
 */
function trySeek(video: HTMLVideoElement, time: number): boolean {
  const ready =
    video.readyState >= 2 &&
    Number.isFinite(video.duration) &&
    video.duration > 0 &&
    !video.seeking;
  if (!ready) return false;
  const next = clamp(time, 0, Math.max(0, video.duration - END_GUARD));
  if (Math.abs(next - video.currentTime) >= SEEK_EPSILON) video.currentTime = next;
  return true;
}

/**
 * Tiempo que el vídeo está mostrando de verdad. El código de tiempo siempre sale de
 * aquí —nunca del tiempo «deseado» por el scroll—, así no promete un fotograma que
 * el vídeo aún no ha pintado.
 *
 * Con fotograma decodificado (`readyState >= 2`) manda `video.currentTime`. Si no lo
 * hay, se devuelve `presented`: 0 antes del primer fotograma y, después, el último
 * tiempo que sí se llegó a pintar. Esto último importa porque Chrome baja `readyState`
 * a 1 durante cada seek mientras sigue en pantalla el fotograma anterior: volver a 0
 * ahí haría parpadear el código de tiempo, las barras y el capítulo activo en pleno
 * scroll (medido: ~40 % de los fotogramas).
 */
function effectiveTime(video: HTMLVideoElement, presented: number): number {
  return !video.seeking && video.readyState >= 2 ? video.currentTime : presented;
}

/**
 * Recorrido en scroll 100 % vertical con vídeo sincronizado.
 *
 * - Escritorio (`lg+`): dos columnas. Los cuatro capítulos fluyen en vertical en una
 *   y, en la otra, el monitor 16:9 con sus controles queda `sticky`, centrado en el
 *   viewport. Cada capítulo ocupa una pantalla: su acto se dibuja mientras sube y
 *   queda completo cuando está centrado.
 * - Móvil: una sola columna con el monitor `sticky` arriba, bajo la barra de navegación.
 *
 * No hay desplazamiento horizontal ni se transforma ningún contenedor: el scroll solo
 * decide el tiempo del vídeo. Todo lo que cambia por fotograma se escribe en el DOM
 * desde un único bucle `requestAnimationFrame`; React solo re-renderiza cuando cambia
 * el capítulo activo o el modo. El primer render es idéntico en servidor y cliente
 * (no se lee `window` al renderizar).
 */
export function ScrollReel() {
  const rootRef = useRef<HTMLElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [mode, setMode] = useState<ReelMode>("sync");
  const [active, setActive] = useState(0);
  const modeRef = useRef<ReelMode>("sync");
  /** Último salto de capítulo pedido en reproducción que el vídeo aún no ha podido aplicar. */
  const pendingSeekRef = useRef<number | null>(null);

  // ── Bucle principal: scroll → tiempo de vídeo → rótulos vivos ──
  useEffect(() => {
    const root = rootRef.current;
    const dock = dockRef.current;
    const video = videoRef.current;
    if (!root || !dock || !video) return;

    const desktopMq = window.matchMedia(DESKTOP_QUERY);
    const reducedMq = window.matchMedia(REDUCED_QUERY);

    const plates = Array.from(root.querySelectorAll<HTMLElement>("[data-plate]"));
    const tcEls = Array.from(root.querySelectorAll<HTMLElement>('[data-live="tc"]'));
    const frameEls = Array.from(root.querySelectorAll<HTMLElement>('[data-live="frame"]'));
    const pctEls = Array.from(root.querySelectorAll<HTMLElement>('[data-live="sheet-pct"]'));
    const bars = Array.from(root.querySelectorAll<HTMLElement>("[data-live-bar]"));
    const sheetRows = Array.from(root.querySelectorAll<HTMLElement>("[data-sheet-row]"));
    if (plates.length === 0) return;

    let raf = 0;
    let running = false;
    let snap = true; // primer fotograma o tras un cambio de layout: sin suavizado
    let smoothTime = 0; // tiempo de vídeo suavizado
    let presented = 0; // último tiempo con fotograma en pantalla (0 hasta que hay uno)
    const last = { tc: "", pct: "", active: -1, rows: -1, bars: bars.map(() => "") };

    /**
     * Capítulo bajo la línea de lectura, avance dentro de él (0..1) y fracción en la que
     * su acto queda completo (`hold`). La línea es el centro del viewport en escritorio y
     * el borde inferior del monitor fijo en móvil. En escritorio `hold` es el avance que
     * corresponde a la posición de reposo del capítulo (ver `desktopRest`).
     */
    const readScroll = (): { index: number; frac: number; hold: number } => {
      const desktop = desktopMq.matches;
      const anchor = desktop
        ? window.innerHeight / 2
        : dock.getBoundingClientRect().bottom + DOCK_GAP;
      let index = 0;
      let rect = plates[0].getBoundingClientRect();
      for (let i = plates.length - 1; i > 0; i--) {
        const r = plates[i].getBoundingClientRect();
        if (r.top <= anchor) {
          index = i;
          rect = r;
          break;
        }
      }
      if (rect.height <= 0) return { index, frac: 0, hold: HOLD_MOBILE };
      const hold = desktop
        ? clamp((anchor - desktopRest(window.innerHeight, rect.height)) / rect.height, 0.05, 0.95)
        : HOLD_MOBILE;
      return { index, frac: clamp((anchor - rect.top) / rect.height), hold };
    };

    const paint = (rawTime: number) => {
      const time = clamp(rawTime, 0, LAST_FRAME_TIME);
      const tc = formatTimecode(time, VIDEO_CONFIG.fps);
      if (tc !== last.tc) {
        last.tc = tc;
        for (const el of tcEls) el.textContent = tc;
        const frame = String(Math.floor(time * VIDEO_CONFIG.fps + 1e-6)).padStart(3, "0");
        for (const el of frameEls) el.textContent = frame;
      }

      // Solo se escribe `transform`: el estado inicial es `scaleX(0)` en línea.
      bars.forEach((bar, i) => {
        const c = TIMINGS[i];
        if (!c) return;
        const end = i === TIMINGS.length - 1 ? LAST_FRAME_TIME : c.end;
        const v = `scaleX(${clamp((time - c.start) / (end - c.start)).toFixed(3)})`;
        if (v !== last.bars[i]) {
          last.bars[i] = v;
          bar.style.transform = v;
        }
      });

      // Ficha viva: las filas se encienden a medida que avanza su acto.
      const sheet = clamp((time - SHEET_TIMING.start) / (SHEET_TIMING.still - SHEET_TIMING.start));
      const rowsOn = Math.floor(sheet * sheetRows.length + 1e-6);
      if (rowsOn !== last.rows) {
        last.rows = rowsOn;
        sheetRows.forEach((row, i) => {
          row.dataset.on = i < rowsOn ? "true" : "false";
        });
      }
      const pct = String(Math.round(sheet * 100)).padStart(3, "0");
      if (pct !== last.pct) {
        last.pct = pct;
        for (const el of pctEls) el.textContent = pct;
      }

      const activeNow = chapterAt(TIMINGS, time);
      if (activeNow !== last.active) {
        last.active = activeNow;
        setActive(activeNow);
      }
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const { index, frac, hold } = readScroll();

      const reduced = reducedMq.matches;
      const timing = TIMINGS[Math.min(index, TIMINGS.length - 1)];
      const targetTime = reduced
        ? timing.still // sin scrubbing: un fotograma fijo por capítulo
        : chapterTime(timing, frac, hold);

      // Capturar el fotograma presentado antes de lanzar otro seek (Chrome baja readyState a 1 al iniciar seek).
      presented = effectiveTime(video, presented);
      if (modeRef.current === "sync") {
        smoothTime = snap || reduced ? targetTime : lerp(smoothTime, targetTime, 0.16);
        if (Math.abs(targetTime - smoothTime) < 0.002) smoothTime = targetTime;
        // Si el vídeo no está listo se reintenta sin más en el siguiente fotograma.
        trySeek(video, smoothTime);
      }
      // Lo que se pinta es siempre el tiempo efectivo del vídeo, en los dos modos.
      presented = effectiveTime(video, presented);
      // En reproducción el vídeo manda: al volver a sync se parte de donde está.
      if (modeRef.current === "play") smoothTime = presented;

      paint(presented);
      snap = false;
    };

    const start = () => {
      if (running) return;
      running = true;
      snap = true;
      raf = requestAnimationFrame(frame);
      if (modeRef.current === "play") video.play().catch(() => {});
    };
    const stop = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      video.pause();
    };

    // El bucle solo corre mientras el recorrido está en pantalla.
    const visibility = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { rootMargin: "200px 0px" }
    );
    visibility.observe(root);

    // Al cruzar el breakpoint cambia la línea de lectura: el siguiente fotograma no se suaviza.
    const relayout = () => {
      snap = true;
    };

    // iOS no descarga fotogramas hasta que hay un gesto: se «ceba» con el primer toque.
    const prime = () => {
      if (video.readyState >= 2 || modeRef.current !== "sync") return;
      video
        .play()
        .then(() => {
          if (modeRef.current === "sync") video.pause();
        })
        .catch(() => {});
    };

    desktopMq.addEventListener("change", relayout);
    window.addEventListener("touchstart", prime, { once: true, passive: true });

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      visibility.disconnect();
      desktopMq.removeEventListener("change", relayout);
      window.removeEventListener("touchstart", prime);
      pendingSeekRef.current = null;
      video.pause();
    };
  }, []);

  // ── Modo: scroll-sync ⇄ reproducción continua ──
  useEffect(() => {
    modeRef.current = mode;
    const video = videoRef.current;
    if (!video) return;
    if (mode === "play") {
      video.play().catch(() => setMode("sync"));
    } else {
      // En sync manda el scroll: un salto pendiente ya no tiene sentido.
      pendingSeekRef.current = null;
      video.pause();
    }
  }, [mode]);

  // ── Salto pendiente: se aplica en cuanto el vídeo lo admite ──
  const flushPendingSeek = useCallback(() => {
    const video = videoRef.current;
    const pending = pendingSeekRef.current;
    if (!video || pending === null) return;
    if (modeRef.current !== "play") {
      pendingSeekRef.current = null;
      return;
    }
    if (trySeek(video, pending)) pendingSeekRef.current = null;
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // `loadeddata`/`canplay`: ya hay fotograma; `seeked`: terminó el seek que lo bloqueaba.
    const events = ["loadeddata", "canplay", "seeked"] as const;
    for (const name of events) video.addEventListener(name, flushPendingSeek);
    return () => {
      for (const name of events) video.removeEventListener(name, flushPendingSeek);
    };
  }, [flushPendingSeek]);

  // ── Salto suave vertical a un capítulo ──
  const goTo = useCallback(
    (index: number) => {
      const dock = dockRef.current;
      const plate = document.getElementById(CHAPTERS[index].anchor);
      if (!dock || !plate) return;

      const rect = plate.getBoundingClientRect();
      // Escritorio: el capítulo va a su posición de reposo (su acto, completo).
      // Móvil: justo bajo el monitor fijo (inicio del acto).
      const offset = window.matchMedia(DESKTOP_QUERY).matches
        ? desktopRest(window.innerHeight, rect.height)
        : dock.offsetHeight;
      const reduced = window.matchMedia(REDUCED_QUERY).matches;
      window.scrollTo({
        top: Math.max(0, rect.top + window.scrollY - offset),
        behavior: reduced ? "auto" : "smooth",
      });

      // En reproducción el vídeo salta al capítulo. Se guarda siempre como pendiente (el
      // último gana) y se aplica con las mismas guardas que el bucle de scroll: ahora si
      // el vídeo está listo, o al llegar `loadeddata` / `canplay` / `seeked`.
      if (modeRef.current === "play") {
        pendingSeekRef.current = TIMINGS[index].start;
        flushPendingSeek();
      }
    },
    [flushPendingSeek]
  );

  return (
    <section
      id="recorrido"
      ref={rootRef}
      aria-labelledby="recorrido-titulo"
      data-mode={mode}
      className="relative mx-auto max-w-[1400px] pt-16 sm:pt-24 lg:px-8"
    >
      <header className="mx-auto mb-8 max-w-6xl px-4 sm:px-6 lg:mx-0 lg:mb-0 lg:max-w-2xl lg:px-0">
        <span className="font-mono text-xs uppercase tracking-widest text-emerald-300">
          Recorrido en cuatro capítulos
        </span>
        <h2 id="recorrido-titulo" className="mt-2 text-3xl font-bold text-white sm:text-4xl">
          De la petición al despliegue, paso a paso
        </h2>
        <p className="mt-3 max-w-xl text-sm text-slate-300">
          Baja con el scroll: el monitor dibuja cada etapa a medida que lees su capítulo.
          También puedes saltar entre capítulos o dejar el vídeo en reproducción continua.
        </p>
      </header>

      <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-12">
        {/*
          Monitor. Va primero en el DOM para que en móvil quede `sticky` arriba (su relleno
          superior reserva el sitio de la barra de navegación flotante); en escritorio la
          rejilla lo coloca en la segunda columna, centrado en una franja de alto 100svh.
        */}
        <div
          ref={dockRef}
          className="sticky top-0 z-20 border-b border-white/10 bg-night pt-[4.5rem] lg:col-start-2 lg:row-start-1 lg:flex lg:h-svh lg:flex-col lg:items-center lg:justify-center lg:self-start lg:border-b-0 lg:bg-transparent lg:pb-4 lg:pt-20"
        >
          <figure className="monitor-frame relative lg:rounded-2xl lg:border lg:border-white/10 lg:bg-surface lg:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]">
            <i aria-hidden className="crop crop-tl hidden lg:block" />
            <i aria-hidden className="crop crop-tr hidden lg:block" />
            <i aria-hidden className="crop crop-bl hidden lg:block" />
            <i aria-hidden className="crop crop-br hidden lg:block" />
            <div className="relative mx-auto aspect-video h-[min(56.25vw,36svh)] max-w-full overflow-hidden bg-reel lg:h-auto lg:w-full lg:rounded-t-2xl">
              <video
                ref={videoRef}
                className="block h-full w-full object-contain"
                poster={VIDEO_CONFIG.poster}
                aria-label={VIDEO_CONFIG.description}
                playsInline
                muted
                loop
                preload="auto"
                disablePictureInPicture
                tabIndex={-1}
              >
                <source src={VIDEO_CONFIG.src} type={VIDEO_CONFIG.mime} />
              </video>
            </div>
            <ReelControls active={active} mode={mode} onJump={goTo} onModeChange={setMode} />
            <figcaption className="reel-label hidden items-center justify-between gap-4 border-t border-white/10 px-3 py-2 text-fg-soft lg:flex">
              <span className="text-fg">
                Fig. {CHAPTERS[active].number} · {TIMINGS[active].act}
              </span>
              <span>Vídeo sin audio · {VIDEO_CONFIG.duration} s</span>
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-start-1 lg:row-start-1">
          <ChapterPlates active={active} />
        </div>
      </div>
    </section>
  );
}
