import Link from "next/link";
import { programs } from "@/programs";
import { FeeAssurance } from "@/components/FeeAssurance";

export default function HomePage() {
  return (
    <main className="max-w-2xl mx-auto px-5 py-10">
      <header className="pb-6 border-b border-rule">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
          Manipal Academy of BFSI
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
          Program Pre-Qualifier
        </h1>
        <p className="mt-2 text-base text-ink/75">
          Select a program to review key facts and check your basic eligibility
          before applying.
        </p>
        <div className="mt-5">
          <FeeAssurance />
        </div>
      </header>

      <ul className="divide-y divide-rule border-b border-rule">
        {programs.map((program) => (
          <li key={program.slug} className={`accent-${program.slug}`}>
            <Link
              href={`/${program.slug}`}
              className="block py-6 hover:bg-ink/[0.02] transition-colors"
            >
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--accent)" }}
              >
                {program.bank}
              </p>
              <h2 className="mt-1 text-xl font-bold text-ink">{program.name}</h2>
              <p className="mt-1 text-sm sm:text-base text-ink/80">
                {program.role}
              </p>
              <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-ink/55 text-xs uppercase tracking-wider">
                    CTC
                  </dt>
                  <dd className="font-semibold text-ink mt-0.5">
                    {program.ctc}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink/55 text-xs uppercase tracking-wider">
                    Fee
                  </dt>
                  <dd className="font-semibold text-ink mt-0.5">
                    {program.fee}
                  </dd>
                </div>
              </dl>
              <p
                className="mt-4 text-sm font-semibold underline underline-offset-4"
                style={{ color: "var(--accent)" }}
              >
                View details &amp; check eligibility
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
