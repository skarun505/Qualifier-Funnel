"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

export function HeroCta({ slug }: { slug: string }) {
  const search = useSyncExternalStore(
    noopSubscribe,
    () => window.location.search || "",
    () => ""
  );

  return (
    <div className="mt-6">
      <Link
        href={`/${slug}/check${search}`}
        className="block w-full text-center text-white font-semibold text-base py-3.5 px-6 rounded-sm"
        style={{ backgroundColor: "var(--accent)" }}
      >
        Check my eligibility &rarr;
      </Link>
      <p className="mt-2 text-center text-xs text-ink/60">
        Takes 30 seconds &middot; No phone number or email required
      </p>
    </div>
  );
}

export function StickyCta({ slug }: { slug: string }) {
  const search = useSyncExternalStore(
    noopSubscribe,
    () => window.location.search || "",
    () => ""
  );

  const href = `/${slug}/check${search}`;

  return (
    <>
      <div className="pt-6 pb-4">
        <Link
          href={href}
          className="block w-full text-center text-white font-semibold text-base py-4 px-6 rounded-sm"
          style={{ backgroundColor: "var(--accent)" }}
        >
          Check my eligibility
        </Link>
      </div>

      <div className="fixed bottom-0 inset-x-0 z-20 bg-paper border-t border-rule px-4 py-3 sm:hidden">
        <Link
          href={href}
          className="block w-full text-center text-white font-semibold text-base py-3.5 px-6 rounded-sm"
          style={{ backgroundColor: "var(--accent)" }}
        >
          Check my eligibility
        </Link>
      </div>
    </>
  );
}
