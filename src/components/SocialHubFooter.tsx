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
    <footer id="canales" className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-amber-300">
              Ecosistema conectado
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Elige por dónde seguir la conversación
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Código fuente y pruebas reales en GitHub; entrevistas técnicas, diagnóstico
              freelance gratuito y contacto directo por LinkedIn.
            </p>
          </div>

          <button
            onClick={handleCopy}
            className="glass-pill inline-flex cursor-pointer items-center gap-2 self-start rounded-full px-4 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-white/25 hover:text-white"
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
            className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-all hover:border-white/30 hover:bg-white/[0.06]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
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
            className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-all hover:border-sky-400/40 hover:bg-sky-400/[0.06]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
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

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3">
          <span className="font-mono text-xs uppercase tracking-wider text-slate-300">
            Ecosistema público
          </span>
          <nav aria-label="Accesos rápidos a productos" className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <a
              href="https://timetuck.51.170.62.89.sslip.io"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-emerald-300 transition-colors hover:text-emerald-200"
            >
              <span>TimeTuck</span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>
            <span className="text-slate-400" aria-hidden>·</span>
            <a
              href="https://openrep.51.170.62.89.sslip.io"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sky-300 transition-colors hover:text-sky-200"
            >
              <span>OpenRep</span>
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>
            <span className="text-slate-400" aria-hidden>·</span>
            <a
              href="#productos"
              className="inline-flex items-center gap-1 text-violet-300 transition-colors hover:text-violet-200"
            >
              <span>TraceLane (Fase A)</span>
            </a>
            <span className="text-slate-400" aria-hidden>·</span>
            <Link
              href="/tour"
              className="inline-flex items-center gap-1 text-amber-300 transition-colors hover:text-amber-200"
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
