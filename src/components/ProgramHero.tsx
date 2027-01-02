import type { Program } from "@/lib/types";
import { HeroCta } from "./StickyCta";

export function ProgramHero({ program }: { program: Program }) {
  return (
    <header className="pt-8 pb-6 border-b border-rule">
      <p
        className="text-xs font-semibold uppercase tracking-wider mb-2"
        style={{ color: "var(--accent)" }}
      >
        {program.bank} &middot; {program.name}
      </p>
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-tight">
        {program.role}
      </h1>
      <p className="mt-1 text-base text-ink/75">{program.bank}</p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 border-t border-rule pt-5 gap-5 sm:gap-6">
        <div className="sm:border-r sm:border-rule sm:pr-6">
          <p className="text-xs font-medium uppercase tracking-wider text-ink/60">
            CTC
          </p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-ink leading-snug">
            {program.ctc}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink/60">
            Program Fee
          </p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-ink leading-snug">
            {program.fee}
          </p>
          <p className="mt-1 text-xs font-medium text-pass">
            Pay only after selection &amp; offer letter
          </p>
        </div>
      </div>

      <HeroCta slug={program.slug} />
    </header>
  );
}
