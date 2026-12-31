import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="max-w-2xl mx-auto px-5 py-10">
      <header className="pb-6 border-b border-rule">
        <Link
          href="/"
          className="text-xs font-semibold uppercase tracking-wider text-ink/60 underline underline-offset-4 hover:text-ink"
        >
          Back to programs
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">
          Privacy Notice
        </h1>
      </header>

      <div className="py-6 space-y-5 text-sm sm:text-base text-ink/85 leading-relaxed">
        <p>
          This pre-qualifier checks basic program eligibility before you visit
          the official application page. We do not collect your name, phone
          number, email address, or any other personal contact details on this
          site.
        </p>
        <p>
          Your quiz answers are held in your browser only while you complete the
          check and are sent to our server solely to evaluate whether you meet
          the listed criteria. We do not store your individual answers in a
          database.
        </p>
        <p>
          When enabled, basic aggregate event tracking records page views,
          eligibility check starts, and pass or fail outcomes using only the
          program identifier. No answers, age, or credit score values are sent
          to analytics or advertising pixels.
        </p>
        <p>
          Any campaign parameters (such as UTM source or campaign tags) are kept
          temporarily in session storage so they can be forwarded to the
          official application page if you qualify and choose to continue.
        </p>
        <p>
          Personal information required for your application is collected
          directly on the official Manipal Academy of BFSI landing page under
          its own privacy policy.
        </p>
      </div>
    </main>
  );
}
