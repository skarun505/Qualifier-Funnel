import { NextResponse } from "next/server";
import { z } from "zod";
import { programs } from "@/programs";
import { evaluate, evaluateQuestion } from "@/lib/evaluate";
import { buildRedirect } from "@/lib/redirect";

const Body = z.object({
  program: z.string(),
  answers: z.record(z.string(), z.string().max(40)),
  questionId: z.string().max(40).optional(),
  utm: z.record(z.string(), z.string().max(500)).default({}),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const { program, answers, questionId, utm } = parsed.data;
  const p = programs.find((x) => x.slug === program);
  if (!p) {
    return NextResponse.json({ error: "Unknown program" }, { status: 404 });
  }

  const hook = process.env.SHEET_WEBHOOK_URL;

  if (questionId) {
    const stepResult = evaluateQuestion(p, questionId, answers[questionId]);
    if (!stepResult.eligible && hook) {
      await fetch(hook, {
        method: "POST",
        body: JSON.stringify({
          at: new Date().toISOString(),
          program,
          eligible: false,
          reasons: stepResult.reasons,
          campaign: utm.utm_campaign ?? "",
        }),
        signal: AbortSignal.timeout(2000),
      }).catch(() => {});
    }
    return NextResponse.json({ ...stepResult, redirectUrl: null });
  }

  const result = evaluate(p, answers);
  if (hook) {
    await fetch(hook, {
      method: "POST",
      body: JSON.stringify({
        at: new Date().toISOString(),
        program,
        eligible: result.eligible,
        reasons: result.reasons,
        campaign: utm.utm_campaign ?? "",
      }),
      signal: AbortSignal.timeout(2000),
    }).catch(() => {});
  }
  return NextResponse.json({
    ...result,
    redirectUrl: result.eligible ? buildRedirect(p.targetUrl, p.source, utm) : null,
  });
}
