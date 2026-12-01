"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
} from "react";
import { CHAPTERS, VIDEO_CONFIG } from "@/data/portfolio";
import { ChapterPlates } from "@/components/ChapterPlates";
import { ReelControls, type ReelMode } from "@/components/ReelControls";
import {
  REDUCED_QUERY,
  TOUR_QUERY,
  chapterAt,
  chapterTime,
  clamp,
  formatTimecode,
  lerp,
  plateau,
} from "@/lib/reel-math";

const COUNT = CHAPTERS.length;
const TIMINGS = VIDEO_CONFIG.chapters;
const SHEET_TIMING = TIMINGS.find((c) => c.id === "multi-cli") ?? TIMINGS[0];
/** Umbral mínimo de salto: por debajo de ~1 fotograma de pantalla no merece la pena un seek. */
const SEEK_EPSILON = 0.016;
/** Margen bajo `duration`: se alcanza el último fotograma sin disparar `ended`. */
const END_GUARD = 0.005;
const LAST_FRAME_TIME = VIDEO_CONFIG.duration - 1 / VIDEO_CONFIG.fps;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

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
 * Recorrido de láminas conducido por scroll + visor dinámico de vídeo.
 *
 * - Modo «tour» (escritorio, sin movimiento reducido): el contenedor es alto y su
 *   escenario queda `sticky`; el scroll vertical desplaza la pista de láminas en
 *   horizontal y el visor interpola su caja entre los huecos (`data-visor-slot`)
 *   que reserva cada lámina.
 * - Modo vertical (móvil / reduced-motion / sin JS): láminas apiladas y visor
 *   `sticky` arriba, bajo la barra de navegación.
 *
 * Todo lo que cambia por fotograma se escribe directamente en el DOM desde un
 * único bucle `requestAnimationFrame`; React solo re-renderiza cuando cambia el
 * capítulo activo o el modo. El primer render es idéntico en servidor y cliente
 * (no se lee `window` al renderizar), así que no hay nada que rehidratar distinto.
 */
export function ScrollReel() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const visorRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [mode, setMode] = useState<ReelMode>("sync");
  const [active, setActive] = useState(0);
  const modeRef = useRef<ReelMode>("sync");
  const scrollIndexRef = useRef(0);
  /** Último salto de capítulo pedido en reproducción que el vídeo aún no ha podido aplicar. */
  const pendingSeekRef = useRef<number | null>(null);

  // ── Bucle principal: scroll → láminas, visor y tiempo de vídeo ──
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const dock = dockRef.current;
    const track = trackRef.current;
    const visor = visorRef.current;
    const video = videoRef.current;
    if (!root || !stage || !dock || !track || !visor || !video) return;

    const tourMq = window.matchMedia(TOUR_QUERY);
    const reducedMq = window.matchMedia(REDUCED_QUERY);

    const plates = Array.from(track.querySelectorAll<HTMLElement>("[data-plate]"));
    const slots = plates.map((p) => p.querySelector<HTMLElement>("[data-visor-slot]"));
    const tcEls = Array.from(root.querySelectorAll<HTMLElement>('[data-live="tc"]'));
    const frameEls = Array.from(root.querySelectorAll<HTMLElement>('[data-live="frame"]'));
    const pctEls = Array.from(root.querySelectorAll<HTMLElement>('[data-live="sheet-pct"]'));
    const bars = Array.from(root.querySelectorAll<HTMLElement>("[data-live-bar]"));
    const sheetRows = Array.from(root.querySelectorAll<HTMLElement>("[data-sheet-row]"));

    // Velo por hueco (0..1): se interpola igual que la caja del visor.
    const veils = slots.map((slot) => Number(slot?.dataset.visorVeil ?? 0));

    let rects: Rect[] = [];
    let stageWidth = 0;
    let raf = 0;
    let running = false;
    let snap = true; // primer fotograma o tras un cambio de layout: sin suavizado
    let pos = 0; // posición suavizada de la pista, en láminas
    let smoothTime = 0; // tiempo de vídeo suavizado
    let presented = 0; // último tiempo con fotograma en pantalla (0 hasta que hay uno)
    const last = {
      tc: "",
      pct: "",
      fit: "",
      veil: "",
      active: -1,
      rows: -1,
      bars: bars.map(() => ""),
    };

    const measure = () => {
      stageWidth = stage.clientWidth;
      if (tourMq.matches) {
        // Plate y slot comparten la transformación de la pista: su diferencia no depende de ella.
        rects = plates.map((plate, i) => {
          const slot = slots[i];
          if (!slot) return { x: 0, y: 0, w: 0, h: 0 };
          const p = plate.getBoundingClientRect();
          const s = slot.getBoundingClientRect();
          return { x: s.left - p.left, y: s.top - p.top, w: s.width, h: s.height };
        });
      } else {
        rects = [];
        track.style.transform = "";
        visor.style.transform = "";
        visor.style.width = "";
        visor.style.height = "";
        visor.style.removeProperty("--veil");
        last.veil = "";
      }
      snap = true;
    };

    /** Capítulo bajo el scroll y avance dentro de él (0..1). */
    const readScroll = (): { index: number; frac: number } => {
      if (tourMq.matches) {
        const distance = root.offsetHeight - window.innerHeight;
        const p = distance > 0 ? clamp(-root.getBoundingClientRect().top / distance) : 0;
        const c = Math.min(p * COUNT, COUNT - 1e-4);
        const index = Math.floor(c);
        return { index, frac: c - index };
      }
      const anchor = dock.getBoundingClientRect().bottom + 24;
      for (let i = plates.length - 1; i > 0; i--) {
        const r = plates[i].getBoundingClientRect();
        if (r.top <= anchor) return { index: i, frac: clamp((anchor - r.top) / r.height) };
      }
      const r = plates[0].getBoundingClientRect();
      return { index: 0, frac: r.height > 0 ? clamp((anchor - r.top) / r.height) : 0 };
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
        const v = `scaleX(${clamp((time - c.start) / (c.end - c.start)).toFixed(3)})`;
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
      const { index, frac } = readScroll();
      scrollIndexRef.current = index;
      const isLast = index === COUNT - 1;

      // 1 · Pista de láminas y caja del visor (solo en modo tour)
      if (tourMq.matches && rects.length === COUNT) {
        const targetPos = index + (isLast ? 0 : plateau(frac));
        pos = snap ? targetPos : lerp(pos, targetPos, 0.14);
        if (Math.abs(targetPos - pos) < 0.0004) pos = targetPos;
        track.style.transform = `translate3d(${(-pos * stageWidth).toFixed(2)}px,0,0)`;

        const i = Math.min(Math.floor(pos), COUNT - 2);
        const f = pos - i;
        const a = rects[i];
        const b = rects[i + 1];
        // «Respiración»: el visor se recoge unos píxeles a mitad de trayecto.
        const breathe = Math.sin(Math.PI * f) * 12;
        const w = Math.max(0, lerp(a.w, b.w, f) - breathe * 2);
        const h = Math.max(0, lerp(a.h, b.h, f) - breathe * 2);
        const x = lerp(a.x, b.x, f) + breathe;
        const y = lerp(a.y, b.y, f) + breathe;
        visor.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
        visor.style.width = `${w.toFixed(2)}px`;
        visor.style.height = `${h.toFixed(2)}px`;

        const veil = lerp(veils[i], veils[i + 1], f).toFixed(2);
        if (veil !== last.veil) {
          last.veil = veil;
          visor.style.setProperty("--veil", veil);
        }
      }

      // 2 · Tiempo de vídeo
      const reduced = reducedMq.matches;
      const timing = TIMINGS[index];
      const targetTime = reduced
        ? timing.still // sin scrubbing: un fotograma fijo por capítulo
        : chapterTime(timing, frac, isLast ? 0.85 : undefined);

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
      const shown = presented;
      // En reproducción el vídeo manda: al volver a sync se parte de donde está.
      if (modeRef.current === "play") smoothTime = shown;

      // Cada hueco recorta el vídeo pensando en su acto. En reproducción continua el
      // vídeo puede ir por otro acto: entonces se muestra el fotograma completo.
      const fit =
        modeRef.current === "sync" || chapterAt(TIMINGS, shown) === index ? "cover" : "contain";
      if (fit !== last.fit) {
        last.fit = fit;
        visor.dataset.fit = fit;
      }

      paint(shown);
      if (snap) {
        snap = false;
        visor.dataset.ready = "true";
      }
    };

    const start = () => {
      if (running) return;
      running = true;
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

    // Cambios de tamaño del escenario o de un hueco (p. ej. al cambiar de lente).
    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    for (const slot of slots) if (slot) resize.observe(slot);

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

    tourMq.addEventListener("change", measure);
    window.addEventListener("touchstart", prime, { once: true, passive: true });
    measure();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      visibility.disconnect();
      resize.disconnect();
      tourMq.removeEventListener("change", measure);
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

  // ── Salto suave a un capítulo ──
  const goTo = useCallback(
    (index: number) => {
      const root = rootRef.current;
      const dock = dockRef.current;
      if (!root || !dock) return;

      let top: number;
      if (window.matchMedia(TOUR_QUERY).matches) {
        const distance = root.offsetHeight - window.innerHeight;
        top = root.getBoundingClientRect().top + window.scrollY + (index / COUNT) * distance + 2;
      } else {
        const plate = root.querySelector<HTMLElement>(`[data-plate="${index}"]`);
        if (!plate) return;
        // El dock es `sticky top-0` e incluye el hueco de la barra de navegación.
        top = plate.getBoundingClientRect().top + window.scrollY - dock.offsetHeight - 8;
      }
      const reduced = window.matchMedia(REDUCED_QUERY).matches;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });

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

  // Si el foco entra en una lámina que no está en pantalla, se lleva el recorrido hasta ella.
  const onFocusCapture = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      if (!window.matchMedia(TOUR_QUERY).matches) return;
      const plate = (event.target as HTMLElement).closest<HTMLElement>("[data-plate]");
      const index = plate ? Number(plate.dataset.plate) : NaN;
      if (Number.isInteger(index) && index !== scrollIndexRef.current) goTo(index);
    },
    [goTo]
  );

  return (
    <section
      id="recorrido"
      ref={rootRef}
      aria-label="Recorrido en cuatro láminas"
      data-mode={mode}
      style={{ "--chapters": COUNT } as CSSProperties}
      className="relative tour:h-[calc((var(--chapters)*115+100)*1svh)]"
    >
      <div
        ref={stageRef}
        className="relative isolate tour:sticky tour:top-0 tour:h-svh tour:overflow-clip"
      >
        {/*
          Vertical: el dock queda fijo arriba y su relleno superior reserva el sitio de la
          barra de navegación flotante. Sin `backdrop-filter` a propósito: crearía un bloque
          contenedor y en modo tour el visor dejaría de posicionarse contra el escenario.
        */}
        <div
          ref={dockRef}
          className="sticky top-0 z-20 border-b border-white/10 bg-night pt-[4.5rem] tour:static tour:border-b-0 tour:bg-transparent tour:pt-0"
        >
          <div
            ref={visorRef}
            className="group/visor relative mx-auto aspect-video h-[min(56.25vw,38svh)] max-w-full overflow-hidden bg-surface tour:absolute tour:left-0 tour:top-0 tour:z-10 tour:mx-0 tour:aspect-auto tour:h-0 tour:w-0 tour:max-w-none tour:rounded-2xl tour:border tour:border-white/10 tour:opacity-0 tour:shadow-[0_30px_60px_-25px_rgba(0,0,0,0.85)] tour:transition-opacity tour:duration-500 tour:will-change-transform tour:data-[ready=true]:opacity-100"
          >
            <video
              ref={videoRef}
              className="block h-full w-full object-contain tour:object-cover tour:group-data-[fit=contain]/visor:object-contain"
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
            {/*
              Velos: en el encuadre 4:5 tapan la cabecera y el pie rotulados del propio vídeo
              (12,9 % arriba y abajo), que ahí quedarían cortados. `--veil` lo escribe el bucle.
            */}
            <i
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-[13.4%] bg-[linear-gradient(to_bottom,#131416_92%,transparent)] opacity-[var(--veil,0)] group-data-[fit=contain]/visor:hidden"
            />
            <i
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[13.4%] bg-[linear-gradient(to_top,#131416_92%,transparent)] opacity-[var(--veil,0)] group-data-[fit=contain]/visor:hidden"
            />
            <span className="reel-label pointer-events-none absolute bottom-2 right-2 rounded-full border border-white/10 bg-night/85 px-2.5 py-1 text-fg">
              Fig. {CHAPTERS[active].number} · {TIMINGS[active].act}
            </span>
          </div>

          <ReelControls active={active} mode={mode} onJump={goTo} onModeChange={setMode} />
        </div>

        <div
          ref={trackRef}
          onFocusCapture={onFocusCapture}
          className="tour:flex tour:h-full tour:will-change-transform"
        >
          <ChapterPlates />
        </div>
      </div>
    </section>
  );
}
