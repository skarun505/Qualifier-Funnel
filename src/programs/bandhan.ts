import type { Program } from "@/lib/types";
import { yesNo } from "@/lib/yesNo";

export const bandhan: Program = {
  slug: "bandhan",
  bank: "Bandhan Bank",
  name: "Aspiring Bank Champions Programme",
  source: "meta_bandhan",
  targetUrl: "https://bandhanbank.manipalbfsi.com/",
  role: "Assistant Manager",
  ctc: "₹4.00 LPA + variable",
  fee: "₹2,00,000 + GST",
  feeNote:
    "Reimbursed by the bank: 50% after 1 year and 50% after 2 years of service. Clawback terms apply.",
  totalStipend: "₹60,000",
  stipendNote: "Plus 100% fee reimbursement over 2 years (terms apply)",
  duration: "6 months",
  location: "PAN India",
  stages: [
    {
      title: "Campus training",
      length: "3 months",
      detail: "₹5,000/month",
    },
    {
      title: "On-the-job training",
      length: "3 months",
      detail: "₹15,000/month",
    },
  ],
  selection: [
    "Register",
    "Assessment",
    "Virtual interview",
    "Provisional offer letter",
  ],
  eligibility: ["Full-time graduate", "50%+", "Age 21–28"],
  questions: [
    {
      id: "age",
      type: "number",
      label: "Your age in completed years",
      min: 21,
      max: 28,
      failMsg: "This program accepts applicants aged 21 to 28.",
    },
    yesNo(
      "degree",
      "Have you completed a full-time degree?",
      "This program requires a completed full-time degree."
    ),
    yesNo(
      "marks",
      "Did you score 50% or above in graduation?",
      "This program requires a graduation score of 50% or above."
    ),
    yesNo(
      "campus",
      "Can you attend 3 months of in-campus training?",
      "This program requires attending 3 months of in-campus training."
    ),
    yesNo(
      "relocate",
      "Can you work at a location outside your hometown?",
      "This program requires willingness to work at a location outside your hometown."
    ),
    yesNo(
      "role",
      "Are you comfortable with branch banking and sales targets?",
      "This program requires comfort with branch banking and sales targets."
    ),
    yesNo(
      "fee",
      "Can you pay ₹2,00,000 + GST upfront (own funds or loan)?",
      "You must be able to pay the upfront program fee of ₹2,00,000 + GST via own funds or a loan."
    ),
  ],
};
