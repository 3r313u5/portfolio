import { TRAJECTORY_ENTRIES, TRAJECTORY_SECTION } from "@/data/portfolio";

export function TrajectorySection() {
  return (
    <section
      id="trayectoria"
      aria-labelledby="trayectoria-titulo"
      className="mx-auto max-w-6xl scroll-mt-6 px-4 pb-16 pt-20 sm:px-6 sm:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:sticky lg:top-28 lg:col-span-4">
          <span className="font-mono text-xs uppercase tracking-widest text-sky-300">
            {TRAJECTORY_SECTION.kicker}
          </span>
          <h2
            id="trayectoria-titulo"
            className="mt-2 text-3xl font-bold text-white sm:text-4xl"
          >
            {TRAJECTORY_SECTION.title}
          </h2>
        </div>

        <div className="relative lg:col-span-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-[9px] top-6 w-px bg-white/15 sm:left-[11px]"
          />

          <ol className="space-y-4">
            {TRAJECTORY_ENTRIES.map((entry) => {
              const isCurrent = Boolean(entry.current);
              return (
                <li key={entry.id} className="relative pl-8 sm:pl-10">
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 bg-night sm:h-6 sm:w-6 ${
                      isCurrent ? "border-emerald-400" : "border-sky-400/70"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isCurrent ? "bg-emerald-400" : "bg-sky-400/80"
                      }`}
                    />
                  </span>

                  <article
                    className={`glass-panel rounded-2xl p-5 sm:rounded-3xl sm:p-6 ${
                      isCurrent ? "ring-1 ring-emerald-400/35" : ""
                    }`}
                  >
                    <h3 className="flex flex-col items-start gap-y-1.5 font-display text-lg font-bold leading-snug text-white sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-2.5 sm:text-xl">
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${
                          isCurrent
                            ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                            : "border-sky-400/30 bg-sky-400/10 text-sky-300"
                        }`}
                      >
                        {entry.period}
                      </span>
                      <span className="sr-only"> · </span>
                      <span>{entry.title}</span>
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                      {entry.description}
                    </p>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
