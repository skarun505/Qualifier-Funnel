import type { Program } from "@/lib/types";
import { yesNo } from "@/lib/yesNo";

export const hdfc: Program = {
  slug: "hdfc",
  bank: "HDFC Life",
  name: "Smart Achievers Program",
  source: "meta_hdfc",
  targetUrl: "https://hdfclife.manipalbfsi.com/hdfc-lsap/",
  role: "Corporate Agency Manager / Financial Planning Manager / BDM",
  ctc: "₹4.00 LPA + incentives",
  fee: "₹1,16,820 (incl. GST)",
  feeNote:
    "Includes 1-month campus residential accommodation, boarding, training material, and certification. Zero Net Cost: earn back ₹1,30,000 in total stipends during your 8-month training, fully recovering your program investment before full-time placement.",
  totalStipend: "₹1,30,000 + incentives",
  stipendNote:
    "Zero Net Cost: earn back ₹1,30,000 in 8 months, fully recovering your fee before placement",
  duration: "8 months",
  location: "Bengaluru campus, then PAN India",
  stages: [
    {
      title: "Campus training",
      length: "1 month",
      detail: "₹5,000/month stipend",
    },
    {
      title: "On-the-job training",
      length: "1 month",
      detail: "₹5,000/month stipend",
    },
    {
      title: "Paid internship",
      length: "6 months",
      detail: "₹20,000/month + incentives",
    },
  ],
  selection: [
    "Register",
    "Online aptitude test (Verbal, Logical, and Numerical Reasoning)",
    "Personal interview",
    "Provisional offer letter",
  ],
  eligibility: [
    "Graduate from any stream (final year allowed)",
    "Age 21 to 30",
    "Strong English comprehension and flair for sales",
    "No immediate relative working at HDFC Life",
  ],
  questions: [
    {
      id: "age",
      type: "number",
      label: "Your age in completed years",
      min: 21,
      max: 30,
      failMsg: "This program accepts applicants aged 21 to 30.",
    },
    yesNo(
      "degree",
      "Are you a graduate from any stream, or in your final year?",
      "This program requires a graduation degree from any stream (or final-year status)."
    ),
    yesNo(
      "relative",
      "Do you have an immediate relative working at HDFC Life?",
      "Applicants with an immediate relative working at HDFC Life are not eligible for this program.",
      "no"
    ),
    yesNo(
      "campus",
      "Can you attend 1 month of residential training in Bengaluru?",
      "This program requires attending 1 month of residential training at the Bengaluru campus."
    ),
    yesNo(
      "relocate",
      "Are you open to a posting anywhere in India?",
      "This program requires openness to a posting anywhere in India."
    ),
    yesNo(
      "role",
      "Are you ready for an insurance sales role with targets?",
      "This program requires readiness for an insurance sales role with targets."
    ),
    yesNo(
      "fee",
      "Can you pay ₹1,16,820 inclusive of GST (own funds or loan)?",
      "You must be able to pay the program fee of ₹1,16,820 (inclusive of GST) via own funds or a loan."
    ),
  ],
};
