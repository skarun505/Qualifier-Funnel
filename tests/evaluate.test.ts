import { describe, it, expect } from "vitest";
import { programs } from "@/programs";
import { evaluate, evaluateQuestion } from "@/lib/evaluate";
import { buildRedirect } from "@/lib/redirect";

const passingAnswers: Record<string, Record<string, string>> = {
  abyb: {
    age: "25",
    degree: "yes",
    marks: "yes",
    arrears: "no",
    cibil: "700_plus",
    relative: "no",
    fee: "yes",
    role: "yes",
  },
  bandhan: {
    age: "24",
    degree: "yes",
    marks: "yes",
    fee: "yes",
    campus: "yes",
    role: "yes",
    relocate: "yes",
  },
  tata: {
    age: "24",
    degree: "yes",
    relative: "no",
    fee: "yes",
    campus: "yes",
    role: "yes",
    relocate: "yes",
  },
  kotak: {
    age: "25",
    degree: "yes",
    marks: "yes",
    language: "yes",
    fee: "yes",
    stay: "yes",
    role: "yes",
  },
  hdfc: {
    age: "25",
    degree: "yes",
    relative: "no",
    fee: "yes",
    campus: "yes",
    role: "yes",
    relocate: "yes",
  },
};

function getProgram(slug: string) {
  const p = programs.find((x) => x.slug === slug);
  if (!p) throw new Error(`Missing program ${slug}`);
  return p;
}

describe("evaluate", () => {
  it("returns eligible for an all-pass answer set on every program", () => {
    for (const p of programs) {
      const answers = passingAnswers[p.slug];
      const res = evaluate(p, answers);
      expect(res.eligible, `${p.slug} should be eligible`).toBe(true);
      expect(res.reasons).toEqual([]);
    }
  });

  it("enforces age boundaries for abyb (30 passes, 31 fails)", () => {
    const p = getProgram("abyb");
    expect(evaluate(p, { ...passingAnswers.abyb, age: "30" }).eligible).toBe(true);
    expect(evaluate(p, { ...passingAnswers.abyb, age: "31" }).eligible).toBe(false);
  });

  it("enforces age boundaries for bandhan (20 fails, 21 passes, 28 passes, 29 fails)", () => {
    const p = getProgram("bandhan");
    expect(evaluate(p, { ...passingAnswers.bandhan, age: "20" }).eligible).toBe(false);
    expect(evaluate(p, { ...passingAnswers.bandhan, age: "21" }).eligible).toBe(true);
    expect(evaluate(p, { ...passingAnswers.bandhan, age: "28" }).eligible).toBe(true);
    expect(evaluate(p, { ...passingAnswers.bandhan, age: "29" }).eligible).toBe(false);
  });

  it("enforces age boundaries for tata (28 passes, 29 fails)", () => {
    const p = getProgram("tata");
    expect(evaluate(p, { ...passingAnswers.tata, age: "28" }).eligible).toBe(true);
    expect(evaluate(p, { ...passingAnswers.tata, age: "29" }).eligible).toBe(false);
  });

  it("enforces age boundaries for kotak (29 passes, 30 fails)", () => {
    const p = getProgram("kotak");
    expect(evaluate(p, { ...passingAnswers.kotak, age: "29" }).eligible).toBe(true);
    expect(evaluate(p, { ...passingAnswers.kotak, age: "30" }).eligible).toBe(false);
  });

  it("enforces age boundaries for hdfc (20 fails, 21 passes, 30 passes, 31 fails)", () => {
    const p = getProgram("hdfc");
    expect(evaluate(p, { ...passingAnswers.hdfc, age: "20" }).eligible).toBe(false);
    expect(evaluate(p, { ...passingAnswers.hdfc, age: "21" }).eligible).toBe(true);
    expect(evaluate(p, { ...passingAnswers.hdfc, age: "30" }).eligible).toBe(true);
    expect(evaluate(p, { ...passingAnswers.hdfc, age: "31" }).eligible).toBe(false);
  });

  it("fails when an answer is missing", () => {
    for (const p of programs) {
      const answers = { ...passingAnswers[p.slug] };
      delete answers.fee;
      const res = evaluate(p, answers);
      expect(res.eligible).toBe(false);
      expect(res.reasons.length).toBeGreaterThan(0);
    }
  });
  it("fails immediately for an ineligible single question via evaluateQuestion", () => {
    const abyb = getProgram("abyb");
    const failAge = evaluateQuestion(abyb, "age", "31");
    expect(failAge.eligible).toBe(false);
    expect(failAge.reasons.length).toBe(1);

    const passAge = evaluateQuestion(abyb, "age", "25");
    expect(passAge.eligible).toBe(true);
    expect(passAge.reasons).toEqual([]);

    const failCibil = evaluateQuestion(abyb, "cibil", "below_700");
    expect(failCibil.eligible).toBe(false);
    expect(failCibil.reasons.length).toBe(1);
  });
});

describe("buildRedirect", () => {
  it("sets utm_source and utm_medium and keeps utm_campaign", () => {
    const url = new URL(
      buildRedirect("https://axisybp.manipalbfsi.com/abyb", "meta_abyb", {
        utm_campaign: "spring_2026",
        utm_content: "video_1",
        utm_term: "graduates",
        fbclid: "abc123",
        ignored_param: "should_not_forward",
      })
    );
    expect(url.searchParams.get("utm_source")).toBe("meta_abyb");
    expect(url.searchParams.get("utm_medium")).toBe("paid_social");
    expect(url.searchParams.get("utm_campaign")).toBe("spring_2026");
    expect(url.searchParams.get("utm_content")).toBe("video_1");
    expect(url.searchParams.get("utm_term")).toBe("graduates");
    expect(url.searchParams.get("fbclid")).toBe("abc123");
    expect(url.searchParams.get("ignored_param")).toBeNull();
  });
});
