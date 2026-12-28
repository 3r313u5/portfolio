"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import { SOCIAL_LINKS } from "@/data/portfolio";

export function SocialHubFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.linkedin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore clipboard refusal */
    }
  };

  return (
    <footer id="canales" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-16 pt-12 wrap-anywhere sm:px-6">
      <div className="border-t border-white/20 pt-10">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <span className="reel-label text-sky-300">
              Ecosistema conectado
            </span>
            <h2 className="section-title">
              Elige por dónde seguir la conversación
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Código fuente y pruebas reales en GitHub; entrevistas técnicas, diagnóstico
              freelance gratuito y contacto directo por LinkedIn.
            </p>
          </div>

          <button
            onClick={handleCopy}
            className="action-secondary shrink-0 self-start"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>LinkedIn copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-sky-300" />
                <span>Copiar enlace de LinkedIn</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noreferrer"
            className="group rounded-2xl border border-white/20 p-5 transition-colors hover:border-sky-300 hover:bg-white/5"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-2xl font-bold text-white">
                <GitHubIcon className="h-5 w-5" />
                GitHub
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
            </div>
            <div className="mt-1 font-mono text-xs text-sky-300">@3r313u5</div>
            <p className="mt-2 text-sm text-slate-300">
              Código fuente, pruebas reproducibles, Dockerfiles y arquitectura.
            </p>
          </a>

          <a
            href={SOCIAL_LINKS.linkedin}
            target="_blank"
            rel="noreferrer"
            className="group rounded-2xl border border-sky-300/50 bg-sky-300/10 p-5 transition-colors hover:border-sky-300 hover:bg-sky-300/15"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-2xl font-bold text-white">
                <LinkedInIcon className="h-5 w-5 text-sky-400" />
                LinkedIn
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-300" />
            </div>
            <div className="mt-1 font-mono text-xs text-sky-300">/in/dm-martin</div>
            <p className="mt-2 text-sm text-slate-300">
              Entrevistas técnicas, proyectos freelance con diagnóstico gratuito y contacto directo.
            </p>
          </a>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs uppercase tracking-wider text-slate-300">
            Ecosistema público
          </span>
          <nav aria-label="Accesos rápidos a productos" className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <a
              href="https://timetuck.51.170.62.89.sslip.io"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-emerald-300 transition-colors hover:text-emerald-200"
            >
              <span>TimeTuck</span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>
            <span className="text-slate-400" aria-hidden>·</span>
            <a
              href="https://set2sweat.51.170.62.89.sslip.io"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-sky-300 transition-colors hover:text-sky-200"
            >
              <span>Set2Sweat</span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>
            <span className="text-slate-400" aria-hidden>·</span>
            <a
              href="#productos"
              className="inline-flex min-h-11 items-center gap-1 text-violet-300 transition-colors hover:text-violet-200"
            >
              <span>TraceLane (Fase A)</span>
            </a>
            <span className="text-slate-400" aria-hidden>·</span>
            <Link
              href="/tour"
              className="inline-flex min-h-11 items-center gap-1 text-amber-300 transition-colors hover:text-amber-200"
            >
              <span>Modo cine (/tour)</span>
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <span suppressHydrationWarning>© {new Date().getFullYear()} Daniel Martín · Construido con Next.js, TypeScript &amp; Framer Motion</span>
          <span className="font-mono">Listo para Coolify · Docker ARM64/x64</span>
        </div>
      </div>
    </footer>
  );
}
