import Link from "next/link";

export default function NotFound() {
  return (
    <main className="max-w-2xl mx-auto px-5 py-16">
      <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
        404
      </p>
      <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-ink">
        Page not found
      </h1>
      <p className="mt-3 text-base text-ink/75">
        The program page you requested does not exist.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block text-sm font-semibold underline underline-offset-4 text-ink"
      >
        View all programs
      </Link>
    </main>
  );
}
