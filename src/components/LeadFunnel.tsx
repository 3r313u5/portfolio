"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Compass, Copy, Sparkles } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import {
  FUNNEL_GOALS,
  FUNNEL_PROFILES,
  FUNNEL_TIMELINES,
  type FunnelGoalId,
  type FunnelProfileId,
  type FunnelTimelineId,
} from "@/data/tour";
import { VERIFIED_CHANNELS, evaluateFunnel } from "@/lib/tour-engine";

export interface LeadFunnelProps {
  variant?: "default" | "embedded" | "compact";
  onNavigateTourSection?: (sectionId: string) => void;
  onAfterNavigate?: () => void;
}

export function LeadFunnel({
  variant = "default",
  onNavigateTourSection,
  onAfterNavigate,
}: LeadFunnelProps) {
  const [profile, setProfile] = useState<FunnelProfileId>("recruiter");
  const [goal, setGoal] = useState<FunnelGoalId>("hiring");
  const [timeline, setTimeline] = useState<FunnelTimelineId>("now");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const recommendation = useMemo(
    () => evaluateFunnel({ profile, goal, timeline }),
    [profile, goal, timeline]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(recommendation.outreachMessage);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      /* ignorar si el navegador bloquea el portapapeles */
    }
  };

  const handleTourJump = () => {
    if (onNavigateTourSection) {
      onNavigateTourSection(recommendation.recommendedSectionId);
    }
    if (onAfterNavigate) {
      onAfterNavigate();
    }
  };

  const isCompact = variant === "compact";
  const isEmbedded = variant === "embedded";

  const content = (
    <div
      className={
        isCompact
          ? "space-y-4"
          : "glass-panel grid gap-6 rounded-3xl p-5 sm:p-8 lg:grid-cols-12"
      }
    >
      {/* Selector de 3 pasos */}
      <div className={isCompact ? "space-y-4" : "space-y-5 lg:col-span-7"}>
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
            1 · Tu perfil
          </span>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {FUNNEL_PROFILES.map((item) => {
              const active = profile === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setProfile(item.id)}
                  className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3 text-left transition-all ${
                    active
                      ? "border-sky-400/55 bg-sky-400/15 text-white shadow-sm"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="text-xs font-semibold text-white">{item.label}</span>
                  {!isCompact && (
                    <span className="mt-1 text-[11px] leading-snug text-slate-300">
                      {item.hint}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
            2 · Qué quieres resolver
          </span>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {FUNNEL_GOALS.map((item) => {
              const active = goal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGoal(item.id)}
                  className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3 text-left transition-all ${
                    active
                      ? "border-emerald-400/55 bg-emerald-400/15 text-white shadow-sm"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="text-xs font-semibold text-white">{item.label}</span>
                  {!isCompact && (
                    <span className="mt-1 text-[11px] leading-snug text-slate-300">
                      {item.hint}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-violet-300">
            3 · Horizonte temporal
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {FUNNEL_TIMELINES.map((item) => {
              const active = timeline === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTimeline(item.id)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-violet-400/60 bg-violet-400/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Resultado recomendado + mensaje listo para copiar */}
      <div
        className={`flex flex-col justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 ${
          isCompact ? "" : "lg:col-span-5"
        }`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
              <Sparkles aria-hidden className="h-3 w-3" />
              <span>{recommendation.badge}</span>
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-white sm:text-xl">
            {recommendation.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            {recommendation.summary}
          </p>

          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                Mensaje listo para enviar
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-white/10"
              >
                {copied ? (
                  <>
                    <Check aria-hidden className="h-3 w-3 text-emerald-300" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden className="h-3 w-3 text-sky-300" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              «{recommendation.outreachMessage}»
            </p>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-white/10 pt-3">
          <p className="text-xs text-slate-300">{recommendation.nextStep}</p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={recommendation.primaryChannelHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-100"
            >
              {recommendation.primaryChannelHref === VERIFIED_CHANNELS.github ? (
                <GitHubIcon className="h-3.5 w-3.5" />
              ) : (
                <LinkedInIcon className="h-3.5 w-3.5" />
              )}
              <span>{recommendation.primaryChannelLabel}</span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>

            <a
              href={
                recommendation.primaryChannelHref === VERIFIED_CHANNELS.github
                  ? VERIFIED_CHANNELS.linkedin
                  : VERIFIED_CHANNELS.github
              }
              target="_blank"
              rel="noreferrer"
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              <span>
                {recommendation.primaryChannelHref === VERIFIED_CHANNELS.github
                  ? "LinkedIn"
                  : "GitHub"}
              </span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>

            {onNavigateTourSection ? (
              <button
                type="button"
                onClick={handleTourJump}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-400/20"
              >
                <Compass aria-hidden className="h-3.5 w-3.5" />
                <span>{recommendation.recommendedSectionLabel}</span>
              </button>
            ) : (
              <Link
                href={`/tour#${recommendation.recommendedSectionId}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-400/20"
              >
                <span>{recommendation.recommendedSectionLabel}</span>
                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (isCompact || isEmbedded) {
    return content;
  }

  return (
    <section
      id="embudo"
      aria-labelledby="embudo-titulo"
      className="mx-auto max-w-6xl px-4 pb-6 pt-12 sm:px-6"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-amber-300">
            Cualificador guiado · 3 clics
          </span>
          <h2 id="embudo-titulo" className="mt-2 text-3xl font-bold text-white sm:text-4xl">
            Dime qué buscas y te doy el siguiente paso exacto
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-300">
          Sin formularios interminables ni esperas: orienta tu caso al instante
          y deja un mensaje preparado para LinkedIn.
        </p>
      </div>
      {content}
    </section>
  );
}
