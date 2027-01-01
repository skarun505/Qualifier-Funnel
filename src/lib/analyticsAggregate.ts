import type {
  AnalyticsEvent,
  AnalyticsSummary,
  CampaignStat,
  CrossSellFlow,
  DailyPoint,
  ProgramStats,
  RejectionReasonStat,
} from "./analyticsTypes";
import { programs } from "@/programs";

function pct(num: number, den: number): number {
  if (!den) return 0;
  return Math.round((num / den) * 1000) / 10;
}

function getCutoff(range: string, nowMs: number): number {
  switch (range) {
    case "today": {
      const d = new Date(nowMs);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    }
    case "7d":
      return nowMs - 7 * 86_400_000;
    case "30d":
      return nowMs - 30 * 86_400_000;
    default:
      return 0;
  }
}

export function buildAnalyticsSummary(
  allEvents: AnalyticsEvent[],
  options: {
    range?: string;
    program?: string;
    storageMode: "supabase" | "file" | "ephemeral";
    nowMs?: number;
  }
): AnalyticsSummary {
  const range = options.range ?? "30d";
  const programFilter = options.program ?? "all";
  const nowMs = options.nowMs ?? Date.now();
  const cutoff = getCutoff(range, nowMs);

  // Filter by time window first
  const timeEvents = cutoff
    ? allEvents.filter((e) => new Date(e.at).getTime() >= cutoff)
    : allEvents;

  // Filter by program (keep cross_sell_click events where fromProgram or program matches)
  const filtered =
    programFilter !== "all"
      ? timeEvents.filter(
          (e) =>
            e.program === programFilter ||
            (e.type === "cross_sell_click" && e.fromProgram === programFilter)
        )
      : timeEvents;

  // Track unique session outcomes per program so "dropped/lost" is exact
  const sessionProgState = new Map<
    string,
    { started: boolean; passed: boolean; failed: boolean }
  >();
  const rejectedSessions = new Set<string>();
  const rejectedSessionsTriedAnother = new Set<string>();

  // First pass on timeEvents to accurately detect cross-selling across programs
  const failedProgramsBySession = new Map<string, Set<string>>();
  for (const e of timeEvents) {
    if (e.type === "quiz_fail") {
      rejectedSessions.add(e.sessionId);
      const set = failedProgramsBySession.get(e.sessionId) ?? new Set<string>();
      set.add(e.program);
      failedProgramsBySession.set(e.sessionId, set);
    }
  }
  for (const e of timeEvents) {
    if (e.type === "cross_sell_click") {
      if (e.fromProgram) rejectedSessionsTriedAnother.add(e.sessionId);
    } else if (e.type === "quiz_start") {
      const failed = failedProgramsBySession.get(e.sessionId);
      if (failed && [...failed].some((fp) => fp !== e.program)) {
        rejectedSessionsTriedAnother.add(e.sessionId);
      }
    }
  }

  // Per-program buckets
  const progMap = new Map<string, ProgramStats>();
  for (const p of programs) {
    progMap.set(p.slug, {
      slug: p.slug,
      bank: p.bank,
      name: p.name,
      entered: 0,
      started: 0,
      passed: 0,
      applied: 0,
      rejected: 0,
      dropped: 0,
      crossSellOut: 0,
      crossSellIn: 0,
      crossSellConverted: 0,
      passRate: 0,
      dropRate: 0,
      applyRate: 0,
    });
  }

  // Track cross-sell flows (fromProgram -> toProgram)
  const flowMap = new Map<
    string,
    {
      fromProgram: string;
      toProgram: string;
      clicks: number;
      started: number;
      passed: number;
      clickedSessions: Set<string>;
      startedSessions: Set<string>;
      passedSessions: Set<string>;
    }
  >();

  // Rejection reasons
  const reasonMap = new Map<string, { program: string; questionId: string; reason: string; count: number }>();

  // Campaign stats
  const campaignMap = new Map<
    string,
    {
      campaign: string;
      entered: number;
      started: number;
      passed: number;
      rejected: number;
      dropped: number;
    }
  >();

  // Daily trend
  const dailyMap = new Map<string, DailyPoint>();

  // Always compute per-program table across ALL programs in the selected date range
  // so switching the program filter never zeroes out the other rows.
  const allProgSessionState = new Map<
    string,
    { started: boolean; passed: boolean; failed: boolean }
  >();
  for (const e of timeEvents) {
    const pStat = progMap.get(e.program);
    if (e.type === "page_view" && pStat) pStat.entered++;
    if (e.type === "quiz_start" && pStat) {
      pStat.started++;
      const key = `${e.sessionId}::${e.program}`;
      const st = allProgSessionState.get(key) ?? { started: false, passed: false, failed: false };
      st.started = true;
      allProgSessionState.set(key, st);
    }
    if (e.type === "quiz_pass" && pStat) {
      pStat.passed++;
      const key = `${e.sessionId}::${e.program}`;
      const st = allProgSessionState.get(key) ?? { started: false, passed: false, failed: false };
      st.passed = true;
      allProgSessionState.set(key, st);
    }
    if (e.type === "apply_click" && pStat) {
      pStat.applied++;
    }
    if (e.type === "quiz_fail" && pStat) {
      pStat.rejected++;
      const key = `${e.sessionId}::${e.program}`;
      const st = allProgSessionState.get(key) ?? { started: false, passed: false, failed: false };
      st.failed = true;
      allProgSessionState.set(key, st);
    }
    if (e.type === "cross_sell_click" && e.fromProgram) {
      const fromStat = progMap.get(e.fromProgram);
      if (fromStat) fromStat.crossSellOut++;
      if (pStat) pStat.crossSellIn++;
    }
  }

  for (const e of filtered) {
    const dayKey = e.at.slice(0, 10);
    const day =
      dailyMap.get(dayKey) ??
      { date: dayKey, entered: 0, started: 0, passed: 0, rejected: 0 };
    if (e.program === programFilter || programFilter === "all") {
      if (e.type === "page_view") day.entered++;
      if (e.type === "quiz_start") day.started++;
      if (e.type === "quiz_pass") day.passed++;
      if (e.type === "quiz_fail") day.rejected++;
      dailyMap.set(dayKey, day);
    }

    if (e.type === "quiz_start") {
      const key = `${e.sessionId}::${e.program}`;
      const st = sessionProgState.get(key) ?? { started: false, passed: false, failed: false };
      st.started = true;
      sessionProgState.set(key, st);
    }
    if (e.type === "quiz_pass") {
      const key = `${e.sessionId}::${e.program}`;
      const st = sessionProgState.get(key) ?? { started: false, passed: false, failed: false };
      st.passed = true;
      sessionProgState.set(key, st);
    }
    if (e.type === "quiz_fail") {
      const key = `${e.sessionId}::${e.program}`;
      const st = sessionProgState.get(key) ?? { started: false, passed: false, failed: false };
      st.failed = true;
      sessionProgState.set(key, st);

      const qid = e.questionId ?? "unknown";
      const rText = e.reason ?? "Did not meet eligibility criteria";
      const rKey = `${e.program}::${qid}::${rText}`;
      const rObj = reasonMap.get(rKey) ?? {
        program: e.program,
        questionId: qid,
        reason: rText,
        count: 0,
      };
      rObj.count++;
      reasonMap.set(rKey, rObj);
    }

    if (e.type === "cross_sell_click" && e.fromProgram) {
      const fKey = `${e.fromProgram}::${e.program}`;
      const flow = flowMap.get(fKey) ?? {
        fromProgram: e.fromProgram,
        toProgram: e.program,
        clicks: 0,
        started: 0,
        passed: 0,
        clickedSessions: new Set<string>(),
        startedSessions: new Set<string>(),
        passedSessions: new Set<string>(),
      };
      flow.clicks++;
      flow.clickedSessions.add(e.sessionId);
      flowMap.set(fKey, flow);
    }

    // Campaign rollup (skip cross_sell_click to avoid double counting)
    if (e.type !== "cross_sell_click" && (programFilter === "all" || e.program === programFilter)) {
      const campName = e.campaign && e.campaign.trim() ? e.campaign.trim() : "(direct / no utm)";
      const c =
        campaignMap.get(campName) ?? {
          campaign: campName,
          entered: 0,
          started: 0,
          passed: 0,
          rejected: 0,
          dropped: 0,
        };
      if (e.type === "page_view") c.entered++;
      if (e.type === "quiz_start") c.started++;
      if (e.type === "quiz_pass") c.passed++;
      if (e.type === "quiz_fail") c.rejected++;
      campaignMap.set(campName, c);
    }
  }

  // Attribute cross-sell starts & passes accurately
  const allFlowSessions = new Map<string, { toProgram: string; clicked: Set<string> }>();
  for (const e of timeEvents) {
    if (e.type === "cross_sell_click" && e.fromProgram) {
      const fKey = `${e.fromProgram}::${e.program}`;
      const entry = allFlowSessions.get(fKey) ?? {
        toProgram: e.program,
        clicked: new Set<string>(),
      };
      entry.clicked.add(e.sessionId);
      allFlowSessions.set(fKey, entry);
    }
  }
  for (const entry of allFlowSessions.values()) {
    const passedSet = new Set<string>();
    for (const e of timeEvents) {
      if (e.program === entry.toProgram && e.type === "quiz_pass" && entry.clicked.has(e.sessionId)) {
        passedSet.add(e.sessionId);
      }
    }
    const toStat = progMap.get(entry.toProgram);
    if (toStat) toStat.crossSellConverted += passedSet.size;
  }

  for (const flow of flowMap.values()) {
    for (const e of timeEvents) {
      if (e.program !== flow.toProgram) continue;
      if (!flow.clickedSessions.has(e.sessionId)) continue;
      if (e.type === "quiz_start") flow.startedSessions.add(e.sessionId);
      if (e.type === "quiz_pass") flow.passedSessions.add(e.sessionId);
    }
    flow.started = flow.startedSessions.size;
    flow.passed = flow.passedSessions.size;
  }

  // Compute dropped/lost sessions for every program in the table
  for (const [key, st] of allProgSessionState.entries()) {
    if (st.started && !st.passed && !st.failed) {
      const progSlug = key.split("::")[1];
      const pStat = progMap.get(progSlug);
      if (pStat) pStat.dropped++;
    }
  }

  // Compute dropped/lost sessions scoped to current filter
  let totalDropped = 0;
  for (const st of sessionProgState.values()) {
    if (st.started && !st.passed && !st.failed) {
      totalDropped++;
    }
  }

  // Compute program rates
  const byProgram = Array.from(progMap.values()).map((p) => ({
    ...p,
    passRate: pct(p.passed, p.started),
    dropRate: pct(p.dropped, p.started),
    applyRate: pct(p.applied, p.passed),
  }));

  // Compute totals (respect programFilter)
  const relevantPrograms =
    programFilter === "all"
      ? byProgram
      : byProgram.filter((p) => p.slug === programFilter);

  const totalsEntered = relevantPrograms.reduce((s, p) => s + p.entered, 0);
  const totalsStarted = relevantPrograms.reduce((s, p) => s + p.started, 0);
  const totalsPassed = relevantPrograms.reduce((s, p) => s + p.passed, 0);
  const totalsApplied = relevantPrograms.reduce((s, p) => s + p.applied, 0);
  const totalsRejected = relevantPrograms.reduce((s, p) => s + p.rejected, 0);
  const totalsCrossClicks = relevantPrograms.reduce((s, p) => s + p.crossSellOut, 0);
  const totalsCrossConverted = Array.from(flowMap.values()).reduce(
    (s, f) => s + f.passed,
    0
  );

  // Rejection reasons sorted desc
  const rejectionReasons: RejectionReasonStat[] = Array.from(reasonMap.values())
    .sort((a, b) => b.count - a.count)
    .map((r) => ({
      ...r,
      share: pct(r.count, totalsRejected),
    }));

  // Cross-sell flows sorted desc
  const crossSellFlows: CrossSellFlow[] = Array.from(flowMap.values())
    .map((f) => ({
      fromProgram: f.fromProgram,
      toProgram: f.toProgram,
      clicks: f.clicks,
      started: f.started,
      passed: f.passed,
      conversionRate: pct(f.passed, f.clicks),
    }))
    .sort((a, b) => b.clicks - a.clicks);

  // Campaigns sorted by entered desc
  const campaigns: CampaignStat[] = Array.from(campaignMap.values())
    .map((c) => ({
      ...c,
      dropped: Math.max(0, c.started - c.passed - c.rejected),
      passRate: pct(c.passed, c.started),
    }))
    .sort((a, b) => b.entered - a.entered);

  // Daily sorted asc
  const daily = Array.from(dailyMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  // Recent 25 events newest first
  const recent = [...filtered].reverse().slice(0, 25);

  const scopedRejectedCount =
    programFilter === "all" ? rejectedSessions.size : totalsRejected;
  const scopedTriedAnother =
    programFilter === "all"
      ? rejectedSessionsTriedAnother.size
      : totalsCrossClicks;

  return {
    storageMode: options.storageMode,
    totalEvents: filtered.length,
    range,
    programFilter,
    totals: {
      entered: totalsEntered,
      started: totalsStarted,
      passed: totalsPassed,
      applied: totalsApplied,
      rejected: totalsRejected,
      dropped: totalDropped,
      crossSellClicks: totalsCrossClicks,
      crossSellConverted: totalsCrossConverted,
      rejectedSessions: scopedRejectedCount,
      rejectedSessionsTriedAnother: scopedTriedAnother,
      crossSellRate: pct(scopedTriedAnother, scopedRejectedCount),
      startRate: pct(totalsStarted, totalsEntered),
      passRate: pct(totalsPassed, totalsStarted),
      rejectRate: pct(totalsRejected, totalsStarted),
      dropRate: pct(totalDropped, totalsStarted),
      applyRate: pct(totalsApplied, totalsPassed),
    },
    byProgram,
    rejectionReasons,
    crossSellFlows,
    campaigns,
    daily,
    recent,
  };
}
