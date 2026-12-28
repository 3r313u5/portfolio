"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { dispatchInlineTourJump } from "@/components/InlineTourPlayer";
import { PortfolioDialog } from "@/components/PortfolioDialog";
import { LeadFunnel } from "@/components/LeadFunnel";

/**
 * Botón flotante de cualificación rápida en `/`.
 * Se oculta automáticamente cuando la sección `#embudo` está visible en pantalla.
 */
export function FloatingFunnelButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [docked, setDocked] = useState(false);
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

  // En móvil el primer ejemplo de la portada ya reserva un hueco inferior.
  // Al cambiar de enfoque o altura, usarlo solo si cabe ahí el botón entero.
  useEffect(() => {
    const proofs = document.querySelector("#inicio [data-lens-proofs]");
    const update = () => {
      if (window.scrollY > 8) {
        setDocked(true);
        return;
      }
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const { innerWidth, innerHeight } = window;
      const wide = innerWidth >= 88 * rem && innerHeight >= 52 * rem;
      const first = proofs?.firstElementChild;
      // La entrada animada del ejemplo no cambia la altura de su fila.
      const end = proofs && first instanceof HTMLElement
        ? proofs.getBoundingClientRect().top + first.offsetHeight
        : 0;
      const gap = first ? parseFloat(getComputedStyle(first).paddingBottom) : 0;
      const fits =
        gap > 0 && end >= innerHeight - 1.25 * rem && end - gap <= innerHeight - 3.5 * rem;
      setDocked(!wide && !fits);
    };
    const observer = new ResizeObserver(update);
    if (proofs) observer.observe(proofs);
    const copy = document.getElementById("lente-panel");
    if (copy) observer.observe(copy);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
      {!embudoVisible && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          title="¿Por dónde empiezo?"
          className={`fixed z-40 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-white text-xs font-semibold text-slate-950 shadow-xl hover:bg-sky-200 ${
            docked ? "funnel-docked" : "bottom-5 right-4 px-4 py-2.5 sm:bottom-6 sm:right-6"
          }`}
        >
          <Sparkles aria-hidden className="h-3.5 w-3.5" />
          <span>¿Por dónde empiezo?</span>
        </button>
      )}

      {drawerOpen && (
        <PortfolioDialog
          drawer
          dialogRef={dialogRef}
          labelledBy="home-drawer-embudo-titulo"
          onDismiss={() => setDrawerOpen(false)}
        >
          <div className="mb-4 flex items-start justify-between gap-4 border-b border-white/10 pb-3">
            <div>
              <h2
                id="home-drawer-embudo-titulo"
                className="font-display text-2xl font-bold tracking-tight text-balance text-fg"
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
              className="action-secondary size-11 shrink-0 p-0"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>

          <LeadFunnel
            variant="compact"
            onNavigateTourSection={(sectionId) => {
              // El reproductor debe poder recibir foco durante el salto síncrono.
              dialogRef.current?.close();
              setDrawerOpen(false);
              dispatchInlineTourJump({
                sectionId,
                play: true,
                scrollToHero: true,
              });
            }}
            onAfterNavigate={() => setDrawerOpen(false)}
          />
        </PortfolioDialog>
      )}
    </>
  );
}
