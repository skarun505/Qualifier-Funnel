import { NextResponse } from "next/server";
import { z } from "zod";
import { programs } from "@/programs";
import { recordEvent } from "@/lib/analyticsStore";

const validSlugs = new Set(programs.map((p) => p.slug));

const EventBody = z.object({
  sessionId: z.string().min(1).max(64),
  type: z.enum(["page_view", "quiz_start", "cross_sell_click", "apply_click"]),
  program: z.string().max(32),
  fromProgram: z.string().max(32).optional(),
  campaign: z.string().max(120).optional(),
  source: z.string().max(80).optional(),
});

export async function POST(req: Request) {
  const parsed = EventBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const { sessionId, type, program, fromProgram, campaign, source } = parsed.data;
  if (!validSlugs.has(program as never)) {
    return NextResponse.json({ error: "Unknown program" }, { status: 404 });
  }

  await recordEvent({
    sessionId,
    type,
    program,
    ...(fromProgram && validSlugs.has(fromProgram as never)
      ? { fromProgram }
      : {}),
    ...(campaign ? { campaign } : {}),
    ...(source ? { source } : {}),
  });

  return NextResponse.json({ ok: true });
}
