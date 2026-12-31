import type { Program, Question } from "./types";

function isAnswerValid(q: Question, a: string | undefined) {
  return q.type === "number"
    ? !!a && Number.isInteger(Number(a)) && Number(a) >= q.min && Number(a) <= q.max
    : q.options.some((o) => o.value === a && o.pass);
}

export function evaluateQuestion(
  p: Program,
  questionId: string,
  answer: string | undefined
) {
  const q = p.questions.find((x) => x.id === questionId);
  if (!q) return { eligible: false, reasons: ["Unknown question."] };
  if (!isAnswerValid(q, answer)) {
    return { eligible: false, reasons: [q.failMsg] };
  }
  return { eligible: true, reasons: [] as string[] };
}

export function evaluate(p: Program, answers: Record<string, string>) {
  const reasons: string[] = [];
  for (const q of p.questions) {
    if (!isAnswerValid(q, answers[q.id])) reasons.push(q.failMsg);
  }
  return { eligible: reasons.length === 0, reasons };
}
