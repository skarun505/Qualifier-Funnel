import type { Program } from "@/lib/types";
import { yesNo } from "@/lib/yesNo";

export const kotak: Program = {
  slug: "kotak",
  bank: "Kotak Mahindra Bank",
  name: "SKY Premium Bankers Program",
  source: "meta_kotak",
  targetUrl: "https://kotakskypbp.manipalbfsi.com/",
  role: "Premium Relationship Manager (Deputy Manager)",
  ctc: "₹4.50 LPA + performance pay",
  fee: "₹1,00,000 + GST (non-residential)",
  duration: "30 days training + 15 days internship",
  location: "Mumbai and Thane",
  stages: [
    {
      title: "Campus training",
      length: "30 days",
      detail: "MABFSI Mumbai",
    },
    {
      title: "Internship",
      length: "15 days",
      detail: "Kotak Thane office",
    },
  ],
  selection: [
    "Online registration",
    "Online assessment",
    "Panel interview",
    "Enrolment letter",
  ],
  eligibility: [
    "Full-time graduate, 50%+",
    "Below 30 years",
    "Strong English and Hindi",
  ],
  questions: [
    {
      id: "age",
      type: "number",
      label: "Your age in completed years",
      min: 18,
      max: 29,
      failMsg: "This program accepts applicants aged 18 to 29 (below 30 years).",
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
      "language",
      "Can you hold a business conversation in both English and Hindi?",
      "This program requires strong business conversation skills in both English and Hindi."
    ),
    yesNo(
      "stay",
      "Can you attend in Mumbai and Thane, arranging your own stay?",
      "This program is non-residential and requires attending in Mumbai and Thane while arranging your own stay."
    ),
    yesNo(
      "role",
      "Are you ready for a customer relationship role?",
      "This program requires readiness for a customer relationship role."
    ),
    yesNo(
      "fee",
      "Can you pay ₹1,00,000 + GST?",
      "You must be able to pay the program fee of ₹1,00,000 + GST."
    ),
  ],
};
