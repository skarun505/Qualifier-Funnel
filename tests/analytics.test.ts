import { describe, it, expect } from "vitest";
import { buildAnalyticsSummary } from "@/lib/analyticsAggregate";
import type { AnalyticsEvent } from "@/lib/analyticsTypes";

const NOW = new Date("2027-01-01T12:00:00Z").getTime();
const iso = (offsetMs: number) => new Date(NOW + offsetMs).toISOString();

describe("buildAnalyticsSummary", () => {
  const sampleEvents: AnalyticsEvent[] = [
    // Session 1: enters abyb, starts, passes, clicks apply
    { id: "1", sessionId: "s1", type: "page_view", program: "abyb", campaign: "c1", at: iso(-3600_000) },
    { id: "2", sessionId: "s1", type: "quiz_start", program: "abyb", campaign: "c1", at: iso(-3500_000) },
    { id: "3", sessionId: "s1", type: "quiz_pass", program: "abyb", campaign: "c1", at: iso(-3400_000) },
    { id: "4", sessionId: "s1", type: "apply_click", program: "abyb", campaign: "c1", at: iso(-3300_000) },

    // Session 2: enters abyb, starts, rejected on fee, cross-sells to hdfc, starts & passes hdfc
    { id: "5", sessionId: "s2", type: "page_view", program: "abyb", campaign: "c1", at: iso(-3200_000) },
    { id: "6", sessionId: "s2", type: "quiz_start", program: "abyb", campaign: "c1", at: iso(-3100_000) },
    { id: "7", sessionId: "s2", type: "quiz_fail", program: "abyb", questionId: "fee", reason: "Fee too high", campaign: "c1", at: iso(-3000_000) },
    { id: "8", sessionId: "s2", type: "cross_sell_click", program: "hdfc", fromProgram: "abyb", campaign: "c1", at: iso(-2900_000) },
    { id: "9", sessionId: "s2", type: "quiz_start", program: "hdfc", campaign: "c1", at: iso(-2800_000) },
    { id: "10", sessionId: "s2", type: "quiz_pass", program: "hdfc", campaign: "c1", at: iso(-2700_000) },

    // Session 3: enters bandhan, starts quiz, abandons (lost/dropped)
    { id: "11", sessionId: "s3", type: "page_view", program: "bandhan", campaign: "c2", at: iso(-2600_000) },
    { id: "12", sessionId: "s3", type: "quiz_start", program: "bandhan", campaign: "c2", at: iso(-2500_000) },

    // Old event outside 7d window
    { id: "13", sessionId: "s_old", type: "page_view", program: "tata", campaign: "old", at: iso(-20 * 86_400_000) },
  ];

  it("computes entered, started, passed, applied, rejected, dropped, and cross-sell metrics accurately", () => {
    const summary = buildAnalyticsSummary(sampleEvents, {
      range: "7d",
      program: "all",
      storageMode: "file",
      nowMs: NOW,
    });

    expect(summary.totals.entered).toBe(3);
    expect(summary.totals.started).toBe(4);
    expect(summary.totals.passed).toBe(2);
    expect(summary.totals.applied).toBe(1);
    expect(summary.totals.rejected).toBe(1);
    expect(summary.totals.dropped).toBe(1);
    expect(summary.totals.crossSellClicks).toBe(1);
    expect(summary.totals.crossSellConverted).toBe(1);
    expect(summary.totals.rejectedSessions).toBe(1);
    expect(summary.totals.rejectedSessionsTriedAnother).toBe(1);
    expect(summary.totals.crossSellRate).toBe(100);

    expect(summary.crossSellFlows).toHaveLength(1);
    expect(summary.crossSellFlows[0]).toMatchObject({
      fromProgram: "abyb",
      toProgram: "hdfc",
      clicks: 1,
      started: 1,
      passed: 1,
      conversionRate: 100,
    });

    expect(summary.rejectionReasons).toHaveLength(1);
    expect(summary.rejectionReasons[0]).toMatchObject({
      program: "abyb",
      questionId: "fee",
      count: 1,
      share: 100,
    });
  });

  it("filters correctly by program while preserving comparison rows in byProgram", () => {
    const summary = buildAnalyticsSummary(sampleEvents, {
      range: "7d",
      program: "bandhan",
      storageMode: "file",
      nowMs: NOW,
    });

    expect(summary.totals.entered).toBe(1);
    expect(summary.totals.started).toBe(1);
    expect(summary.totals.dropped).toBe(1);
    expect(summary.totals.passed).toBe(0);
    expect(summary.totals.rejected).toBe(0);

    const abybRow = summary.byProgram.find((p) => p.slug === "abyb");
    expect(abybRow?.entered).toBe(2);
    expect(abybRow?.passed).toBe(1);
    expect(abybRow?.rejected).toBe(1);
  });
});
