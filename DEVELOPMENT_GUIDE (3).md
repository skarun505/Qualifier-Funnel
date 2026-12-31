# DEVELOPMENT_GUIDE.md: Program Pre-Qualifier Funnel

## 0. Instructions for the agent
Build this project exactly as specified. Work phase by phase (section 11), run `npm run build` after each phase, and fix errors before moving on.
- Do not invent program facts. Use only the data in section 5.
- Do not copy bank logos or images from the source sites. Use text names unless files exist in `/public/logos`.
- Collect no name, phone, email or other personal data. The bank landing page does that.
- Anything in section 12 stays as written until the owner confirms it.

## 1. Goal
Filter junk Meta leads before they reach the official registration form.

`Meta ad → /[program] (learn) → /[program]/check (questions) → pass: official landing page with source | fail: polite exit`

Note: the official pages stay publicly reachable, so this filters only traffic sent through this site.

## 2. Stack
- Next.js (latest stable, App Router), TypeScript strict, Tailwind CSS
- `zod` for API validation, `vitest` for tests
- No database. Optional Google Sheets logging through an Apps Script webhook
- Deploy on Vercel

```bash
npx create-next-app@latest prequalifier --ts --tailwind --app --src-dir --eslint
cd prequalifier && npm i zod && npm i -D vitest
```

## 3. Structure
```
src/
  app/
    layout.tsx              # fonts, Meta Pixel
    page.tsx                # list of programs
    not-found.tsx
    privacy/page.tsx
    [program]/page.tsx      # program info
    [program]/check/page.tsx
    api/evaluate/route.ts
  components/
    ProgramHero.tsx  FactSheet.tsx  Timeline.tsx  Money.tsx
    EligibilityList.tsx  StickyCta.tsx  Quiz.tsx  Result.tsx  Pixel.tsx
  lib/
    types.ts  evaluate.ts  redirect.ts  track.ts
  programs/
    index.ts  abyb.ts  bandhan.ts  tata.ts  kotak.ts   # server only
tests/evaluate.test.ts
```

## 4. Core code

### `src/lib/types.ts`
```ts
export type Question =
  | { id: string; type: "number"; label: string; min: number; max: number; failMsg: string }
  | { id: string; type: "choice"; label: string; options: { value: string; label: string; pass: boolean }[]; failMsg: string };

export interface Program {
  slug: "abyb" | "bandhan" | "tata" | "kotak";
  bank: string;
  name: string;
  source: string;          // meta_abyb etc.
  targetUrl: string;
  role: string;
  ctc: string;
  fee: string;
  feeNote?: string;
  duration: string;
  location: string;
  stages: { title: string; length: string; detail: string }[];
  selection: string[];
  eligibility: string[];
  questions: Question[];
}
export type PublicQuestion =
  | { id: string; type: "number"; label: string }
  | { id: string; type: "choice"; label: string; options: { value: string; label: string }[] };
```
Strip `pass`, `min`, `max` and `failMsg` on the server before passing questions to `Quiz` as `PublicQuestion[]`.

### `src/lib/evaluate.ts`
```ts
import type { Program } from "./types";

export function evaluate(p: Program, answers: Record<string, string>) {
  const reasons: string[] = [];
  for (const q of p.questions) {
    const a = answers[q.id];
    const ok = q.type === "number"
      ? !!a && Number.isInteger(Number(a)) && Number(a) >= q.min && Number(a) <= q.max
      : q.options.some(o => o.value === a && o.pass);
    if (!ok) reasons.push(q.failMsg);
  }
  return { eligible: reasons.length === 0, reasons };
}
```

### `src/lib/redirect.ts`
```ts
const FORWARD = ["utm_campaign", "utm_content", "utm_term", "fbclid"];

export function buildRedirect(target: string, source: string, incoming: Record<string, string>) {
  const url = new URL(target);
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", "paid_social");
  for (const k of FORWARD) if (incoming[k]) url.searchParams.set(k, incoming[k]);
  return url.toString();
}
```

### `src/app/api/evaluate/route.ts`
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { programs } from "@/programs";
import { evaluate } from "@/lib/evaluate";
import { buildRedirect } from "@/lib/redirect";

const Body = z.object({
  program: z.string(),
  answers: z.record(z.string(), z.string().max(40)),
  utm: z.record(z.string(), z.string().max(500)).default({}),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { program, answers, utm } = parsed.data;
  const p = programs.find(x => x.slug === program);
  if (!p) return NextResponse.json({ error: "Unknown program" }, { status: 404 });

  const result = evaluate(p, answers);
  const hook = process.env.SHEET_WEBHOOK_URL;
  if (hook) {
    await fetch(hook, {
      method: "POST",
      body: JSON.stringify({ at: new Date().toISOString(), program, eligible: result.eligible,
        reasons: result.reasons, campaign: utm.utm_campaign ?? "" }),
      signal: AbortSignal.timeout(2000),
    }).catch(() => {});
  }
  return NextResponse.json({
    ...result,
    redirectUrl: result.eligible ? buildRedirect(p.targetUrl, p.source, utm) : null,
  });
}
```

## 5. Program data
Each file in `src/programs` exports a `Program`. `index.ts` exports `programs: Program[]`.

Shared helper:
```ts
const yesNo = (id: string, label: string, failMsg: string, passOn: "yes" | "no" = "yes"): Question => ({
  id, type: "choice", label, failMsg,
  options: [
    { value: "yes", label: "Yes", pass: passOn === "yes" },
    { value: "no", label: "No", pass: passOn === "no" },
  ],
});
```
Put it in `lib/yesNo.ts`. Every `age` question is type `number`: "Your age in completed years".

### abyb
- bank: Axis Bank. name: Young Bankers Program. source: `meta_abyb`
- targetUrl: `https://axisybp.manipalbfsi.com/abyb`
- role: Assistant Manager (sales). ctc: ₹4.42 LPA (includes variable pay and benefits)
- fee: ₹2,45,763 + GST. duration: 12 months. location: Bengaluru campus, then PAN India
- stages: Campus training, 4 months, ₹5,000/month stipend; Internship, 3 months, at a branch or office; On-the-job training, 5 months, salary begins
- selection: Register and pay application fee; Online written test; AI video assessment; Admission letter
- eligibility: Graduate with 50%+ (final year awaiting results allowed); age 30 or below; CIBIL 700+ or no score; no uncleared arrears

| id | question | pass |
|---|---|---|
| age | Age | 18–30 |
| degree | Are you a graduate, or in final year awaiting results? (10+2+3) | yes |
| marks | Is your graduation aggregate 50% or above? | yes |
| arrears | Do you have uncleared arrears? | no |
| cibil | CIBIL score: `700+` / `No score` / `Below 700` | first two |
| relative | Do you have a relative working at Axis Bank? | no |
| fee | Can you pay ₹2,45,763 + GST (own funds or loan)? | yes |
| role | Are you ready for a sales role, posted anywhere in India? | yes |

### bandhan
- bank: Bandhan Bank. name: Aspiring Bank Champions Programme. source: `meta_bandhan`
- targetUrl: `https://bandhanbank.manipalbfsi.com/`
- role: Assistant Manager. ctc: ₹4.00 LPA + variable
- fee: ₹2,00,000 + GST. feeNote: "Reimbursed by the bank: 50% after 1 year and 50% after 2 years of service. Clawback terms apply."
- duration: 6 months. location: PAN India
- stages: Campus training, 3 months, ₹5,000/month; On-the-job training, 3 months, ₹15,000/month
- selection: Register; Assessment; Virtual interview; Provisional offer letter
- eligibility: Full-time graduate; 50%+; age 21–28

| id | question | pass |
|---|---|---|
| age | Age | 21–28 |
| degree | Have you completed a full-time degree? | yes |
| marks | Did you score 50% or above in graduation? | yes |
| fee | Can you pay ₹2,00,000 + GST upfront (own funds or loan)? | yes |
| campus | Can you attend 3 months of in-campus training? | yes |
| role | Are you comfortable with branch banking and sales targets? | yes |
| relocate | Can you work at a location outside your hometown? | yes |

### tata
- bank: TATA AIG. name: Young Achievers Program. source: `meta_tata`
- targetUrl: `https://tataaig.manipalbfsi.com/tata-aig-yap/`
- role: Channel Sales Manager (Banca). ctc: ₹3.50 LPA + incentives
- fee: ₹99,000 + GST. feeNote: "Refunded in tranches: 50% of the fee after year 1, then 50% of the remaining fee after year 2."
- duration: 2 months. location: Bengaluru campus, then PAN India
- stages: Campus training, 1 month, ₹5,000 stipend; On-the-job training, 1 month, ₹16,000 stipend
- selection: Apply; Assessment; Manipal interview; TATA AIG interview
- eligibility: Full-time graduate; age 28 or below; no immediate relative at TATA AIG

| id | question | pass |
|---|---|---|
| age | Age | 18–28 |
| degree | Have you completed a full-time degree? | yes |
| relative | Is an immediate relative of yours a TATA AIG employee? | no |
| fee | Can you pay ₹99,000 + GST (two instalments or loan)? | yes |
| campus | Can you attend 1 month of training in Bengaluru? | yes |
| role | Are you ready for a frontline insurance sales role with targets? | yes |
| relocate | Are you open to a posting anywhere in India? | yes |

### kotak
- bank: Kotak Mahindra Bank. name: SKY Premium Bankers Program. source: `meta_kotak`
- targetUrl: `https://kotakskypbp.manipalbfsi.com/`
- role: Premium Relationship Manager (Deputy Manager). ctc: ₹4.50 LPA + performance pay
- fee: ₹1,00,000 + GST (non-residential). duration: 30 days training + 15 days internship. location: Mumbai and Thane
- stages: Campus training, 30 days, MABFSI Mumbai; Internship, 15 days, Kotak Thane office
- selection: Online registration; Online assessment; Panel interview; Enrolment letter
- eligibility: Full-time graduate, 50%+; below 30 years; strong English and Hindi

| id | question | pass |
|---|---|---|
| age | Age | 18–29 |
| degree | Have you completed a full-time degree? | yes |
| marks | Did you score 50% or above in graduation? | yes |
| language | Can you hold a business conversation in both English and Hindi? | yes |
| fee | Can you pay ₹1,00,000 + GST? | yes |
| stay | Can you attend in Mumbai and Thane, arranging your own stay? | yes |
| role | Are you ready for a customer relationship role? | yes |

Every question needs a plain `failMsg` naming the rule, for example "This program accepts applicants aged 21 to 28."

## 6. Page behaviour

**`/`**: program names, role, CTC, fee, link to each.

**`/[program]`** (static, `generateStaticParams`, `params` is async). Order:
1. Headline with role and bank; CTC and fee side by side, equal size
2. Fact sheet: duration, location, role
3. Timeline of stages with stipends
4. Money: fee, refund terms, stipends
5. Selection steps
6. Eligibility
7. Disclosure: "Fees are paid to Manipal Academy of BFSI for training. They are not paid to the bank. Applying does not guarantee selection."
8. Button: "Check my eligibility" (repeat as sticky bar on mobile). Preserve the query string.

**`/[program]/check`**
- One question per screen, "3 of 8" progress, Back button, large tap targets
- Store answers in React state only
- After the last answer, POST to `/api/evaluate`; disable the button while pending; show retry on error
- Pass: "You meet the basic criteria" and "Continue to application" linking to `redirectUrl` (same tab)
- Fail: list `reasons`, link to the other programs. No redirect link

**UTM capture:** on first load, save URL params to `sessionStorage` inside try/catch; read them at submit.

## 7. Design
- Mobile first (ad traffic), 360px upwards
- Colors: paper `#FFFFFF`, ink `#14213D`, rule `#D9DEE8`, pass `#0F7B4F`, stop `#B3261E`
- One accent per bank as a CSS variable: abyb `#97144D`, bandhan `#C2410C`, tata `#1D4E89`, kotak `#B91C1C`
- Font: `IBM Plex Sans` through `next/font`
- Signature element: the training timeline, with stipend and duration on each stage
- Left aligned, thin rules over card grids, no decorative animation, visible focus states

## 8. Tracking
- Meta Pixel: `PageView`, `ViewContent` (info page), custom `QuizStart`, `QuizPass`, `QuizFail`
- Send only the program slug. Never send answers, age or CIBIL to the pixel
- In Events Manager, create a custom conversion on `QuizPass`
- Skip the pixel when the env variable is empty

## 9. Environment and compliance
```
NEXT_PUBLIC_META_PIXEL_ID=
SHEET_WEBHOOK_URL=
```
- Footer: privacy link and "Operated for Manipal Academy of BFSI"
- Set `robots: { index: false }` in layout metadata

## 10. Tests
In `tests/evaluate.test.ts` (set the `@` alias in `vitest.config.ts`):
- For each program, an all-pass answer set returns eligible
- Age boundaries: abyb 30/31, bandhan 20/21/28/29, tata 28/29, kotak 29/30
- A missing answer fails
- `buildRedirect` sets `utm_source` and keeps `utm_campaign`

## 11. Build phases
1. Scaffold, types, program data
2. Evaluate logic, API, tests
3. Info pages
4. Quiz and result
5. Tracking and logging
6. `npm run build`, push to GitHub, import in Vercel, add env variables, deploy

**Before running ads:** submit one test lead per program and confirm LeadSquared shows the right `meta_` source. If it does not, the landing page form needs a change to read `utm_source`.

## 12. Open items for the owner
1. TATA refund: source banner says 100%, the stated tranches add up to 75%.
2. Kotak: page text mentions NRI Banking Premium RM; the form lists "Relationship Manager – LAP" and "Portfolio Manager – HAU".
3. Axis: the FAQ instalments (₹1,48,430 + ₹1,31,570) total ₹2,80,000, which does not match ₹2,45,763 + 18% GST (about ₹2,90,000).
4. Final-year candidates: only the Axis page says they can apply.
5. Confirm `meta_kotak` (versus "KTKOps").
6. Confirm the intent questions (fee, relocation, role) should hard-reject.
7. Get brand and compliance approval before publishing bank names.
