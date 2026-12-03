"use client";

import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { dispatchInlineTourJump } from "@/components/InlineTourPlayer";
import { LeadFunnel } from "@/components/LeadFunnel";

/**
 * Botón flotante de cualificación rápida en `/` (idéntico al de `/tour`).
 * Se oculta automáticamente cuando la sección `#embudo` está visible en pantalla.
 */
export function FloatingFunnelButton() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [embudoVisible, setEmbudoVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById("embudo");
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setEmbudoVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  return (
    <>
      {!embudoVisible && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="fixed bottom-5 right-4 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-xl transition-transform hover:scale-105 sm:bottom-6 sm:right-6"
        >
          <Sparkles aria-hidden className="h-3.5 w-3.5" />
          <span>¿Por dónde empiezo?</span>
        </button>
      )}

      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-drawer-embudo-titulo"
            onClick={(e) => e.stopPropagation()}
            className="tour-popover relative max-h-[88svh] w-full max-w-3xl overflow-y-auto rounded-3xl p-5 sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-white/10 pb-3">
              <div>
                <h2
                  id="home-drawer-embudo-titulo"
                  className="font-display text-lg font-bold text-white"
                >
                  Cualificador rápido en 3 clics
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Elige tu caso y te preparo el siguiente paso y el mensaje de contacto.
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar cualificador"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/5 p-2 text-slate-200 hover:bg-white/10"
              >
                <X aria-hidden className="h-4 w-4" />
              </button>
            </div>

            <LeadFunnel
              variant="compact"
              onNavigateTourSection={(sectionId) => {
                setDrawerOpen(false);
                dispatchInlineTourJump({
                  sectionId,
                  play: true,
                  scrollToHero: true,
                });
              }}
              onAfterNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
