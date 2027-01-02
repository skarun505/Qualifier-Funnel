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
  fee: "₹75,000 + GST",
  feeNote:
    "Total ₹88,500 inclusive of 18% GST (includes ₹10,000 non-refundable registration fee to block the seat). Education loan options available for eligible candidates.",
  totalStipend: "₹1,30,000 + incentives",
  stipendNote: "Earned across 8 months of training & paid internship",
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
      "Can you pay ₹75,000 + GST (own funds or loan)?",
      "You must be able to pay the program fee of ₹75,000 + GST via own funds or a loan."
    ),
  ],
};
