import { NextResponse } from "next/server";
import { getStorageMode, readEvents } from "@/lib/analyticsStore";
import { buildAnalyticsSummary } from "@/lib/analyticsAggregate";

function isAuthorized(req: Request): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return true; // open when no password configured
  const header = req.headers.get("x-admin-password");
  return header === expected;
}

function toCsv(summary: ReturnType<typeof buildAnalyticsSummary>): string {
  const headers = [
    "Program",
    "Bank",
    "Entered",
    "Started",
    "Passed",
    "Pass Rate %",
    "Apply Clicks",
    "Apply Rate %",
    "Rejected",
    "Dropped (Lost)",
    "Drop Rate %",
    "Cross-Sell Out",
    "Cross-Sell In",
    "Cross-Sell Converted",
  ];
  const rows = summary.byProgram.map((p) => [
    p.name,
    p.bank,
    p.entered,
    p.started,
    p.passed,
    p.passRate,
    p.applied,
    p.applyRate,
    p.rejected,
    p.dropped,
    p.dropRate,
    p.crossSellOut,
    p.crossSellIn,
    p.crossSellConverted,
  ]);
  const esc = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
  return [headers, ...rows].map((r) => r.map(esc).join(",")).join("\n");
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  const range = url.searchParams.get("range") ?? "30d";
  const program = url.searchParams.get("program") ?? "all";
  const format = url.searchParams.get("format");

  const summary = buildAnalyticsSummary(await readEvents(), {
    range,
    program,
    storageMode: getStorageMode(),
  });

  if (format === "csv") {
    return new NextResponse(toCsv(summary), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="qualifier-analytics-${range}.csv"`,
      },
    });
  }

  return NextResponse.json(summary);
}
