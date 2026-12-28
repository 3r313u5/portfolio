"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Play } from "lucide-react";
import { dispatchInlineTourJump } from "@/components/InlineTourPlayer";
import {
  DELIVERY_STEPS,
  FOUR_DOORS,
  FREELANCE_SERVICES,
  type DoorCard,
  type FreelanceServiceItem,
} from "@/data/tour";

const DOOR_ACCENT: Record<DoorCard["accent"], string> = {
  cyan: "border-sky-400/60 text-sky-300",
  emerald: "border-emerald-400/60 text-emerald-300",
  violet: "border-violet-400/60 text-violet-300",
  amber: "border-amber-400/60 text-amber-300",
};

const SERVICE_ACCENT: Record<FreelanceServiceItem["accent"], string> = {
  emerald: "text-emerald-300",
  cyan: "text-sky-300",
  violet: "text-violet-300",
};

export function DoorsAndServicesSection() {
  return (
    <section
      id="servicios"
      aria-labelledby="servicios-titulo"
      className="portfolio-section"
    >
      {/* Cabecera + acceso directo al tour narrado */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <span className="reel-label text-sky-300">
            Cuatro puertas · Empleo, Freelance &amp; Productos
          </span>
          <h2 id="servicios-titulo" className="section-title">
            Cómo puedo ayudarte hoy
          </h2>
        </div>

        <Link
          href="/tour"
          className="action-secondary self-start lg:self-auto"
        >
          <Play aria-hidden className="h-3.5 w-3.5" />
          <span>Abrir en modo cine</span>
        </Link>
      </div>

      {/* 4 Puertas */}
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
        {FOUR_DOORS.map((door) => {
          const style = DOOR_ACCENT[door.accent];
          return (
            <article key={door.id} className="flex flex-col justify-between">
              <div>
                <div className={`reel-label border-t-2 pt-4 ${style}`}>
                  Puerta {door.number}
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">{door.title}</h3>
                <p className="mt-1 font-mono text-xs text-fg-soft">{door.subtitle}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{door.detail}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
                <a
                  href={door.homeHref}
                  className="action-secondary"
                >
                  <span>{door.ctaLabel}</span>
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    dispatchInlineTourJump({
                      sectionId: door.tourSectionId,
                      play: true,
                      scrollToHero: true,
                    })
                  }
                  className="action-link"
                >
                  <Play aria-hidden className="h-3 w-3" />
                  <span>Escuchar aquí</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Servicios Freelance */}
      <div id="servicios-freelance" className="mt-16 scroll-mt-20 space-y-6">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div>
            <span className="reel-label text-sky-300">
              Servicios freelance · Alcance acotado
            </span>
            <h3 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
              Tres líneas de ejecución sin dependencia técnica
            </h3>
          </div>
          <Link
            href="/tour#servicios-freelance"
            className="action-link self-start lg:self-auto"
          >
            Ver explicado en el tour →
          </Link>
        </div>

        <div className="grid gap-7 lg:grid-cols-3">
          {FREELANCE_SERVICES.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between border-t border-white/20 pt-5"
            >
              <div>
                <span className={`font-mono text-[11px] uppercase tracking-wider ${SERVICE_ACCENT[service.accent]}`}>
                  {service.tag}
                </span>
                <h4 className="mt-2 font-display text-xl font-bold text-white">{service.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{service.summary}</p>
              </div>

              <ul className="mt-4 space-y-2">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-slate-200">
                    <CheckCircle2 aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      {/* Metodología de entrega y pagos por hitos */}
      <div className="glass-panel mt-10 rounded-3xl p-5 sm:p-7">
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-5 lg:flex-row lg:items-end">
          <div>
            <span className="reel-label text-sky-300">
              Metodología y pagos
            </span>
            <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
              Diagnóstico gratuito, presupuesto cerrado y pago por hitos
            </h3>
          </div>
          <a
            href="#embudo"
            className="action-primary self-start lg:self-auto"
          >
            <span>Solicitar diagnóstico en 3 clics</span>
            <ArrowRight aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
          {DELIVERY_STEPS.map((item) => (
            <div
              key={item.step}
              className="border-l border-sky-300/40 pl-4"
            >
              <span className="font-mono text-xs font-bold text-emerald-300">
                HITO {item.step}
              </span>
              <h4 className="mt-1.5 font-display text-base font-bold text-white">{item.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
