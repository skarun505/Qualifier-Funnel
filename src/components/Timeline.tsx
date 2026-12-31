import type { Program } from "@/lib/types";

export function Timeline({ program }: { program: Program }) {
  return (
    <section
      aria-labelledby="timeline-heading"
      className="py-7 border-b border-rule"
    >
      <h2
        id="timeline-heading"
        className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-5"
      >
        Training Timeline
      </h2>
      <ol className="relative ml-2 border-l-2 space-y-6" style={{ borderColor: "var(--accent)" }}>
        {program.stages.map((stage, idx) => (
          <li key={stage.title} className="pl-6 relative">
            <span
              aria-hidden="true"
              className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-paper border-[3px]"
              style={{ borderColor: "var(--accent)" }}
            />
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink/55">
                Stage {idx + 1}
              </span>
              <span
                className="text-sm font-semibold"
                style={{ color: "var(--accent)" }}
              >
                {stage.length}
              </span>
            </div>
            <h3 className="text-lg font-bold text-ink mt-0.5">{stage.title}</h3>
            <p className="text-base text-ink/80 mt-0.5">{stage.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
