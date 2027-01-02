import type { Program } from "@/lib/types";
import { FeeAssurance } from "./FeeAssurance";

export function Money({ program }: { program: Program }) {
  return (
    <section aria-labelledby="money-heading" className="py-6 border-b border-rule">
      <h2
        id="money-heading"
        className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-4"
      >
        Fees, Refunds &amp; Stipends
      </h2>
      <div className="mb-5">
        <FeeAssurance />
      </div>
      <div className="divide-y divide-rule border-t border-b border-rule">
        <div className="py-3.5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink/60">
            Program Fee
          </p>
          <p className="mt-1 text-lg font-bold text-ink">{program.fee}</p>
        </div>
        {program.totalStipend ? (
          <div className="py-3.5">
            <p className="text-xs font-medium uppercase tracking-wider text-pass">
              Total Training Stipend
            </p>
            <p className="mt-1 text-lg font-bold text-pass">
              {program.totalStipend}
            </p>
            {program.stipendNote ? (
              <p className="mt-0.5 text-sm text-ink/75">{program.stipendNote}</p>
            ) : null}
          </div>
        ) : null}
        {program.feeNote ? (
          <div className="py-3.5">
            <p className="text-xs font-medium uppercase tracking-wider text-ink/60">
              Refund / Reimbursement Terms
            </p>
            <p className="mt-1 text-sm sm:text-base text-ink/85 leading-relaxed">
              {program.feeNote}
            </p>
          </div>
        ) : null}
        <div className="py-3.5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink/60">
            Stipends by Stage
          </p>
          <ul className="mt-2 space-y-1.5">
            {program.stages.map((stage) => (
              <li
                key={stage.title}
                className="text-sm sm:text-base text-ink/85 flex flex-wrap justify-between gap-2"
              >
                <span>
                  {stage.title} ({stage.length})
                </span>
                <span className="font-semibold text-ink">{stage.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
