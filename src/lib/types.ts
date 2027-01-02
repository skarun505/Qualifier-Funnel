export type Question =
  | {
      id: string;
      type: "number";
      label: string;
      min: number;
      max: number;
      failMsg: string;
    }
  | {
      id: string;
      type: "choice";
      label: string;
      options: { value: string; label: string; pass: boolean }[];
      failMsg: string;
    };

export interface Program {
  slug: "abyb" | "bandhan" | "tata" | "kotak" | "hdfc";
  bank: string;
  name: string;
  source: string; // meta_abyb etc.
  targetUrl: string;
  role: string;
  ctc: string;
  fee: string;
  feeNote?: string;
  totalStipend?: string;
  stipendNote?: string;
  duration: string;
  location: string;
  stages: { title: string; length: string; detail: string }[];
  selection: string[];
  eligibility: string[];
  questions: Question[];
}

export type PublicQuestion =
  | { id: string; type: "number"; label: string }
  | {
      id: string;
      type: "choice";
      label: string;
      options: { value: string; label: string }[];
    };
