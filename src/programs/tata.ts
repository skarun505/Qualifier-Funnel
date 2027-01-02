import type { Program } from "@/lib/types";
import { yesNo } from "@/lib/yesNo";

export const tata: Program = {
  slug: "tata",
  bank: "TATA AIG",
  name: "Young Achievers Program",
  source: "meta_tata",
  targetUrl: "https://tataaig.manipalbfsi.com/tata-aig-yap/",
  role: "Channel Sales Manager (Banca)",
  ctc: "₹3.50 LPA + incentives",
  fee: "₹99,000 + GST",
  feeNote:
    "Refunded in tranches: 50% of the fee after year 1, then 50% of the remaining fee after year 2.",
  totalStipend: "₹21,000",
  stipendNote: "Earned during 2 months of training + fee refund in tranches",
  duration: "2 months",
  location: "Bengaluru campus, then PAN India",
  stages: [
    {
      title: "Campus training",
      length: "1 month",
      detail: "₹5,000 stipend",
    },
    {
      title: "On-the-job training",
      length: "1 month",
      detail: "₹16,000 stipend",
    },
  ],
  selection: ["Apply", "Assessment", "Manipal interview", "TATA AIG interview"],
  eligibility: [
    "Full-time graduate",
    "Age 28 or below",
    "No immediate relative at TATA AIG",
  ],
  questions: [
    {
      id: "age",
      type: "number",
      label: "Your age in completed years",
      min: 18,
      max: 28,
      failMsg: "This program accepts applicants aged 18 to 28.",
    },
    yesNo(
      "degree",
      "Have you completed a full-time degree?",
      "This program requires a completed full-time degree."
    ),
    yesNo(
      "relative",
      "Is an immediate relative of yours a TATA AIG employee?",
      "Applicants with an immediate relative employed at TATA AIG are not eligible for this program.",
      "no"
    ),
    yesNo(
      "campus",
      "Can you attend 1 month of training in Bengaluru?",
      "This program requires attending 1 month of training in Bengaluru."
    ),
    yesNo(
      "relocate",
      "Are you open to a posting anywhere in India?",
      "This program requires openness to a posting anywhere in India."
    ),
    yesNo(
      "role",
      "Are you ready for a frontline insurance sales role with targets?",
      "This program requires readiness for a frontline insurance sales role with targets."
    ),
    yesNo(
      "fee",
      "Can you pay ₹99,000 + GST (two instalments or loan)?",
      "You must be able to pay the program fee of ₹99,000 + GST via two instalments or a loan."
    ),
  ],
};
