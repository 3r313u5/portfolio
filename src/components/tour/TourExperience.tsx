"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  Menu,
  Minimize2,
  Pause,
  Play,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AgentRouterDemo } from "@/components/AgentRouterDemo";
import { PortfolioDialog } from "@/components/PortfolioDialog";
import { LeadFunnel } from "@/components/LeadFunnel";
import { ProductsShowcase } from "@/components/ProductsShowcase";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TourCanvasStage } from "@/components/tour/TourCanvasStage";
import audioManifestJson from "@/data/tour-audio.manifest.json";
import {
  TOUR_CATEGORIES,
  TOUR_SECTIONS,
  type PlaybackMode,
  type TourCategoryId,
} from "@/data/tour";
import type { ResolvedProduct } from "@/lib/product-manifest";
import {
  findSectionIndexByHash,
  getNextPosition,
  getPrevPosition,
  resolveStepAudio,
  type TourAudioManifest,
} from "@/lib/tour-engine";

interface TourExperienceProps {
  products: ResolvedProduct[];
  githubLive: boolean;
  liveManifestCount: number;
}

const MODE_OPTIONS: { id: PlaybackMode; label: string }[] = [
  { id: "rapido", label: "⚡ Rápido" },
  { id: "interactivo", label: "⏸ Interactivo" },
  { id: "veloz", label: "⏩ 1.25×" },
  { id: "lectura", label: "📖 Lectura" },
];

const AUDIO_MANIFEST = audioManifestJson as TourAudioManifest;

/** Resalta los fragmentos clave dentro del texto narrado sin usar HTML inseguro. */
function renderHighlightedNarration(text: string, highlights?: string[]) {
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

export function TourExperience({
  products,
  githubLive,
  liveManifestCount,
}: TourExperienceProps) {
  const [sectionIdx, setSectionIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  // Arranque limpio centrado en la escena animada (estilo cine); lectura a 1 clic.
  const [mode, setMode] = useState<PlaybackMode>("rapido");
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [pausedAtSectionEnd, setPausedAtSectionEnd] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [openCategoryId, setOpenCategoryId] = useState<TourCategoryId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [funnelDrawerOpen, setFunnelDrawerOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const stepButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const currentSection = TOUR_SECTIONS[sectionIdx] ?? TOUR_SECTIONS[0];
  const currentStep = currentSection.steps[stepIdx] ?? currentSection.steps[0];
  const resolvedAudio = useMemo(
    () => resolveStepAudio(currentStep.id, currentStep.voice, AUDIO_MANIFEST),
    [currentStep.id, currentStep.voice]
  );

  const totalStepsCount = useMemo(
    () => TOUR_SECTIONS.reduce((acc, s) => acc + s.steps.length, 0),
    []
  );

  const globalStepNumber = useMemo(() => {
    let count = 0;
    for (let i = 0; i < sectionIdx; i++) {
      count += TOUR_SECTIONS[i].steps.length;
    }
    return count + stepIdx + 1;
  }, [sectionIdx, stepIdx]);

  const progressPct = Math.round((globalStepNumber / totalStepsCount) * 100);

  const syncHash = useCallback((sectionId: string) => {
    if (typeof window === "undefined") return;
    const targetHash = `#${sectionId}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, "", targetHash);
    }
  }, []);

  const navigateTo = useCallback(
    (nextSectionIdx: number, nextStepIdx: number, keepPlaying?: boolean) => {
      const safeSection = Math.max(0, Math.min(nextSectionIdx, TOUR_SECTIONS.length - 1));
      const maxStep = Math.max(0, TOUR_SECTIONS[safeSection].steps.length - 1);
      const safeStep = Math.max(0, Math.min(nextStepIdx, maxStep));

      setSectionIdx(safeSection);
      setStepIdx(safeStep);
      setPausedAtSectionEnd(false);
      setAudioNotice(null);
      if (typeof keepPlaying === "boolean") {
        setIsPlaying(keepPlaying);
      }
      syncHash(TOUR_SECTIONS[safeSection].id);
    },
    [syncHash]
  );

  const jumpToSectionId = useCallback(
    (targetId: string, startPlaying = false) => {
      const idx = findSectionIndexByHash(TOUR_SECTIONS, targetId);
      setOpenCategoryId(null);
      setMobileMenuOpen(false);
      navigateTo(idx, 0, startPlaying ? true : isPlaying);
    },
    [isPlaying, navigateTo]
  );

  const handleNext = useCallback(
    (fromAudioEnd = false) => {
      const res = getNextPosition(TOUR_SECTIONS, sectionIdx, stepIdx, mode);
      if (res.kind === "move") {
        navigateTo(res.sectionIdx, res.stepIdx, fromAudioEnd ? true : undefined);
        return;
      }
      if (res.kind === "pause-section-end") {
        if (fromAudioEnd) {
          setIsPlaying(false);
          setPausedAtSectionEnd(true);
        } else if (res.nextSectionIdx !== null) {
          navigateTo(res.nextSectionIdx, 0);
        } else {
          setIsPlaying(false);
        }
        return;
      }
      setIsPlaying(false);
      setPausedAtSectionEnd(false);
    },
    [mode, navigateTo, sectionIdx, stepIdx]
  );

  const handlePrev = useCallback(() => {
    const prev = getPrevPosition(TOUR_SECTIONS, sectionIdx, stepIdx);
    navigateTo(prev.sectionIdx, prev.stepIdx);
  }, [navigateTo, sectionIdx, stepIdx]);

  const handleTogglePlay = useCallback(() => {
    setAudioNotice(null);
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (pausedAtSectionEnd) {
      const nextIdx = sectionIdx + 1;
      if (nextIdx < TOUR_SECTIONS.length) {
        navigateTo(nextIdx, 0, true);
        return;
      }
    }
    setPausedAtSectionEnd(false);
    setIsPlaying(true);
  }, [isPlaying, navigateTo, pausedAtSectionEnd, sectionIdx]);

  const handleStop = useCallback(() => {
    setIsPlaying(false);
    setPausedAtSectionEnd(false);
    setAudioNotice(null);
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setStepIdx(0);
  }, []);

  // Sincronización inicial con hash (#cuatro-puertas, etc.).
  useEffect(() => {
    const applyFromHash = () => {
      const hash = window.location.hash;
      if (!hash) return;
      const idx = findSectionIndexByHash(TOUR_SECTIONS, hash);
      setSectionIdx(idx);
      setStepIdx(0);
      setPausedAtSectionEnd(false);
    };
    const raf = requestAnimationFrame(applyFromHash);
    window.addEventListener("hashchange", applyFromHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", applyFromHash);
    };
  }, []);

  // Reproducción sincronizada del audio único.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    el.muted = muted;
    el.playbackRate = mode === "veloz" ? 1.25 : 1.0;

    if (!isPlaying || !resolvedAudio.src) {
      el.pause();
      return;
    }

    el.playbackRate = mode === "veloz" ? 1.25 : 1.0;
    void el.play().catch(() => {
      setIsPlaying(false);
      setAudioNotice("Pulsa «Reproducir» para iniciar el audio en este navegador.");
    });
  }, [isPlaying, mode, muted, resolvedAudio.src]);

  // Auto-scroll en modo lectura.
  useEffect(() => {
    if (mode !== "lectura") return;
    const btn = stepButtonRefs.current[currentStep.id];
    btn?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [currentStep.id, mode]);

  // Cierre de desplegables al hacer clic fuera.
  useEffect(() => {
    if (!openCategoryId) return;
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenCategoryId(null);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [openCategoryId]);

  // Atajos de teclado (sin interferir al escribir en el textarea de demo).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "Escape") {
        headerRef.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
        setOpenCategoryId(null);
        setMobileMenuOpen(false);
        setFunnelDrawerOpen(false);
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        handleTogglePlay();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext(false);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev, handleTogglePlay]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await rootRef.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      /* fullscreen puede estar restringido por el navegador */
    }
  };

  const activeCategory = TOUR_CATEGORIES.find((c) => c.id === currentSection.categoryId);
  const nextSection =
    sectionIdx + 1 < TOUR_SECTIONS.length ? TOUR_SECTIONS[sectionIdx + 1] : null;
  const hideFloatingFunnel = currentSection.id === "cualificador";

  return (
    <div ref={rootRef} className="tour-view relative flex min-h-svh flex-col bg-night text-fg wrap-anywhere">
      <audio
        ref={audioRef}
        src={resolvedAudio.src ?? undefined}
        preload="metadata"
        onEnded={() => handleNext(true)}
        onError={() => {
          setIsPlaying(false);
          setAudioNotice("No se pudo cargar este clip; puedes leer el paso debajo.");
        }}
      />

      {/* Barra superior opaca con desplegables opacos */}
      <header
        ref={headerRef}
        className="@container/tour sticky top-0 z-40 border-b border-white/10 bg-surface/95 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5 @[86rem]/tour:flex-nowrap">
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="glass-pill inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              <ArrowLeft aria-hidden className="h-3.5 w-3.5 text-sky-300" />
              <span>Vista completa</span>
            </Link>
          </div>

          {/* Menús desplegables opacos (6 categorías) */}
          <nav aria-label="Menú del recorrido" className="hidden items-center gap-0.5 @[86rem]/tour:flex">
            {TOUR_CATEGORIES.map((category, catIdx) => {
              const sectionsInCat = TOUR_SECTIONS.filter(
                (s) => s.categoryId === category.id
              );
              const isCurrentCat = category.id === currentSection.categoryId;
              const isOpen = openCategoryId === category.id;
              const alignRight = catIdx >= TOUR_CATEGORIES.length - 2;

              return (
                <div key={category.id} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenCategoryId((prev) =>
                        prev === category.id ? null : category.id
                      )
                    }
                    className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      isCurrentCat
                        ? "text-sky-300 underline decoration-2 underline-offset-[6px]"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span>{category.label}</span>
                    <ChevronDown
                      aria-hidden
                      className={`h-3.5 w-3.5 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      className={`tour-popover absolute top-full z-50 mt-2 w-72 rounded-2xl p-2 ${
                        alignRight ? "right-0" : "left-0"
                      }`}
                    >
                      <p className="border-b border-white/10 px-3 pb-2 pt-1 text-[11px] leading-snug text-slate-300">
                        {category.summary}
                      </p>
                      <ul className="mt-1.5 space-y-0.5">
                        {sectionsInCat.map((sec) => {
                          const activeSec = sec.id === currentSection.id;
                          return (
                            <li key={sec.id}>
                              <button
                                type="button"
                                onClick={() => jumpToSectionId(sec.id)}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                                  activeSec
                                    ? "bg-sky-400/20 font-semibold text-white"
                                    : "text-slate-200 hover:bg-white/10"
                                }`}
                              >
                                <span>{sec.title}</span>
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
              );
            })}
          </nav>

          {/* Controles derechos */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Píldoras segmentadas de modo en escritorio (cero <select> nativo feo) */}
            <div
              role="group"
              aria-label="Modo de reproducción"
              className="hidden items-center gap-0.5 rounded-full border border-white/15 bg-white/5 p-0.5 @[48rem]/tour:flex"
            >
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setMode(opt.id);
                      setPausedAtSectionEnd(false);
                    }}
                    className={`cursor-pointer whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? "bg-white text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Selector compacto en móvil */}
            <div className="@[48rem]/tour:hidden">
              <label htmlFor="tour-modo-movil" className="sr-only">
                Modo de reproducción
              </label>
              <select
                id="tour-modo-movil"
                aria-label="Modo de reproducción"
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value as PlaybackMode);
                  setPausedAtSectionEnd(false);
                }}
                className="tour-popover cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                {MODE_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-[var(--popover-bg)] text-fg"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-pressed={muted}
              aria-label={muted ? "Activar sonido" : "Silenciar audio"}
              className="glass-pill cursor-pointer rounded-full p-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              {muted ? (
                <VolumeX aria-hidden className="h-3.5 w-3.5 text-rose-300" />
              ) : (
                <Volume2 aria-hidden className="h-3.5 w-3.5 text-sky-300" />
              )}
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
              className="glass-pill hidden cursor-pointer rounded-full p-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              {isFullscreen ? (
                <Minimize2 aria-hidden className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 aria-hidden className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú del recorrido"}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="glass-pill cursor-pointer rounded-full p-2 text-slate-200 transition-colors hover:bg-white/10 @[86rem]/tour:hidden"
            >
              {mobileMenuOpen ? (
                <X aria-hidden className="h-4 w-4" />
              ) : (
                <Menu aria-hidden className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Menú móvil opaco */}
        {mobileMenuOpen && (
          <div className="tour-popover max-h-[calc(100dvh-9rem)] overflow-y-auto px-4 py-3 @[86rem]/tour:hidden">
            <div className="space-y-3">
              {TOUR_CATEGORIES.map((category) => {
                const sectionsInCat = TOUR_SECTIONS.filter(
                  (s) => s.categoryId === category.id
                );
                return (
                  <div key={category.id}>
                    <div className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                      {category.label}
                    </div>
                    <div className="mt-1 grid gap-1">
                      {sectionsInCat.map((sec) => {
                        const activeSec = sec.id === currentSection.id;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => jumpToSectionId(sec.id)}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-left text-xs ${
                              activeSec
                                ? "bg-sky-400/20 font-semibold text-white"
                                : "bg-white/[0.04] text-slate-200"
                            }`}
                          >
                            <span>{sec.title}</span>
                            <span className="font-mono text-[10px] text-slate-300">
                              {sec.steps.length}p
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Escenario principal limpio y sin cajas pesadas */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-3 pb-20 pt-3 sm:px-6 sm:pb-20 sm:pt-4">
        <div
          className={
            mode === "lectura"
              ? "grid items-start gap-6 lg:grid-cols-12"
              : "mx-auto w-full max-w-5xl"
          }
        >
          {/* Panel lateral de transcripción (solo en modo Lectura) */}
          {mode === "lectura" && (
            <aside
              aria-label="Transcripción de la sección"
              className="tour-popover rounded-3xl p-4 sm:p-5 lg:sticky lg:top-20 lg:col-span-4 lg:max-h-[calc(100svh-10.5rem)] lg:overflow-y-auto"
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <span className="reel-label inline-flex items-center gap-1.5 text-sky-300">
                  <BookOpen aria-hidden className="h-3.5 w-3.5" />
                  <span>Lectura y voz</span>
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-slate-200">
                  Voz: {resolvedAudio.voiceLabel}
                </span>
              </div>

              <div className="space-y-2.5">
                {currentSection.steps.map((step, idx) => {
                  const active = idx === stepIdx;
                  const stepAudio = resolveStepAudio(step.id, step.voice, AUDIO_MANIFEST);
                  return (
                    <button
                      key={step.id}
                      ref={(el) => {
                        stepButtonRefs.current[step.id] = el;
                      }}
                      type="button"
                      onClick={() => navigateTo(sectionIdx, idx)}
                      aria-current={active ? "step" : undefined}
                      className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? "border-sky-400/55 bg-sky-400/15"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                          Paso {idx + 1}/{currentSection.steps.length}
                        </span>
                        <span className="font-mono text-[10px] text-slate-300">
                          {stepAudio.voiceLabel}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-100">
                        {renderHighlightedNarration(step.narration, step.highlights)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Escenario abierto directo sobre fondo limpio */}
          <section
            aria-labelledby="tour-seccion-titulo"
            className={mode === "lectura" ? "space-y-4 lg:col-span-8" : "space-y-4"}
          >
            {/* Cabecera ligera de sección */}
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <div className="reel-label flex flex-wrap items-center gap-2 text-sky-300">
                  <span>{activeCategory?.label}</span>
                  <span aria-hidden>·</span>
                  <span>
                    Sección {sectionIdx + 1} de {TOUR_SECTIONS.length}
                  </span>
                </div>
                <h1
                  id="tour-seccion-titulo"
                  className="mt-1 font-display text-3xl font-bold tracking-tight text-balance text-fg sm:text-4xl"
                >
                  {currentSection.title}
                </h1>
              </div>

              <div className="flex items-center gap-1.5">
                {currentSection.steps.map((step, idx) => {
                  const active = idx === stepIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      aria-label={`Ir al paso ${idx + 1}: ${step.headline}`}
                      aria-current={active ? "step" : undefined}
                      onClick={() => navigateTo(sectionIdx, idx)}
                      className={`flex min-h-8 min-w-6 cursor-pointer items-center justify-center rounded-md after:h-2.5 after:rounded-full ${
                        active ? "after:w-7 after:bg-sky-400" : "after:w-2.5 after:bg-white/40 hover:after:bg-white/60"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Escena Canvas 2D 60 fps o demo real embebida */}
            <div>
              {currentSection.sceneKind === "canvas" && currentSection.canvasScene && (
                <TourCanvasStage
                  sceneId={currentSection.canvasScene}
                  stepIndex={stepIdx}
                  onNavigateSection={(targetId) => jumpToSectionId(targetId)}
                />
              )}

              {currentSection.sceneKind === "embed-products" && (
                <ProductsShowcase
                  products={products}
                  githubLive={githubLive}
                  liveManifestCount={liveManifestCount}
                  embedded
                />
              )}

              {currentSection.sceneKind === "embed-router" && (
                <AgentRouterDemo
                  embedded
                  onExploreProducts={() => jumpToSectionId("escaparate-productos")}
                />
              )}

              {currentSection.sceneKind === "embed-funnel" && (
                <LeadFunnel
                  variant="embedded"
                  onNavigateTourSection={(targetId) => jumpToSectionId(targetId)}
                />
              )}
            </div>

            {/* Pie narrativo expresivo (subtítulo vivo + voz activa + acciones) */}
            <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-3 lg:flex-row lg:items-start">
              <div className="max-w-3xl space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-fg sm:text-xl">
                    {currentStep.headline}
                  </h2>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                    Paso {stepIdx + 1}/{currentSection.steps.length} · {resolvedAudio.voiceLabel}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  {mode === "lectura"
                    ? currentStep.caption
                    : renderHighlightedNarration(
                        currentStep.narration,
                        currentStep.highlights
                      )}
                </p>
              </div>

              {currentSection.actions && currentSection.actions.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {currentSection.actions.map((action) =>
                    action.targetSectionId ? (
                      <button
                        key={action.label}
                        type="button"
                        onClick={() => jumpToSectionId(action.targetSectionId!)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/15 px-3.5 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-400/25"
                      >
                        <Compass aria-hidden className="h-3.5 w-3.5" />
                        <span>{action.label}</span>
                      </button>
                    ) : (
                      <a
                        key={action.label}
                        href={action.href}
                        target={action.external ? "_blank" : undefined}
                        rel={action.external ? "noreferrer" : undefined}
                        className="inline-flex items-center gap-1.5 rounded-full bg-sky-300 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-200"
                      >
                        <span>{action.label}</span>
                        {action.external && (
                          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                        )}
                      </a>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Pausa interactiva al finalizar sección */}
            {pausedAtSectionEnd && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 px-4 py-3">
                <span className="text-xs font-semibold text-amber-200 sm:text-sm">
                  Fin de «{currentSection.shortTitle}» (modo interactivo en pausa).
                </span>
                {nextSection ? (
                  <button
                    type="button"
                    onClick={() => navigateTo(sectionIdx + 1, 0, true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-sky-300 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-200"
                  >
                    <span>Continuar a: {nextSection.shortTitle}</span>
                    <ChevronRight aria-hidden className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => jumpToSectionId("cualificador", false)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-sky-300 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-200"
                  >
                    <span>Abrir cualificador final</span>
                    <ChevronRight aria-hidden className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Barra inferior de transporte */}
      <footer className="@container/controls sticky bottom-0 z-30 border-t border-white/10 bg-surface/95 px-3 py-2.5 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 @[40rem]/controls:gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={sectionIdx === 0 && stepIdx === 0}
              aria-label="Paso anterior"
              className="glass-pill inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft aria-hidden className="h-4 w-4" />
              <span className="hidden @[40rem]/controls:inline">Anterior</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-sky-300 px-4 py-2 text-xs font-semibold text-slate-950 shadow-md @max-[18rem]/controls:px-2 transition-colors hover:bg-sky-200"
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
              className="glass-pill cursor-pointer rounded-full p-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Square aria-hidden className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handleNext(false)}
              disabled={
                sectionIdx === TOUR_SECTIONS.length - 1 &&
                stepIdx === currentSection.steps.length - 1
              }
              aria-label="Siguiente paso"
              className="glass-pill inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="hidden @[40rem]/controls:inline">Siguiente</span>
              <ChevronRight aria-hidden className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-1 items-center justify-end gap-3 @max-[23rem]/controls:order-last @max-[23rem]/controls:basis-full @max-[23rem]/controls:justify-start">
            {audioNotice && (
              <span className="hidden font-mono text-[11px] text-amber-300 md:inline">
                {audioNotice}
              </span>
            )}
            <div className="hidden w-36 overflow-hidden rounded-full bg-white/10 @[48rem]/controls:block">
              <div
                className="h-1.5 rounded-full bg-sky-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono text-xs text-slate-300">
              {globalStepNumber}/{totalStepsCount} · sec. {sectionIdx + 1}/{TOUR_SECTIONS.length}
            </span>
            <span className="hidden font-mono text-[11px] text-slate-400 @[74rem]/controls:inline">
              Espacio · ← · →
            </span>
          </div>
          {!hideFloatingFunnel && (
            <button
              type="button"
              title="¿Por dónde empiezo?"
              onClick={() => setFunnelDrawerOpen(true)}
              className="action-secondary size-10 min-h-10 shrink-0 p-0 @[58rem]/controls:w-auto @[58rem]/controls:px-4"
            >
              <Sparkles aria-hidden className="size-4 text-sky-300" />
              <span className="@max-[58rem]/controls:sr-only">¿Por dónde empiezo?</span>
            </button>
          )}
        </div>
      </footer>

      {/* Cajón modal opaco del cualificador */}
      {funnelDrawerOpen && (
        <PortfolioDialog
          drawer
          labelledBy="drawer-embudo-titulo"
          onDismiss={() => setFunnelDrawerOpen(false)}
        >
          <div className="mb-4 flex items-start justify-between gap-4 border-b border-white/10 pb-3">
            <div>
              <h2 id="drawer-embudo-titulo" className="font-display text-2xl font-bold tracking-tight text-balance text-fg">
                Cualificador rápido en 3 clics
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                Diagnóstico inmediato para orientarte sin formularios largos.
              </p>
            </div>
            <button
              type="button"
              aria-label="Cerrar cualificador"
              onClick={() => setFunnelDrawerOpen(false)}
              className="action-secondary size-11 shrink-0 p-0"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>

          <LeadFunnel
            variant="compact"
            onNavigateTourSection={(targetId) => jumpToSectionId(targetId)}
            onAfterNavigate={() => setFunnelDrawerOpen(false)}
          />
        </PortfolioDialog>
      )}
    </div>
  );
}
