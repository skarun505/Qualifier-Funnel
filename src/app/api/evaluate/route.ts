import { NextResponse } from "next/server";
import { z } from "zod";
import { programs } from "@/programs";
import { evaluate, evaluateQuestion } from "@/lib/evaluate";
import { buildRedirect } from "@/lib/redirect";
import { recordEvent } from "@/lib/analyticsStore";

const Body = z.object({
  program: z.string(),
  answers: z.record(z.string(), z.string().max(40)),
  questionId: z.string().max(40).optional(),
  sessionId: z.string().max(64).optional(),
  utm: z.record(z.string(), z.string().max(500)).default({}),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const { program, answers, questionId, sessionId, utm } = parsed.data;
  const p = programs.find((x) => x.slug === program);
  if (!p) {
    return NextResponse.json({ error: "Unknown program" }, { status: 404 });
  }

  const hook = process.env.SHEET_WEBHOOK_URL;
  const sid = sessionId && sessionId.trim() ? sessionId.trim() : "server";

  if (questionId) {
    const stepResult = evaluateQuestion(p, questionId, answers[questionId]);
    if (!stepResult.eligible) {
      await recordEvent({
        sessionId: sid,
        type: "quiz_fail",
        program,
        questionId,
        reason: stepResult.reasons[0],
        ...(utm.utm_campaign ? { campaign: utm.utm_campaign } : {}),
        ...(utm.utm_source ? { source: utm.utm_source } : {}),
      });
      if (hook) {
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
    }
    return NextResponse.json({
      ...stepResult,
      failedQuestionId: stepResult.eligible ? null : questionId,
      redirectUrl: null,
    });
  }

  const result = evaluate(p, answers);
  const firstFailedQ = result.eligible
    ? null
    : p.questions.find(
        (q) => !evaluateQuestion(p, q.id, answers[q.id]).eligible
      ) ?? null;

  if (result.eligible) {
    await recordEvent({
      sessionId: sid,
      type: "quiz_pass",
      program,
      ...(utm.utm_campaign ? { campaign: utm.utm_campaign } : {}),
      ...(utm.utm_source ? { source: utm.utm_source } : {}),
    });
  } else {
    await recordEvent({
      sessionId: sid,
      type: "quiz_fail",
      program,
      ...(firstFailedQ ? { questionId: firstFailedQ.id } : {}),
      reason: result.reasons[0],
      ...(utm.utm_campaign ? { campaign: utm.utm_campaign } : {}),
      ...(utm.utm_source ? { source: utm.utm_source } : {}),
    });
  }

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
    failedQuestionId: firstFailedQ?.id ?? null,
    redirectUrl: result.eligible ? buildRedirect(p.targetUrl, p.source, utm) : null,
  });
}
