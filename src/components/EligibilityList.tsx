import type { Program } from "@/lib/types";

export function EligibilityList({ program }: { program: Program }) {
  return (
    <>
      <section
        aria-labelledby="selection-heading"
        className="py-6 border-b border-rule"
      >
        <h2
          id="selection-heading"
          className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-4"
        >
          Selection Process
        </h2>
        <ol className="space-y-2.5">
          {program.selection.map((step, i) => (
            <li key={step} className="flex items-baseline gap-3 text-base text-ink">
              <span
                className="text-sm font-bold shrink-0 w-5"
                style={{ color: "var(--accent)" }}
              >
                {i + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="eligibility-heading"
        className="py-6 border-b border-rule"
      >
        <h2
          id="eligibility-heading"
          className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-4"
        >
          Eligibility
        </h2>
        <ul className="space-y-2.5">
          {program.eligibility.map((item) => (
            <li key={item} className="flex items-start gap-3 text-base text-ink">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: "var(--accent)" }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
