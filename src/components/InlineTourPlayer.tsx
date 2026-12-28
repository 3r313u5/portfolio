"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { TourCanvasStage } from "@/components/tour/TourCanvasStage";
import audioManifestJson from "@/data/tour-audio.manifest.json";
import { TOUR_SECTIONS } from "@/data/tour";
import {
  TOUR_JUMP_EVENT,
  TOUR_SECTION_TO_HOME_ANCHOR,
  findSectionIndexByHash,
  getCanvasTourSections,
  getNextPosition,
  getPrevPosition,
  resolveStepAudio,
  type TourAudioManifest,
} from "@/lib/tour-engine";

export interface TourJumpDetail {
  sectionId: string;
  play?: boolean;
  scrollToHero?: boolean;
}

const INLINE_SECTIONS = getCanvasTourSections(TOUR_SECTIONS);
const DEFAULT_SECTION_IDX = findSectionIndexByHash(INLINE_SECTIONS, "cuatro-puertas");
const AUDIO_MANIFEST = audioManifestJson as TourAudioManifest;

/** Dispara un salto controlado hacia el reproductor integrado en el Hero. */
export function dispatchInlineTourJump(detail: TourJumpDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<TourJumpDetail>(TOUR_JUMP_EVENT, { detail }));
}

function renderHighlighted(text: string, highlights?: string[]) {
  if (!highlights || highlights.length === 0) return text;
  const escaped = highlights
    .filter((h) => h.trim().length > 0)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);
  const lowerSet = new Set(highlights.map((h) => h.toLowerCase()));

  return parts.map((part, idx) =>
    lowerSet.has(part.toLowerCase()) ? (
      <strong key={`${idx}-${part}`} className="font-semibold text-sky-300">
        {part}
      </strong>
    ) : (
      <span key={`${idx}-${part}`}>{part}</span>
    )
  );
}

/**
 * Reproductor interactivo Canvas 2D + voz Kokoro-82M incrustado en el Hero de `/`.
 * Comparte las mismas escenas, guion y audios que `/tour` (modo cine).
 */
export function InlineTourPlayer() {
  const [sectionIdx, setSectionIdx] = useState(DEFAULT_SECTION_IDX);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const playerRef = useRef<HTMLDivElement>(null);
  const playPauseRef = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  const currentSection = INLINE_SECTIONS[sectionIdx] ?? INLINE_SECTIONS[0];
  const currentStep = currentSection.steps[stepIdx] ?? currentSection.steps[0];
  const resolvedAudio = useMemo(
    () => resolveStepAudio(currentStep.id, currentStep.voice, AUDIO_MANIFEST),
    [currentStep.id, currentStep.voice]
  );

  const navigateTo = useCallback(
    (nextSectionIdx: number, nextStepIdx: number, keepPlaying?: boolean) => {
      const safeSection = Math.max(0, Math.min(nextSectionIdx, INLINE_SECTIONS.length - 1));
      const maxStep = Math.max(0, INLINE_SECTIONS[safeSection].steps.length - 1);
      const safeStep = Math.max(0, Math.min(nextStepIdx, maxStep));
      setSectionIdx(safeSection);
      setStepIdx(safeStep);
      setAudioNotice(null);
      if (typeof keepPlaying === "boolean") {
        setIsPlaying(keepPlaying);
      }
    },
    []
  );

  const handleStageTarget = useCallback(
    (targetSectionId: string, startPlay = false) => {
      const idx = INLINE_SECTIONS.findIndex(
        (s) => s.id.toLowerCase() === targetSectionId.toLowerCase()
      );
      if (idx >= 0) {
        setMenuOpen(false);
        navigateTo(idx, 0, startPlay ? true : isPlaying);
        return;
      }
      const anchor = TOUR_SECTION_TO_HOME_ANCHOR[targetSectionId];
      if (anchor && typeof document !== "undefined") {
        document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [isPlaying, navigateTo]
  );

  // Escucha saltos externos desde las lentes del Hero o las tarjetas de #servicios.
  useEffect(() => {
    const onJump = (event: Event) => {
      const detail = (event as CustomEvent<TourJumpDetail>).detail;
      if (!detail?.sectionId) return;

      const idx = INLINE_SECTIONS.findIndex(
        (s) => s.id.toLowerCase() === detail.sectionId.toLowerCase()
      );
      if (idx >= 0) {
        setMenuOpen(false);
        setSectionIdx(idx);
        setStepIdx(0);
        setAudioNotice(null);
        if (typeof detail.play === "boolean") {
          setIsPlaying(detail.play);
        }
      }

      const player = playerRef.current;
      if (detail.scrollToHero && player) {
        playPauseRef.current?.focus({ preventScroll: true });
        // Si ya cabe bajo la cabecera, conservar la posición al repetir el acceso.
        const { top, bottom } = player.getBoundingClientRect();
        const margin = parseFloat(getComputedStyle(player).scrollMarginTop);
        if (top < margin || bottom > window.innerHeight) {
          player.scrollIntoView({ block: "start" });
        }
      }
    };

    window.addEventListener(TOUR_JUMP_EVENT, onJump);
    return () => window.removeEventListener(TOUR_JUMP_EVENT, onJump);
  }, []);

  // Cierre del desplegable de capítulos al pulsar fuera o Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuWrapRef.current?.querySelector("button")?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // Control del elemento <audio> único.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = muted;

    if (!isPlaying || !resolvedAudio.src) {
      el.pause();
      return;
    }

    void el.play().catch(() => {
      setIsPlaying(false);
      setAudioNotice("Pulsa «Reproducir» para iniciar la voz.");
    });
  }, [isPlaying, muted, resolvedAudio.src]);

  const handleNext = useCallback(
    (fromAudioEnd = false) => {
      const next = getNextPosition(INLINE_SECTIONS, sectionIdx, stepIdx, "rapido");
      if (next.kind === "move") {
        navigateTo(next.sectionIdx, next.stepIdx, fromAudioEnd ? true : undefined);
      } else {
        setIsPlaying(false);
      }
    },
    [navigateTo, sectionIdx, stepIdx]
  );

  const handlePrev = useCallback(() => {
    const prev = getPrevPosition(INLINE_SECTIONS, sectionIdx, stepIdx);
    navigateTo(prev.sectionIdx, prev.stepIdx);
  }, [navigateTo, sectionIdx, stepIdx]);

  const handleStop = useCallback(() => {
    setIsPlaying(false);
    setAudioNotice(null);
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setStepIdx(0);
  }, []);

  const stepProgressPct = Math.round(
    ((stepIdx + 1) / Math.max(1, currentSection.steps.length)) * 100
  );

  return (
    <div ref={playerRef} className="glass-panel relative scroll-mt-24 rounded-3xl p-3.5 sm:p-4">
      <audio
        ref={audioRef}
        src={resolvedAudio.src ?? undefined}
        preload="metadata"
        onEnded={() => handleNext(true)}
        onError={() => {
          setIsPlaying(false);
          setAudioNotice("No se pudo cargar este clip.");
        }}
      />

      {/* Cabecera compacta: selector de capítulo opaco + silencio + Modo cine */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div ref={menuWrapRef} className="relative">
          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
          >
            <span className="font-mono text-[11px] text-sky-300">
              {String(sectionIdx + 1).padStart(2, "0")}/{INLINE_SECTIONS.length}
            </span>
            <span>{currentSection.shortTitle}</span>
            <ChevronDown
              aria-hidden
              className={`h-3.5 w-3.5 transition-transform ${menuOpen ? "rotate-180" : ""}`}
            />
          </button>

          {menuOpen && (
            <div className="tour-popover absolute left-0 top-full z-50 mt-2 max-h-[60svh] w-72 max-w-[calc(100vw-4rem)] overflow-y-auto rounded-2xl p-2 wrap-anywhere">
              <div className="border-b border-white/10 px-3 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                Escenas del recorrido interactivo
              </div>
              <ul className="mt-1 space-y-0.5">
                {INLINE_SECTIONS.map((sec, idx) => {
                  const active = idx === sectionIdx;
                  return (
                    <li key={sec.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          navigateTo(idx, 0, isPlaying);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? "bg-sky-400/20 font-semibold text-white"
                            : "text-slate-200 hover:bg-white/10"
                        }`}
                      >
                        <span>
                          {String(idx + 1).padStart(2, "0")} · {sec.title}
                        </span>
                        <span className="font-mono text-[10px] text-slate-300">
                          {sec.steps.length}p
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={muted}
            aria-label={muted ? "Activar sonido" : "Silenciar audio"}
            className="glass-pill cursor-pointer rounded-full p-1.5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            {muted ? (
              <VolumeX aria-hidden className="h-3.5 w-3.5 text-rose-300" />
            ) : (
              <Volume2 aria-hidden className="h-3.5 w-3.5 text-sky-300" />
            )}
          </button>

          <Link
            href={`/tour#${currentSection.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-400/25"
          >
            <Maximize2 aria-hidden className="h-3 w-3" />
            <span>Modo cine</span>
          </Link>
        </div>
      </div>

      {/* Lienzo vivo Canvas 2D */}
      <TourCanvasStage
        sceneId={currentSection.canvasScene!}
        stepIndex={stepIdx}
        onNavigateSection={(targetId) => handleStageTarget(targetId)}
        compact
      />

      {/* Pie narrativo y controles de transporte */}
      <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-sm font-bold text-white sm:text-base">
              {currentStep.headline}
            </h2>
            <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {resolvedAudio.voiceLabel}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {currentSection.steps.map((step, idx) => {
              const active = idx === stepIdx;
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-label={`Ir al paso ${idx + 1}: ${step.headline}`}
                  aria-current={active ? "step" : undefined}
                  onClick={() => navigateTo(sectionIdx, idx)}
                  className={`h-2 cursor-pointer rounded-full transition-all ${
                    active ? "w-5 bg-sky-400" : "w-2 bg-white/25 hover:bg-white/45"
                  }`}
                />
              );
            })}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
          {renderHighlighted(currentStep.narration, currentStep.highlights)}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              disabled={sectionIdx === 0 && stepIdx === 0}
              aria-label="Paso anterior"
              className="glass-pill cursor-pointer rounded-full p-1.5 text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft aria-hidden className="h-4 w-4" />
            </button>

            <button
              ref={playPauseRef}
              type="button"
              onClick={() => {
                setAudioNotice(null);
                setIsPlaying((v) => !v);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-[background-color] hover:bg-sky-100 focus:outline-2 focus:outline-offset-3 focus:outline-(--focus-ring)"
            >
              {isPlaying ? (
                <>
                  <Pause aria-hidden className="h-3.5 w-3.5" />
                  <span>Pausar</span>
                </>
              ) : (
                <>
                  <Play aria-hidden className="h-3.5 w-3.5" />
                  <span>Reproducir</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleStop}
              aria-label="Detener reproducción"
              className="glass-pill cursor-pointer rounded-full p-1.5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Square aria-hidden className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handleNext(false)}
              disabled={
                sectionIdx === INLINE_SECTIONS.length - 1 &&
                stepIdx === currentSection.steps.length - 1
              }
              aria-label="Siguiente paso"
              className="glass-pill cursor-pointer rounded-full p-1.5 text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight aria-hidden className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {audioNotice && (
              <span className="font-mono text-[10px] text-amber-300">{audioNotice}</span>
            )}
            <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-white/10 sm:block">
              <div
                className="h-full rounded-full bg-sky-400 transition-all"
                style={{ width: `${stepProgressPct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-slate-300">
              Paso {stepIdx + 1}/{currentSection.steps.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
