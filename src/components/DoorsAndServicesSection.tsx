"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Play } from "lucide-react";
import { dispatchInlineTourJump } from "@/components/InlineTourPlayer";
import {
  DELIVERY_STEPS,
  FOUR_DOORS,
  FREELANCE_SERVICES,
  type DoorCard,
  type FreelanceServiceItem,
} from "@/data/tour";

const DOOR_ACCENT: Record<DoorCard["accent"], { tag: string; border: string }> = {
  cyan: {
    tag: "border-sky-400/35 bg-sky-400/10 text-sky-200",
    border: "hover:border-sky-400/45",
  },
  emerald: {
    tag: "border-emerald-400/35 bg-emerald-400/10 text-emerald-200",
    border: "hover:border-emerald-400/45",
  },
  violet: {
    tag: "border-violet-400/35 bg-violet-400/10 text-violet-200",
    border: "hover:border-violet-400/45",
  },
  amber: {
    tag: "border-amber-400/35 bg-amber-400/10 text-amber-200",
    border: "hover:border-amber-400/45",
  },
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
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      {/* Cabecera + acceso directo al tour narrado */}
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-emerald-300">
            Cuatro puertas · Empleo, Freelance &amp; Productos
          </span>
          <h2 id="servicios-titulo" className="mt-2 text-3xl font-bold text-white sm:text-4xl">
            Cómo puedo ayudarte hoy
          </h2>
        </div>

        <Link
          href="/tour"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-sky-400/40 bg-sky-400/15 px-4 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-400/25 sm:self-auto"
        >
          <Play aria-hidden className="h-3.5 w-3.5" />
          <span>Abrir en modo cine</span>
        </Link>
      </div>

      {/* 4 Puertas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FOUR_DOORS.map((door) => {
          const style = DOOR_ACCENT[door.accent];
          return (
            <motion.article
              key={door.id}
              whileHover={{ y: -3 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className={`glass-panel flex flex-col justify-between rounded-3xl p-5 transition-colors ${style.border}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${style.tag}`}>
                    Puerta {door.number}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-white">{door.title}</h3>
                <p className="mt-0.5 font-mono text-[11px] text-sky-300">{door.subtitle}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{door.detail}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <a
                  href={door.homeHref}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white transition-colors hover:text-sky-300"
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
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-sky-300 underline-offset-4 hover:text-sky-200 hover:underline"
                >
                  <Play aria-hidden className="h-3 w-3" />
                  <span>Escuchar aquí</span>
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Servicios Freelance */}
      <div id="servicios-freelance" className="mt-12 space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-sky-300">
              Servicios freelance · Alcance acotado
            </span>
            <h3 className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
              Tres líneas de ejecución sin dependencia técnica
            </h3>
          </div>
          <Link
            href="/tour#servicios-freelance"
            className="font-mono text-xs text-sky-300 underline-offset-4 hover:underline"
          >
            Ver explicado en el tour →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {FREELANCE_SERVICES.map((service) => (
            <article
              key={service.id}
              className="glass-panel flex flex-col justify-between rounded-3xl p-5 sm:p-6"
            >
              <div>
                <span className={`font-mono text-[11px] uppercase tracking-wider ${SERVICE_ACCENT[service.accent]}`}>
                  {service.tag}
                </span>
                <h4 className="mt-2 font-display text-xl font-bold text-white">{service.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{service.summary}</p>
              </div>

              <ul className="mt-4 space-y-2 border-t border-white/10 pt-4">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-200">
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
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-amber-300">
              Metodología y pagos
            </span>
            <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
              Diagnóstico gratuito, presupuesto cerrado y pago por hitos
            </h3>
          </div>
          <a
            href="#embudo"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-100 sm:self-auto"
          >
            <span>Solicitar diagnóstico en 3 clics</span>
            <ArrowRight aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERY_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
            >
              <span className="font-mono text-xs font-bold text-emerald-300">
                HITO {item.step}
              </span>
              <h4 className="mt-1.5 font-display text-base font-bold text-white">{item.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
