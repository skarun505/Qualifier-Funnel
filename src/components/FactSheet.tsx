import type { Program } from "@/lib/types";

export function FactSheet({ program }: { program: Program }) {
  const rows = [
    { label: "Duration", value: program.duration },
    { label: "Location", value: program.location },
    { label: "Role", value: program.role },
  ];

  return (
    <section aria-labelledby="facts-heading" className="py-6 border-b border-rule">
      <h2
        id="facts-heading"
        className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-4"
      >
        Program Facts
      </h2>
      <dl className="divide-y divide-rule border-t border-b border-rule">
        {rows.map((row) => (
          <div
            key={row.label}
            className="py-3 grid grid-cols-[100px_1fr] gap-4 items-baseline"
          >
            <dt className="text-sm font-medium text-ink/65">{row.label}</dt>
            <dd className="text-sm sm:text-base font-medium text-ink">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
