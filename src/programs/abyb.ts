import type { Program } from "@/lib/types";
import { yesNo } from "@/lib/yesNo";

export const abyb: Program = {
  slug: "abyb",
  bank: "Axis Bank",
  name: "Young Bankers Program",
  source: "meta_abyb",
  targetUrl: "https://axisybp.manipalbfsi.com/abyb",
  role: "Assistant Manager (sales)",
  ctc: "₹4.42 LPA (includes variable pay and benefits)",
  fee: "₹2,45,763 + GST",
  totalStipend: "₹20,000 + OJT salary",
  stipendNote: "₹5,000/month during 4 months campus training, then salary during OJT",
  duration: "12 months",
  location: "Bengaluru campus, then PAN India",
  stages: [
    {
      title: "Campus training",
      length: "4 months",
      detail: "₹5,000/month stipend",
    },
    {
      title: "Internship",
      length: "3 months",
      detail: "At a branch or office",
    },
    {
      title: "On-the-job training",
      length: "5 months",
      detail: "Salary begins",
    },
  ],
  selection: [
    "Register and pay application fee",
    "Online written test",
    "AI video assessment",
    "Admission letter",
  ],
  eligibility: [
    "Graduate with 50%+ (final year awaiting results allowed)",
    "Age 30 or below",
    "CIBIL 700+ or no score",
    "No uncleared arrears",
  ],
  questions: [
    {
      id: "age",
      type: "number",
      label: "Your age in completed years",
      min: 18,
      max: 30,
      failMsg: "This program accepts applicants aged 18 to 30.",
    },
    yesNo(
      "degree",
      "Are you a graduate, or in final year awaiting results? (10+2+3)",
      "This program requires a graduation degree (10+2+3) or final-year status awaiting results."
    ),
    yesNo(
      "marks",
      "Is your graduation aggregate 50% or above?",
      "This program requires a graduation aggregate of 50% or above."
    ),
    yesNo(
      "arrears",
      "Do you have uncleared arrears?",
      "This program does not accept applicants with uncleared arrears.",
      "no"
    ),
    {
      id: "cibil",
      type: "choice",
      label: "What is your CIBIL score?",
      failMsg: "This program requires a CIBIL score of 700+ or no credit score.",
      options: [
        { value: "700_plus", label: "700+", pass: true },
        { value: "no_score", label: "No score", pass: true },
        { value: "below_700", label: "Below 700", pass: false },
      ],
    },
    yesNo(
      "relative",
      "Do you have a relative working at Axis Bank?",
      "Applicants with a relative working at Axis Bank are not eligible for this program.",
      "no"
    ),
    yesNo(
      "role",
      "Are you ready for a sales role, posted anywhere in India?",
      "This program requires readiness for a sales role with posting anywhere in India."
    ),
    yesNo(
      "fee",
      "Can you pay ₹2,45,763 + GST (own funds or loan)?",
      "You must be able to pay the program fee of ₹2,45,763 + GST via own funds or a loan."
    ),
  ],
};
