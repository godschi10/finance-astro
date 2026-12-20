// Amount-pages engine ;  TS port of inc/amount-pages.php (config-driven SEO
// cluster: one template + engine serving every amount slug). Copy lives in
// src/data/amount-pages.json (dumped read-only from the truth theme via
// scripts/php-harness/dump_amount.php); all math here. Tested vs PHP vectors.
import { fxConvert, fxCurrencies, fxParallelSpread, fxParallelNgnUsd, fxParallelRangeLabel, FX_PARALLEL_SPREAD_POINT } from "./fx";
import { formatGrouped } from "./format";
import amountCfg from "../data/amount-pages.json";

export interface AmountSection {
  h2: string;
  body: string[];
}

export interface AmountFaq {
  q: string;
  a: string;
}

export interface AmountCfg {
  amount: number;
  from: string;
  to: string;
  title?: string;
  meta_desc?: string;
  h1?: string;
  content: { lede: string; sections: AmountSection[]; faqs: AmountFaq[] };
}

const CFG = amountCfg as Record<string, AmountCfg>;

/** All amount slugs, config order. */
export function amountSlugs(): string[] {
  return Object.keys(CFG);
}

export function amountConfig(slug: string): AmountCfg | null {
  return CFG[slug] ?? null;
}

const CUR_NAMES: Record<string, string> = {
  USD: "Dollars", GBP: "Pounds", EUR: "Euros", CAD: "Canadian Dollars", NGN: "Naira",
};
const CUR_LOWER: Record<string, string> = {
  USD: "dollars", GBP: "pounds", EUR: "euros", CAD: "Canadian dollars", NGN: "naira",
};

function millionLabel(a: number): string {
  if (a < 1000000) return formatGrouped(a, 0);
  return (a / 1000000).toFixed(1).replace(/\.?0+$/, "") + " Million";
}

export interface AmountSeo {
  title: string;
  meta_desc: string;
  h1: string;
}

/** Keyword-targeted title/meta/H1 (generated unless the entry overrides). */
export function amountSeo(slug: string, c: AmountCfg): AmountSeo {
  const a = Number(c.amount);
  const label = millionLabel(a);
  const labelLower = label.toLowerCase();
  let h1: string;
  let title: string;
  let desc: string;
  if ("NGN" === c.to) {
    const fromName = CUR_NAMES[c.from] ?? c.from;
    const fromLower = CUR_LOWER[c.from] ?? String(c.from).toLowerCase();
    h1 = `${label} ${fromName} to Naira`;
    title = `${h1}, Live Rate`;
    desc = `How much is ${labelLower} ${fromLower} in naira today? The live mid-market figure, what it buys in Nigeria, and how to get the best real-world rate.`;
  } else {
    const toName = CUR_NAMES[c.to] ?? c.to;
    const toLower = CUR_LOWER[c.to] ?? String(c.to).toLowerCase();
    h1 = `${label} Naira to ${toName}`;
    title = `${h1}, Live Rate`;
    desc = `What is ${labelLower} naira in ${toLower} today? The live mid-market answer plus real Nigerian context on fees, spreads and currency goals.`;
  }
  return {
    title: c.title ?? title,
    meta_desc: c.meta_desc ?? desc,
    h1: c.h1 ?? h1,
  };
}

export interface AmountFx {
  rates: Record<string, number>;
  as_of: string;
  cached: boolean;
  ok: boolean;
}

export interface AmountPageData {
  slug: string;
  amount: number;
  from: string;
  to: string;
  rates: Record<string, number>;
  unit_rate: number;
  rev_rate: number;
  converted: number;
  reverse: number;
  as_of: string;
  cached: boolean;
  ok: boolean;
  seo: AmountSeo;
  cfg: AmountCfg;
}

/** Every figure for one page, all through the shared converter. */
export function amountPageData(slug: string, fx: AmountFx): AmountPageData | null {
  const cfg = CFG[slug];
  if (!cfg) return null;
  const rates = fx.rates && typeof fx.rates === "object" ? fx.rates : {};
  const from = cfg.from;
  const to = cfg.to;
  const amount = Number(cfg.amount);
  const unitRate = fxConvert(1, from, to, rates);
  const revRate = fxConvert(1, to, from, rates);
  if (unitRate <= 0) return null;
  return {
    slug,
    amount,
    from,
    to,
    rates,
    unit_rate: unitRate,
    rev_rate: revRate,
    converted: fxConvert(amount, from, to, rates),
    reverse: fxConvert(amount, to, from, rates),
    as_of: String(fx.as_of ?? ""),
    cached: !!fx.cached,
    ok: !!fx.ok,
    seo: amountSeo(slug, cfg),
    cfg,
  };
}

/** Currency-format a value (NGN grouped 0dp; sub-100 foreign 2dp). */
export function amountFmt(value: number, cur: string): string {
  value = Number(value);
  if ("NGN" === cur) return "₦" + formatGrouped(value, 0);
  const dec = value < 100 ? 2 : 0;
  const currencies = fxCurrencies();
  const symbol = currencies[cur]?.symbol ?? "$";
  return symbol + formatGrouped(value, dec);
}

/** Unit-RATE rendering ; the same significant-digit treatment the converter's
 *  moneyTrim got in v0.7.53 (F6 small-rate half): below 1 the decimals widen
 *  to hold 10 significant digits (trailing zeros trimmed), so 1 NGN prints
 *  $0.000751, never "$0.0008" (P1-4 #6) or "$0.00" (P1-4 #7); rates ≥ 1 keep
 *  the exact 6-decimal look. Mirrors the converter's moneyTrim semantics; not
 *  imported from it (the converter page owns its inline copy). */
export function amountRate(value: number, cur: string): string {
  value = Number(value);
  const a = Math.abs(value);
  const dp = a !== 0 && a < 1 ? Math.min(20, 9 - Math.floor(Math.log10(a))) : 6;
  const currencies = fxCurrencies();
  const symbol = currencies[cur]?.symbol ?? "$";
  return symbol + formatGrouped(value, dp).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

/** Same-direction neighbours, amount-ascending (slugs). */
export function amountSiblings(slug: string): string[] {
  const c = CFG[slug];
  if (!c) return [];
  const dir = `${c.from}>${c.to}`;
  return Object.keys(CFG)
    .filter((s) => s !== slug && `${CFG[s].from}>${CFG[s].to}` === dir)
    .sort((x, y) => CFG[x].amount - CFG[y].amount);
}

/** Opposite-direction pages, amount-ascending (slugs). */
export function amountOpposite(slug: string): string[] {
  const c = CFG[slug];
  if (!c) return [];
  const dir = `${c.to}>${c.from}`;
  return Object.keys(CFG)
    .filter((s) => `${CFG[s].from}>${CFG[s].to}` === dir)
    .sort((x, y) => CFG[x].amount - CFG[y].amount);
}

/** Token map ({LIVE}, {SIBLINGS}, {PARALLEL}, …) for one page. */
export function amountTokens(
  slug: string,
  d: AmountPageData,
  pageUrl: (s: string) => string = () => "https://example.test/",
): Record<string, string> {
  const live =
    `${amountFmt(d.amount, d.from)} converts to ${amountFmt(d.converted, d.to)}` +
    ` at the current mid-market rate (1 ${d.from} = ${amountRate(d.unit_rate, d.to)}).`;
  const note = "the figure is computed from the same daily reference rate as the main converter, stamped with its build time.";

  const sibLinks = amountSiblings(slug).map(
    (s) => `<a href="${pageUrl(s)}">${amountSeo(s, CFG[s]).h1}</a>`,
  );
  const siblings = sibLinks.length
    ? sibLinks.slice(0, -1).join(", ") + (sibLinks.length > 1 ? " and " : "") + sibLinks[sibLinks.length - 1]
    : "the related pages below";
  const sibSentence = sibLinks.length ? `See the neighbouring brackets: ${siblings}.` : "";

  const oppLinks = amountOpposite(slug).map(
    (s) => `<a href="${pageUrl(s)}">${amountSeo(s, CFG[s]).h1}</a>`,
  );
  const opposite = oppLinks.length ? oppLinks.join(", ") : "the main converter";

  const spread = fxParallelSpread();
  const ngnPer = d.rates["NGN"] && d.rates["NGN"] > 0 ? Number(d.rates["NGN"]) : 0;
  const parNgn = ngnPer > 0 ? fxParallelNgnUsd(ngnPer, spread) : 0;
  /* P1-7 (v0.7.58): this is the sentence the amount pages shipped as "about 4.5%
     above the official figure" ; a bare premium with no date and no range. It
     now carries the point estimate AND the dated range it was drawn from, from
     the same constant the converter reads. */
  const spreadPct = formatGrouped(FX_PARALLEL_SPREAD_POINT * 100, 1);
  const spreadRange = fxParallelRangeLabel();
  let parallel = "";
  if (d.from === "USD" && parNgn > 0) {
    parallel =
      `${amountFmt(d.amount * parNgn, "NGN")} at the parallel (street) rate, modelled about ${spreadPct}% above the official figure (observed range ${spreadRange}), ` +
      "because peer-to-peer and street trades price the difficulty of getting dollars.";
  } else if (d.to === "USD" && parNgn > 0) {
    const pv = d.amount / parNgn;
    parallel =
      `$${formatGrouped(pv, pv < 100 ? 2 : 0)} at the parallel (street) rate, modelled about ${spreadPct}% above the official figure (observed range ${spreadRange}): naira buys a few fewer dollars on the informal market ` +
      "than the official figure implies, because P2P and street rates sit above the official price of a dollar.";
  } else if (parNgn > 0) {
    // Non-USD pairs (GBP/EUR→NGN): no parallel cross exists, so never leave
    // {PARALLEL} blank mid-sentence ;  the street premium applies regardless.
    parallel =
      `Street and P2P trades usually price a few percent above the official figure: we model about ${spreadPct}%, from an observed range of ${spreadRange}, ` +
      "so confirm the provider's final payout before sending.";
  }

  return {
    "{LIVE}": live,
    "{LIVE_NOTE}": note,
    "{SIBLINGS}": siblings,
    "{SIBLINGS_SENTENCE}": sibSentence,
    "{OPPOSITE}": opposite,
    "{PARALLEL}": parallel,
  };
}

/** Substitute tokens into authored text. */
export function amountRenderText(text: string, tokens: Record<string, string>): string {
  let out = text;
  for (const [k, v] of Object.entries(tokens)) out = out.split(k).join(v);
  return out;
}

/* ── "in words" (amount pages: the "N dollars to naira in words" query) ─────
   Deterministic, no data source: the figure the hero already prints, spelled
   out. British grouping with the "and" ("three hundred and ninety thousand"),
   matching the phrasing people search for. Pure arithmetic on the same
   converted figure; always derived, never typed in. */

const WORDS_ONES = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen",
];
const WORDS_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function wordsUnder1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  let out = "";
  if (h) out += WORDS_ONES[h] + " hundred";
  if (r) {
    if (h) out += " and ";
    if (r < 20) out += WORDS_ONES[r];
    else {
      const t = Math.floor(r / 10);
      const o = r % 10;
      out += WORDS_TENS[t] + (o ? "-" + WORDS_ONES[o] : "");
    }
  }
  return out;
}

/** Whole number in words (0 … 999,999,999,999); beyond that, digits. */
export function numberToWords(n: number): string {
  n = Math.floor(Math.abs(Number(n) || 0));
  if (n === 0) return "zero";
  if (n > 999999999999) return formatGrouped(n, 0);
  const scales: [number, string][] = [[1000000000, "billion"], [1000000, "million"], [1000, "thousand"], [1, ""]];
  const parts: string[] = [];
  let rest = n;
  for (const [size, name] of scales) {
    const q = Math.floor(rest / size);
    if (!q) continue;
    rest -= q * size;
    parts.push(name ? `${wordsUnder1000(q)} ${name}` : wordsUnder1000(q));
  }
  return parts.join(", ");
}

const CUR_WORDS: Record<string, { major: [string, string]; minor: [string, string] }> = {
  NGN: { major: ["naira", "naira"], minor: ["kobo", "kobo"] },
  USD: { major: ["dollar", "dollars"], minor: ["cent", "cents"] },
  GBP: { major: ["pound", "pounds"], minor: ["penny", "pence"] },
  EUR: { major: ["euro", "euros"], minor: ["cent", "cents"] },
  CAD: { major: ["Canadian dollar", "Canadian dollars"], minor: ["cent", "cents"] },
};

/** Spelled-out value of an amount, at the same precision amountFmt prints
 *  (NGN whole naira; foreign 2dp below 100, whole units above). */
export function amountWords(value: number, cur: string): string {
  value = Math.max(0, Number(value) || 0);
  const w = CUR_WORDS[cur] ?? { major: [cur, cur] as [string, string], minor: ["", ""] as [string, string] };
  const twoDp = cur !== "NGN" && value < 100;
  if (twoDp) {
    const centsTotal = Math.round(value * 100);
    const whole = Math.floor(centsTotal / 100);
    const cents = centsTotal % 100;
    const major = `${numberToWords(whole)} ${w.major[whole === 1 ? 0 : 1]}`;
    if (!cents) return major;
    const minor = `${numberToWords(cents)} ${w.minor[cents === 1 ? 0 : 1]}`;
    return whole ? `${major} and ${minor}` : minor;
  }
  const n = Math.round(value);
  return `${numberToWords(n)} ${w.major[n === 1 ? 0 : 1]}`;
}

/**
 * Street (black-market) estimate for one amount page, from the SAME constant
 * the converter prints (FX_PARALLEL_SPREAD / fxParallelNgnUsd). null value =
 * no street cross exists for this pair (GBP/EUR→NGN), never a made-up cross.
 */
export interface AmountParallel {
  kind: "usd-ngn" | "ngn-usd" | "none";
  /** estimate in `cur`, or null when the pair has no street cross */
  value: number | null;
  cur: string;
}

export function amountParallel(d: AmountPageData): AmountParallel {
  const ngnPer = d.rates["NGN"] && d.rates["NGN"] > 0 ? Number(d.rates["NGN"]) : 0;
  const parNgn = ngnPer > 0 ? fxParallelNgnUsd(ngnPer, fxParallelSpread()) : 0;
  if (!parNgn) return { kind: "none", value: null, cur: d.to };
  if (d.from === "USD" && d.to === "NGN") return { kind: "usd-ngn", value: d.amount * parNgn, cur: "NGN" };
  if (d.from === "NGN" && d.to === "USD") return { kind: "ngn-usd", value: d.amount / parNgn, cur: "USD" };
  return { kind: "none", value: null, cur: d.to };
}
