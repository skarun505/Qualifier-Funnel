"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { AnalyticsSummary } from "@/lib/analyticsTypes";

const PROGRAM_META: Record<string, { label: string; color: string }> = {
  abyb: { label: "Axis Bank", color: "#97144D" },
  bandhan: { label: "Bandhan Bank", color: "#C2410C" },
  tata: { label: "TATA AIG", color: "#1D4E89" },
  kotak: { label: "Kotak Mahindra", color: "#B91C1C" },
  hdfc: { label: "HDFC Life", color: "#004C8F" },
};

const EVENT_LABELS: Record<string, { label: string; cls: string }> = {
  page_view: { label: "Entered", cls: "bg-ink/8 text-ink" },
  quiz_start: { label: "Started", cls: "bg-[#EEF4FA] text-[#1D4E89]" },
  quiz_pass: { label: "Passed", cls: "bg-[#EAF7F0] text-[#0F7B4F]" },
  apply_click: { label: "Applied", cls: "bg-[#0F7B4F] text-white" },
  quiz_fail: { label: "Rejected", cls: "bg-[#FDF3F2] text-[#B3261E]" },
  cross_sell_click: { label: "Cross-Sell", cls: "bg-[#FFF4ED] text-[#C2410C]" },
};

const RANGES = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "all", label: "All Time" },
];

function fmtTime(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function AdminDashboard() {
  const [range, setRange] = useState("30d");
  const [program, setProgram] = useState("all");
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [password, setPassword] = useState("");
  const [pwInput, setPwInput] = useState("");

  const fetchSummary = useCallback(
    async (r: string, p: string, pw: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/analytics?range=${encodeURIComponent(r)}&program=${encodeURIComponent(p)}`,
          {
            headers: pw ? { "x-admin-password": pw } : undefined,
            cache: "no-store",
          }
        );
        if (res.status === 401) {
          setNeedsAuth(true);
          setData(null);
          return;
        }
        if (!res.ok) {
          throw new Error("Failed to load analytics");
        }
        const json = (await res.json()) as AnalyticsSummary;
        setNeedsAuth(false);
        setData(json);
      } catch {
        setError("Could not load analytics data. Please try refreshing.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(
          `/api/analytics?range=${encodeURIComponent(range)}&program=${encodeURIComponent(program)}`,
          {
            headers: password ? { "x-admin-password": password } : undefined,
            cache: "no-store",
          }
        );
        if (cancelled) return;
        if (res.status === 401) {
          setNeedsAuth(true);
          setData(null);
          return;
        }
        if (!res.ok) {
          throw new Error("Failed to load analytics");
        }
        const json = (await res.json()) as AnalyticsSummary;
        if (cancelled) return;
        setNeedsAuth(false);
        setData(json);
      } catch {
        if (!cancelled) {
          setError("Could not load analytics data. Please try refreshing.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [range, program, password]);

  function handleExportCsv() {
    const url = `/api/analytics?range=${encodeURIComponent(range)}&program=${encodeURIComponent(program)}&format=csv`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  if (needsAuth) {
    return (
      <main className="max-w-md mx-auto px-5 py-20">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
          Admin Access
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink">
          Enter dashboard password
        </h1>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setPassword(pwInput);
          }}
        >
          <input
            type="password"
            value={pwInput}
            onChange={(e) => setPwInput(e.target.value)}
            placeholder="ADMIN_PASSWORD"
            className="w-full border border-rule rounded-sm px-4 py-3 text-base"
          />
          <button
            type="submit"
            className="w-full bg-ink text-white font-semibold py-3 px-4 rounded-sm"
          >
            Unlock dashboard
          </button>
        </form>
      </main>
    );
  }

  const t = data?.totals;
  const maxFunnel = Math.max(1, t?.entered ?? 0, t?.started ?? 0);
  const maxDaily = Math.max(
    1,
    ...(data?.daily.map((d) => Math.max(d.entered, d.started, d.passed + d.rejected)) ?? [1])
  );

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <header className="pb-6 border-b border-rule flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink/60">
            <Link href="/" className="underline underline-offset-4 hover:text-ink">
              &larr; Funnel Home
            </Link>
            <span>&middot;</span>
            <span>Admin Analytics</span>
            {data ? (
              <span
                className={`px-2 py-0.5 rounded-sm text-[11px] font-semibold normal-case tracking-normal ${
                  data.storageMode === "supabase"
                    ? "bg-[#EAF7F0] text-[#0F7B4F]"
                    : data.storageMode === "file"
                      ? "bg-[#EEF4FA] text-[#1D4E89]"
                      : "bg-[#FFF4ED] text-[#C2410C]"
                }`}
              >
                {data.storageMode === "supabase"
                  ? "Supabase Postgres (permanent)"
                  : data.storageMode === "file"
                    ? "Local persistent storage"
                    : "Serverless temp storage"}
              </span>
            ) : null}
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
            Program Qualifier Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            Track entries, quiz completions, drop-offs (lost leads), rejections,
            and cross-sell conversions after rejection. Zero personal data is stored.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchSummary(range, program, password)}
            disabled={loading}
            className="border border-rule px-3.5 py-2 text-sm font-medium rounded-sm hover:bg-ink/[0.03] disabled:opacity-50"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data || data.totalEvents === 0}
            className="border border-rule px-3.5 py-2 text-sm font-medium rounded-sm hover:bg-ink/[0.03] disabled:opacity-50"
          >
            Export CSV
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="py-4 border-b border-rule space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Date range">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                className={`px-3 py-1.5 text-sm font-medium rounded-sm border transition-colors ${
                  range === r.id
                    ? "bg-ink text-white border-ink"
                    : "border-rule text-ink/80 hover:bg-ink/[0.03]"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-ink/60">
            Select a program below to inspect program-wise funnel metrics
          </p>
        </div>

        {/* Program Tabs */}
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Program filter">
          <button
            type="button"
            onClick={() => setProgram("all")}
            className={`px-3.5 py-2 text-sm font-semibold rounded-sm border transition-colors ${
              program === "all"
                ? "bg-ink text-white border-ink"
                : "bg-paper border-rule text-ink hover:bg-ink/[0.03]"
            }`}
          >
            All Programs
            {data ? (
              <span
                className={`ml-2 text-xs tabular-nums ${
                  program === "all" ? "text-white/80" : "text-ink/55"
                }`}
              >
                ({data.byProgram.reduce((s, p) => s + p.entered, 0)})
              </span>
            ) : null}
          </button>

          {Object.entries(PROGRAM_META).map(([slug, meta]) => {
            const active = program === slug;
            const pStat = data?.byProgram.find((x) => x.slug === slug);
            return (
              <button
                key={slug}
                type="button"
                onClick={() => setProgram(slug)}
                className={`px-3.5 py-2 text-sm font-semibold rounded-sm border transition-colors flex items-center gap-2 ${
                  active
                    ? "text-white border-transparent"
                    : "bg-paper border-rule text-ink hover:bg-ink/[0.03]"
                }`}
                style={active ? { backgroundColor: meta.color } : undefined}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: active ? "#FFFFFF" : meta.color }}
                />
                <span>{meta.label}</span>
                {pStat ? (
                  <span
                    className={`text-xs tabular-nums ${
                      active ? "text-white/85" : "text-ink/55"
                    }`}
                  >
                    ({pStat.entered})
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Program Banner */}
      {program !== "all" && data ? (
        <div
          className="mt-5 border border-rule border-l-4 rounded-sm px-4 py-3 bg-[#FAFBFC] flex flex-wrap items-center justify-between gap-3"
          style={{
            borderLeftColor: PROGRAM_META[program]?.color ?? "#14213D",
          }}
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/60">
              Viewing Program
            </p>
            <p className="text-base font-bold text-ink">
              {data.byProgram.find((x) => x.slug === program)?.bank ?? program}
              <span className="font-normal text-ink/70">
                {" "}
                — {data.byProgram.find((x) => x.slug === program)?.name ?? ""}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setProgram("all")}
            className="text-xs font-semibold underline underline-offset-4 text-ink/80 hover:text-ink"
          >
            Show all programs
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="mt-6 border border-stop/30 bg-[#FDF3F2] p-4 rounded-sm text-sm text-stop">
          {error}
        </div>
      ) : null}

      {loading && !data ? (
        <div className="py-16 text-center text-sm text-ink/65">
          Loading analytics...
        </div>
      ) : null}

      {data && data.totalEvents === 0 ? (
        <div className="my-6 border border-rule rounded-sm p-6 text-center bg-[#FAFBFC]">
          <h2 className="text-lg font-bold text-ink">
            {program === "all"
              ? "No funnel events yet"
              : `No events yet for ${PROGRAM_META[program]?.label ?? program}`}
          </h2>
          <p className="mt-1.5 text-sm text-ink/70 max-w-md mx-auto">
            Analytics appear automatically as visitors enter this program page,
            start the quiz, pass, get rejected, or try another program.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {program !== "all" ? (
              <button
                type="button"
                onClick={() => setProgram("all")}
                className="border border-rule bg-paper px-4 py-2 text-sm font-semibold rounded-sm text-ink"
              >
                View All Programs
              </button>
            ) : null}
            <Link
              href={program === "all" ? "/abyb" : `/${program}`}
              className="bg-ink text-white px-4 py-2 text-sm font-semibold rounded-sm"
            >
              Open Live Page
            </Link>
          </div>
        </div>
      ) : null}

      {data && t ? (
        <div className="space-y-8 mt-6">
          {/* KPI Summary Strip */}
          <section aria-label="Key metrics" className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            <KpiCard label="Entered" value={t.entered} sub="Info page views" />
            <KpiCard
              label="Quiz Started"
              value={t.started}
              sub={`${t.startRate}% of entered`}
            />
            <KpiCard
              label="Completed (Pass)"
              value={t.passed}
              sub={`${t.passRate}% pass rate`}
              tone="pass"
            />
            <KpiCard
              label="Applied (Click)"
              value={t.applied}
              sub={`${t.applyRate}% of passed`}
              tone="pass"
            />
            <KpiCard
              label="Rejected"
              value={t.rejected}
              sub={`${t.rejectRate}% of started`}
              tone="stop"
            />
            <KpiCard
              label="Lost / Dropped"
              value={t.dropped}
              sub={`${t.dropRate}% abandoned`}
              tone="warn"
            />
          </section>

          {/* Funnel Overview + Cross-Sell Highlight */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 border border-rule rounded-sm p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink/70 mb-4">
                Conversion Funnel
              </h2>
              <div className="space-y-3.5">
                <FunnelBar
                  label="Entered Program Page"
                  count={t.entered}
                  pct={100}
                  widthPct={(t.entered / maxFunnel) * 100}
                  color="#14213D"
                />
                <FunnelBar
                  label="Started Eligibility Quiz"
                  count={t.started}
                  pct={t.startRate}
                  widthPct={(t.started / maxFunnel) * 100}
                  color="#1D4E89"
                />
                <FunnelBar
                  label="Qualified (Passed)"
                  count={t.passed}
                  pct={t.entered ? Math.round((t.passed / t.entered) * 1000) / 10 : 0}
                  widthPct={(t.passed / maxFunnel) * 100}
                  color="#0F7B4F"
                />
                <FunnelBar
                  label="Clicked Continue to Apply"
                  count={t.applied}
                  pct={t.entered ? Math.round((t.applied / t.entered) * 1000) / 10 : 0}
                  widthPct={(t.applied / maxFunnel) * 100}
                  color="#0A5C3B"
                />
                <div className="pt-3 border-t border-rule grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <FunnelBar
                    label="Rejected Immediately"
                    count={t.rejected}
                    pct={t.rejectRate}
                    widthPct={(t.rejected / Math.max(1, t.started)) * 100}
                    color="#B3261E"
                  />
                  <FunnelBar
                    label="Lost / Abandoned Quiz"
                    count={t.dropped}
                    pct={t.dropRate}
                    widthPct={(t.dropped / Math.max(1, t.started)) * 100}
                    color="#C2410C"
                  />
                </div>
              </div>
            </div>

            <div className="border border-rule rounded-sm p-5 flex flex-col justify-between bg-[#FAFBFC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
                  Cross-Sell After Rejection
                </p>
                <p className="mt-2 text-4xl font-bold text-ink">
                  {t.crossSellRate}%
                </p>
                <p className="mt-1 text-sm text-ink/75">
                  of rejected leads explored another program
                </p>
              </div>
              <dl className="mt-6 pt-4 border-t border-rule space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink/70">Rejected leads</dt>
                  <dd className="font-semibold text-ink">{t.rejectedSessions}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/70">Tried another program</dt>
                  <dd className="font-semibold text-ink">
                    {t.rejectedSessionsTriedAnother}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/70">Cross-sell clicks</dt>
                  <dd className="font-semibold text-ink">{t.crossSellClicks}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink/70">Cross-sell passed</dt>
                  <dd className="font-semibold text-pass">
                    {t.crossSellConverted}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Program-by-Program Performance Table */}
          <section className="border border-rule rounded-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-rule flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink/70">
                Performance by Program
              </h2>
              <span className="text-xs text-ink/55">
                Click a row to filter
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-ink/[0.03] text-xs uppercase tracking-wider text-ink/60 border-b border-rule">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Program</th>
                    <th className="px-3 py-3 font-semibold text-right">Entered</th>
                    <th className="px-3 py-3 font-semibold text-right">Started</th>
                    <th className="px-3 py-3 font-semibold text-right">Passed</th>
                    <th className="px-3 py-3 font-semibold text-right">Pass %</th>
                    <th className="px-3 py-3 font-semibold text-right">Applied</th>
                    <th className="px-3 py-3 font-semibold text-right">Rejected</th>
                    <th className="px-3 py-3 font-semibold text-right">Lost</th>
                    <th className="px-3 py-3 font-semibold text-right">X-Sell Out</th>
                    <th className="px-5 py-3 font-semibold text-right">X-Sell In</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {data.byProgram.map((p) => {
                    const meta = PROGRAM_META[p.slug];
                    const active = program === p.slug;
                    return (
                      <tr
                        key={p.slug}
                        onClick={() =>
                          setProgram(active ? "all" : p.slug)
                        }
                        className={`cursor-pointer hover:bg-ink/[0.025] ${
                          active ? "bg-ink/[0.05]" : ""
                        }`}
                      >
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: meta?.color ?? "#14213D" }}
                            />
                            <div>
                              <p className="font-semibold text-ink">{p.bank}</p>
                              <p className="text-xs text-ink/60">{p.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-right font-medium tabular-nums">
                          {p.entered}
                        </td>
                        <td className="px-3 py-3.5 text-right font-medium tabular-nums">
                          {p.started}
                        </td>
                        <td className="px-3 py-3.5 text-right font-semibold text-pass tabular-nums">
                          {p.passed}
                        </td>
                        <td className="px-3 py-3.5 text-right font-semibold tabular-nums">
                          {p.passRate}%
                        </td>
                        <td className="px-3 py-3.5 text-right tabular-nums">
                          {p.applied}
                        </td>
                        <td className="px-3 py-3.5 text-right font-semibold text-stop tabular-nums">
                          {p.rejected}
                        </td>
                        <td className="px-3 py-3.5 text-right font-semibold text-[#C2410C] tabular-nums">
                          {p.dropped}
                        </td>
                        <td className="px-3 py-3.5 text-right tabular-nums">
                          {p.crossSellOut}
                        </td>
                        <td className="px-5 py-3.5 text-right tabular-nums">
                          {p.crossSellIn}
                          {p.crossSellConverted > 0 ? (
                            <span className="ml-1 text-xs text-pass font-medium">
                              ({p.crossSellConverted} pass)
                            </span>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Rejection Reasons + Cross-Sell Flows */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Rejection Reasons */}
            <div className="border border-rule rounded-sm p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink/70 mb-4">
                Top Rejection Reasons
              </h2>
              {data.rejectionReasons.length === 0 ? (
                <p className="text-sm text-ink/60">No rejections recorded in this range.</p>
              ) : (
                <ul className="space-y-3.5">
                  {data.rejectionReasons.slice(0, 8).map((r) => (
                    <li key={`${r.program}-${r.questionId}-${r.reason}`}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <span
                            className="inline-block w-2 h-2 rounded-full mr-2 align-middle"
                            style={{
                              backgroundColor:
                                PROGRAM_META[r.program]?.color ?? "#B3261E",
                            }}
                          />
                          <span className="font-semibold text-ink uppercase text-xs mr-2">
                            {r.questionId}
                          </span>
                          <span className="text-ink/80">{r.reason}</span>
                        </div>
                        <span className="shrink-0 font-semibold tabular-nums text-stop">
                          {r.count}{" "}
                          <span className="text-xs font-normal text-ink/55">
                            ({r.share}%)
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full bg-rule/60 rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-stop"
                          style={{ width: `${Math.max(2, r.share)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Cross-Sell Flows */}
            <div className="border border-rule rounded-sm p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink/70 mb-4">
                Cross-Sell Flows (After Rejection)
              </h2>
              {data.crossSellFlows.length === 0 ? (
                <p className="text-sm text-ink/60">
                  No cross-sell clicks recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-rule">
                  {data.crossSellFlows.slice(0, 8).map((f) => (
                    <li
                      key={`${f.fromProgram}-${f.toProgram}`}
                      className="py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="font-semibold truncate"
                          style={{
                            color:
                              PROGRAM_META[f.fromProgram]?.color ?? "#14213D",
                          }}
                        >
                          {PROGRAM_META[f.fromProgram]?.label ?? f.fromProgram}
                        </span>
                        <span className="text-ink/45">&rarr;</span>
                        <span
                          className="font-semibold truncate"
                          style={{
                            color: PROGRAM_META[f.toProgram]?.color ?? "#14213D",
                          }}
                        >
                          {PROGRAM_META[f.toProgram]?.label ?? f.toProgram}
                        </span>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <span className="font-semibold text-ink">
                          {f.clicks} clicks
                        </span>
                        <span className="ml-2 text-xs text-pass font-medium">
                          {f.passed} passed ({f.conversionRate}%)
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Daily Trend */}
          {data.daily.length > 0 ? (
            <section className="border border-rule rounded-sm p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-ink/70">
                  Daily Trend
                </h2>
                <div className="flex items-center gap-4 text-xs text-ink/70">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-ink/25 inline-block" /> Entered
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-pass inline-block" /> Passed
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-stop inline-block" /> Rejected
                  </span>
                </div>
              </div>
              <div className="flex items-end gap-2 h-40 overflow-x-auto pb-1">
                {data.daily.map((d) => (
                  <div
                    key={d.date}
                    className="flex-1 min-w-[28px] flex flex-col items-center gap-1 h-full justify-end"
                    title={`${d.date}: ${d.entered} entered, ${d.passed} passed, ${d.rejected} rejected`}
                  >
                    <div className="w-full flex items-end justify-center gap-0.5 h-32">
                      <div
                        className="w-1/3 bg-ink/25 rounded-t-[1px]"
                        style={{
                          height: `${Math.max(2, (d.entered / maxDaily) * 100)}%`,
                        }}
                      />
                      <div
                        className="w-1/3 bg-pass rounded-t-[1px]"
                        style={{
                          height: `${d.passed ? Math.max(3, (d.passed / maxDaily) * 100) : 0}%`,
                        }}
                      />
                      <div
                        className="w-1/3 bg-stop rounded-t-[1px]"
                        style={{
                          height: `${d.rejected ? Math.max(3, (d.rejected / maxDaily) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] text-ink/55 tabular-nums whitespace-nowrap">
                      {d.date.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Campaign Performance + Recent Activity */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-rule rounded-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-rule">
                <h2 className="text-sm font-bold uppercase tracking-wider text-ink/70">
                  Campaign Performance (UTM)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-ink/[0.03] text-xs uppercase tracking-wider text-ink/60 border-b border-rule">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Campaign</th>
                      <th className="px-2.5 py-2.5 font-semibold text-right">In</th>
                      <th className="px-2.5 py-2.5 font-semibold text-right">Pass</th>
                      <th className="px-2.5 py-2.5 font-semibold text-right">Fail</th>
                      <th className="px-2.5 py-2.5 font-semibold text-right">Pass %</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {data.campaigns.map((c) => {
                      const signal =
                        c.started >= 3 && c.passRate >= 20
                          ? { label: "Scale", cls: "bg-[#EAF7F0] text-[#0F7B4F]" }
                          : c.started >= 5 && c.passRate < 10
                            ? { label: "Pause / Fix", cls: "bg-[#FDF3F2] text-[#B3261E]" }
                            : { label: "Testing", cls: "bg-ink/8 text-ink/70" };
                      return (
                        <tr key={c.campaign}>
                          <td className="px-4 py-3 font-medium text-ink truncate max-w-[180px]">
                            {c.campaign}
                          </td>
                          <td className="px-2.5 py-3 text-right tabular-nums">
                            {c.entered}
                          </td>
                          <td className="px-2.5 py-3 text-right text-pass font-semibold tabular-nums">
                            {c.passed}
                          </td>
                          <td className="px-2.5 py-3 text-right text-stop tabular-nums">
                            {c.rejected}
                          </td>
                          <td className="px-2.5 py-3 text-right font-semibold tabular-nums">
                            {c.passRate}%
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-semibold ${signal.cls}`}
                            >
                              {signal.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-rule rounded-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-rule">
                <h2 className="text-sm font-bold uppercase tracking-wider text-ink/70">
                  Recent Anonymous Activity
                </h2>
              </div>
              <ul className="divide-y divide-rule max-h-80 overflow-y-auto">
                {data.recent.map((e) => {
                  const badge = EVENT_LABELS[e.type] ?? {
                    label: e.type,
                    cls: "bg-ink/10 text-ink",
                  };
                  return (
                    <li
                      key={e.id}
                      className="px-5 py-2.5 text-xs sm:text-sm flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded-sm text-[11px] font-semibold mr-2 ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="font-semibold text-ink">
                          {e.fromProgram
                            ? `${PROGRAM_META[e.fromProgram]?.label ?? e.fromProgram} → `
                            : ""}
                          {PROGRAM_META[e.program]?.label ?? e.program}
                        </span>
                        {e.questionId ? (
                          <span className="ml-1.5 text-ink/60">
                            ({e.questionId})
                          </span>
                        ) : null}
                      </div>
                      <span className="shrink-0 text-[11px] text-ink/50 tabular-nums whitespace-nowrap">
                        {fmtTime(e.at)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}

function KpiCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: number;
  sub: string;
  tone?: "pass" | "stop" | "warn";
}) {
  const valCls =
    tone === "pass"
      ? "text-pass"
      : tone === "stop"
        ? "text-stop"
        : tone === "warn"
          ? "text-[#C2410C]"
          : "text-ink";

  return (
    <div className="border border-rule rounded-sm p-4 bg-paper">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/60">
        {label}
      </p>
      <p className={`mt-1.5 text-2xl sm:text-3xl font-bold tabular-nums ${valCls}`}>
        {value.toLocaleString("en-IN")}
      </p>
      <p className="mt-1 text-xs text-ink/60">{sub}</p>
    </div>
  );
}

function FunnelBar({
  label,
  count,
  pct,
  widthPct,
  color,
}: {
  label: string;
  count: number;
  pct: number;
  widthPct: number;
  color: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm mb-1">
        <span className="font-medium text-ink">{label}</span>
        <span className="tabular-nums">
          <span className="font-bold text-ink">{count}</span>{" "}
          <span className="text-xs text-ink/55">({pct}%)</span>
        </span>
      </div>
      <div className="h-2.5 w-full bg-rule/50 rounded-sm overflow-hidden">
        <div
          className="h-full rounded-sm transition-all"
          style={{
            width: `${count > 0 ? Math.max(2, Math.min(100, widthPct)) : 0}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}
