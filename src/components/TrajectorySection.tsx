import { TRAJECTORY_ENTRIES, TRAJECTORY_SECTION } from "@/data/portfolio";

export function TrajectorySection() {
  return (
    <section
      id="trayectoria"
      aria-labelledby="trayectoria-titulo"
      className="portfolio-section"
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:sticky lg:top-28 lg:col-span-4">
          <span className="reel-label text-sky-300">
            {TRAJECTORY_SECTION.kicker}
          </span>
          <h2
            id="trayectoria-titulo"
            className="section-title"
          >
            {TRAJECTORY_SECTION.title}
          </h2>
        </div>

        <div className="relative lg:col-span-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-[9px] top-2 w-px bg-sky-300/40"
          />

          <ol className="space-y-8">
            {TRAJECTORY_ENTRIES.map((entry) => {
              const isCurrent = Boolean(entry.current);
              return (
                <li key={entry.id} className="relative pl-8 sm:pl-10">
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-0.5 flex size-5 items-center justify-center rounded-full border-2 bg-night ${
                      isCurrent ? "border-emerald-400" : "border-sky-400/70"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isCurrent ? "bg-emerald-400" : "bg-sky-400/80"
                      }`}
                    />
                  </span>

                  <article>
                    <h3 className="flex flex-col items-start gap-1 font-display text-xl font-bold leading-snug text-fg sm:text-2xl">
                      <span
                        className={`font-mono text-sm font-medium tracking-normal ${
                          isCurrent
                            ? "text-emerald-300"
                            : "text-sky-300"
                        }`}
                      >
                        {entry.period}
                      </span>
                      <span className="sr-only"> · </span>
                      <span>{entry.title}</span>
                    </h3>

                    <p className="mt-2 max-w-prose text-sm leading-relaxed text-slate-300 sm:text-base">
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
