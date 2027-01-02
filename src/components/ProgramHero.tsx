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

      {program.totalStipend ? (
        <div
          className="mt-4 border border-pass/25 bg-[#F2FBF6] rounded-sm px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-pass">
              Earn While You Train (Stipend)
            </p>
            {program.stipendNote ? (
              <p className="text-xs text-ink/75 mt-0.5">{program.stipendNote}</p>
            ) : null}
          </div>
          <p className="text-lg sm:text-xl font-bold text-pass whitespace-nowrap">
            {program.totalStipend}
          </p>
        </div>
      ) : null}

      <HeroCta slug={program.slug} />
    </header>
  );
}
