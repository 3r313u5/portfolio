"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { ArrowDown } from "lucide-react";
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
      className="mx-auto flex min-h-svh max-w-6xl flex-col justify-center px-4 pb-8 pt-24 sm:px-6 lg:pt-28"
    >
      <MotionConfig reducedMotion="user">
        <div className="grid gap-7 lg:grid-cols-12 lg:items-center lg:gap-x-8">
          {/* Columna izquierda: identidad + 3 lentes + copy */}
          <div className="flex flex-col items-start gap-4 lg:col-span-5">
            <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="font-display text-base font-semibold text-fg sm:text-lg">
                Daniel Martín
              </span>
              <span className="reel-label text-fg-soft">Fullstack TypeScript · IA</span>
            </p>

            <LensSwitcher lens={lens} onChange={handleLensChange} />
            <LensBadge lens={lens} />

            <div
              id={LENS_PANEL_ID}
              role="tabpanel"
              aria-labelledby={lensTabId(lens)}
              className="w-full"
            >
              <LensCopy lens={lens} headingId="inicio-titulo" />
            </div>
          </div>

          {/* Columna derecha: reproductor interactivo compartido con /tour */}
          <div className="lg:col-span-7">
            <InlineTourPlayer />
          </div>
        </div>

        {/* Banda horizontal de 3 pruebas de la lente activa */}
        <div className="mt-7">
          <LensProofs lens={lens} />
        </div>
      </MotionConfig>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <a
          href="#servicios"
          className="reel-label inline-flex items-center gap-2 text-fg-soft transition-colors hover:text-fg"
        >
          <ArrowDown aria-hidden className="h-3.5 w-3.5" />
          Cuatro puertas, freelance y pagos por hitos
        </a>
      </div>
    </section>
  );
}
