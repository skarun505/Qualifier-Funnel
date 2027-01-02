"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicQuestion } from "@/lib/types";
import { captureUtm, readUtm } from "@/lib/utm";
import { trackEvent } from "@/lib/track";
import { getSessionId, logFunnelEvent } from "@/lib/analyticsClient";
import { Result } from "./Result";

interface OtherProgram {
  slug: string;
  bank: string;
  name: string;
  role: string;
  ctc: string;
  fee: string;
  duration: string;
}

interface EvaluateResponse {
  eligible: boolean;
  reasons: string[];
  failedQuestionId?: string | null;
  redirectUrl: string | null;
}

export function Quiz({
  slug,
  bank,
  programName,
  questions,
  otherPrograms,
}: {
  slug: string;
  bank: string;
  programName: string;
  questions: PublicQuestion[];
  otherPrograms: OtherProgram[];
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluateResponse | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    captureUtm();
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent("QuizStart", slug);
      logFunnelEvent("quiz_start", slug);
    }
  }, [slug]);

  const current = questions[index];
  const total = questions.length;
  const numberDraft = current?.type === "number" ? (answers[current.id] ?? "") : "";

  async function submitAnswers(
    finalAnswers: Record<string, string>,
    questionId?: string
  ) {
    setSubmitting(true);
    setError(null);
    try {
      const utm = readUtm();
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program: slug,
          answers: finalAnswers,
          sessionId: getSessionId(),
          ...(questionId ? { questionId } : {}),
          utm,
        }),
      });
      if (!res.ok) {
        throw new Error("Could not check eligibility right now.");
      }
      const data = (await res.json()) as EvaluateResponse;
      if (!data.eligible) {
        setResult(data);
        trackEvent("QuizFail", slug);
        return;
      }
      if (questionId) {
        setIndex((i) => i + 1);
        return;
      }
      setResult(data);
      trackEvent("QuizPass", slug);
    } catch {
      setError("Something went wrong while checking your answers. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function advanceWith(value: string) {
    if (!current || submitting) return;
    const nextAnswers = { ...answers, [current.id]: value };
    setAnswers(nextAnswers);
    setError(null);

    if (index + 1 < total) {
      void submitAnswers(nextAnswers, current.id);
    } else {
      void submitAnswers(nextAnswers);
    }
  }

  function handleNumberSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = numberDraft.trim();
    if (!trimmed || !/^\d+$/.test(trimmed)) {
      setError("Please enter your age as a whole number.");
      return;
    }
    advanceWith(trimmed);
  }

  function handleBack() {
    if (submitting || index === 0) return;
    setError(null);
    setIndex(index - 1);
  }

  if (result) {
    return (
      <Result
        program={slug}
        eligible={result.eligible}
        reasons={result.reasons}
        failedQuestionId={result.failedQuestionId ?? null}
        redirectUrl={result.redirectUrl}
        otherPrograms={otherPrograms}
      />
    );
  }

  const progressPct = Math.round(((index + 1) / total) * 100);

  return (
    <section className="py-8">
      <div className="mb-6">
        <p
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--accent)" }}
        >
          {bank} &middot; {programName}
        </p>
        <div className="mt-3 flex items-center justify-between text-xs font-medium text-ink/65">
          <span>
            {index + 1} of {total}
          </span>
          {index > 0 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={submitting}
              className="underline underline-offset-4 hover:text-ink disabled:opacity-50"
            >
              Back
            </button>
          ) : null}
        </div>
        <div className="mt-2 h-1 w-full bg-rule">
          <div
            className="h-1"
            style={{
              width: `${progressPct}%`,
              backgroundColor: "var(--accent)",
            }}
          />
        </div>
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-snug">
        {current.label}
      </h1>

      {current.type === "number" ? (
        <form onSubmit={handleNumberSubmit} className="mt-6 space-y-4">
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={100}
            value={numberDraft}
            onChange={(e) => {
              const val = e.target.value;
              setAnswers((prev) => ({ ...prev, [current.id]: val }));
              if (error) setError(null);
            }}
            placeholder="e.g. 24"
            disabled={submitting}
            className="w-full border border-rule px-4 py-4 text-lg font-medium text-ink bg-paper rounded-sm focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full text-white font-semibold text-base py-4 px-6 rounded-sm disabled:opacity-60"
            style={{ backgroundColor: "var(--accent)" }}
          >
            {submitting
              ? "Checking..."
              : index + 1 === total
                ? "Check eligibility"
                : "Next"}
          </button>
        </form>
      ) : (
        <div className="mt-6 space-y-3">
          {current.options.map((opt) => {
            const selected = answers[current.id] === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={submitting}
                onClick={() => advanceWith(opt.value)}
                className="w-full text-left border px-5 py-4 text-base sm:text-lg font-medium text-ink rounded-sm hover:bg-ink/[0.03] disabled:opacity-60"
                style={{
                  borderColor: selected ? "var(--accent)" : "var(--rule)",
                }}
              >
                {opt.label}
              </button>
            );
          })}
          {submitting ? (
            <p className="text-sm text-ink/70 pt-2">Checking your answers...</p>
          ) : null}
        </div>
      )}

      {error ? (
        <div
          role="alert"
          className="mt-5 border-l-2 pl-4 py-1 text-sm text-stop"
          style={{ borderColor: "var(--stop)" }}
        >
          <p>{error}</p>
          {answers[current.id] ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                void submitAnswers(
                  answers,
                  index + 1 < total ? current.id : undefined
                )
              }
              className="mt-2 font-semibold underline underline-offset-4 text-ink disabled:opacity-50"
            >
              Retry
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
