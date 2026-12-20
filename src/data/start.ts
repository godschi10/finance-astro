// v0.7.198 (Start here): the ordered path for a first-time reader. ONE source:
// the /start/ page and the home entry card both read START_STEPS, so the
// count ("6 steps") and the titles can never drift between them.
//
// Order grounded in the search demand gathered this session (Google
// Autocomplete, gl=ng): convert → hold dollars → tax → inflation/emergency →
// T-bills → invest.
//   · Step 3 links the TAX TOOL, not a guide: the index has zero tax articles.
//   · Step 5 is tagged Comparison and promises only what the T-bill review
//     actually answers (fees, minimums, yield ranges; reviewed Oct 2026) ;
//     the "treasury bills and mutual funds which is better" query has no page
//     and is logged as a content gap, not promised.
export type StartTag = "Calculator" | "Guide" | "Comparison";

export interface StartStep {
  tag: StartTag;
  title: string;
  why: string;
  /** base-relative path, no leading slash */
  href: string;
}

export const START_STEPS: StartStep[] = [
  {
    tag: "Calculator",
    title: "What your money converts to today",
    why: "16 currencies at today's mid-market rate, plus the honest black-market estimate",
    href: "money-tools/currency-converter/",
  },
  {
    tag: "Guide",
    title: "Where to hold dollars",
    why: "Grey, Vance, Geegpay and Chipper Cash side by side — fees, limits and virtual cards",
    href: "articles/grey-vs-geegpay-dollar-account/",
  },
  {
    tag: "Calculator",
    title: "What tax takes before you budget",
    why: "What PAYE and the 2026 bands take from a ₦300k salary — run your own number",
    href: "money-tools/salary-tax-calculator/",
  },
  {
    tag: "Calculator",
    title: "Protect against inflation",
    why: "Runway in months, the target that survives inflation, and what closes the gap",
    href: "money-tools/emergency-fund-calculator/",
  },
  {
    tag: "Comparison",
    title: "Park short-term cash",
    why: "Which T-bill app fits you — PiggyVest to Trovest, fees, minimums and yield ranges; reviewed Oct 2026",
    href: "articles/treasury-bill-apps/",
  },
  {
    tag: "Guide",
    title: "Invest long-term",
    why: "Risevest, Trove and Bamboo — real returns, minimum deposits, and who each app is for",
    href: "articles/best-investment-apps-nigerian-beginners/",
  },
];
