import Link from "next/link";

interface OtherProgram {
  slug: string;
  bank: string;
  name: string;
  role: string;
}

export function Result({
  eligible,
  reasons,
  redirectUrl,
  otherPrograms,
}: {
  eligible: boolean;
  reasons: string[];
  redirectUrl: string | null;
  otherPrograms: OtherProgram[];
}) {
  if (eligible && redirectUrl) {
    return (
      <section className="py-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-pass mb-2">
          Eligible
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-tight">
          You meet the basic criteria
        </h1>
        <p className="mt-3 text-base text-ink/80 leading-relaxed">
          Continue to the official application page to register and complete the
          next steps.
        </p>
        <a
          href={redirectUrl}
          className="mt-6 block w-full text-center text-white font-semibold text-base py-4 px-6 rounded-sm"
          style={{ backgroundColor: "var(--pass)" }}
        >
          Continue to application
        </a>
      </section>
    );
  }

  return (
    <section className="py-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-stop mb-2">
        Not Eligible
      </p>
      <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-tight">
        You do not meet all criteria for this program
      </h1>
      <p className="mt-3 text-base text-ink/80">
        Based on your answers, the following requirements were not met:
      </p>
      <ul className="mt-4 border-t border-b border-rule divide-y divide-rule">
        {reasons.map((reason) => (
          <li key={reason} className="py-3 text-sm sm:text-base text-ink">
            {reason}
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-3">
          Other programs you can check
        </h2>
        <ul className="border-t border-b border-rule divide-y divide-rule">
          {otherPrograms.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/${p.slug}`}
                className="block py-3.5 hover:bg-ink/[0.03]"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
                  {p.bank}
                </p>
                <p className="text-base font-semibold text-ink mt-0.5">
                  {p.name}
                </p>
                <p className="text-sm text-ink/75">{p.role}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
