"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { LensMode } from "@/data/portfolio";
import {
  LENS_PANEL_ID,
  LensBadge,
  LensCopy,
  LensProofs,
  LensSwitcher,
  lensTabId,
} from "@/components/LensPanel";

/**
 * Primera pantalla: identidad, selector de lente, titular con sus CTAs y las tres
 * pruebas clave. Todo queda a la vista sin scroll en escritorio; en móvil el
 * titular y los CTAs entran en la primera pantalla y las pruebas siguen debajo.
 */
export function HeroSection() {
  const [lens, setLens] = useState<LensMode>("recruiter");

  return (
    <section
      id="inicio"
      aria-labelledby="inicio-titulo"
      className="mx-auto flex min-h-svh max-w-6xl flex-col justify-center px-4 pb-10 pt-24 sm:px-6 lg:pt-28"
    >
      <MotionConfig reducedMotion="user">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-12">
          <div className="flex flex-col items-start gap-5 lg:col-span-7">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-lg font-semibold text-fg">Daniel Martín</span>
              <span className="reel-label text-fg-soft">Fullstack TypeScript · AI Systems</span>
            </p>
            <LensSwitcher lens={lens} onChange={setLens} />
            <div
              id={LENS_PANEL_ID}
              role="tabpanel"
              aria-labelledby={lensTabId(lens)}
              className="w-full"
            >
              <LensCopy lens={lens} headingId="inicio-titulo" />
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-5">
            <LensBadge lens={lens} />
            <LensProofs lens={lens} />
          </div>
        </div>
      </MotionConfig>

      <a
        href="#recorrido"
        className="reel-label mt-10 inline-flex items-center gap-2 self-start text-fg-soft transition-colors hover:text-fg"
      >
        <ArrowDown aria-hidden className="h-3.5 w-3.5" />
        Recorrido en cuatro capítulos
      </a>
    </section>
  );
}
