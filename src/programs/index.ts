import type { Program, PublicQuestion } from "@/lib/types";
import { abyb } from "./abyb";
import { bandhan } from "./bandhan";
import { tata } from "./tata";
import { kotak } from "./kotak";
import { hdfc } from "./hdfc";

export const programs: Program[] = [abyb, bandhan, tata, kotak, hdfc];

export function getProgram(slug: string): Program | undefined {
  return programs.find((p) => p.slug === slug);
}

export function toPublicQuestions(program: Program): PublicQuestion[] {
  return program.questions.map((q) => {
    if (q.type === "number") {
      return { id: q.id, type: "number", label: q.label };
    }
    return {
      id: q.id,
      type: "choice",
      label: q.label,
      options: q.options.map((o) => ({ value: o.value, label: o.label })),
    };
  });
}
