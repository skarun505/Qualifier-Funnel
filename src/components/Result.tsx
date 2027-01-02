"use client";

import Link from "next/link";
import { logFunnelEvent } from "@/lib/analyticsClient";

export interface OtherProgram {
  slug: string;
  bank: string;
  name: string;
  role: string;
  ctc: string;
  fee: string;
  duration: string;
}

// Approximate GST-inclusive totals for honest lowest-fee sorting
const FEE_AMOUNT: Record<string, number> = {
  hdfc: 116820,     // ₹1,16,820 incl. GST (zero net cost via ₹1.3L stipend)
  tata: 116820,     // ₹99,000 + 18% GST = ₹1,16,820
  kotak: 118000,    // ₹1,00,000 + 18% GST = ₹1,18,000
  bandhan: 236000,  // ₹2,00,000 + 18% GST = ₹2,36,000
  abyb: 290000,     // ₹2,45,763 + 18% GST ≈ ₹2,90,000
};

const NO_MARKS_CUTOFF = new Set(["tata", "hdfc"]);
const NO_CIBIL_OR_ARREARS = new Set(["hdfc", "tata", "bandhan", "kotak"]);

function rankAlternatives(
  others: OtherProgram[],
  failedQuestionId?: string | null
): { items: (OtherProgram & { tag?: string })[]; hint: string } {
  const byFee = (a: OtherProgram, b: OtherProgram) =>
    (FEE_AMOUNT[a.slug] ?? 999999) - (FEE_AMOUNT[b.slug] ?? 999999);

  if (failedQuestionId === "fee") {
    const sorted = [...others].sort(byFee);
    return {
      hint: "Sorted by lowest program fee first so you can pick a more affordable option.",
      items: sorted.map((p, i) => ({
        ...p,
        tag: i === 0 ? "Lowest Fee Option" : i === 1 ? "Low Fee" : undefined,
      })),
    };
  }

  if (failedQuestionId === "marks") {
    const sorted = [...others].sort((a, b) => {
      const aOk = NO_MARKS_CUTOFF.has(a.slug) ? 0 : 1;
      const bOk = NO_MARKS_CUTOFF.has(b.slug) ? 0 : 1;
      if (aOk !== bOk) return aOk - bOk;
      return byFee(a, b);
    });
    return {
      hint: "Programs without a 50% graduation cutoff are shown first.",
      items: sorted.map((p) => ({
        ...p,
        tag: NO_MARKS_CUTOFF.has(p.slug) ? "No 50% Cutoff" : undefined,
      })),
    };
  }

  if (failedQuestionId === "cibil" || failedQuestionId === "arrears") {
    const sorted = [...others].sort((a, b) => {
      const aOk = NO_CIBIL_OR_ARREARS.has(a.slug) ? 0 : 1;
      const bOk = NO_CIBIL_OR_ARREARS.has(b.slug) ? 0 : 1;
      if (aOk !== bOk) return aOk - bOk;
      return byFee(a, b);
    });
    return {
      hint: "Alternative programs with different eligibility rules are listed first.",
      items: sorted.map((p, i) => ({
        ...p,
        tag: i === 0 ? "Recommended Match" : undefined,
      })),
    };
  }

  if (failedQuestionId === "relative") {
    const sorted = [...others].sort(byFee);
    return {
      hint: "Your relative rule applies only to that organization — you can apply to any program below.",
      items: sorted.map((p, i) => ({
        ...p,
        tag: i === 0 ? "Eligible Alternative" : undefined,
      })),
    };
  }

  return {
    hint: "Each program has different age, fee, and location criteria. Tap any program below to review details and check eligibility.",
    items: [...others].sort(byFee).map((p, i) => ({
      ...p,
      tag: i === 0 ? "Lowest Fee Option" : undefined,
    })),
  };
}

export function Result({
  program,
  eligible,
  reasons,
  failedQuestionId,
  redirectUrl,
  otherPrograms,
}: {
  program: string;
  eligible: boolean;
  reasons: string[];
  failedQuestionId?: string | null;
  redirectUrl: string | null;
  otherPrograms: OtherProgram[];
}) {
  if (eligible && redirectUrl) {
    return (
      <section className="py-8">
        <div
          className="border-l-4 pl-4 py-3 bg-[#F2FBF6] rounded-r-sm"
          style={{ borderColor: "var(--pass)" }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-pass">
            Eligible
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-ink leading-tight">
            You meet the basic criteria
          </h1>
          <p className="mt-2 text-sm sm:text-base text-ink/80 leading-relaxed">
            Continue to the official application page to register and complete
            the next steps.
          </p>
        </div>
        <a
          href={redirectUrl}
          onClick={() => logFunnelEvent("apply_click", program)}
          className="mt-6 block w-full text-center text-white font-semibold text-base py-4 px-6 rounded-sm"
          style={{ backgroundColor: "var(--pass)" }}
        >
          Continue to application
        </a>
      </section>
    );
  }

  const ranked = rankAlternatives(otherPrograms, failedQuestionId);

  return (
    <section className="py-6 sm:py-8">
      <div className="border border-stop/25 bg-[#FDF3F2] rounded-sm p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-stop">
          Not eligible for this program
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold text-ink leading-tight">
          You did not meet a requirement
        </h1>
        <ul className="mt-3 space-y-1.5">
          {reasons.map((reason) => (
            <li
              key={reason}
              className="text-sm sm:text-base text-ink/90 flex items-start gap-2"
            >
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 rounded-full bg-stop shrink-0"
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8">
        <h2 className="text-lg sm:text-xl font-bold text-ink">
          Explore other programs you may qualify for
        </h2>
        <p className="text-sm text-ink/70 mt-1 mb-4">{ranked.hint}</p>

        <ul className="space-y-4">
          {ranked.items.map((p) => (
            <li key={p.slug} className={`accent-${p.slug}`}>
              <Link
                href={`/${p.slug}`}
                onClick={() =>
                  logFunnelEvent("cross_sell_click", p.slug, {
                    fromProgram: program,
                  })
                }
                className="block border border-rule rounded-sm p-4 sm:p-5 bg-paper hover:border-[var(--accent)] transition-colors border-l-4"
                style={{ borderLeftColor: "var(--accent)" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className="text-xs font-semibold uppercase tracking-wider"
                        style={{ color: "var(--accent)" }}
                      >
                        {p.bank}
                      </p>
                      {p.tag ? (
                        <span className="px-2 py-0.5 text-[11px] font-semibold rounded-sm bg-[#EAF7F0] text-[#0F7B4F]">
                          {p.tag}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-0.5 text-lg font-bold text-ink leading-snug">
                      {p.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-ink/80">{p.role}</p>
                  </div>
                </div>

                <dl className="mt-4 pt-3 border-t border-rule grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-ink/55">
                      CTC
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink leading-snug">
                      {p.ctc}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-ink/55">
                      Fee
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink leading-snug">
                      {p.fee}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-ink/55">
                      Duration
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink leading-snug">
                      {p.duration}
                    </dd>
                  </div>
                </dl>

                <span
                  className="mt-4 block w-full text-center text-white text-sm font-semibold py-2.5 px-4 rounded-sm"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  View details &amp; check eligibility &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
