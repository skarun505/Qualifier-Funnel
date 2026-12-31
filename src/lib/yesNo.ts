import type { Question } from "./types";

export const yesNo = (
  id: string,
  label: string,
  failMsg: string,
  passOn: "yes" | "no" = "yes"
): Question => ({
  id,
  type: "choice",
  label,
  failMsg,
  options: [
    { value: "yes", label: "Yes", pass: passOn === "yes" },
    { value: "no", label: "No", pass: passOn === "no" },
  ],
});
