// v0.7.200 glossary: the words this site uses, defined once, with a public
// source for each. Status is build metadata and is NOT rendered on the page:
//   "verified" = definition checked against the public source at sourceUrl
//   "site"     = a term this site defines in its own copy (no regulator
//                definition exists; the source is our own page or the law)
// A term without a status of verified|site does not render; the filter in
// visibleGlossary() is the gate.
//
// Source URLs were fetched 200/206 (2026-12-20). CBN documents live on
// www.cbn.gov.ng (the apex 301s; both hosts serve the same files). Never cite
// the two CBN FAQ .asp URLs: they 404.
export type GlossaryStatus = "verified" | "site" | "pending";

export interface GlossaryTerm {
  /** anchor id used by /glossary/#id */
  id: string;
  term: string;
  aliases?: string[];
  definition: string;
  sourceLabel: string;
  /** absolute URL, or a base-relative path (no leading slash) for our own pages */
  sourceUrl: string;
  sourceLabel2?: string;
  sourceUrl2?: string;
  /** in-page cross references ("see also") */
  xref?: { id: string; text: string }[];
  status: GlossaryStatus;
}

export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "apr",
    term: "APR",
    definition:
      "The all-in yearly cost of a loan. CBN's Guide to Charges requires lenders to quote lending rates inclusive of all applicable fees as an Annual Percentage Rate, and to disclose it at the point of the transaction — a lending-disclosure rule, not a savings rate.",
    sourceLabel: "CBN · Guide to Charges (April 2026)",
    sourceUrl: "https://www.cbn.gov.ng/Out/2026/CCD/Signed%20Guide%20to%20Charges%20April%202026.pdf",
    status: "verified",
  },
  {
    id: "domiciliary-account",
    term: "Domiciliary account",
    definition:
      "A foreign-currency bank account held with an Authorised Dealer Bank. CBN's Forex Manual (Memorandum 20) sets out who may open one — Nigerian citizens, foreign nationals, companies, embassies — and covers the ordinary and export accounts.",
    sourceLabel: "CBN · The New Forex Manual (4th ed.)",
    sourceUrl: "https://www.cbn.gov.ng/Out/2026/CCD/The%20new%20Forex%20Manual%20-%204th%20Edition.PDF",
    status: "verified",
  },
  {
    id: "ie-window",
    term: "I&E window",
    definition:
      "The Investors' and Exporters' foreign exchange window, introduced in 2017 for willing buyers and sellers. The former name of the market now called NFEM.",
    sourceLabel: "CBN · FX Market",
    sourceUrl: "https://www.cbn.gov.ng/intops/FXMarket.html",
    xref: [{ id: "nfem", text: "NFEM" }, { id: "nafem", text: "NAFEM" }],
    status: "verified",
  },
  {
    id: "mid-market-rate",
    term: "Mid-market rate",
    definition:
      "The midpoint reference rate before any provider margin or fee — the figure the converter prints. Any street estimate is labelled separately, never mixed into it.",
    sourceLabel: "GWill Finance · Currency Converter",
    sourceUrl: "money-tools/currency-converter/",
    status: "site",
  },
  {
    id: "mpr",
    term: "MPR",
    definition:
      "The Monetary Policy Rate: the rate the CBN's Monetary Policy Committee sets to signal its policy stance — in CBN's words, the Bank's key instrument for signaling monetary policy stance and management.",
    sourceLabel: "CBN · Monetary policy conduct",
    sourceUrl: "https://www.cbn.gov.ng/MonetaryPolicy/Conduct.html",
    status: "verified",
  },
  {
    id: "nafem",
    term: "NAFEM",
    definition:
      "The interim name FMDQ gave the market formerly called the I&E window, from 19 October 2023; CBN now calls the same market the NFEM.",
    sourceLabel: "FMDQ · Notice MN-42 (19 Oct 2023)",
    sourceUrl: "https://fmdqgroup.com/exchange/wp-content/uploads/2023/10/MN-42-Change-of-all-References-to-IE-FX-Window-to-NAFEM-1.pdf",
    xref: [{ id: "nfem", text: "NFEM" }, { id: "ie-window", text: "I&E window" }],
    status: "verified",
  },
  {
    id: "nfem",
    term: "NFEM",
    definition:
      "Nigeria's official foreign exchange market — the I&E window under its current name. CBN publishes a daily NFEM rate derived at volume-weighted average: the official exchange rate for the day.",
    sourceLabel: "CBN · FX Market",
    sourceUrl: "https://www.cbn.gov.ng/intops/FXMarket.html",
    sourceLabel2: "CBN · Exchange rates",
    sourceUrl2: "https://www.cbn.gov.ng/rates/ExchRateByCurrency.html",
    xref: [{ id: "nafem", text: "NAFEM" }, { id: "ie-window", text: "I&E window" }],
    status: "verified",
  },
  {
    id: "nta-2025",
    term: "NTA 2025",
    definition:
      "Nigeria Tax Act 2025, in force from 1 January 2026: the law that sets the PAYE bands, rent relief and the minimum-wage exemption the tax calculator applies.",
    sourceLabel: "Nigeria Tax Act 2025 · gazette (NASS)",
    sourceUrl: "https://nass.gov.ng/documents/download/11249",
    status: "site",
  },
  {
    id: "p2p",
    term: "P2P",
    definition:
      "CBN's 2026 definition: a platform-facilitated peer-to-peer service is one where a provider facilitates customer-to-customer purchase, sale or exchange of a Regulated Token against naira or another permitted form of value. The regulated-token definition, not a general description of P2P trading.",
    sourceLabel: "CBN · Non-security virtual asset regulations (2026)",
    sourceUrl: "https://www.cbn.gov.ng/Out/2026/CCD/REGULATIONS%20FOR%20THE%20OPERATIONS%20OF%20NON-SECURITY%20VIRTUAL%20ASSETS%20IN%20NIGERIA.pdf",
    status: "verified",
  },
  {
    id: "parallel-market",
    term: "Parallel market",
    aliases: ["black market"],
    definition:
      "The informal foreign exchange market outside official channels. CBN's history of the market describes it emerging when official supply shrank — the rate the converter's parallel estimate models.",
    sourceLabel: "CBN · FX Market",
    sourceUrl: "https://www.cbn.gov.ng/intops/FXMarket.html",
    status: "verified",
  },
  {
    id: "rent-relief",
    term: "Rent relief",
    definition:
      "20% of annual rent, capped at ₦500,000, under NTA 2025 s.30(2)(a)(vi): it cuts the income you pay tax on, so PAYE is calculated on less.",
    sourceLabel: "Nigeria Tax Act 2025 · gazette (NASS)",
    sourceUrl: "https://nass.gov.ng/documents/download/11249",
    xref: [{ id: "nta-2025", text: "NTA 2025" }],
    status: "site",
  },
  {
    id: "snapshot",
    term: "Snapshot",
    definition:
      "The daily rate each build fetched, stamped with the feed's own update time — a daily reference, not a per-visit quote.",
    sourceLabel: "GWill Finance · Currency Converter",
    sourceUrl: "money-tools/currency-converter/",
    status: "site",
  },
  {
    id: "swift",
    term: "SWIFT",
    definition:
      "A member-owned cooperative headquartered in Belgium that operates a messaging service for financial messages — payments and securities transactions — between member banks worldwide. The banks move the money; the network carries the instruction.",
    sourceLabel: "Federal Reserve · Private-sector systems",
    sourceUrl: "https://www.federalreserve.gov/paymentsystems/over_pssystems.htm",
    status: "verified",
  },
  {
    id: "t-bill",
    term: "T-bill",
    aliases: ["Treasury bill", "Treasury bills"],
    definition:
      "Short-term sovereign debt maturing in 364 days or less, sold at a discount and redeemed at par (face value). Nigerian T-bills are issued by the Federal Government through the CBN and traded on FMDQ.",
    sourceLabel: "FMDQ · Treasury bills",
    sourceUrl: "https://fmdqgroup.com/exchange/market-products/treasury-bills/",
    status: "verified",
  },
  {
    id: "tenor",
    term: "Tenor",
    definition:
      "The time a security runs until maturity. Nigerian Treasury bills are auctioned at 91-, 182- and 364-day tenors.",
    sourceLabel: "DMO · Nigerian Treasury Bills",
    sourceUrl: "https://dmo.gov.ng/fgn-bonds/nigerian-treasury-bills",
    xref: [{ id: "t-bill", text: "T-bill" }],
    status: "verified",
  },
];

/** Only verified or site-defined terms ever render. */
export function visibleGlossary(): GlossaryTerm[] {
  return GLOSSARY.filter((t) => t.status === "verified" || t.status === "site").sort((a, b) =>
    a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
}

export interface GlossaryGroup {
  letter: string;
  terms: GlossaryTerm[];
}

export function glossaryGroups(): GlossaryGroup[] {
  const out: GlossaryGroup[] = [];
  for (const t of visibleGlossary()) {
    const letter = t.term[0].toUpperCase();
    const last = out[out.length - 1];
    if (last && last.letter === letter) last.terms.push(t);
    else out.push({ letter, terms: [t] });
  }
  return out;
}
