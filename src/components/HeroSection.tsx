"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { ArrowDown, Terminal } from "lucide-react";
import { InlineTourPlayer, dispatchInlineTourJump } from "@/components/InlineTourPlayer";
import {
  LENS_PANEL_ID,
  LensBadge,
  LensCopy,
  LensProofs,
  LensSwitcher,
  lensTabId,
} from "@/components/LensPanel";
import { HERO_LENS, type LensMode } from "@/data/portfolio";

/**
 * Primera pantalla unificada: a la izquierda, identidad, selector de enfoque
 * (Empleo / Freelance / Productos) y CTAs; a la derecha, el reproductor interactivo
 * Canvas 2D + voz Kokoro sincronizado con `/tour`.
 */
export function HeroSection() {
  const [lens, setLens] = useState<LensMode>("recruiter");

  const handleLensChange = (nextLens: LensMode) => {
    setLens(nextLens);
    dispatchInlineTourJump({ sectionId: HERO_LENS[nextLens].tourSectionId });
  };

  return (
    <section
      id="inicio"
      aria-labelledby="inicio-titulo"
      className="mx-auto flex min-h-svh max-w-6xl flex-col justify-center px-4 pt-24 pb-20 sm:px-6 lg:pb-8"
    >
      <MotionConfig reducedMotion="user">
        <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-7 lg:max-w-none lg:grid-cols-[1fr_minmax(35rem,52%)] lg:items-center lg:gap-x-8">
          {/* Reservar espacio para que las pruebas no salten al cambiar de lente. */}
          <div className="flex min-w-0 flex-col items-start gap-3 max-[30rem]:min-h-[min(65svh,34rem)] sm:gap-4">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-fg">
                <Terminal aria-hidden className="size-6 text-sky-300" strokeWidth={2.5} />
                Daniel Martín
              </span>
              <span className="reel-label text-fg-soft">Automatización con IA · Claude Code</span>
            </p>

            <div className="w-full space-y-2 sm:space-y-3">
              <LensSwitcher lens={lens} onChange={handleLensChange} />
              <LensBadge lens={lens} />
            </div>

            <div
              id={LENS_PANEL_ID}
              role="tabpanel"
              aria-labelledby={lensTabId(lens)}
              className="my-auto w-full"
            >
              <LensCopy lens={lens} headingId="inicio-titulo" />
            </div>
          </div>

          {/* Al apilar, las pruebas quedan junto a las acciones de su enfoque. */}
          <LensProofs lens={lens} />
          <div className="min-w-0 sm:max-lg:mt-10 lg:col-start-2 lg:row-start-1">
            <InlineTourPlayer />
          </div>
        </div>
      </MotionConfig>

      <div className="mx-auto mt-6 w-full max-w-3xl lg:max-w-none">
        <a
          href="#trayectoria"
          className="reel-label inline-flex items-center gap-2 text-fg-soft transition-colors hover:text-fg"
        >
          <ArrowDown aria-hidden className="h-3.5 w-3.5" />
          De dónde vengo · trayectoria
        </a>
      </div>
    </section>
  );
}
