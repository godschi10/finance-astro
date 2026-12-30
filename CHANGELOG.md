## [0.7.213] - 2026-12-30: validation copy mappings

- `vibe-comments.js`: `humanMessage` maps 400 messages to plain sentences (same set as tech: parent not found, unknown post, valid email required, content required, name reserved, author required, too long → `That comment is too long — 2,000 characters max.`). Build's ticker snapshot refresh included.

## [0.7.212] - 2026-12-30: MD-5 client — guest echo adoption + friendly 401 line

- `vibe-comments.js`: friendly guest-error mapping (`Couldn't verify this browser — reload the page and try again.`) at reaction/edit/submit failures; adopts the `X-Vibe-Guest` echo. Build refresh of fx-snapshot included.

## [0.7.211] - 2026-12-29: staleness reads the seed's own date

- `staleness.ts` had `fx_history_seed.verifiedOn` hard-coded `2026-11-13`; now imports `FX_HISTORY_SEED_VERIFIED_ON` from `fx-history-seed.ts` (single source of truth). 8/8 gates green again.

## [0.7.210] - 2026-12-29: fx-history-seed re-check

- `FX_HISTORY_SEED_VERIFIED_ON` 2026-11-13 → 2026-12-29 with the 29 Dec snapshot point appended (NGN 1396.687031 from fx-snapshot); staleness gate 8/8 again.

## [0.7.209] - 2026-12-29: comments API rename + v2 client polish

- `COMMENTS_SELFHOSTED` → `https://comments.gwillchijioke.qzz.io/api/c` (the /wp-json alias is gone); vibe-comments.js paths updated; check-article-fidelity assertion updated.

## [0.7.208] - 2026-12-28: stale layout comments

- Two HTML comments in Layout.astro still described the worker as the comments backend and referenced the deleted /mod/ desk page; reworded (worker = forms only; desk on the comments host behind basic-auth). No visible change.

## [0.7.207] - 2026-12-28: retire the legacy /mod/ desk

- Deleted `src/pages/mod.astro` (41.9 KB legacy moderation desk wired to the comments-api worker's D1, not the self-hosted store) → `/mod/` 404, `api/moderation` refs 0 in dist; build 86 pages. The worker origin remains on the pages only for the forms (`data-forms-api`, CSP connect-src). Includes the build's fx snapshot refresh.

## [0.7.206] - 2026-12-28: P4 — Umami analytics live (self-hosted, cookieless) + privacy copy

- Umami script tag (id 8b0c8b31…, `data-domains="godschi10.github.io"`) on 85/87 pages (2 redirect stubs excluded); CSP script-src/connect-src add `https://stats.gwillchijioke.qzz.io`; privacy bullet → `Self-hosted, cookieless analytics (Umami) count page views — no cookies, no personal identifiers, deleted after 90 days.`; `no analytics` 0. Includes the build's fx snapshot refresh.

## [0.7.205] - 2026-12-27: Comments cutover to self-hosted API (comments.gwillchijioke.qzz.io)

- `COMMENTS_SELFHOSTED` (site.ts) = `https://comments.gwillchijioke.qzz.io/wp-json/gwill/v1/c` — used as `apiBase` for VibeComments and the build-time `/count` fetch (`[slug].astro`); the worker `COMMENTS_API` stays for forms + `/mod/`; CSP `connect-src` gains the host; i18n `thanksPending` / `thanksNoName` reworded, `rateLimited` added and HTTP 429 mapped to the server message.
- Also includes the build's fx snapshot refresh (generated).

## [0.7.204] - 2026-12-21: Alert block — closed disclosure instead of the always-open paragraph; honest copy

- `#cc-alert` "How alerts work" is now a closed `<details class="al-how-wrap">` with a 44px summary row (`›` chevron) instead of an always-open paragraph and inline link; opens on tap/Enter or on `#al-how` hash. Form-state block 442 → **300px** at 390 (306px at 320), subscribed 217px; 0 anchors in the block.
- Copy, both footnotes: `Mid-market rate, checked once a day. Not the black-market rate.` (dropped "Official" — the CBN's official rate is the NFEM one in our glossary — and dropped the false "00:31 UTC update" time). Details paragraph: "…once a day, in the early morning (West Africa Time)…" (feed's advertised update drifts 00:02–00:31; the 01:15 cron is always after it).
- Worker copy matched (@devops redeploy, version 0295517c): push body "Mid-market rate, checked once a day. Tap to convert."; `/test` body "checked once a day, early morning (West Africa Time)". Harness 44/0. Disclosure: a `/test` call hit 1 live subscriber (a real browser that had subscribed) — first live delivery proof (`sent:1, failed:0`); row left intact.

Gate: `npm run check` 8/8 · `astro check` 0/0 · build 87 · local Chromium 390/320: details closed on load, summary 44px, keyboard Enter toggles, hash opens, heights 300/306, no "Official"/"00:31" in the block, 0 overflow, 0 console errors.

## [0.7.203] - 2026-12-21: Rate alerts — converter alert block, service worker, CSP; worker deployed

King's "do them all" final leg. Worker (built by @devops) is live at `https://gwill-finance-alerts.gwill.workers.dev` — KV namespace `ALERTS` created (id 725c61b456054074bbf86ec950afd95f), VAPID keys + ADMIN_TOKEN set as secrets, cron `15 1 * * *`, version 97daf735. `/health` 200 `{ok:true,vapid:true}`; CORS preflight echoes the site origin; subscribe → unsubscribe round-trip verified in KV.

- **`public/sw.js`**: push + notificationclick only, no fetch interception, scope `/finance-astro/`.
- **`src/scripts/rate-alerts.js` + converter alert block** (`#cc-alert`, last block in `.fx-card`): `RATE ALERT | USD → NGN`, 44px Below/Above chips (`aria-pressed`), 46px target field prefilled with today's rate, 48px green CTA `Notify me when it is below ₦X` (permission requested on tap only), footnote "Official mid-market rate, checked once a day after the 00:31 UTC update. Not the black-market rate." Subscribed state one line + 44px Remove alert (`localStorage["gwill-alert-usd-ngn"]`, survives reload, pageshow re-read); currently-met note; gates for in-app browser / iOS Home Screen / unsupported / denied; no-JS hidden.
- **CSP**: `https://gwill-finance-alerts.gwill.workers.dev` added to `connect-src` in `Layout.astro`.

Gate: `npm run check` 8/8 · `astro check` 0 · build 87 pages · local Chromium 390/320 all states with stubbed push + intercepted worker (QA + builder) · worker live read-back (health, CORS, subscribe/unsubscribe, `/test` ok) · calc-regress 131/0/7.

## [0.7.202] - 2026-12-20: astro check 38 errors → 0 (type-only fixes + SSR/client precision alignment on two calculators)

King's "fix em all" leg: `npx astro check` now exits 0 (0 errors, 0 warnings, 77 hints).

- Type-only fixes: VibeComments (global `Window` augmentation), site.ts (`declare const process`), tool-fields (`SfOffer.provenance?`, `HTMLInputElement` casts, `querySelector<HTMLElement>`), 50-30-20-budget (typed querySelectorAll/getElementById loops, 15 errors), money-transfer-comparator (a real stray `}` in the `verified` attribute cleared 7 parse errors; rendered string unchanged). No tsconfig change, no gate edits.
- **Not literally zero behaviour change** (QA cross-build byte diff, 84/87 pages byte-identical): the shared `n(v, d)` formatter in crypto-profit and dividend was typed `(v: number)` and ignored `d`, so SSR always printed 0dp while the client rendered 2dp. SSR now matches the client: crypto `#cp-be` ₦1,530 → **₦1,530.46**; dividend `#dv-sh` 3,906 → **3,906.25** and the yearly table rows carry 2dp. No-JS output now shows the real precision; `calc-regress` 131/0/7 confirms the maths did not move.

Gate: `astro check` 0 errors · build 87 pages · `npm run check` 8/8 · calc-regress 131/0/7 · salary-ux 39/39 · QA byte diff 84/87 pages identical (the 3 differing files are the two calculator pages above).

## [0.7.201] - 2026-12-20: Glossary auto-links in articles; mobile drawer rebuilt to the phone spec

- **Glossary auto-links** (rehype plugin `scripts/rehype-glossary-links.mjs`, appended after `rehypeSlug` + `rehypeWpTable`): 12 first-mention links across 9 articles (treasury-bill-apps 2, crypto-in-nigeria-whats-legal 1, p2p-crypto-nigeria-safely 1, business-dollar-accounts 1, grey-vs-geegpay-dollar-account 1, cheapest-way-receive-dollars-nigeria 2, how-to-send-money-abroad-nigeria-cheaply 2, best-nigerian-fintech-apps-full-list 1, emergency-fund-naira-inflation 1). Acronyms (APR, MPR, P2P, NFEM, NAFEM, NTA 2025, SWIFT) case-sensitive; aliases Treasury bill(s), T-bills, black market; one link per entry per article; skips headings, links, code, pre, figcaption, button, svg, kbd; glossary page itself skipped. Style `.art-body a.gls-link`: colour + weight inherit, dotted 1px underline, 3px offset. Links land on `/glossary/#<id>` at y196 with the `:target` tint.
- **Mobile drawer** (`Layout.astro` + `header.css` + one synced padding line in `chrome.css`): five rows all **56px** (was 53/73/73/53/52), 20×20 inline SVG icons at x20 (home, articles, apps, tools, and an info circle for About), labels x52 on every row, trailing 44×44 slot right x370 (plain `→` links; borderless 44px caret on parents, gold open state), close button **44×44** (was 36), top band 68px with no seam line, inset hairlines (left 40 / right 8), sub-menu under the label column with a 2px gold rule, `aria-current="page"` per section (label/icon/arrow gold), `:focus-visible` rings, safe-area padding on the bottom CTA. Split-tap accordion, focus trap, scroll lock unchanged.

Gate: `npm run check` 8/8 · build 87 pages · local Chromium 390/320: 12 links in 9 articles, 0 in headings/links/code; drawer rows 56 ×5, icons 5 at x20, labels x52, `aria-current` 1 on `/`, 0 overflow, 0 console errors.

## [0.7.200] - 2026-12-20: Glossary — 15 sourced terms, anchors and arrival highlight; /start/ title alignment

King's "do them all" order, leg 3. New page `/glossary/` (87 pages now, was 86).

- **`/glossary/`**: `<dl>` of 15 entries in 9 letter groups (A D I M N P R S T) — APR, Domiciliary account, I&E window, Mid-market rate, MPR, NAFEM, NFEM, NTA 2025, P2P, Parallel market (alias black market), Rent relief, Snapshot, SWIFT, T-bill (alias Treasury bill(s)), Tenor. 11 sourced from live primary pages (CBN, FMDQ incl. MN-42 for NAFEM, DMO, NASS gazette, Federal Reserve for SWIFT) + 4 site-defined; `status` gate renders only `verified`/`site` and no status word is shown to the reader.
- Source lines 44px, 16 links (12 unique URLs, all 200); cross-links I&E ↔ NFEM ↔ NAFEM, Rent relief → NTA 2025, Tenor → T-bill; anchors on every entry with `scroll-margin-top: 120px` and a `:target` arrival highlight (gold bar + tint, no animation); `/glossary/#nfem` lands clear of the sticky header at y196. Added to sitemap.
- **`/start/` nit**: `.start-head` stacked to a column — every step title sits on its own line, left edge equal to its tag's (x63 at 390). Cards 171/147/171/147/167/147.
- Auto-link pass across articles (`.gls-link`, first occurrence per term) is the following small leg — not in this tree; anchors and `:target` are ready for it.

Gate: `npm run check` 8/8 · build 87 pages · local Chromium 390/320: 15 entries / 9 letters, no "verified" text, source links 44px, `#nfem` top 196 with highlight, 6 cards aligned x63, 0 overflow, 0 console errors.

## [0.7.199] - 2026-12-20: My plan — a local-only page of what you already worked out

King's "do them all" order, leg 2. New page `/my-plan/` (86 pages now, was 85), not in the sitemap (personal page).

- **`/my-plan/`** reads only the four tool records under `gwill-remember-consent === "1"` (consent off = treated as empty, nothing read): `gwill-sf-50-30-20`, `gwill-sf-emergency-fund`, `gwill-sf-savings-goal`, `gwill-sf-compound-interest` (the real keys are the TOOL_FIELDS tool ids, not page slugs). Same 30-day expiry and same "today / yesterday / N days ago" wording as the tools. All maths from the tools' own engines.
- **Four cards**: Money split ("Needs ₦125,000 · Wants ₦75,000 · Savings ₦50,000" / "on ₦250,000 income") → Emergency fund ("₦450,000 short of 6 months") → Savings goal ("₦165,986 a month for 24 months") → Compound growth ("₦100,000 → ₦1,444,385 in 2 years"). Partial record → "Not enough numbers yet"; expired record → hidden. Never an example figure.
- **Copy my plan / Share on WhatsApp** buttons (44px), `Clear saved numbers` (removes `gwill-sf-*`, keeps consent), closing line "Saved in this browser only · nothing is sent to a server · estimates, not advice."; empty state with `Browse the calculators →`; re-reads on `pageshow` / `visibilitychange`; noscript note.
- **Entry points**: `See my plan →` in the remember row on the four tool pages (only when that tool has an unexpired record and consent is on); `Your saved numbers →` on the hub under quick convert. No nav change, no plan URL params.

Gate: `npm run check` 8/8 · build 86 pages · calc-regress 131/0/7 · salary-ux 39/39 · local Chromium 390/320: empty state, consent-off empty, four cards, tool cross-check exact, Clear, 44px targets, 0 overflow, 0 console errors.

## [0.7.198] - 2026-12-20: Start here page + home entry card; spotlight first-row wrap; dead CSS

King's "do them all" order, leg 1. New page `/start/` (85 pages now, was 84).

- **`/start/`**: hero (`Start here`, badge `6 steps · about 5 minutes · no sign-up`), six step cards as single anchors with tag pills — Calculator → converter · Guide → dollar-account apps · Calculator → salary tax · Calculator → emergency fund · Comparison → T-bill apps (no mutual-fund/rate promise) · Guide → investment apps. One-line "why" per step, verified against each destination. Foot links All articles / All calculators (44px hit boxes).
- **Home entry card** above Latest Articles: `New here? Start here →` / `6 steps, about 5 minutes, no sign-up.` → `/start/`. Both the card and the page import `START_STEPS` from `src/data/start.ts` so count/titles cannot drift. `start/` added to sitemap.
- **Spotlight first-row wrap**: `.gs-row--first` lets the converter row's excerpt wrap to two lines (32px, full sentence, no ellipsis) and its title wrap at 320 — converter row 84 → 100px, panel 389 → 405; amount rows unchanged (49/67/49).
- **Dead CSS**: `.gs-clear` rule removed from `article.css`.

Gate: `npm run check` 8/8 · build 85 pages · local Chromium 390/320: 6 cards, tags Calculator/Guide/Calculator/Calculator/Comparison/Guide, foot links 44px, home card 80px above Latest Articles, spotlight 100/49/67/49, 0 console errors, 0 overflow.

## [0.7.197] - 2026-12-20: Spotlight caps pair queries; money-tools hub split (quick convert + amount chips + calculators)

Designer cap + D leg. Spotlight only; `/search/` keeps every result.

- **Spotlight cap** (`spotlight-search.js`): when the first row is the `currency-converter`, keep it plus the first **3** `kind === "amount"` rows, then `View all results →`; non-amount rows are never truncated (structural rule, not a query regex); `/search/` unchanged (38 cards). Amount rows now omit `.gs-excerpt` and `.gs-meta` (the pill is the single "Conversion" label) and their titles wrap instead of clipping (`.gs-row--amount .gs-title`); single-line rows 49px, wrapped 67px, panel 389px (was 408).
- **Hub `/money-tools/`** (`money-tools/index.astro`): hero → **QUICK CONVERT** (GET form, `$` input prefilled 100 at 46px, `Convert →` 87×48 hub-green rgb(21,128,61), pair label `USD → NGN`) → **Convert an amount** (10 single-anchor 44px chips in the symbol form `$50 to naira … €500 to naira`, 5 rows at 390 / 6 at 320) → **Calculators | 15 tools** with the 15 cards unchanged. 25 money-tools links stay 25 (the old "Popular conversions" block is gone). All 15 `Open tool →` CTAs lifted 32 → **44px**.
- Quick-convert submit `250` → `/money-tools/currency-converter/?amt=250&from=USD&to=NGN` → converter shows ₦347,631 (20 Dec snapshot).

Gate: `npm run check` 8/8 · build 84 pages · local Chromium 390/320: spotlight `dollar to naira` 4 rows (84/49/67/49), no excerpt/meta on amount rows, `1 Million Naira to Dollars` wraps full; `usd to ngn` uncapped; `/search/` 38; hub 10 chips 44px, 15 CTAs 44px, quick convert lands, 0 overflow, 0 console errors.

## [0.7.196] - 2026-12-20: Generic currency-pair queries lead with the Currency Converter

A query with no digit and two or more currency words ("dollar to naira", "naira to dollars", "usd to ngn") names the tool, not one amount page. `search-core.js` adds +300 to the `currency converter` row for those queries only; amount-shaped queries carry a digit and keep their amount page first.

- Before → after (42-row corpus): `dollar to naira` 100 Dollars → **Currency Converter (316)**, then 100 / 1m / 50 / 500 / 1,000 / 5,000 / 10,000 dollars; `naira to dollars` 1m Naira → **Currency Converter**, then the naira→dollar set; `usd to ngn` Exchange-Rate History → **Currency Converter (308)** → Exchange-Rate History; `pounds to naira` / `euro to naira` → **Currency Converter** then the matching amount page.
- Unchanged #1: `1000 dollars`, `1000 dollars to naira`, `500 euros`, `1 million naira`, `10000 naira`, `dollar account`, `compound interest`, `tax`, `currency converter`; 24-query old/new probe: only the 8 generic pair queries changed.

Gate: `npm run check` 8/8 · build 84 pages · local Chromium 390: `/search/?q=dollar to naira` 38 cards #1 Currency Converter; spotlight row 1 Currency Converter, ArrowDown+Enter lands on /money-tools/currency-converter/; `1000 dollars` #1 still 1,000 Dollars to Naira; 0 console errors, 0 overflow.

## [0.7.195] - 2026-12-20: Converter answer above the fold, phone sticky result strip

Designer C1 on `currency-converter.astro` + `ToolShell.astro` (`heroTrim` prop).

- **C1 order**: `.tgrid` (Amount / From / To) → `.receipt` → swap / fresh / parallel-market toggle → closed `<details>` "Provider margin (optional)" (summary 44px). `#cc-fig` bottom y=818 at 390×844 (was 1151, 273px below the fold); converter-only phone hero trim (`.apps-hero--trim` padding 18px 14px, h1 margin 6px).
- **Phone sticky strip** (`#cc-strip`, ≤640px only, 52px tall, safe-area padding): `YOU GET` + the `#cc-fig` value + `›`; `aria-hidden="true"` + `tabindex="-1"` (not a second live region); shows only while the converter card is in view AND the receipt is not; tap scrolls to and focuses `#cc-receipt`; hidden at desktop, respects `prefers-reduced-motion`.
- **Margin honesty**: when the after-margin row is visible (#cc-margrow), the strip label reads `AFTER MARGIN` and its value mirrors `#cc-marg` (₦132,100 at 5%), never the mid-market figure; returns to `YOU GET` when cleared. SSR default unchanged.

Gate: `npm run check` 8/8 · build 84 pages · Chromium 390: `#cc-fig` bottom 818 ≤ 844 · strip hidden at top, visible at 1100 (`YOU GET` ₦139,052 = #cc-fig) · margin 5 → `AFTER MARGIN` ₦132,100 = #cc-marg · tap → focus #cc-receipt, strip hidden · desktop `display:none` · 0 console errors, 0 overflow. QA: calc-regress 131/0/7, salary-ux 39/39.

## [0.7.194] - 2026-12-20: Phone header controls, one overlay X, home categories by count

Round-1 phone defects off the brainstorm (designer's measurements) plus the $50 FAQ nit.

- **Header controls 44×44 hit boxes** (`header.css`): `.msearch`, `.tp-btn`, `.hbg` get `flex: 0 0 44px` + 44px min width/height, transparent, glyph stays 36px centred. Boxes at 390: 230–274 / 278–322 / 326–370, y 34–78 inside the 56px header; 4px gaps kept, no overlap, 0 overflow at 390 and 320.
- **Dark chrome in light mode**: `.sh, .mh` locally re-declare the dark-theme tokens, so ticker → header → hero read as one dark band in light mode (bg `rgb(19,18,16)`, wordmark 16.0:1, icons 9.5:1). Sticky dark header over cream content is intended, same as dark mode. `.sh, .mh { --gold: #f59e0b }` restores the ₦ mark (was 3.73:1 in light, now 8.72:1).
- **One ✕ in the search overlay**: `#gwill-search-clear` removed (0 in DOM); single `#gwill-search-close` at 44×44, 10px from the input. Fixed the reopen bug: `open()` now re-runs the retained query and selects it — reopen with "1000 dollars" shows 8 rows, selection [0,12].
- **Home categories by count**: `isHomeCat` filters `CATEGORIES.map` to categories that have posts — Topics and filter pills go 9 → 7 (Uncategorized, Fixed Income gone; both archive pages stay live, noindex). `CATEGORIES.map` kept so `check-homepage-fidelity` stays green.
- **`Is $50.00` → `Is $50`** in the 50-dollars FAQ question, visible + JSON-LD (whole-number formatting for the question; figures keep their cents).

Gate: `npm run check` PASS 8/8 · build 84 pages · local Chromium 390/320: edge-midpoint hit-tests all true, gap probes return header, single 44px close, reopen shows rows, pills = All + 7, 0 overflow, 0 console errors.

## [0.7.193] - 2026-12-20: Amount pages answer the modifiers people search

The 10 conversion pages carried a static figure and four prints of the same timestamp; "black market", "aboki" and "in words" appeared nowhere.

- **Live amount input** on `[amount].astro`: `#am-amt` prefilled with the page amount (16px, `inputmode="decimal"`, 46px tall), 3 same-currency chips at 44px (half / double / fivefold), figure + words + street estimate recompute from the page's own snapshot unit rate. Empty or non-numeric input leaves the last valid figure (no ₦0 answer).
- **"in words"** line (server-rendered): the 5 USD→naira pages and `/1-million-naira-to-dollars/` — `$1,000 in words is one million, three hundred and ninety thousand, five hundred and twenty-four naira.` Deterministic arithmetic (`numberToWords` / `amountWords` in `src/lib/amount.ts`).
- **Black market (parallel) estimate** on all 10: same `FX_PARALLEL_SPREAD` constant as the converter, caveat verbatim (`estimated, not a quote · street premium modelled at 3.3% … range 2.2%–4.4%`), aboki naming. **No street figure for GBP/EUR** — honest note + converter link instead; never an invented cross.
- **One timestamp** per page (was 4): the hero unit line only.
- FAQ `Is $1,000 a lot of money in Nigeria?` on the 5 USD→naira pages (answer reuses the page's lede + both figures).
- Phone order (390×844): input → official figure → street figure → words → unit → chips; street figure bottom y=749 (was 864, under the fold). Light-mode AA on the hero fine print (`.fxap-hero .fx-result-note` → var(--text-mid), 3.63:1 → 12.7:1). GBP/EUR note opens "We don't model a black market rate for pounds" (plain English).

Gate: `npm run check` PASS 8/8 · build 84 pages · Chromium 390/320/768: 0 console errors, 0 overflow, input 46px, chips 44px, stamp count 1 on 10/10, "black market" 10/10, "in words" 6/10 as scoped, street figure inside fold at 390. `astro check` unchanged (38 pre-existing errors, none in touched files). 20 Dec snapshot: $1,000 = ₦1,390,524 mid, ₦1,436,411 street.

## [0.7.192] - 2026-12-20: Search finds the conversion pages

Searching "1000 dollars" returned articles and never the page built for that query — the 10 amount pages were linked from `/money-tools/` but absent from `search-index.json`.

- `src/data/search-index.ts`: one row per amount slug (10) — H1 as title, `kind: "amount"`, `cat: "Conversion"`, `category: "amounts"`, rate-free excerpt carrying the unformatted amount ("1000 dollars") because `smartMatch` normalises "1,000" to "1 000". Index 32 → **42 rows** (17 article / 15 tool / 10 amount), 10,993 → 14,294 B.
- `src/scripts/search-core.js`: slug exact/prefix scoring (+80 / +50) so "1000 dollars" puts 1,000 Dollars to Naira first instead of tying 1000 / 10000 / 100000.
- `src/pages/search.astro`: **Conversions** pill, ordered Everything → Conversions → Calculators, then categories (was after 9 category pills, off-screen at 390).
- `src/scripts/search-results.js`: non-article cards drop the 196px empty tile (`emoji:""` / `art:""`); badge is plain text on non-article cards (was a second link 2px above the title link); empty `?q=` now shows all 42 entries instead of "Showing all 0 entries".
- `src/scripts/spotlight-search.js`: amount rows read "Conversion", not "1 min read".

Gate: `npm run check` PASS 8/8 · build 84 pages · local Chromium 1280/768/390/320: "1000 dollars" → #1 1,000 Dollars to Naira in spotlight and `/search/?q=`, 0 duplicate URLs, 0 console errors, 0 horizontal overflow. `astro check` still red (38 pre-existing type errors, 0 in touched files).

## [0.7.191] - 2026-12-18: Compound-interest E18, noscript note

A18 found one MEDIUM: no `<noscript>` on the compound page.

- Added the savings-equivalent note immediately before `#ci-receipt`: “JavaScript is off: the example figure below is server-rendered, but changing the fields needs JavaScript.”
- Confirmed in built HTML.

## [0.7.190] - 2026-12-18: Compound-interest E16, table semantics + duplicate question

A16 found 1 MEDIUM / 1 LOW.

- **M1:** `#ci-table` now has `<caption class="sr-only">Year-by-year compound growth</caption>` and `scope="col"` on Year/Balance/Deposited/Interest, mirroring the savings table.
- **L1:** FAQ summary is now “Should I use the highest rate I can find?” (answer starts “No — …”), distinct from the article H3 “What interest rate should I assume?”.

## [0.7.189] - 2026-12-18: Compound-interest E14, share URL + note

A14 found 1 HIGH / 1 MEDIUM / 1 LOW.

- Added a six-input share URL contract — `?prin=&dep=&rate=&yrs=&freq=&cmp=` — on `#ci-receipt` as `data-share-url`, plus a `data-share-note`: “Starting amount ₦200,000 · Deposit ₦60,000 · Rate 8% nominal · 7 years · weekly deposits · daily compounding.”
- `shareText()` prefers the URL; typing keeps the address bar clean. `applyShareParams()` runs after register before first render; fresh open of the typed URL reproduces **₦29,527,894** and all six fields.
- Invalid/blank states remove the share attributes.

## [0.7.188] - 2026-12-18: Compound-interest E13, remember selects

A13 found 1 HIGH: Remember restored the four amount fields but reset Deposit frequency and Compounding to monthly, changing a ₦29,527,894 plan into ₦7,076,283.

- `ci-freq` and `ci-cmp` now join the compound-interest remember contract.
- Verified with real select input: saved record carries `ci-freq: weekly`, `ci-cmp: daily`; reload restores all six fields as Last used and the same **₦29,527,894**; Reset restores defaults and clears the key.

## [0.7.187] - 2026-12-18: Compound-interest E12, continuation CTAs

A12 found 1 MEDIUM: the article named four sibling calculators with no links and no CTA row.

- Added a **Keep planning** row: Savings Goal Calculator (primary), Inflation-Adjusted Savings, Naira Value Calculator, Dividend & ROI Estimator — real links.
- Note is explicit: “These answer a different question. This future-value figure does not carry a target, a monthly plan or a deadline into them.”
- Verified: CTA row true; four hrefs correct.

## [0.7.186] - 2026-12-18: Compound-interest E11, last-change delta

A11 found 1 MEDIUM: no vs-last-time comparison after an edit.

- Added `#ci-last-change` (role=status): focus-captured baseline, field name + up/down ₦X against the previous figure. Years 5→10: “Years 10: future value up ₦6,476,568 to ₦10,512,953.” Rate 10→8: “Annual rate 8%: future value down ₦1,143,687 to ₦9,369,266.”
- Hidden on blank/invalid/Clear/Reset and history repaint; chip click captures its own baseline; print-hidden via data-print-hide.

## [0.7.185] - 2026-12-18: Compound-interest E10, teaching question condition

A10 found one MEDIUM: the article question omitted the ₦50,000/month condition its answer assumes.

- Question now reads: “How much will ₦100,000 grow to in 5 years at 10% **with ₦50,000 added each month**?” Answer and figures unchanged (₦4,036,385 · ₦936,385 interest).
- Seed, article and table already matched exactly; no other change.

## [0.7.184] - 2026-12-18: Compound-interest E9, jargon sweep

A9 found 1 HIGH / 1 MEDIUM / 1 LOW.

- **H1:** the hero lede now defines the term at first use: “Compound interest is interest earned on interest — set your starting amount and top-up, then watch each year's balance.”
- **M1:** “Starting principal” → **“Starting amount”** in the lede, field label, demand lines and guide; meta description updated.
- **L1:** badge now “Compound interest · interest added monthly”; preview context and receipt assumption read “10% nominal (quoted yearly)”.
- Verified: no visible “principal”; hero definition present; labels Starting amount; badge plain.

## [0.7.183] - 2026-12-18: Compound-interest E8, trust recompute + dedupe

A8 found 1 HIGH / 1 MEDIUM / 1 LOW.

- **H1:** trust now recomputes after the spine clears its Sample markers (macrotask re-render): all-typed reads **Yours** on the receipt figure, rows and preview — never a stale Example.
- **M1:** the preview strip carries its own ownership pill (`ci-preview-trust`) synced from the receipt badge.
- **L1:** `injectTrustBadge` now removes every prior pill in the parent, so badges stop stacking — seed 3 → edits no longer grow; all-typed has 4 (preview, 2 rows, receipt).
- Verified: seed Example + 4 Sample; all-typed Yours; chip Yours; no duplicated trust pills.

## [0.7.182] - 2026-12-18: Compound-interest E7, 44px quick-pick chips

A7 found 1 MEDIUM / 1 LOW on the mobile thumb flow.

- Rate quick-pick chips now meet the 44px minimum height: 7 chips measure 44×44 / 52×44 in two rows at y1500/1552; 44px was 34px.
- First input remains y771 inside the fold; no horizontal overflow; shared-chrome breadcrumb/footer link sizes recorded as a sitewide limit.

## [0.7.181] - 2026-12-18: Compound-interest E5, blank-to-first-figure

A5 found 2 HIGH / 1 MEDIUM / 1 LOW.

- **H1:** a live guide line above the fields now lists missing fields in form order: “Enter your numbers; no figure is shown until they are all known. Still needed: Starting principal, Deposit per period, Annual rate, Years.” It updates on every input and hides only when complete.
- **H2:** Clear examples now returns to and focuses the first empty field (scrollIntoView + focus); verified active = `ci-prin`.
- **M1:** the Sample legend hides when no visible Sample badge exists (after Clear, every partial fill and all-four typed); Reset brings it back.
- **L1:** the cleared preview shows the next-missing prompt (“Enter a starting principal”) instead of “–”; the receipt hero stays a withheld dash (the generic empty-state contract).
- Verified: cleared guide lists all four, legend none, focus ci-prin; partial prompts deposit → rate → years; complete ₦4,036,385, guide hidden.

## [0.7.180] - 2026-12-18: Compound-interest E4, error recovery

A4 found 2 HIGH / 1 MEDIUM.

- **H1:** rates above 100% are refused before pricing: “Annual rate %” reads 99,999.00%: enter a rate from 0% to 100%. The plan cannot be priced above that.” plus a 44px **Fix the annual rate** button that focuses/selects the rate; figure shows “Rate out of range”, table clears.
- **H2:** blank Principal/Deposit gets a named demand line and a cleared table — “Enter what you start with: ‘Starting principal ₦’ is empty…” / “Enter a deposit per period…” (0 allowed); no default-field schedule.
- **M1:** junk rate (`abc`) gets the fleet not-a-number sentence; table clears.
- Verified: fix button focused/selected rate (selection 0–5); correction returns ₦4,036,385 and hides the warning; years-0 / cap / huge / negative voices unchanged.

## [0.7.179] - 2026-12-18: Compound-interest E3, receipt assumptions + plain label

A3 found 1 HIGH / 1 MEDIUM.

- **H1:** the receipt now carries its live assumptions under the sub-line: “At 5 years · 10% nominal · monthly compounding · monthly deposits”, updating with years, rate, compounding and deposit frequency. After 7% / 12 years it reads “At 12 years · 7% nominal · …”.
- **M1:** “Future value” is now plain **“What you'll have”** on the receipt and the preview strip.
- Seed receipt still: ₦4,036,385, You put in ₦3,100,000 · interest earned ₦936,385.

## [0.7.178] - 2026-12-18: Compound-interest E2, field comprehension

A2 found 1 HIGH / 1 MEDIUM / 1 LOW.

- **H1:** the rate hint now follows the selected **Compounding** and recomputes the effective yearly yield. Monthly: 10.47% · Daily: 10.52% · Quarterly: 10.38% · Annual: 10.00%. No more fixed “applied monthly” after a switch.
- **M1:** one-line hints distinguish the twin selects: Deposit frequency = “How often you add money to the plan.”; Compounding = “How often interest is added to the balance.”
- **L1:** the hint opens with a plain gloss: “Nominal is the quoted yearly rate; effective is what a full year actually pays after compounding.”
- Live-local proof: Compounding → Daily changes the hint to “applied with daily compounding, the effective rate is 10.52%” while the preview context says daily; both selects now carry hints.

## [0.7.177] - 2026-12-17: Compound-interest E1, first-use preview + Sample legend

A1 found 2 MEDIUM / 1 LOW on the compound-interest first screen.

- **M1:** a compact **Future value** preview strip now sits above the fields (figure + context “at 5 years · 10% nominal · monthly compounding · monthly deposits” + 44px “See breakdown” anchor to `#ci-receipt`). It is a visual `role="group"` (not a live region) synced from the real `ci-fig` with a MutationObserver, so every render path stays in step.
- **M2:** the Sample legend is above the field grid: “Sample means our worked example, not your numbers: type over any value to replace it.”
- **L1:** the deposit field hint now says “Per the Deposit frequency below — default monthly.”
- Measured: preview figure y511 + context y593 + legend y648 + first input y767 — still inside the 844 fold; typing 200000 moves the preview to ₦4,200,915 at scrollY 0; switching compounding to daily updates the context to “daily compounding” and the figure to ₦4,205,712; no overflow, 0 errors.

## [0.7.176] - 2026-12-17: Savings-goal E39, suite-parity contracts

A39 mapped the 72-check gate against every A1–A38 finding and found four automatable findings without contracts. E39 adds them (gate now **76/76**):

- **A5** first-use guide: `#sg-guide` must exist as a `role="status" aria-live="polite"` region listing “Still needed: …”.
- **A31** mode toggle: the two buttons must carry `aria-pressed` and the group `aria-label="Planning mode"`.
- **A7** rate chips: the page CSS rule giving the quick-picks `min-width/min-height:44px` is pinned.
- **A29** FAQ schema: ToolShell’s `faqText` sanitizer must be on the `acceptedAnswer` path.

Contrast (A17), print page count (A32) and offline cold-reload (A33) stay browser-audit contracts; the gate pins the tokens/CSS that produce them. No page behaviour changed; test:calc/ux unchanged from v0.7.175 (131/0/7 + 39/39).

## [0.7.175] - 2026-12-17: Savings-goal E35, empty-state voice

A35 found 1 HIGH / 2 MEDIUM / 1 LOW.

- **H1:** a withheld receipt no longer prints a year-by-year schedule built from default fields. With Target-only or Target+Saved+Rate (Months missing) the table is now empty, the deposits parenthetical is cleared, and the sub-line reads “Waiting on: …” instead of a bare dash.
- **M1:** a blank rate is no longer described as 0%; the footnote asks “Enter a yearly rate…” and the 0% no-interest sentence only appears for a real 0%.
- **M2:** a fully cleared form is a waiting state, not a scold — the target warning hides when every field is empty and returns the moment one field holds a value.
- **L1:** the receipt sub-line carries a waiting line in partial states instead of “–”.
- Full states unchanged: seed still prints the 2-row schedule, ₦155,690 and “(24 months)”.
- Savings gate **72/72**.

## [0.7.174] - 2026-12-13: Savings-goal E34, error voice by cause

A34 found 1 MEDIUM / 2 LOW in the target-field error branch.

- Typed junk (`abc`) now gets the fleet's not-a-number sentence: **“"Target ₦" reads "abc": not a number. Retype it as a plain number.”** — it no longer claims the field was cleared.
- The “a cleared field is not a reached goal” clause now prints **only** for a genuinely empty field.
- A negative target leads with the demand and carries the rewrite as its own sentence: **“Enter a target greater than ₦0. "Target ₦" is negative: it is treated as ₦0.”**
- All other A34-proven voices unchanged: out-of-range rate with the 44px fix button, soft unit rails, cap and too-large sentences, goal-reached line.
- Savings gate **69/69**.

## [0.7.173] - 2026-12-13: Savings-goal E32, print surface

A32 found 1 HIGH / 2 MEDIUM: the 2-page PDF still carried every dead screen control, the Sample legend/jump copy, and the privacy paragraph.

- Print CSS now hides: theme picker, search/menu chrome, mode stepper, Copy/Share bar, Clear examples/Reset/Clear saved, Keep-planning CTAs (and their heading), jump links, “See breakdown”, the rates link, the skip link, the legend and the privacy notice.
- The share bar is tagged `data-print-hide` at injection, so every tool's Copy/Share drops without new selectors.
- Kept on paper: the receipt with ownership pills, the scope/assumption line, the year table, the method footnote and the disclaimer.
- Verified: PDF **2 pages**, zero visible interactive elements in print emulation, no legend/jump/privacy/CTA text; receipt ₦155,690 with 8 Example pills intact.
- Savings gate **66/66**.

## [0.7.172] - 2026-12-13: Savings-goal E31, blank time share

A31 found one HIGH: Time to goal with the monthly field empty still emitted `?mode=time&sav=` and a note saying **“I can save ₦0/month”**, while the page said **“Enter what you can save.”**

- `shareFmt()` now returns empty for an empty field; empty never normalizes to `0`.
- `syncShareData()` removes both `data-share-url` and `data-share-note` in Time mode until a monthly saving exists; filled ₦100,000 still emits `sav=100000` and **35 months**.
- Savings gate **65/65**.

## [0.7.171] - 2026-12-13: Savings-goal E30, shortcut provenance

A30 found 2 HIGH / 1 MEDIUM / 1 LOW.

- A rate quick-pick is now marked by `smartFields.markShortcut()`: the field carries a visible **Shortcut** badge, is excluded from `save()`, and is **not** restored as “Last used”. Live-local proof: chip 10% writes no `gwill-sf-*` key; reload returns the 15% seed; ownership says **“1 shortcut; 3 still our worked example”**; effective return says **Computed**, not Yours.
- The last-change line now ends **“Rate quick pick.”**
- **Clear examples** clears both Sample and Shortcut fields; the shortcut rate no longer survives, and the button hides when nothing site-written remains. The legend states the rule: it removes only our Sample/Shortcut values, never typed values.
- A30 correction: the earlier “stale preview context” claim was withdrawn after re-measuring `display:none`; no code was spent on it.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39 · savings-teaching **64/64**.

## [0.7.170] - 2026-12-13: Savings-goal E29, FAQ coverage and jump

A29 found 2 HIGH / 2 MEDIUM / 1 LOW in the three-question FAQ.

- Added **Target vs Saved** and **Monthly needed vs Time to goal** questions; the “already passed the target” answer now says it applies in Monthly needed mode and that Time to goal shows “Enter what you can save”.
- Added **15 vs 0.15 / months vs years** and **Example / Partly yours / assumed** answers. No duplicate of the nominal-rate question.
- Added a 44px **Questions about these fields ↓** jump at y779 to `#fx-faq-h`; it lands the heading at 76px, no overflow at 390/320.
- FAQ count **7** visible and **7** FAQPage questions, all schema answers plain text.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39 · savings-teaching **59/59**.

## [0.7.169] - 2026-12-13: Corrective NGX DPS + trailing-dot restore

Independent review caught two shipped defects.

**HIGH — NGX “DPS” included EPS.** The 2026-12-02 refresh read the PDF’s dividend column plus the EPS column for 7 of 8 stocks. The table now carries the **latest declared dividend per share only** — DANGCEM 45.00, BUACEMENT 10.00, MTNN 26.00, GTCO 1.00, ZENITHBANK 1.50, STANBIC 4.50, UCAP 0.30, NB 1.03 — and the chip provenance says “latest declared DPS”, never annual total. GTCO price corrected to **113.10** and STANBIC to **165.00** (the first price column is the market price; the second is the scrip/alternative column). `freq` is back to its prior metadata values; it is not used by `dividendProject()`.

**MEDIUM — bare trailing dot regression.** Grouping `6000000.` produced `6,000,000.`, which `pmHonest()` rejects after restore. A bare dot now becomes `.0` before grouping: **6,000,000.0**, figure **₦191,677**, “Partly yours” survive reload. Static gate pins the guard; live repro confirmed.

**Verified:** corrected GTCO chip reads **₦113.1 price / ₦1 latest declared DPS** in the built page; trailing-dot restore computes `₦191,677`; table vectors 94/0; staleness 0 tables.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39 · savings-teaching 53/53.

## [0.7.168] - 2026-12-09: A27-L1, restored raw money formatting

- A true return / remembered reload could restore Target as raw `6000000` while the page uses grouped naira. `groupDisplayValues()` now groups a plain digit string on the history repaint and after `restore()`; already-grouped, decimal and empty values are untouched, and the page's own `pm()` parser accepts the same number.
- Live proof: true-return Target **6,000,000**, figure **₦167,433**, ownership “Partly yours”; Back same; remembered 7,777,777 / 222,222 restores grouped, **₦269,121**.
- Savings-teaching gate **52/52**.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.167] - 2026-12-09: Savings-goal E28 cross-tool links; NGX table refresh

**E28 (A28 M1):** the two calculators the savings-goal article names now have real targets. A “Keep planning” row links to the Inflation-Adjusted Savings Calculator and the Naira Value Calculator; the note says plainly that they answer a different question and **do not carry this goal's target or saved amount**. Both CTAs are 97px high and fit 390/320 without overflow.

**A28 L1 kept as a resource:** “Check today's actual rates” still opens the comparator with its own sample, not the savings result. It is a rates resource, not a result handoff.

**Maintained NGX table:** re-checked against the **NGX Daily Official List (Equities) for 02/12/2026**, the table and curated examples now carry one stamp: `2026-12-02`. Prices and dividend-per-share values refreshed; the pinned vector expectation was updated with them. `check-maintained-staleness` is green (0 tables needing recheck), not date-silenced.

Gates: build 84 · check **8/8** · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39 · savings-teaching **51/51**.

## [0.7.166] - 2026-11-28: Savings-goal E27, Back-forward ownership

A27 found 1 HIGH and 1 LOW.

- **H1:** a `clearStaleSeedBadges()` pass now runs before the history repaint. If a bfcache-restored field still carries `data-sd` but its value differs from the server default, the marker is removed first; the page's trust sync then labels the visible values “Partly yours: 2 fields yours; 2 still our worked example.” Live Back proof: 6,000,000 / 1,000,000 → ₦167,433 → Partly yours, last-change hidden.
- Untouched seed fields still re-arm as Example; Reset/Back returns Example; true-return/reload/Restore paths unchanged.
- **L1 recorded:** true-return Target still paints raw `6000000` vs stored `6,000,000`; figure correct, A13 formatting class, not a memory rewrite.
- Gate now 50 checks; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.165] - 2026-11-28: Savings-goal E25, night toggle boundary

A25 found 1 MEDIUM: the off-state Remember toggle track was #211f1a on #0d0b08 — 1.00:1 against its own fill, 1.19:1 against the page.

- Scoped `[data-theme="dark"] .tgl-track` to `background: var(--surface-3); border-color: #8a7c63`. Measured border vs page **4.81:1**, border vs fill **4.26:1**; the 16px thumb and checked gold state are unchanged.
- Light mode untouched. Gate now 49 checks; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.164] - 2026-11-28: Savings-goal E23, reader-language labels and hints

A23 found 1 HIGH, 2 MEDIUM, 1 LOW.

- **H1:** the rate hint is now action-first and 26 words: “Enter the yearly rate your bank shows (the nominal rate, before monthly interest). 15 means 15%, not 0.15. The receipt shows what one year actually pays.”
- **M1:** labels are reader language: “Saved so far ₦”, “Yearly interest rate %”, “Yearly return after monthly interest”. The old “Have now”, “Annual interest rate” and “Effective annual yield” are gone from the rendered page (annual 0, effective annual yield 0, yield 0).
- **M2:** the yearly-return note is 26 words, down from 50: “Enter the nominal yearly rate before monthly interest is added. The yearly return above is what one full year actually pays after that interest is added.”
- **L1:** the rate error, “Fix the yearly rate”, share note, delta line and missing-field names all moved with the rename. The FAQ now asks “before or after monthly interest?” and points to the yearly-return row.
- 320/390 layout unchanged: no horizontal overflow; chips 44px; first field y816/1021 (recorded layout limit, not claimed fixed).
- Gate now 48 checks; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.163] - 2026-11-28: Savings-goal E22, low-numeracy unit rails

A22 found 1 HIGH and 1 MEDIUM.

- **H1:** the rate hint now says “Enter 15 for 15%, not 0.15.” A soft rail appears for any rate above 0 and below 1: “Check the rate: 0.15% is less than 1%. If you meant 15%, enter 15.” It never refuses the figure; the visitor decides.
- **M1:** the Months hint now says “Enter months, not years: 2 years is 24 months.” A soft rail appears for 1–11 months: “Check the unit: 2 months means 2 months. If you meant 2 years, enter 24 months.”
- Rails are hidden at seed, 15%, 12 months and all normal values; no horizontal overflow at 390 or 320; chips stay 44px high (two rows at 320).
- Gate now 46 checks; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.162] - 2026-11-28: Savings-goal E21, cap and scenario boundaries

A21 found 1 HIGH, 1 MEDIUM, 1 LOW.

- **H1:** exact 1,200 months is now capped (`>= 1200`, not `> 1200`), and a sub-₦1 monthly requirement gets its own withheld state: “Monthly below ₦1”, warning names the deadline/cap, table and progress clear, effective yield dashes. No more ₦0/month beside a ₦10,000,000 total and ₦9,999,950 interest.
- **M1:** the no-income state now dashes the effective-yield row and replaces its note with “No effective yield until a plan has a target.”
- **L1:** a short scope line above the fields: “This plan assumes the same amount saved at the end of each month; weekly or irregular savers should enter a monthly equivalent.” Measured first field y816 (scope at y715), still within the phone flow.
- Salary/market/student/retiree and goal-reached figures unchanged. Gate now 43 checks; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.161] - 2026-11-28: Savings-goal E20, trust coverage on every receipt figure

A20 found 1 HIGH and 2 MEDIUM.

- **H1:** zero-month receipts keep their row trust badges. The preview still hides its own pill for “No time left”, but `receiptHasFigure` now recognises the ₦0/₦500,000 rows and keeps their Example/ownership pills; invalid and blank states still remove every badge.
- **M1:** “Progress to goal” now has its own pill: Example when Target/Have are both sample, Partly yours when one is typed, Yours when both are typed. It hides with the progress row.
- **M2:** `#sg-fig` and `#sg-sub` no longer auto-inject a trust pill into `.receipt`; the stray bottom “Example” is gone and Reset no longer duplicates it. Seed/reset both have exactly 7 row badges (6 figures + progress + yield) and no receipt-level stray.
- Gate now 39 checks; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.160] - 2026-11-28: Savings-goal E19, confidence calibration

A19 found 3 HIGH and 1 MEDIUM.

- **H1:** seed context is now “15% assumed annual rate”; typed rates say “10% your annual rate”. “Quoted” appears nowhere in the preview. The static and dynamic strings agree with the page’s own “quick picks are not market quotes” line.
- **H2:** the delta baseline is captured on field focus, not refreshed on every keystroke. Keyboard typing `6000000` now ends “up ₦35,987 to ₦191,677” (was “up ₦191,677 to ₦191,677”); single-event fills keep their correct line.
- **H3:** `#sg-progress-row` hides whenever the preview has no figure. Time mode → ₦100,000/month → Clear now hides the stale “0% · ₦6,000,000 left” while the figure asks for the missing saved amount.
- **M1:** effective yield has its own `Example`/`Last used`/`Yours` pill derived from the rate field, not the whole-plan state; seed 16.08% is Example, fully typed 10.47% is Yours.
- Gate now 36 checks; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 (CHROME_BIN 1255) · test:calc 131/0/7 + salary contract 39/39.

## [0.7.159] - 2026-11-28: Savings-goal E18, pre-hydration input and JS-off notice

A18 found 1 HIGH and 1 MEDIUM.

- **H1:** an inline head listener marks any real `input`/`change` as `data-sf-touched` before the module boots. `normalizeToDefaults()`, restore and the seed marker now skip touched fields, so pre-hydration typing survives. Proof: delayed-module load + fill `6000000` → **`6000000` / ₦191,677** on **3/3** runs, with the Sample badge removed; before this it reverted to `5,000,000` / ₦155,690 every time.
- Browser form restoration does not fire `input`, so it is still normalized away; the A27 protection is unchanged.
- **M1:** added a `<noscript>` notice: “JavaScript is off: the example figure below is server-rendered, but changing the fields needs JavaScript.” The server figure and editable input remain, but the dead recompute is explained.
- A18’s passing paths are untouched: 4G LCP 1,700 ms, 3G median 2,280 ms, CLS 0.001, cold 95,654 B, input handler 9–41 ms.
- Gate now pins the pre-hydration marker, touched-field skips and the notice; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.158] - 2026-11-28: Savings-goal E17, light-theme contrast

A17 found 1 HIGH, 2 MEDIUM, 1 LOW in the light theme; dark measured clean.

- **H1:** light preview figure, “See breakdown”, “Check today's actual rates”, “Fix the annual rate” and the input focus ring now use `--gold` #b45309, not `--gold-b` #f59e0b. Measured ratios: figure 4.77, fix 5.02, rate link 5.02, focus 4.77, all above their thresholds. Dark keeps bright gold because `--gold` is #f59e0b there.
- **M1:** `(24 months)` now uses `--dark-dim` #8f8575 on the permanently dark receipt: **5.41:1**, up from 3.69.
- **M2/L1:** always-dark drawer and mobile header accents use bright gold; the light mobile header keeps `--gold` on its white surface. Only the decorative `aria-hidden` ◆ remains below 3:1 and is exempt as decoration.
- Dark theme re-measured **0 failures**. Gate pins the light tokens, focus ring and drawer scopes; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.157] - 2026-11-28: Savings-goal E16, accessible names and table semantics

A16 found 1 HIGH, 3 MEDIUM, 2 LOW in the accessibility tree.

- **H1:** the generated Sample badge is now `aria-hidden="true"`; the AX names are exactly “Target ₦”, “Have now ₦”, “Annual interest rate %” and “Months” instead of ending in “SAMPLE”.
- **M1:** `sg-rate-hint` and `sg-sav-hint` are associated with their inputs; the AX rate description is the nominal/effective explanation.
- **M2:** the year-by-year table has a visually hidden caption (“Year-by-year path to the goal”) and `scope="col"` on all four headers; AX table name is no longer empty.
- **M3:** `#sg-last-change` is now `role="status"`; a Months 36 edit announces the delta as well as the figure.
- **L2:** preview and receipt are named groups (“Current answer preview”, “Save monthly”); the dead `aria-label` is now exposed.
- **L1 recorded:** the article “Savings goal questions” and FAQ “Questions” headings still both exist; their questions are not exact duplicates, and consolidating them belongs to the content pass, not this semantics fix.
- Gate now pins 25 checks; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.156] - 2026-11-28: Savings-goal E15, keyboard recovery at the rate field

A15 found 1 MEDIUM: entering 99,999% produced a warning with `tabIndex="-1"` and no recovery action; Tab moved to Months.

- Added `#sg-fix-rate`, a 44px **Fix the annual rate** button immediately after the rate hint. It appears only on the out-of-range path and is hidden again as soon as the rate is valid.
- Enter on the button focuses and selects `#sg-rate`; the warning remains `aria-live="polite"`.
- Keyboard proof: rate 99,999 → button visible h44 → Tab from rate reaches it → Enter focuses rate → 15% hides the button and warning.
- Boundary: 100% stays valid, no recovery button, ₦22,678.
- New gate checks pin the button, its focus handoff and its hide-on-valid path; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.155] - 2026-11-28: Savings-goal E14, reproducible sharing

A14 found 2 HIGH.

- **H1:** the copied/WhatsApp payload now ends with the four inputs: “Target ₦6,000,000 · Have now ₦1,000,000 · Annual rate 10% · 36 months” (time mode names the monthly saving).
- **H2:** Copy/WhatsApp now carry a query URL (`?target=6000000&have=1000000&rate=10&months=36`; time mode uses `mode=time&sav=100000`). The URL is built only for sharing — typing never rewrites the address bar. On load, params are applied after `smartFields.register`/`sfBind`, before render. Fresh-context proof: typed URL opens at 6,000,000 / 1,000,000 / 10 / 36 → **₦111,336**, Yours; time URL opens at **40 months**.
- The generic `shareText` now prefers `data-share-url` when a receipt publishes one; other tools keep `location.href`.
- Gate now pins the share URL, the post-register application order, and the input note; check 8/8.
- Ownership and no-figure stand-down from E12 still hold.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.154] - 2026-11-28: Savings-goal E12, result-action honesty

A12 found 1 HIGH, 1 MEDIUM, 1 LOW.

- **H1:** Copy/WhatsApp ownership now reads the trust pills. Seed → “Our worked example, not your figures.”; one edit → “Partly yours: your entered numbers plus our worked example for the rest.”; all typed → “Your figures, estimate only.” Proven from the clipboard at each state.
- **M1:** the share bar stands down whenever the receipt has no figure: blank and 99,999% states hide the bar, disable Copy, and do not offer a payload. A MutationObserver keeps it in step with every render, including Reset and invalid paths.
- **L1:** secondary Copy/Share remain at the foot of the receipt (876px below the detailed figure); the adjacent 44px **See breakdown** at 56px below the preview is the primary next step. Recorded as a low limit, not moved (a shared-bar move affects every tool).
- New gate assertions pin the trust-pill ownership and the no-figure stand-down; check 8/8.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.153] - 2026-11-28: Savings-goal E11, progress comparison

A11 found 1 MEDIUM.

- **M1:** added a live **Progress to goal** receipt row: seed **10% · ₦4,500,000 left**; Target ₦6m → **8.3% · ₦5,500,000 left**; Have ₦1m → **16.7% · ₦5,000,000 left**; goal reached → **100% · ₦0 left**. Derived from the same target/saved values, both modes.
- The row hides with `–` on blank, invalid/out-of-range and other failure paths; document stays 390px wide; 0 page errors.
- `check-savings-teaching` now pins the progress row, its percent/remaining copy and its failure withholding (check 8/8).
- Held: no “honest average” benchmark — no dated Nigerian source; not invented.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.152] - 2026-11-28: Savings-goal E10, worked-example teaching

A10 found 2 HIGH, 1 MEDIUM.

- **H1:** article now says “In our worked example, a ₦5,000,000 goal…” — the same target as the seed. New `scripts/check-savings-teaching.mjs` gate pins the seed target and the article number (now 8/8 check gates).
- **H2:** added a live last-change line under the preview. Target ₦5,000,000 → ₦6,000,000 prints “Target ₦6,000,000: monthly saving up ₦35,987 to ₦191,677.” Already-saved edit prints the mirrored down line; deltas use the rounded displayed values. It hides on Clear, Reset, invalid/out-of-range values, mode changes and history repaints.
- **M1:** partial ownership now reads “Partly yours: 1 field yours; 3 still our worked example.”; full typed state remains Yours; seed remains Example.
- Verified local: seed pill Example/no delta line; target edit partial + up ₦35,987; have edit down ₦24,244; Reset restores Example/no line; invalid 99999% hides both; 0 page errors. E9 plain-language regression held.

Gates: build 84 · check 8/8 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.151] - 2026-11-28: Savings-goal E9, first-use jargon

A9 found 1 HIGH, 3 MEDIUM, 1 LOW.

- **H1:** hero badge now reads “Interest on interest · added monthly”; receipt method line now reads “Monthly saving · interest earned on interest”. The first visible “compound interest” is the article sentence that defines it in the same line (page-y 3480; gap 0).
- **M1:** preview context says “15% quoted annual rate” instead of “15% nominal” above the fold; the precise nominal/effective pair stays on the receipt.
- **M2:** rate hint now glosses “effective yield — what one full year actually returns” at its first occurrence (y1014).
- **M3:** copy glosses “fixed deposit (money locked for a set term)” and “money-market fund (money pooled for short-term lending)” at first use.
- **L1:** cap rail says “This plan is capped at 100 years…” instead of “Horizon capped…”.
- E8 regression re-proved: trust pills, comparator link, no unsourced 10–15%, verified FAQ figures.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.150] - 2026-11-28: Savings-goal E8, trust and ownership

A8 found 1 HIGH, 2 MEDIUM, 1 LOW.

- **H1:** removed the unsourced “Most Nigerians … 10-15% is a sensible planning rate” claim and the stale “Ranges below are indicative” line. The rate field is now framed as the visitor's actual quote; the 4–15% chips are described as shortcuts, not market quotes. Added a live 44px link to the savings-rate comparator.
- **M1:** receipt and first-screen preview now carry Example / Yours / Computed / Last used pills. Fixed `sfFig` so an omitted trust argument auto-computes (the documented behaviour), and re-judged the pills after smart-fields clears Sample markers in the same input event. Seed → Example, typed-all → Yours, blank → no pill.
- **M2:** FAQ now uses the engine's own figures: 0% needs ₦187,500/month vs 15% ₦155,690 (₦31,810 less), verified live.
- **L1:** removed “Ranges below” from the copy.
- Also fixed the trust-condition bug in `src/data/tool-fields.ts` shared by all tools; gates are unchanged.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.149] - 2026-11-28: Savings-goal E7, mobile thumb targets

A7 found 2 MEDIUM, 1 LOW.

- **M1:** all six rate quick-picks were 34px high. Now **44px** with 8px gaps; live touch probes: 4% center selects 4%, taps 3px below and in the gap select nothing.
- **M2:** the strip split 4%/6% onto the heading row and 8–15% below. Heading now sits on its own line, and all six chips share one row (x41–349 at 390).
- **L1:** the first screen cut Have now at y847. Mobile `.tgrid` gap tightened 14→10px; Have now now starts at **y843**, above the 844px fold (full field still needs a scroll; recorded, not overclaimed).
- Chip widths 44–45px, no horizontal overflow; mode/fields/link/reset remain ≥44px.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.148] - 2026-11-28: Savings-goal E5, blank-to-first-figure guidance

A5 found 1 HIGH, 2 MEDIUM, 1 LOW.

- **H1:** partial fills showed `–` with no remaining-fields guidance. Added a live `sg-guide` above the fields: “Enter your numbers; no figure is shown until they are all known. Still needed: Target, Have now, Annual rate, Months.” It updates field-by-field and hides when all four are known.
- **M1:** Clear examples now scrolls/focuses the first empty field (Target in the blank state) instead of leaving the visitor at the bottom of the page.
- **M2:** the Sample legend hides when there are no visible Sample badges (blank/typed states) and returns on Reset.
- **L1:** the preview now says “Enter a target” / “Enter what you have saved” / “Enter an annual rate” / “Enter months” instead of a bare dash.
- Time mode’s missing-field list names “Monthly saving”, not the hidden Months field.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.147] - 2026-11-28: Savings-goal E4, error-state guardrails

A4 found 2 HIGH, 1 LOW.

- **H1:** typing `99999` in the rate field printed **"Save monthly ₦0"**, no warning, and 66-digit interest/total figures. Rates above **100% nominal** now return **"Rate out of range"**, a named warning, withheld rows and a withheld effective yield; the guard sits after the warning/table references, so no page-error path.
- **H2:** zero months now fills the receipt consistently: **Monthly saving ₦0**, **Already saved ₦500,000**, **Your deposits (0 months) ₦0**, **Interest ₦0**, **Total ₦500,000**. No total without its parts.
- **L1:** `Your deposits (N months)` is cleared on every non-success path; blank, garbage and Time-mode empty no longer keep a stale `(24 months)` label.
- Verified matrix: blank/garbage/negative/zero-months/absurd-rate/time-empty all recover cleanly; zero page errors.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.146] - 2026-11-28: Savings-goal E3, receipt reconciliation

A3 found 2 HIGH, 1 MEDIUM, 1 LOW.

- **H1:** receipt had total and interest but no starting balance or deposit line. Added **Monthly saving**, **Already saved**, **Your deposits (N months)**, **Interest earned**, **Total at deadline**; the seed rows add to ₦5,000,002 and the receipt now states the ₦2 rounding difference against the ₦5,000,000 total.
- **H2:** Time-to-goal now shows the visitor's actual **₦100,000/month** saving and prices the real path: 35 months, deposits ₦3,500,000, interest ₦1,129,405, projected total ₦5,129,405. The year table uses `compoundSchedule` with the same saving, not the level payment for the target.
- **M1:** “Annuity-solved” replaced with **“Monthly saving with compound interest”**; the summary no longer repeats total/interest above the rows.
- **L1:** zero-rate footnote is now “A 0% rate adds no interest…” instead of claiming it earns more.
- Error paths clear all derived rows before rendering, so no stale figure survives a blank or invalid field.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.145] - 2026-11-28: Savings-goal E2, field comprehension

A2 found 1 HIGH, 2 MEDIUM, 1 LOW.

- **H1:** the answer strip showed "Save monthly ₦155,690" without the 15% / 24-month assumptions while Rate and Months sat below the 844px screen. Added **"at 24 months · 15% nominal"** to the strip; it reads the live fields and updates to `saving ₦X/month` in Time-to-goal mode.
- **M1:** "Annual rate % (nominal)" → **"Annual interest rate %"**, with the nominal/effective explanation moved to the hint and effective-yield row.
- **M2:** Have now hint: **"What you have already saved for this goal."**
- **L1:** Months hint: **"Months from today: 2 years is 24 months."**
- Target/Have now remain grouped; Sample legend unchanged; preview stays visible above the fields.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.144] - 2026-11-28: Savings-goal E1, first-use flow

A1 found 2 MEDIUM, 1 LOW.

- **F1:** first figure was at y1092 below the 844px fold; editing Target updated the receipt off-screen. Added a compact answer strip above the fields — **“Save monthly ₦155,690 · See breakdown”** — wired to the same render via MutationObserver; a Target edit now changes it to ₦335,623 at y509 with scrollY 0.
- **F2:** four Sample pills had no explanation before the form. Added **“Sample means our worked example, not your numbers: type over any value to replace it.”** before Target.
- **F3:** cold Target/Have now values now render grouped (`5,000,000` / `500,000`) like the receipt.
- Full receipt keeps its id `sg-receipt`; “See breakdown” jumps to it. The preview is not a live region (the receipt remains the announced figure).

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + salary contract 39/39.

## [0.7.143] - 2026-11-27: Salary-tax A40 safety, no automatic salary URL

The final safety probe found typing a salary rewrote the address bar and browser history with the full receipt, even with Remember off. It was local-only (no network/POST), but it contradicted the "not kept between visits" copy on a shared device.

- Removed the automatic `input` → `history.replaceState` URL sync. The address bar stays clean while typing.
- Copy result and WhatsApp still call `syncUrlNow()` synchronously before reading the link, so the intentional share URL carries all eight fields.
- The salary UX contract grew to **39 assertions**: typing leaves `location.search` empty; Copy result writes the salary/pension share URL.
- Safety recheck: no salary in storage (only FX ticker), no cookie, no POST, no salary in any request; Copy result is the only URL write.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 + contract 39/39.

## [0.7.142] - 2026-11-27: Salary-tax E39, suite-vs-human parity

A39 found the salary UX grammar had no automated contract, and the existing UX parity gate was not in CI.

- Added `scripts/salary-ux-contract.mjs`, **36 browser assertions**: seed/reload Sample badges and ownership, malformed gross, NHF rail length, shortcut provenance, empty-state aria/save/EXEMPT, reset period, annual units, budget/gross handoffs, 8 FAQs + plain schema, 320 figure fit, print controls/article hides.
- Added `npm run test:ux`; folded the salary contract into the existing `test:calc` behavioural step so CI runs it without a workflow-file change (GitHub OAuth lacks workflow scope; `check:ux` stays a local gate).
- The contract caught a real reload regression: browser form restoration stripped all eight Sample badges, so Clear examples had nothing to clear and the seed read "Your figures". `rearmSeedBadges()` restores only untouched seed values after history restore; restored pension/shortcut markers are left alone.
- Remaining non-automated areas: A25 dark contrast, A26 touch/physical device, A37 decision trade-offs, A38 week-later human behaviour. Manual audits retained.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7 · test:ux 36/36.

## [0.7.141] - 2026-11-27: Salary-tax E35, empty-state voice

A35 found 2 HIGH and 1 MEDIUM.

- **H1:** with every field blank, the band note printed "EXEMPT (minimum wage)". It now requires `grossKnown && gross > 0 && r.exempt`; the note still prints for a real entered gross ≤ ₦70,000.
- **H2:** the dashed take-home aria-label said "until the highlighted field is corrected" in a waiting state. Blank states now say "Take-home: enter your numbers to see it."; malformed/error states keep the correction wording.
- **M1:** `st-save` claimed "Old vs new bands compared…" with no gross, or just "–" with blank details. It now says "Old vs new bands wait for your gross", "need a salary above ₦0", or "Fill the blank fields to compare…".
- All-filled state unchanged: ₦356,980, correct aria, real winner line.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.140] - 2026-11-27: Salary-tax E34, error-message voice

A34 found 2 HIGH and 1 MEDIUM.

- **H1:** malformed gross `12.5.5` produced the headline "No salary". `grossZero` now requires `!grossBad`; malformed/negative/absurd input is withheld as `–`, not described as no salary. A typed `0` still says No salary.
- **H2:** the NHF out-of-range rail carried the full NHF Act citation and Last checked date; replaced with "NHF has no statutory ceiling. Confirm the figure on your payslip; the 2.5% guide is in the field hint." The citation stays in the field hint/Sources.
- **M1:** recovery text and Go-to button concatenated as "until you do.Go to …"; `warnText` now ends with a space.
- Pension 150, bonus absurd and two-blank lines unchanged except the separator; pension `abc` stays a withheld summary with a human field rail.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.139] - 2026-11-27: Salary-tax E32, print/paper path

A32 found 1 HIGH and 1 MEDIUM.

- **H1:** print carried dead screen controls: Monthly/Annual, GROSS/PERIOD/RESULT/CLEAR, Use this and the example chips. All are now hidden in print.
- **M1:** print included the full 2,195 px article and eight FAQs — 8 A4 pages. `.fx-copy.art-body` is now hidden in print (specificity beats `article.css`'s `display:block!important`), giving a 5-page result-plus-method worksheet.
- Added `break-inside:avoid` to the receipt/tables; print inputs are white with #111 text and #999 border.
- Existing hides kept: ticker, header, drawer, footer, ads, `.sf-ctrls`, `.sf-share`, `#st-next`, `#st-memory-note`, `.st-seed-teach`.
- Print is 0 visible buttons; monthly ₦352,700 and annual ₦4,195,200 both retain their labels and `/yr` units.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.138] - 2026-11-27: Salary-tax E31, toggle units

A31 found 1 MEDIUM.

- **M1:** the band table's "Slice ₦" and "Tax ₦" columns never said the figures are annual. Caption now says "annual tax per slice"; headers are "Slice ₦/yr" and "Tax ₦/yr". No values or layout changed.
- Monthly/Annual otherwise verified: "Take-home monthly" ↔ "Take-home per year"; `/mo` ↔ `/yr` comparison; annual rent and monthly inputs stay explicit; Reset keeps the chosen period; quick-check table is explicit.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.137] - 2026-11-27: Salary-tax E30, disclosure honesty

A30 found 2 HIGH and 1 MEDIUM.

- **H1:** reload cleared the gross Sample badge, said "Partly yours: 1 field yours" and printed a last-change line for a change nobody made. `historyRepaint` now suppresses badge stripping and last-change during the A27 `pageshow` repaint; reload keeps all eight Sample badges and reads "Ours, not yours".
- **H2:** "take-home -₦179,420/mo" read as a negative take-home. It now says "take-home down ₦179,420/mo" (or "up").
- **M1:** "Use this" / quick-check values were counted as "yours" and survived Clear examples with no provenance. Offer fields now carry `data-shortcut` (`minimum-wage`) and chips `example`; ownership says "1 field from a shortcut"; last change is prefixed "Minimum-wage shortcut." or "Example chip."; typing over the field clears the marker. Clear examples copy now names shortcut/example values as staying.
- Clear examples after a shortcut leaves a partial form with the fill-all-eight rule; recorded as a limit, not an extra notice.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.136] - 2026-11-27: Salary-tax E29, FAQ-as-help

A29 found 2 HIGH, 2 MEDIUM, 1 LOW.

- **H1:** no FAQ for gross vs take-home. Added "What should I enter as my monthly pay before tax?" (gross = basic + housing + transport, before pension/tax; not net).
- **H2:** no FAQ for payslip mismatch. Added "Why doesn't this match my payslip?" (one-employer estimate, payroll order, bonus timing, second job).
- **M1:** rent FAQ lacked the monthly→annual conversion; now includes ₦60,000/month = ₦720,000/year and the 20% cap.
- **M2:** bonus FAQ used "marginal band rate" and 76+ words; rewritten in plain language.
- **L1:** FAQPage JSON-LD carried raw `<a>` markup in `acceptedAnswer.text`; `faqText()` now strips tags for schema, visible links unchanged.
- FAQ count 5 → 8. The FAQ remains below the article at y≈13,163; a jump link is recorded as a layout limit, not added.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.135] - 2026-11-27: Salary-tax E28, cross-tool handoff

A28 found 2 HIGH.

- **H1:** salary "Plan this take-home" opened the 50/30/20 budget at its ₦250,000 sample. All salary→budget links now carry `?income=<visible monthly take-home>`; the budget validates and applies it after register (Sample cleared).
- **H2:** salary→gross-to-net links carried nothing, and gross-to-net's `?gross=` deep link was wiped by E27's boot normalization. Salary links now carry `?gross=<take-home>`; gross-to-net applies the query after register.
- Withheld figures remove the parameter rather than carrying a bad number.
- Theme and Remember consent persist across salary → budget → savings; the salary handoff overrides a remembered budget income because it applies after register.
- Budget→savings stays a generic link: the savings goal needs a target and opening balance the budget cannot know. Recorded as a limit.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.134] - 2026-11-27: Salary-tax E27, interruption recovery

A27 found 2 HIGH and 1 MEDIUM in the shared smart-fields spine.

- **H1:** Reset and "Clear my saved numbers" were undone by reload: browser form restoration put pre-Reset values back, and the spine re-saved them. Boot now normalizes to server `defaultValue`/`defaultChecked`/`defaultSelected`, restores only consent-backed remembered fields, and does not persist a value equal to the server default.
- **H2:** a back-forward return could pair new inputs with an old receipt (`460000/14` beside `₦229,060`). `pageshow` now repaints reload/back-forward states from the fields on screen; back_forward preserves the visitor's values, reload restores defaults plus remembered fields.
- **M1:** browser-restored values bypassed the "never saved" copy when Remember was off. Server-default normalization now keeps gross/rent at the worked example on reload.
- `storageReady` suppresses writes until load; dismissed-seed traces are cleared at register.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.133] - 2026-11-27: Salary-tax E25, night use

A25 found 1 HIGH.

- **H1:** dark input boundaries were 1.06:1 (`#211f1a` border on `#1c1a15` fill); unfocused fields disappeared into the card at night. Scoped dark border set to `#8a7c63` = 4.26:1 against the fill, 4.81:1 against the page. Verified on all eight fields at 390 and 320; light theme unchanged.
- Night proof: first paint dark (no flash), System follows OS light/dark without reload, `theme-color` matches, 329 text runs pass contrast, focus ring amber 2 px.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.132] - 2026-11-26: Salary-tax E23, low-literacy path

A23 found 2 HIGH and 1 LOW.

- **H1:** specialist labels replaced with plain ones: "Monthly pay before tax ₦", "Housing fund monthly ₦", "Health insurance monthly ₦", "Life insurance monthly ₦".
- **H2:** field hints now open with the action (pension 76→68 words, bonus 73→58, rent 57→44) and the result reads "Tax … a month · income you pay tax on … a year"; "EXEMPT (minimum wage)" → "no tax (at or below minimum wage)".
- **L1:** error copy says "No answer" and "Cannot work this out yet." instead of "verdict"/"CANNOT SCORE".
- Recon parser re-pinned to the new plain result string.
- Maintained FX history seed refreshed with committed USD/NGN snapshots through 13 Nov 2026 (staleness gate was at 46 days).

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.131] - 2026-11-26: Salary-tax E22, low-numeracy path

A22 found 1 HIGH, 1 MEDIUM and 2 LOW.

- **H1:** annual rent accepted a monthly figure silently. Label is now "Annual rent (12 months) ₦"; hint gives "₦60,000 a month is ₦720,000 a year"; a soft rail appears when annual rent is less than one month's gross.
- **M1:** all visible `₦k/₦m` shorthand expanded (hero, verified, FAQ, receipt foot, chips).
- **L1:** pension hint adds "Leave 8 if you are not sure."
- **L2:** chips now read "Example: ₦300,000 after tax" and stay 44 px high.

320/390 overflow 0; zero shorthand in the rendered body. Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.130] - 2026-11-26: Salary-tax E21, scenario scope

A21 walked the calculator as a salary earner, a trader, a retiree and a student. 1 HIGH and 1 MEDIUM.

- **H1:** a trader and a retiree got a confident salary take-home with no scope warning. Added a visible pre-form line: "Salary/employment PAYE only. Business, freelance and pension income are not covered.", plus a FAQ for self-employed/trader/retired visitors.
- **M1:** gross 0 printed ₦0 + "EXEMPT (minimum wage)" while demanding a gross above ₦0. Gross 0 now shows "No salary", dashes every derived cell, hides ownership/next action, and keeps the demand. The zero gate distinguishes it from empty.
- Scope line 77 px at 390 / 102 px at 320, zero overflow.

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.129] - 2026-11-26: Salary-tax E20, mid-program review fixes

A20 re-measured A1–A19 on the live build: 18 promises held, 3 regressions found.

- **R1 HIGH:** a shared URL with the visitor's values was painted with all eight Sample badges and said "Ours, not yours." Boot order fixed: `smartFields.register()` runs before `applyUrlState()`, so URL input events clear the seed badges. Shared load now has 0 Sample fields and "Your figures, estimate only."
- **R2 MEDIUM:** "What next" stayed visible when the figure was "–" after invalid input or Clear. It now hides when gross/detail is bad, fields are blank, gross is unentered, or the result is out of range; it shows on a valid figure.
- **R3 LOW:** memory restore showed two "Partly yours" notices. The specific `#st-mixed` note now suppresses the generic E19 marker; Copy/WhatsApp still says "Partly yours."

Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7. 320 px overflow 0.

## [0.7.128] - 2026-11-26: Salary-tax E19, confidence calibration

A19 found 1 HIGH, 2 MEDIUM and 1 LOW ownership/confidence defects.

- **H1:** a one-field edit is now marked "Partly yours: 1 field yours; 7 still hold our worked example." at the receipt, comparison and verdict; Copy/WhatsApp says "Partly yours" instead of "Your figures."
- **M1:** ownership is badge-based, not value-based; typing the same number as the seed no longer leaves "Ours" on a receipt whose field badge has cleared.
- **M2:** `#st-seed-teach` and `#st-gap-note` hide on the first non-seed edit; Reset restores them.
- **L1:** a fully-typed receipt shows "Your figures, estimate only." at the figure while the shared text stays "Your figures."
- Withheld figures show no ownership marker.

Verified states at 390: seed = Ours; gross-only = Partly yours; all-typed = Your figures; gross=300000 = Partly yours. Copy payload matches each state. Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.127] - 2026-11-26: Salary-tax E4b, error-recovery regression

A4b found 4 HIGH, 1 MEDIUM and 1 LOW recovery defects.

- **H1:** absurd bonus no longer claims "No figures are shown"; the regular ₦243,820 stays, bonus rows stay "–", and the comparison says "Bonus not priced."
- **H2:** out-of-range now withholds every derived receipt cell (sub, pension, NHF/NHIS/life, reliefs, PAYE) instead of printing ₦0 tax/taxable beside "Out of range".
- **H3:** pension above 100% is a real field error with `aria-invalid`, `aria-errormessage`, a notice at the field and a Go-to button; all figures withhold.
- **H4:** the recovery scroll now works at any viewport, not only when the keyboard shrinks the view; error notice and button are scrolled fully into view.
- **M1:** error copy uses visible labels only; no more `#st-rent`/`#st-nhf`/`#st-bonus` selectors in user text.
- **L1:** withheld figures announce "Take-home: not available…" instead of "Take-home: – a month".

Verified: all five error states have field + notice + button fully visible at 844 px; zero `#st-` strings; over-range ten dashes; pension 150 invalid and withheld. Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.126] - 2026-11-26: Salary-tax E17, first-time plain language

A17 found 1 HIGH, 3 MEDIUM and 3 LOW plain-language defects.

- **H1:** the hero badge now says "Nigeria Tax Act 2025" instead of "NTA 2025"; no bare acronym before its expansion.
- **M1:** the hero explains rent relief in plain words ("cuts the income you pay tax on by 20% of your yearly rent") at first use.
- **M2:** the 61-word period paragraph is now 34 words and drops the "verdict"/"receipt" metaphors; "result" and "rows below" instead.
- **M3:** "Pension %" → "Pension contribution %"; "Other reliefs monthly ₦" → "Other deductions monthly ₦".
- **L1/L2:** "CPS" and "NRS" expanded at their citations.

No clipping at 320 or 390; all labels fit. Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.125] - 2026-11-26: Salary-tax E16, screen-reader journey

A16 found 1 HIGH, 2 MEDIUM and 2 LOW accessibility defects in the accessibility tree.

- **H1:** all eight field hints now have ids and each input has `aria-describedby`, so a screen reader hears the guidance, not just the label.
- **M1:** the three tables now have visually hidden captions (quick-check answers, old vs new bands, band breakdown).
- **M2:** invalid fields now carry `aria-errormessage="st-warn-text"` alongside `aria-invalid`; both clear when valid.
- **L1:** jump buttons now announce their destination ("Jump to monthly gross field", etc.).
- **L2:** gross error grammar fixed ("Monthly gross ₦ is not a figure we can read, so…").

Verified in the AX tree: 8/8 field descriptions, 3/3 table names, 4/4 jump names, error attributes set and cleared, captions 1×1 px with zero overflow. Gates: build 84 · check 7/7 · check:ux 33/33 · test:calc 131/0/7.

## [0.7.124] - 2026-11-26: Astro toolchain updated to latest

- `astro` 7.3.8 → **7.4.13** (latest on npm), `@astrojs/check` 0.9.10 → 0.9.12, `@astrojs/markdown-remark` 7.3.2 → 7.3.10, installed together to avoid version skew.
- Lockfile refreshed; 0 vulnerabilities.
- Full gates on the upgraded toolchain: build **84 pages**, check 7/7, check:ux 33/33, test:calc **131 pass / 0 fail / 7 skip**.
- TypeScript stays on 5.9.3 deliberately: npm's "latest" is 7.0.2, a major jump the Astro toolchain does not ask for.

## [0.7.123] - 2026-11-26: Theme button matches neighbours on touch

Root cause found: `article.css` has a `@media (pointer: coarse)` rule that enlarges `.msearch`, `.hbg` and `.mno-close` to 44×44 on touch devices, but the theme trigger was not in that list — so on the King's phone search/menu were 44 while the theme button stayed 36. That is why it only looked smaller on real touch devices and on article pages.

- Added `.tp--m .tp-btn` to the coarse-pointer 44×44 rule and gave it matching `min-width/min-height/flex-basis`. On a touch profile at 390: theme, search and menu all 44×44 with 6 px radius, on the calculator and on an article page.
- Dropdown labels remain System / Light / Dark at 120×44.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131/0/7.

## [0.7.122] - 2026-11-26: Theme control labels and icon parity

- The mobile dropdown labels are back: the hide rule now targets only the trigger's own `.tp-tx`/`.tp-caret`, not every `.tp-tx` inside the theme group. System, Light and Dark are visible again at 120×44 each.
- The trigger icon is 16 px, matching the 15–16 px neighbours, so the highlighted button no longer looks visually smaller even though its 36×36 outer box was already equal.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131/0/7.

## [0.7.121] - 2026-11-26: Wordmark underline spacing refined

Follow-up to 0.7.120 after pixel measurement: the phone underline still sat 8 px below the descenders and the desktop gap was uneven.

- `.logo::after` bottom set to 2px and `.mlogo::after` bottom set to 10px. Pixel measurement of the rendered wordmark now shows a **2 px ink gap** on both desktop and phone (was 9–10 px before, 8 px on phone after 0.7.120).
- Mobile dark-mode toggle remains the 36×36, 6 px-radius square matching search and menu.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131/0/7 · U+2014 0.

## [0.7.120] - 2026-11-26: Header brand alignment

King's order: bring the wordmark underline close to "gwillchijioke" like the official brand, and make the mobile dark-mode toggle the same rounded square as search and menu.

- `.logo::after` and `.mlogo::after` moved from `bottom: -3px` to `bottom: 4px` — the gradient now sits directly under the descenders with a small gap instead of floating 8–10 px below.
- `.tp--m .tp-btn` is now 36×36 with `border-radius: var(--r-sm)` (6 px), padding 0, icon only, caret hidden — exactly matching `.msearch` and `.hbg`.
- Verified at 390 and 1280, light and dark: underline tucked in; all three mobile buttons 36×36 with 6 px radius; identical on home, money-tools index, salary-tax and articles; zero horizontal overflow.

Gates: check 7/7 · build 84 · check:ux 33/33 · test:calc 131/0/7 · U+2014 0.

## [0.7.119] - 2026-11-26: Salary-tax E14, share and explain

A14 returned FAIL (2 HIGH, 1 MEDIUM, 1 LOW). E14 fixes all four.

- Copy and WhatsApp payloads now carry ownership and provenance: the seed says "Our worked example, not your figures"; typed figures say "Your figures, estimate only"; both add "Estimate, not tax advice. Nigeria Tax Act 2025, checked 25 Nov 2026."
- The share URL now carries all eight salary fields (`gross, pension, rent, nhf, nhis, life, other, bonus`) and is synced synchronously on a Copy/Share click, so a fast click cannot attach the previous gross. A fresh load of a shared link reproduces the exact take-home.
- Print hides the next-action and memory notes and the seed teaching line, leaving the receipt, sources, method, disclaimer and ownership state.

Verified: seed clipboard carries the example line; typed clipboard carries "Your figures, estimate only"; shared link reproduces ₦350,240 with gross 450000, pension 10, rent 2400000, NHF 5000; print `#st-next` and `#st-memory-note` display none.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131 pass / 0 fail / 7 skip · U+2014 0. Delegation record: Hermes researcher/builder model layer still failing; OpenCode banned; Manager made E14 directly and verified it.

## [0.7.118] - 2026-11-26: Salary-tax E13, returning-visitor honesty

A13 returned FAIL (2 HIGH, 1 MEDIUM held). E13 fixes both HIGHs.

- **Memory scope (H1):** the shared disclosure no longer says "every calculator remembers your figures"; it says each calculator keeps only the figures it is allowed to keep, and that gross, rent and payroll deductions are never saved because a stale value would produce a wrong number. A page-local line states that only the pension rate is remembered here and the other seven fields return to the worked example.
- **Hybrid result (H2):** when a field is restored, a visible "Partly yours" line beside the figure says only the pension rate was restored and the gross/deduction fields are not remembered, so the visitor must check them before trusting the figure. Cold load stays silent.
- The LAST-USED date proposal remains HELD.

Verified on a true return (fresh page, same storage): stored record is only `st-pension`; gross resets to ₦300,000, take-home ₦238,900, mixed line visible with the "Last used" pill. Cold load shows the memory note and no mixed line. Phone 320/390 zero overflow.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131 pass / 0 fail / 7 skip · U+2014 0. Delegation record: Hermes researcher/builder model layer still failing; OpenCode banned; Manager made E13 directly and verified it.

## [0.7.117] - 2026-11-25: Salary-tax E12, next-action clarity + FX re-check

A12 returned FAIL (1 HIGH, 2 MEDIUM); E12 fixes all three.

- The "What next" action moved directly under the take-home figure, before the trust/sources panel. Gap from the figure dropped from 1,244 px to 83 px at 390.
- The two choices now carry a decision rule: "spending this take-home? Plan it with the 50-30-20 budget. Chasing a target take-home? Work back to the gross you need."
- Both next-step links are real controls with a 44 px minimum: 196–266 × 65.2 px at 320 and 390, zero overflow.

The general maintained-staleness gate was also blocking: the FX parallel-premium table was 46 days old. Re-checked from live sources on 25 Nov 2026 (CBN official USD/NGN ₦1,394.12; parallel sell about ₦1,455; 4.4% premium inside the recorded 2.2–4.4% range), added the dated observation and refreshed the check date.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131 pass / 0 fail / 7 skip · U+2014 0 · E11/E10/E9/E8 regression intact. Delegation record: Hermes researcher/builder model layer still failing; OpenCode banned; Manager made the E12 change directly and verified it.

## [0.7.116] - 2026-11-25: Salary-tax E11, comparison clarity

A11 returned FAIL (1 HIGH, 1 MEDIUM, 1 LOW). E11 fixes the two copy findings; the last-time comparison stays HELD with the LAST-USED item.

- When the old row wins, the verdict no longer claims a repealed regime "saves you" money. It now reads: "Under the old bands you would have kept ₦593/mo more; the new bands are the only ones in force." The FAQ's "old bands come out ahead" became "would have come out ahead". The seed's new-wins sentence is unchanged.
- A visible legend under the comparison table now says "Best marks the higher take-home, not the lower tax", readable at 320 and 390.
- No goal-comparison input was added: the figure-adjacent next action already links to the reverse tool and the 50-30-20 budget. No average benchmark was invented; it stays absent without a sourced, dated figure.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131 pass / 0 fail / 7 skip · U+2014 0 · E10 teaching/last-change intact. Delegation record: the native Hermes researcher and builder both failed at the model layer, and OpenCode is banned by the King's standing order; the Manager made this two-line copy fix directly and verified it. Gates green; live proof follows.

## [0.7.115] - 2026-11-25: Salary-tax E10, worked example teaches

A10 returned FAIL (1 HIGH, 3 MEDIUM, 2 LOW); E10 closes all six.

- A seed teaching line now states exactly what the worked example includes — gross ₦300,000, pension 8% (statutory minimum), every other field ₦0 — and tells the visitor to add rent, NHF, NHIS, life assurance or a bonus to see those mechanics move the answer.
- A "last change" line names the field the visitor edited and its effect, e.g. "Annual rent ₦2,400,000: rent relief ₦480,000, take-home +₦6,780/mo" and "NHF monthly ₦5,000: take-home -₦4,250/mo". It stays silent on cold load, Clear, Reset and invalid states.
- The "Why ₦300,000" note now says 8% is the statutory pension minimum and the zero details are placeholders, not claims about the visitor's payslip.
- The comparison note states the seed's ₦347/mo is the minimum-case gap and grows with rent relief and higher salaries.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131 pass / 0 fail / 7 skip · U+2014 0 · E9 first-use expansions, E8 reconciliation and trust panel intact · phone 390 no overflow. Three intermediate defects (missing base path, double-₦, gate class) were found and fixed by the builder before the final gate run. Native Hermes builder delivered the leg with a full report.

## [0.7.114] - 2026-11-25: Salary-tax E9, jargon sweep

A9 returned FAIL (1 HIGH, 4 MEDIUM, 3 LOW); E9 closes all eight copy findings without touching a formula or gate.

- PAYE is expanded at its first visible use in the period hint; PITA is expanded in the hero deck; "chargeable income" is removed in favour of one term, "taxable income", defined at first use as "what is left after these deductions".
- The bonus effective rate is glossed as "(bonus tax ÷ bonus)"; the 13th-month label says "an extra month's pay"; the hero exemption carries "(no tax on pay at or below the minimum wage)"; the trust line says "reliefs claimed in writing" instead of "written claims".
- Every field hint's instruction now ends before a line break, with the statute/date citation on its own line below it. The NRS/FIRS FAQ answer is split and its citations sit at the end.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131 pass / 0 fail / 7 skip · U+2014 0 · E8 reconciliation, public links, trust panel and stamps intact · phone 320/390 light+dark no overflow. Delegation record: native researcher died twice on model API failures and OpenCode fell back but stalled; the Manager performed the A9 audit directly and documented the rung failure in incidents. Native builder delivered E9 with a full report.

## [0.7.113] - 2026-11-25: Salary-tax E8, trust surfaces

A8 returned FAIL (2 HIGH, 5 MEDIUM, 5 LOW). E8 fixes the ten FIX items; L4/L5 stay HELD as carried site chrome.

- **Receipt reconciliation (H1):** NHF, NHIS and life assurance now print their own annual rows when non-zero, so pension + NHF + NHIS + life + other reliefs + rent relief equals gross minus stated taxable income. A new `test:calc` `recon` contract failed on the pre-fix build (130 pass / 1 fail) and passes after the fix (131/0/7).
- **Public citations (H2):** every internal `.txt:line` reference on the salary page is replaced with a verified public link; section numbering now matches the printed gazette (s.162(1)(t), s.195(g)), bands cite s.58 and Fourth Schedule, rent relief cites s.30(2)(a)(vi). Manager curl checks returned 200 for the NASS and NIPC gazettes, Podus ss.162/195/30, PenCom FAQ, FMBN NHF Act and FMINO minimum-wage source.
- **Trust panel (M1–M4):** sources line, method/disclaimer, "estimate, not your payslip" with PAYE timing, allowances/bonus, payroll-written reliefs and the multiple-employer caveat, and a "why ₦300,000" note all sit beside the figure; every verification stamp is refreshed to 25 Nov 2026 with a page-level last-checked note.
- **L1–L3:** the FMINO source sits next to the first ₦70,000 statement, the seed rationale is stated, and the pension shorthand now says "emoluments you enter".

The native builder hit its iteration budget after the code and gates landed but before writing its report; the Manager verified the diff, all four gates, the pre/post reconciliation logs and every trust/E7 probe personally and wrote the leg report under his own signature. Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 131 pass / 0 fail / 7 skip · U+2014 0. One pre-existing `.txt:` citation in the unauthorized gross-to-net page is recorded as a deviation for a future leg.

## [0.7.112] - 2026-11-24: Salary-tax E7, mobile thumb flow

A7 returned FAIL (2 HIGH, 3 MEDIUM, 1 LOW); E7 closes the six touch/reach issues and documents the seventh.

- The Go-to-field recovery button is now a real 44 px hit box in blank, gross-only and error states, with its alert name, `aria-invalid` and focus behaviour unchanged.
- The control row, period steps and share bar use 24 px gaps instead of 8 px. A real +5 px touch miss from Copy result now stays on Copy instead of opening WhatsApp; a miss from Monthly stays on Monthly and a miss from Clear stays on Clear.
- At a shortened visual viewport the focused field, recovery notice and Go-to button are scrolled into view together when the field is focused; no second live region.
- A compact in-card jump row (Gross / Period / Result / Clear) gives four 44 px targets in the one-handed arc at scroll 0, cutting the first-hunt travel.
- F7's small page-coordinate shift after Clear/Reset is accepted as intentional reflow: the notice is inserted directly above the control cluster, and the wider gaps plus the in-arc jump row remove the mis-tap path. No real OS keyboard was raised; the short-viewport proof is CDP emulation.

The native builder's gateway disconnected after code and gates landed and before its report was written. The shelter was stopped deliberately; the Manager verified the diff, all four gates and every touch/geometry probe personally and wrote the leg report under his own signature. Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · E6/A6 regression intact.

## [0.7.111] - 2026-11-24: Salary-tax E6, blank-to-first-figure guidance

A5 returned FAIL (1 HIGH, 1 MEDIUM, 2 LOW), re-proved by the Manager on live; E6 closes all four.

- A visible line now states the rule before any figure: "Fill all eight fields - type 0 for anything you do not have." The missing-field notice prints a remaining count and names every missing field, so the scope is never hidden.
- A figure-adjacent "Next: plan this take-home with the 50-30-20 budget, or work back from take-home." sits 98 px below the headline at 390 px. The stale "add your annual rent above" command is rewritten to describe the deduction.
- In the blank state the single owned demand now sits exactly at the first field (0 px gap at 390 px), with no second live announcement.
- The shared derived-value offer is a real `<button type="button">` with native disabled plus `aria-disabled`, keeping its text, `data-use`, inertness guard and keyboard path. Selectors in ToolShell CSS, `tool-fields.ts` and the 50-30-20 disclosure were updated with it. The one-off `merge-proof.mjs` selector was repaired by the Manager after the worker flagged it; baseline and fixed proof runs show identical pre-existing FAIL lines and the same passing "Use this" path, so no regression.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · 0 console/page errors · phone-first 320/390 light+dark no overflow. LAST-USED date stays HELD; sub-44px site chrome/chips remain out of scope. Native Hermes researcher and builder used; Manager re-ran gates, the blank/gross-only probe, the geometry/CTA/offer probes and the merge proof against a clean-HEAD baseline.

## [0.7.110] - 2026-11-23: Salary-tax E5, error recovery

A4 returned FAIL (4 HIGH, 6 MEDIUM, 2 LOW plus an E4 regression), re-proved by the Manager on live; E5 closes all of it.

- Malformed (`12.5.5`, `1.2.3`) and minus-signed entries in all seven detail fields now withhold every derived figure with `–`, print a field-named CANNOT SCORE notice with a concrete fix, and keep the raw typed text. Parser-blank detail (`abc`) dashes the verdict too — no two-voice ₦ sentence.
- The bonus gets a plausibility gate using the gross CANNOT SCORE grammar: `999999999` no longer prints ₦248m figures, while `500000` still computes ₦90,000 / ₦410,000 / 18.0%.
- The recovery notice is a named assertive live alert, marks the offending input `aria-invalid=true`, sits at the field (gap reduced from ~3,768 px to 0), and carries a Tab-reachable "Go to <field>" button that focuses that field.
- "Ours, not yours" is computed from exact typed strings against the eight seeds, so typed-but-unreadable values stand all three markers down. Cold seed still shows three; typed `450000` shows none.
- An "Out of range" result no longer prints ₦60,000,000 in `st-other2`; the notice names `#st-nhf` first and keeps the Act citation after. Cap rails gained concrete fix clauses; Clear no longer blames an untouched field.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · 0 console/page errors · phone-first 320/390 light+dark no overflow. LAST-USED date stays HELD; sub-44px site chrome/chips remain out of scope. Native Hermes researcher and builder used; Manager re-ran gates, the 50-state matrix probe and the AX/focus probe.

## [0.7.109] - 2026-11-23: Salary-tax E4, receipt comprehension

A3 returned FAIL (1 HIGH, 2 MEDIUM, 3 LOW), re-proved by the Manager on live; E4 closes all six.

- **H1:** the cold worked example now says "Ours, not yours" where the figures print — in the receipt, the comparison row and the verdict — and the marker disappears once the visitor types. Arithmetic unchanged.
- **M1:** `#st-fig`'s announcement is now a named polite live paragraph, "Take-home: ₦243,820 a month", with no duplicated bare figure in the AX tree.
- **M2:** the period hint now names exactly which elements follow the Monthly/Annual toggle, matching observed behaviour.
- **L1:** the bonus "waiting" sentence hides once a usable bonus is entered. **L2:** parser-blank gross shapes no longer leave two relief rows printing ₦0 beside a withheld headline. **L3:** PAYE, taxable income and relief are glossed where they print in the receipt.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · 0 console/page errors · phone-first 320/390 light+dark no overflow. LAST-USED date stays HELD; sub-44px header/chip controls remain pre-existing and out of scope. Native Hermes researcher and builder used; Manager re-ran gates and the AX/ownership probes.

## [0.7.108] - 2026-11-23: Salary-tax E2, field comprehension

First round on the salary-tax tool. A2 returned FAIL (3 HIGH, 3 MEDIUM, 2 LOW), re-proved by the Manager on the live site; E2 closes all eight findings.

Malformed (`12.5.5`), negative and absurd (`999999999`) gross now withhold every derived figure with `–`, suppress EXEMPT and the tie/savings verdict, and print a field-named CANNOT SCORE rail with a concrete fix. The typed value stays visible. Valid `300000` still computes ₦243,820 take-home and the normal verdict. All eight fields show a visible SAMPLE badge on cold load and a one-line legend in words; the badge drops on first input. NHF and NHIS are expanded at field, the rent hint says "per year, not per month", the period hint is scoped to the receipt, "marginal band rate" is glossed in place, and the gross hint names the payslip figure. The clear-button copy now matches its behaviour. The minimal spine touch adds the six zero-valued salary-tax fields to the existing seed list so the shared marker contract applies; no spine function was rewritten.

Recorded deviations: pre-existing sub-44px header/chip controls (27–36 px) are out of this round's authorized files; `abc` keeps the fleet's honest blank path; LAST-USED date stays HELD. Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · 0 console/page errors · phone-first 320/390 light+dark no overflow.

## [0.7.107] - 2026-11-22: E40 leg 6, CSS leaves the inline path

King's fix-all ruling continues. A24-C1 is closed as far as the codebase honestly allows.

`build.inlineStylesheets` changed from `'always'` to `'auto'`. The full cascade is no longer inlined into all 84 pages; it ships as external, cacheable CSS. Measured on home: HTML 201,791 → 79,642 B, inline style 123,054 → 1,440 B. Full-DOM computed-style parity: 0 diffs across 13 page types, and the 14-route fleet gate passes 14/14.

**Honest limit:** the per-route rule split itself was attempted and reverted. `search404.css` classes appear in 82/84 pages; `article.css` must follow `tools.css` on money tools and is also used by category pages that do not import it; `forms.css` duplicates selectors with `article.css` and flips the cascade on contact when moved. All six candidate sheets are coupled, so a safe per-route split would require rewriting the cascade — outside this leg. The cacheable external sheet is the deliverable; the rule-level split is recorded as a limit, not claimed.

Manager corrected `check-article-fidelity.mjs` to accept the plugin stylesheet inline OR via a linked CSS asset, asserting the same `.vibe-comment-body` selector with the site base prefix handled. Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · fleet 14/14. Native builder hit its iteration cap before the report; Manager took over verification and recorded the gap.

## [0.7.106] - 2026-11-22: E40 leg 5, search index moved off every route

King's fix-all ruling continues; this closes A24-C4.

The 10,993 B search corpus was embedded as inline JSON in the Layout on all 84 routes. It now lives in a static `search-index.json` asset built from one shared module; the spotlight fetches it lazily on first interaction and the search page fetches it before rendering, both with graceful empty-state fallback. Measured: home HTML 212,849 → 201,791 B (−11,058 B), zero inline index occurrences dist-wide, asset HTTP 200 with the same 32 rows (17 articles + 15 tools). Search is unchanged: spotlight "dollar account" returns the same 6 titles, `/search/?q=budget` returns the same 2 cards. Zero asset requests at load, one after interaction.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · 0 console/page errors, 0 failed URLs. Native Hermes builder used; Manager re-ran every gate.

## [0.7.105] - 2026-11-21: E40 leg 4, A28 site polish and a gate correction

King's fix-all ruling continues. Three LOW items from A28 are closed:

- **C5:** the Fixed Income footer link points at the canonical `/category/fixed-income/` instead of the nested path that served a meta-refresh interstitial.
- **C12:** the two orphaned quick-convert pages (`100-pounds-to-naira`, `500-euros-to-naira`) are added to the hub rail; the 15 tool cards are untouched.
- **C11:** control labels unified to "Clear examples" / "Reset" suite-wide, including the E37 disclosure note.

**Gate correction:** `check-header-fidelity.mjs` hard-asserted the old nested path as a raw string. The builder's first pass satisfied that assertion with a comment while the live link was correct — a gate passing for the wrong reason. The Manager corrected the assertion to check the actual `href:` value and the absence of the nested href, removed the comment workaround, and aligned `check:ux`'s clear-note substring with the canonical label. No other invariant weakened.

Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · served proofs: canonical href ×1, nested href ×0, both convert pages on the hub, zero old labels. Native Hermes builder used; Manager re-ran every gate after the correction.

## [0.7.104] - 2026-11-21: E40 leg 3, extreme figures withheld

King's fix-all ruling continues; this closes A36 L1 (carried from A35 L4).

At an absurd income (the existing `bgHuge` predicate, > ₦100,000,000) every derived naira figure on the 50-30-20 page is now withheld with the site's own `–` sign instead of printing unreadable 42-digit numbers. The typed value stays in the input so the reader can correct it; the "looks unusually large" warn and the CANNOT SCORE verdict are unchanged. The copy handler refuses to export withheld figures. Ordinary and 15-digit too-large states keep their grouped figures and comma-boundary wrapping. A proof of defect was captured first: on the stale build the two new assertions failed (31/33, exit 1); after the fix the same harness passed 33/33.

`scripts/ux-parity.mjs` now asserts the withheld glyph, an empty and hidden `#bg-live`, no grouped figure in it, and that the typed 42-digit value remains in `#bg-inc`. Gates: check 7/7 · check:ux 33/33 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · browser proof at 320/390 with one line rect, no overflow, 0 console/page errors.

Recorded deviation: `bgHuge` also covers the 1e15 too-large input, so its figures are withheld too; the warn and CANNOT SCORE assertions are unchanged and still pass.

## [0.7.103] - 2026-11-20: E40 leg 2, residual dead refs and dead code

King's fix-all ruling continues. Leg 1 recorded two residuals; both are now closed.

- Both `{ label: "gwillchijioke.com", href: PROFILES.site }` entries removed from the desktop and mobile Network columns in `src/data/site.ts`; every other link kept. Served home, money-tool and category pages now contain zero `href="https://gwillchijioke.com"`.
- The stale bell SVG, comments and the entire no-op `[data-push-bell]` handler removed from `src/components/Footer.astro`; the one footer assertion pinning "Notifications aren't available yet" re-pinned to require its absence. No dead control, no dead copy.

Gates: check 7/7 (footer 64 checks) · check:ux 31/31 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · served-byte counts gwill=0 / notif=0 on three page types · 0 console/page errors, 0 failed URLs. Environment note: Chromium 1254 needed an explicit CHROME_BIN path in this leg; no repo change for it.

## [0.7.102] - 2026-11-20: E40 leg 1, site-wide honesty fixes

King's ruling: "Fix all findings before moving to the next." First of several bounded E40 legs.

- **Ticker:** the visible "LIVE" over daily FX rates is now "FX DAILY". The tooltip and nav aria-label already disclosed that BTC/ETH/gold refresh on visit and FX is a daily reference; they are unchanged. Phone-first proven at 320/390 light and dark: no overflow, label unclipped, marquee still moving (2.70–3.82 px per 2 s).
- **Inert "Notify me of new posts":** both dead bell buttons removed. The footer gate now asserts zero bells and no such string.
- **Dead gwillchijioke.com refs:** the network line is now "Part of the G-Will network" and both credit names are unlinked plain text. The footer gate pins the new honest markup and explicitly rejects the old dead href. Three footer assertions were re-pinned, including the icon-count from >=8 to exactly 6 with an explicit no-bell-site check; no other invariant was weakened.

Recorded deviations: two residual gwillchijioke.com hrefs remain in the Network column sourced from `src/data/site.ts` (outside this leg's authorization); stale non-served comments and a now-no-op bell handler were left for a later leg. Gates: check 7/7 · check:ux 31/31 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · served-byte and browser probes 18/18, 0 console/page errors, 0 failed URLs.

## [0.7.101] - 2026-11-19: A39 UX parity contracts in the gate chain

**A39** (suite-vs-human parity): FAIL on process, no shipped-page defect. The suite had 277 numeric engine rows and 130 browser behaviour checks but no assertion for the UX grammar the human audits won. A new self-contained harness, `scripts/ux-parity.mjs`, now pins 31 assertions over the built dist: the three E37 disclosure notes, CANNOT SCORE gating on too-large and junk, no e-notation on 42-digit input, field-named negative warn with no "Plan now", NEEDS OVER with all three next links, AHEAD with the Bank-the-extra link, exactly one named "Plan now" AX node with no duplicated figure, and no horizontal overflow at 320/390. Added as `npm run check:ux` without touching an existing gate. A deliberate fail-proof scratch copy with one inverted assertion produced 30/31 PASS, 1 FAIL and exit 1, proving the gate can fail.

Process note: the first native builder leg died on NVIDIA NIM 429 with zero code changes (incident posted); the same brief was re-dispatched on Nous and finished with full proofs. First native researcher leg produced the contract inventory, then looped on a CSS probe; Manager stopped it and verified the artifact independently.

Gates: check 7/7 · check:ux 31/31 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 in src and scripts · git diff additive only.

## [0.7.100] - 2026-11-19: A37 decision support, actions that match the advice

**A37** (decision support on live v0.7.99): PASS, no CRITICAL or HIGH. The tool already names the gap, the bucket and the field to change. Three MEDIUM and two LOW clarity gaps were closed in the 50-30-20 page:

- **M1:** the "Use my targets" buttons now carry a visible pre-click note that they fill the spent-on lines with the plan figures and that the reader should type their own spend to score the month. The post-click disclosure and button behaviour are unchanged.
- **M2:** the NEEDS OVER state now offers "Trim rent/food/transport shares → Adjust shares" alongside the existing savings-gap and Raise Needs % links, matching the two options its own verdict names.
- **M3:** the AHEAD state now offers "Bank the extra ₦X → Open Savings Goal Calculator" where the audit found no surplus action.
- **L3:** "Use the starting shares" now says visibly that it replaces current shares. **L4:** "Clear the example" and "Reset to the example" now carry a visible note explaining their different effects.

L1 (42-digit wrap) and L2 (headless clipboard check) remain carried from A36, untouched. Honest process note: the builder's browser harness stalled before it wrote its own report; the Manager stopped that shelter and verified the artifact and every gate independently. Gates: check 7/7 · build 84 · test:calc 130 pass / 0 fail / 7 skip · U+2014 0 · disclosure notes visible at 320 · M2 and M3 links reproduced · 0 page/console errors.

## [0.7.99] - 2026-11-18: A36 numbers readable in use

**A36** (numbers formatting in use on live v0.7.98): **PASS, no CRITICAL or HIGH.** The ₦2,931,625-scale plan, decimals, sub-1% rates and all receipt sums read correctly at 1280/390/320 in both themes. Two code items from the audit were closed:

- **MEDIUM M1:** the visual figure receipt is now hidden from assistive tech so the already-named "Plan summary" live region is the single announcement of the three amounts. The AX tree no longer repeats each grouped figure twice.
- **LOW L1:** grouped figures now carry wrap opportunities at comma boundaries, so breaks land between digit groups instead of inside them. The grouped text stays byte-identical: no e-notation, no rounding, no abbreviation. At a 42-digit input the receipt figure drops from 17 to 16 visual lines at 320 (14 to 13 at 390) with no horizontal overflow.

**LOW L2** (clipboard read blocked by headless focus) is a verification limit only, documented, no code change. Honest residual: at absurd 42-digit inputs the "Plan now" sentence still wraps mid-number; the receipt figure itself now breaks at commas only. Carried forward, not hidden.

Gates: check 7/7 · build 84 · test:calc 130 pass / 0 fail / 7 skip · CDP AX probe no doubled figures · 320/390 light+dark no overflow · U+2014 0 in src and dist · E35 and A34 strings preserved.

## [0.7.98] - 2026-11-17: A35 empty-state voice, one voice on a figure we do not trust

**A35** (empty-state voice audit on live v0.7.97): **FAIL, 1 HIGH, 3 MEDIUM, 4 LOW.** The cold/waiting rails were honest and owned, and the junk path was already the model (field-named, withheld verdict, next step). What failed was the too-large / 42-digit path: the warn said "double-check the figure" while the plan and the SAVE GAP verdict still asserted a precise shortfall and a next action on that same figure.

- **HIGH H1:** a too-large or e-notation income now joins the junk verdict, so the banner withholds with the existing CANNOT SCORE grammar and routes back to the field. The grouped naira figure and the "looks unusually large" line stay (A34 bar).
- **MEDIUM M1 + LOW L3:** the buckets hint switches to "Type an income above and the buckets appear here." when the mirror is withheld, instead of describing a mirror that is not on screen. Valid state keeps its original wording.
- **MEDIUM M2:** live regions now carry concise accessible names; no announcement text is duplicated into the name.
- **MEDIUM M3:** the step-2 mini-plan line is gated on a valid income, so a blank or unreadable income no longer prints a sample figure as a claim.
- **LOW L1:** a treated-zero or negative income drops the "Plan now" verb while keeping the warn and the honest figures.

HELD on scope: L2 (two adjacent honesty rails, cosmetic) and L4 (42-digit readability, A36's lane). A34 regression strings all preserved in served bytes. Gates: check 7/7 · build 84 · test:calc 130 pass / 0 fail / 7 skip · browser contract 0 page/console errors, 0 failed URLs · 320/390 light+dark no overflow · U+2014 0 in src and dist.

## [0.7.91] - 2026-11-11 — The no-em-dashes release (King's decree)

The King's decree, 2026-11-11: **"No em Dashes site wide should also follow".** Every em dash (U+2014) has been removed from every file under `src/`, `scripts/`, `docs/`, the repo root, the CI workflow and `public/`. **0 U+2014 remain** anywhere in the tree.

This sweep was a two-stage operation:

- **Stage 1 — mechanical (1,311 sites):** every `—` inside a comment body (JS/TS/CSS line and block comments, HTML comments, inline `<style>` blocks) was rewritten as `; `. No visible output moved.
- **Stage 2 — visible copy (~700 sites):** every remaining em dash inside user-facing copy (money-tool pages, `copy={[...]}` arrays, FAQ answers, JSON-LD strings, aria-labels, `.md` article bodies, `.ts` table literals) was rewritten into real English with commas, periods, colons or parentheses as the sentence demanded. The Nigerian register is kept; no math, links, tags or structure moved; no new AI-tells were introduced.
- **SF_DASH:** the withheld-figure glyph is now an en dash (U+2013) across the whole app (any "–" in served bytes is intentional SF_DASH, the soft-withdraw sign).
- **calc-regress.mjs** assertions re-pointed from `SF_DASH "—"` → `"–"`; summary `description` of the empty state withheld.

### Incidents recorded here for the record

- **CI exit code misread:** `gh run watch ... | tail -4` masked an exit code and the original report stated v0.7.90 as green; it was actually `Install rsvg-convert` failing on `azure.archive.ubuntu.com` DNS. Honest diagnosis appears in the incidents channel and in the ship-log file.
- The initial "full sweep" also broke `<script>`, `.css`, `.mjs` and `.md` syntax sites (function-argument commas after spread dots were deleted: `, ...` became `...`, `rgba(r, g, b, .N)` broke to invalid `rgba(r, g, b .N)`), and deleted `id`'s commas inside `scripts/*.mjs` voice-fidelity gate assertions. All were restored or re-anchored; `calc-regress` contacts were reconciled to SF_DASH `"–"`; gates verified **7/7, calc 130 pass / 0 fail**.
- **Four untracked debris files** in repo root (invented names containing `—` and 375 em dashes each, ~149,275 B apiece, pre-existing at 18:49 from an earlier agent's mishandled redirect). **Deletion is Boss-only — needs the King's word to remove.**

Gates: check 7/7 · build 84 · calc-regress 130 pass / 0 fail / 7 skip · E26 15/15 · E27 7/7 · fleet gate 14/14 was last green on live (v0.7.89).

## [0.7.90] - 2026-11-11, A29 the FAQ-as-help pass: four new answers, the debt question every borrower needs, and a schema that finally resolves

**A29** (FAQ-as-help audit, live v0.7.89): **FAIL, 0 HIGH, 3 MEDIUM, 7 LOW.** The page's built-in help desk turned out honest to machines, all four shipped rows byte-matched the FAQPage JSON-LD, the `@id` resolved (A28-C9 held), tab/Enter worked, the 44 px floor held, no false statement shipped anywhere. What failed was the desk's job for the page's own median reader (Guardian-cited ₦120k–₦150k formal pay). E29 closes it:

- **MEDIUM, Q1:** the page asserted both placements of debt repayment in different places with no resolvable statement. Now: FAQ row *"Where do my loan repayments go, the 50 or the 20?"*, minimums in needs, anything extra in the 20%. The article, the lede-adjacent copy and both h3 answers were re-aligned to it ("20% savings and any extra debt payments" everywhere).
- **MEDIUM, Q2:** nothing in the FAQ told the stranded reader what to do below the 20% line, the one mercy sentence sat 8 screens down invisible. Now: *"What if I can't save 20% this month?"*, 10% beats 0; the 60/20/20 and 70/15/15 chips do it in one tap; grow it as costs free up.
- **MEDIUM, Q3:** FAQ 1 answered only the weekly-cash reader (weeks × 4); the months-average method for commission/overtime/bonus readers sat unnamed in the article eight screens down. FAQ 1 now names both; schema regenerated from the same source.
- **LOW, Q4/Q5/Q10:** + three rows, "What about my children and school fees?" (they are needs) · "Do my splits have to add to 100%?" (the leftover is real; the receipt prints it) · "Are these my numbers, and is anything sent to me?" (all six disclosures gathered into one honest answer). FAQ grew 4 → 9 rows; the FAQPage JSON-LD grew with the array (byte-verified: 9 mainEntity, byte-true names, `@id=#fx-faq-h`).
- **LOW, Q7:** FAQ 4's answer tail ("tunable. One tool, one journey, no second page.") replaced with the page's own register: *"each share editable, and the naira always adds back up."*
- **LOW, Q8:** the UA focus ring reached FAQ rows (1 px); `summary:focus-visible` now rides the page's global 2 px gold ring, both themes.
- **LOW, Q9:** no in-page signpost pointed at the FAQ. One link now sits above the tool: *"Questions answered below ↓"* → `#fx-faq-h`.
- **PARKED (named, not counted):** Q6 (FAQ 1 answer is hand-duplicated byte-identical into the inline weekly disclosure, a deliberate A23-R9 twin, not drift yet; the extraction-to-one-string rides a future ToolShell copy pass). A21-F4 (salary framing) persists as a seam. **The Guardian citation itself is unverifiable from this box** (403 + Cloudflare challenge both ways), recorded, not filed.

Verified: check 7/7 · build 84 · calc-regress 130 pass / 0 fail / 7 skip · **9/9 E29 acceptance** (rows byte-true both surfaces · schema-@id resolves · summary ring rule in served bytes · signpost present · all rows ≥44 px · Enter toggles) · console 0 · 390 px screenshots light + dark (FAQ rows, the two new rows open). E26 15/15 and E27 7/7 carry forward.

## [0.7.89] - 2026-11-11, A28 the cross-tool pass: two HIGHs parked for the King, the copy + schema fixes that needed no word

**A28** (cross-tool handoff audit, live v0.7.88): **FAIL, 2 HIGH, 1 MEDIUM, 9 LOW.** The suite chemistry measured mostly true: one shared ticker cache (byte-identical blob in-session), theme rail carries across the handoff, breadcrumb honest, hub lists the tool with a true descriptor, 35/37 unique hrefs HTTP 200, newsletter chain alive end-to-end (nonce 200 / thanks 200). The two HIGHs are named and **PARKED for the King**, nothing shipped on them without the word:

- **PARKED, C1 (HIGH, King):** `gwillchijioke.com` is **NXDOMAIN** (Cloudflare and Google DoH both Status 3.com SOA present, on-box resolver fails; `www` also Status 3; `androidscroll.com` fine, domain-specific). The page ships four clickable references to it (2 Network `.fl` + 2 footer "G-will Chijioke" credit links, the putative handoff from this tool to its author) plus two visible "Part of the gwillchijioke.com network" claims. **Choose:** (a) repoint/renew `gwillchijioke.com` (the links stay as they are the day DNS answers again), or (b) unlink the six references to plain text (keeps the text, drops the claim), or (c) repoint the footer credit at a live portfolio surface the King designates. The footer bytes stay WP-verbatim until one of these is picked.
- **PARKED, C2 (HIGH, King):** **"Notify me of new posts" is inert everywhere**, the button ships on the mobile footer, **zero** handler exists in any of the six served JS artifacts (grep-verified), a real click prompts nothing, errors silently. Wire actual push (needs VAPID + a push pipeline, new infrastructure, at least one third-party leg, always on), **or** honest deletion to the working newsletter link, **or** hide behind `display:none` until wired. Manager recommends the hide-or-delete; push infra is the King's call.
- **PARKED, C3 (MEDIUM) → SHIPPED as copy:** the suite-wide remember-consent scope read per-tool in this calculator's own storage notice. One sentence now states the suite scope everywhere: *"With it on, every calculator on this site remembers your figures for next time."* No behaviour changed. (The true per-tool alternative, per-tool consent keys + global-migration, remains available for the King to pick; written alongside A27-I2 on the ledger.)
- **SHIPPED, C9 (LOW):** the FAQPage JSON-LD `@id` was orphaned (`…/#faq` with no matching element). Now resolves to the shared FAQ heading every ToolShell page ships: `…/#fx-faq-h`.
- **SHIPPED, C7 (LOW):** the two served HTML comments carried internal audit-cadence stamps ("P0-2 (fifth audit, v0.7.57)"). Attribution comment kept, internal version stamps gone.
- **PARKED, C5 (LOW):** the "Fixed Income" footer link routes through the archive's "has moved" interstitial. The direct URL can't ship in this round: the link and the WP-verbatim header nav share one source list, and the header-fidelity gate asserts the verbatim string exactly, the fix would cross a standing law for a LOW polish. One two-line FOOTER-only override restores it site-wide; King's word to green-light it (or the nav href change, whichever your call).
- **PARKED, C4 / C6 / C8 / C11 / C12 (LOW):** sibling Related-guides loop, Guardian Cloudflare interstitial, footer duplicate ("Finance Apps" ×3), suite label drift, hub orphans for `100-pounds-to-naira` + `500-euros-to-naira` + the unverifiable "16-tool" claim, all on the ledger with one-line fixes each.
- **Re-findings named, not counted:** A19-C12/A20/A22 (ticker "LIVE"), A27-I1/I2/I3, A14/A15.

Verified: check 7/7 · build 84 · calc-regress 130 pass / 0 fail / 7 skip · **4/4 E28 acceptance** (served HTML: no internal stamps · `@id` resolves · suite-scope notice live on this page and savings-goal-calculator) · console 0. E26 15/15 and E27 7/7 carry forward.

## [0.7.88] - 2026-11-11, A27 the interruption-recovery pass: the high finding closed, and the honest measurement behind it

**A27** (interruption-recovery audit, live v0.7.87): **FAIL, 1 HIGH, 1 MEDIUM, 3 LOW**, plus an honest correction of the audit itself on one candidate vector. The interruption surfaces are in better shape than expected, bfcache resumes fully (value, scroll, focus, zero refetch), the shared bucket survives back/forward, mid-type strokes are persisted synchronously, but one control failed its own name. All in-round findings closed; one finding parked for the King.

- **HIGH, I1:** "Clear my saved numbers" silently destroyed the **in-view month**, the click swept the `gwill-sf-*` keys *and* fired the full Reset-to-seed handler, reverting every visible field to the example with no confirmation, no warning copy and no undo. Reproduced live (`bg-inc` 555444 → 250000 on one tap) before fixing. Now storage-only: the keys sweep, the visible month survives exactly as the visitor left it, and the existing `aria-live="polite"` label swap announces the action. Verified live post-fix: phantom field intact, blob gone, announcement intact.
- **LOW, I3:** a backgrounded tab resumed to hours-stale FX/crypto/gold rates with no marker and no revalidation, census: 0 `visibilitychange`/`pageshow` handlers on the page. One listener now re-invokes the **same** revalidator when the visitor returns to a visible tab and the snapshot is older than 15 minutes. No prompt, no banner; `run()`'s own 60 s guard still covers repeat flips.
- **LOW, I5:** a reload dropped focus to `BODY`, orphaning a keyboard/screen-reader visitor at the top of the document. A restore now puts focus on the first restored field (`preventScroll:true`; reload scroll heuristics deliberately untouched).
- **PARKED for the King, I2 (MEDIUM):** the "Remember my numbers" toggle, untoggled, stops nothing going stale: the `gwill-sf-50-30-20` blob stays in the browser (reproduced live). The repo carries an *adopted, deliberate* decision (P2-8/D5 scope decision 2, written into the spine) that opting out stops reading/writing but preserves stored data; the toggle's own shipped copy ("nothing is kept between visits") reads the other way. Both fixes are small, **(a)** purge the tool's blob on uncheck (~2 lines + honourable copy; changes a documented decision), or **(b)** keep the adopted behaviour and amend the toggle title/copy to say so (~2 lines of copy; no behaviour change). The manager recommends **(b)**; neither ships without the King's word. Audit note, honestly filed: on re-validation the audit's "re-check resurrects the stale blob" scenario does not hold in sequence, the act of re-checking routes through `save()`, which either overwrites the stale blob with the current (seed) value, or removes it. The stale blob is real; the resurrection path is narrower than the audit wrote. §5 re-findings carry A11's actuals-loss **refuted** (it cannot reproduce on v0.7.87) and A14's stale-second-tab standing.
- **ACCEPTED as-is, I4 (LOW):** plain F5 drops scroll to 0; traversal/back-forward restore it; no cheap, wrong-in-less-than-it-costs fix exists, accepted per the audit's own cost/benefit note.

Verified: check 7/7 · build 84 · calc-regress 130 pass / 0 fail / 7 skip · **7/7 E27 acceptance** (I1 keeps in-view month 555,444 both pre-tap and post-tap · blob swept · announcement intact · I3 bundle carries the revalidator · I5 focus on `#bg-inc` after reload · light CTA smoke-intact · trigger 44 px) · console 0. The E26 gate's 15/15 carried forward.

## [0.7.87] - 2026-11-11, A26 the 320 × 568 pass: the old phone, the one header control nobody ever raised, and a D1 regression closed

**A26** (320 px old-phone audit, live site): **FAIL, 0 HIGH, 4 MEDIUM, 11 LOW.** The calculator card survives 320 × 568 whole, no horizontal overflow in either theme, every card control already at the 44 px floor, ticker legible (5.41/16.81/9.15), receipt clean at 30.4 px, inputs 16 px with the ₦ glyph inset correctly. What breaks is the chrome. E26 closes it:

- **MEDIUM, S1 (regression I introduced in v0.7.86):** the D1 black-ink flip assumed the dark theme's `--gold:#f59e0b` (9.15:1 ✓) but the light theme's gold is `#b45309`, where black ink reads **3.91:1** and worse than the 5.02:1 the control had before the fix. The rule is re-split properly: the base rule carries the light ink (white, 5.02:1) and `[data-theme="dark"]` carries the dark ink (#0d0b08, 9.15:1). **Note for the record:** the first E26 patch wrote a `[data-theme="light"] .mno-cta` override, dead on arrival, because this site never renders `data-theme="light"` (the theme script only sets or removes `data-theme="dark"`). The acceptance test caught it failing live; the dead rule is gone from the build.
- **MEDIUM, S2:** the ≤480 px theme-picker trigger rendered at **28 px**, the one header control E20/E25 never raised; both markup places now carry `min-height:44px;min-width:44px`.
- **MEDIUM, S3:** the theme-menu items (System / Light / Dark) rendered at **~30 px**, the only way to reach a theme from a 320 px phone; `.tp-seg` now `min-height:44px`.
- **MEDIUM, S4:** the drawer sub-menu carets rendered at **32 × 32**; now 44 × 44.
- **LOW, S5:** the "Paid weekly or in cash?" disclosure was 20.47 px tall, tap target now 44 px.
- **LOW, S6–S13 (shared chrome, both colours):** `.fpush` (min-height 44), footer sitemap `.fl` rows (44), `.fcredit-link` and `.ftoplink` (24 hit boxes), `.soci` icons 34→44, breadcrumb links 24 hit boxes, `.mlogo` wordmark 44 min-height, "read the source" link 24 hit box, all as **additive overrides** after the WP-verbatim base strings (the footer-fidelity gate still passes 7/7 unedited).
- **LOW, S14:** the ToolShell hero glow was a hard-coded 360 × 360, now `min(360px,100vw)` so it never exceeds the viewport.

**S15** is recorded report-only (the `.fpush` subscribe rail measures 0 × 0 in both themes below 1024 px, it is `display:none` until the push service worker confirms support; the additive 44 px floor above rides it for when it appears, and no code path changed).

Verified: check 7/7 · build 84 · calc-regress 130 pass / 0 fail / 7 skip · 320 × 568 + 390 × 844 screenshots light/dark (drawer CTA 5.02:1 white-on-#b45309 light, 9.15:1 dark) · console 0 · 15/15 acceptance checks at live target after byte-identical deploy.

## [0.7.86] - 2026-11-11, A25 the night-use pass: nine night failures closed, AA floors kept exactly where the light render already held

**A25** (night-use audit, live site): **FAIL, 3 HIGH, 2 MEDIUM, 4 LOW.** Every figure-bearing surface in the dark render already passed AA with headroom (receipt 8.09:1, inputs 15.59:1, verdict banner 15.59:1, ticker rates 16.81:1, SAMPLE badges 7.74:1). The nine findings sit on rails, affordances and seams, exactly where a night reader's eyes go when the figures feel off. All nine are closed here; none held. The light render is untouched beyond the brightening cases below (all additive).

- **HIGH, D1:** the drawer's subscribe CTA paired white ink with the transient `#f59e0b`, **2.15:1** on black-on-gold that flips with the theme. Now `#0d0b08` on `#f59e0b`, **9.15:1** in both themes.
- **HIGH, D2:** `.verdict-badge--warn` referenced `--amber`, `--amber-muted` and `--amber-border`, **none of which existed anywhere in src, dist or the served bytes**, the CANNOT SCORE badge painted no badge. The three tokens are now in the layout token ladder, both themes: light dark-brown-on-cream (6.37:1), dark light-gold-on-tinted-black (9.6:1).
- **HIGH, D3:** the inactive `.fx-step` pill sat at `opacity:0.45` and composite **1.99:1** over the card (light render was 1.86:1). Opacity restored to 1, the ink is #8f8575 on #171512, **5.02:1**, every reading element of the stepper now clears AA.
- **MEDIUM, D4:** `.tp-caret` opacity .55 in dark (2.39:1 vs 3:1 UI floor) → .9 (4.42:1).
- **MEDIUM, D5:** the junk-state dim on `[data-fill-from-plan]` was .45 (both "Use my targets" chips and "Use this" badge fell below 2.85:1) → .72 (>3.5:1).
- **LOW, D6:** footer middots `.fdot` sat at opacity .6 → dark-only override #d6cfbc at the same opacity (4.85:1), the base rule keeps the verbatim string the footer-fidelity gate asserts.
- **LOW, D7:** the LIVE dot's 50% pulse trough dropped to ~1.96:1 on black → .6 opacity keeps the pulse alive (3.6:1).
- **LOW, D8:** `.receipt-div` gold seam at 2.09:1 over the dark card → .55 alpha (3.34:1).
- **LOW, D9:** the dark-theme `.field` inputs melted into the card at 1.03:1 → the site's own `#1c1a15` fourth tier (5.1:1 against the card).
- **Gates:** `check` **7/7** (footer-fidelity gate holds by design, the opacity stays 0.6, only the ink brightened on dark) · `build` **84 pages** · `test:calc` **130/0/7** · E19/E20/E21/E22/E23 contracts re-run green · fleei pre-hydration gate **14/14** · console 0 · no horizontal scroll · phone-first 390 px re-verified (dark identity preserved).
- **Phone-first evidence:** the dark render's identity holds, LIVE dot, monochrome ticker, amber stepper, dark card, distinct input surface.

## [0.7.85] - 2026-11-10, A24 data-cost pass: 62% of the font bytes off the wire, in glyphs the page never painted dropped and none it does

**A24** (data-cost pass, live site): **FAIL, 0 HIGH, 2 MEDIUM, 6 LOW**, nothing crossed the HIGH bar (≥100 KB or ≥1 s avoidable transfer), but the page was heavy to arrive on. The fonts were 44.7% of every byte it paid. Two MEDIUMs closed here; the two parked items stay parked and named on the ledger.

- **MEDIUM, C3: the JetBrains Mono latin subset drops what the page will never paint.** The three weights (400/700/800) were the entire font payload at 64,312 B (44.7% of transfer). Every glyph the site paints that the latin subset never carried (→ ─ ≐ ⌄ ◆ ⚠ ✓ ₦…) was already painted by the system mono fallback, and every glyph the subset did carry is kept except two structural control codepoints (CR, BOM). Subset sizes: **400 21,168 → 8,184 · 700 21,908 → 8,296 · 800 21,236 → 8,092** (−62%). Files verified on-device: every glyph of the original that this page paints is present below `U+00FF` + General Punctuation + arrow/check · every drop is a codepoint the site never emits.
- **LOW, C2: the fold's body weight (400) had no preload while 700/800 did.** Preloaded it at 400+800; 700 stays on-demand (its consumers force it in-fold anyway).
- **LOW, C4/C8:** preload path swapped (see C2); `size-adjust:100%` added to all three `@font-face` rules, kills the mono↔fallback reflow seam at swap time, zero bytes.
- **PARKED (not dropped):** C1, `inlineStylesheets:'always'` ships 131,661 B (≈24 KB gz) of CSS on every route, 17% used here. The real fix is a per-route CSS split across ~30 routes (articles/categories/search/404/legal/home), a change to the cascade contract, needs its own verified round, the King's word, not a midnight edit. C7, the ticker's visible "LIVE" label over items that don't fetch (no BTC/ETH/XAU reply on an FX-only render), shared chrome, same word needed. C4, the 3,159 B gz search index riding every route, shared search transport, same. C5, GitHub Pages will not serve Brotli (host limit, documented).
- **Gates:** `check` **7/7** · `build` **84 pages** · `test:calc` **130/0/7** (run with the box's current chromium-1254 binary; the suite was pointed at it after a mid-session browser-cache swap, not a regression, a bump) · acceptance contract all re-run green · fleet pre-hydration gate **14/14** (on the identical local build) · live HTML **byte-identical** to the release dist · console 0 · no horizontal scroll · phone-first 390 px re-verified: digits, ₦, the ticker's rating glyphs and the stepper all render in the subset exactly as before.
- **This round's font audit cost one correct insight:** the latin subset never contained ₦ or any arrow/box-drawing/check mark at all, so the system fallback was already painting those today, and the subset keeps every glyph the site actually uses.

## [0.7.84] - 2026-11-10, E23 follow-up: the fold is the field's again, not the prose's

**E23 in v0.7.83 moved the provenance gloss directly under the stepper, and pushed the income field below the 844 px fold.** The fleet pre-hydration gate (which requires the income box to be visible and tappable at 390 × 844) failed its first live run at 13/14: the only failing page was the one E23 had just changed. That is the honest regression the gate exists to catch, and it caught it in the hour after the ship.

- **The fix:** the gloss ("Our example numbers carry the SAMPLE badge, ours, not yours. Type yours in to replace them.") moved to directly under the income quick-fill chips, still visible, still above Step 2, never above the field. The stepper gloss (R1) stays under the button, where the weak reader looks first. `bg-inc` measures **y = 766 px** on a 390 × 844 phone (was 835 px; the gate's ceiling is 804 px).
- **Gates:** `check` **7/7** · `build` **84 pages** · `test:calc` **130/0/7** · acceptance contract **10/10** · **fleet pre-hydration gate 14/14 again (verified locally on this build)** · no horizontal scroll at 390 px · 390 px phone-first re-verified (field in full at the fold, stepper gloss and SAMPLE badges visible).
- v0.7.83's own gates stand as shipped (check 7/7, build 84, test:calc 130/0/7, contract 10/10, console 0, live byte-identical). The A23 audit (0 HIGH, 4 MEDIUM, 8 LOW) remains closed by this release together with v0.7.83.

## [0.7.83] - 2026-11-10, A23 the low-literacy path: the page's gloss travels with the words it explains, and the small print stops hiding

**A23** (low-literacy audit, live site): **0 HIGH, 4 MEDIUM, 8 LOW.** The audit re-measured every reading-side load-bearing element at 390 px and found a page that writes for a schoolreader nowhere, and a phone-first bar broken by its own tooltips. All twelve findings closed here, nothing held (R10, which asks for a language alternative, is parked for the King, and noted as such). The arithmetic is unchanged.

- **MEDIUM, R1: the stepper's only gloss is now visible without a hover.** *"2. Itemise, break the needs figure into lines, rent, food, transport, data and bills."* rides under the button, where the phone visitor actually looks. (The hover/`screen-reader` gloss is now redundant, kept as-is.)
- **MEDIUM, R2: the receipt small print is out of the 3.46:1 bin.** The `.receipt-foot.hint` tier printed 10px CAPS letter-spaced caps on a 3.46:1 ground, under AA, with the ascenders stripped, carrying the panel's load-bearing definitions. Now 12px, mixed case, **9.99:1**; the `.receipt-lbl` tier lightened to #a9a18d; KISS: no other rule touched.
- **MEDIUM, R3: SAMPLE ≡ EXAMPLE gets its sentence in the open.** The vocabulary was everywhere (badges, the mirror badge, the rails) and nowhere defined: *"Our example numbers carry the SAMPLE badge, ours, not yours. Type yours in to replace them."* now sits directly under the stepper, and the mirror badge reads **Sample**, one word everywhere.
- **MEDIUM, R4: the keypad speaks.** ÷ and × are gone from the two worked examples and the FAQ; the sentence a weak reader can actually decode now reads *"₦45,000 / 3 = ₦15,000 a week, and ₦15,000 times 4 = ₦60,000 a month"*, `/` is the notation every Nigerian banking app and POS agent uses.
- **LOW, R5:** the tilde is gone from the visible small print ("Defaults leave about 3% in Other").
- **LOW, R6:** the three highest-traffic trust rails speak positively: *"Our example numbers, not yours: the naira beside each bucket is the plan. Type what you actually spent in any bucket; a blank bucket prints the plan amount, your spend scores against it once you type it."* / *"A blank bucket keeps its plan amount, our example figure rides there until you type your own spend."* / the junk rail now names the unreadable box rather than a double negative.
- **LOW, R7:** "Apply defaults" is gone, the button now says **"Use the starting shares"**, the one sense every reader holds, and it measures **44px**.
- **LOW, R8:** the mid-page CTAs ("See where the needs money goes ↓", "↑ Adjust income & split", "← All money calculators", the related-guide links) all measure **≥ 44px**.
- **LOW, R9:** the only worked instruction for a reader with no fixed pay is now **"Paid weekly or in cash?"**, a disclosure sitting directly under the income field (not buried twelve screens down behind the FAQ's tap); the lede glosses "the needs half" at first sight (*"…itemise the needs half, 50% for rent, food and bills…"*).
- **LOW, R11:** "reconcile" is gone from the one sentence built to reassure the non-calculator reader (*"…so the buckets still add up to ₦125,000"*).
- **LOW, R12:** step anchors agree end-to-end, the button says **ITEMISE**, the panel heading now says **"Step 2, Itemise: where the needs money goes"**, the FAQ says "Step 2", the caption says "Itemise". One token everywhere.
- **Gates:** `check` **7/7** · `build` **84 pages** · `test:calc` **130/0/7** · acceptance contract **10/10** (R2 contrast computed per-element, 9.99:1 across the hint tier) · E22 **7/7** · E21 **5/5** · E20 **5/5** · E19 **6/6 + 10/10** · **0 console errors** before and after typing · no horizontal scroll at 390 px · live HTML byte-identical to the release dist · phone-first visuals re-verified at 390 px.

R10, *no language alternative for any page content*, is recorded here and on the board as **parked for the King**: an English-only page for a Pidgin, Hausa and Yorùbá readership is a product decision, not a defect this edit round can close.

## [0.7.82] - 2026-11-10, A22 the low-numeracy path: one worked example, one question asked on each side of the plausible, the page stops demanding division

**A22** (low-numeracy audit, live site): **FAIL, 2 MEDIUM, 5 LOW.** The page prices numbers exactly and never lies, but it demanded of its weakest reader what it never gave back: one division with no example, and an unasked question when a figure is implausibly small. All seven findings are closed here, nothing held; the caveat untouched and the arithmetic unchanged.

- **MEDIUM, L1: the non-salary FAQ now does the arithmetic itself.** "I don't earn a regular salary, can I still use this?" demanded you add three weeks of cash, divide by the weeks, and the visitor this FAQ exists for is told it is trivial, with no worked instance and no destination for the result. It now reads: *"Yes. Add up what you earned over three weeks, divide by 3, then multiply by 4, say ₦45,000 ÷ 3 = ₦15,000 a week, and ₦15,000 × 4 = ₦60,000 a month. Type 60,000 into Monthly income ₦ above. In a lean month it still tells you what has to be covered, and it does not punish a small income."* The article's average-of-last-three-months paragraph carries the same instance.
- **MEDIUM, L2: a typed unit slip is now asked about, not scolded.** Typing `100` (meaning ₦100,000, the Nigerian spoken shorthand) priced the whole plan at ₦50 needs figures, printed a ₦184,920 "over budget" scold, and gave no sign the unit was the problem: every sentence was internally consistent and every one of them priced from a ₦100 income. A small-side twin of the existing huge-figure rail now asks, *"Monthly income ₦" reads ₦100. That looks unusually small for a month, if you meant ₦100,000, retype it in full."* The rail asks, never refuses, never re-prices and never clamps; only the income box is covered, and the zero-plan machinery already carries the ₦0 case.
- **LOW, L3: a sub-1% split now asks, too.** "0.5" meaning half was read as 0.5% and priced silently, the only guard being the imbalance rail a number-blind reader cannot decode as nonsense. The share-range rail now carries the question: *"A share below 1% is usually a missing digit, if you meant 50, retype it in full."* Same ask, never a refusal.
- **LOW, L4: the needs-% in the NEEDS OVER item prints at the field's own precision.** It printed `Math.round`, "raise Needs % from 33% to 52%", beside a field showing 33.33 and an `al-pct` showing 33.33%. It now prints 33.33%.
- **LOW, L5: the lede maps its three conventions to each other.** "Half, 50%, for needs, 30% for wants, a fifth (20%) for future you", the fraction and the percent are co-located instead of asking the reader to translate between them silently.
- **LOW, L6: the chips and the context line speak in full figures.** The ₦k shorthand was unexpanded everywhere on the page; chips now read ₦25,000 … ₦500,000, and the context line reads ₦120,000–₦150,000.
- **LOW, L7: a share sum far under 100% now asks too.** 58% (the '1'-for-'10' slip) passed with only the passive remainder sentence and the entire 42% parked in "Other needs" with no on-screen ask. The under-80% branch now asks: *"Shares add to 58%, 42% of the needs budget is unassigned. Check the five boxes above; most households aim for 100%."* The over-100 branch already fired exactly; the remainder branch is unchanged for plausible sums.
- **Gates:** `check` **7/7** · `build` **84 pages** · `test:calc` **130/0/7** · acceptance contract **7/7** · E21 **5/5** · E20 **5/5** · E19 **6/6 + 10/10** · console 0 · no horizontal scroll at 320 px or 390 px · one crash introduced and caught before shipping (a stray `id` in the new rail's template literal, the render-time error harness caught it; fixed and re-verified with pageerror 0).

## [0.7.81] - 2026-11-10, A21 scenario pass: a visitor with an irregular cash income gets the page counted honestly

**A21** (scenario audit, live site): **FAIL, 1 HIGH, 3 MEDIUM, 1 LOW across four personas** (the market woman on ₦180k cash weekly, the salary earner on ₦350k net, the student on ₦25k, the retiree on ₦950k pension). All five findings closed here, nothing held; the caveat untouched, the arithmetic was exact at every scale and remains untouched.

- **HIGH, F1: the verdict banner decided ownership on the WRONG pair of fields.** It required BOTH the split field and the spend field to be typed before it would call the figure the visitor's, so a visitor who typed only their spend was told "Our example is ₦5,000 over on needs, that figure is ours, not yours" beside a needs line in the same view that said "You spent ₦180,000". That is two owners for the same naira on one screen. The three verdict items (NEEDS OVER / WANTS OVER / the SAVE GAP ↔ AHEAD savings pair) now decide ownership on the SPEND field alone, the exact rule the needs line already used, and the figure produced by the visitor's own typing is announced as theirs.
- **MEDIUM, F2: "the fund is ready" was asserted for a ₦1,250/month saving slice.** The ON PLAN milestone now states what the numbers support at any scale, "you are saving as planned", instead of a milestone the student's ledger cannot carry. The ₦0 plan still earns no milestone (v0.7.79).
- **MEDIUM, F3: the one Nigerian-context line dropped its source's qualifier.** The Guardian piece it cites says the ₦120k–₦150k band is **formal wage jobs**, about 1 in 8 Nigerians is in one; the page printed "Median Nigerian pay" as if it described the whole country. The line now reads **"Median pay in formal wage jobs…"**, in both the SSR markup and the smart-fields spine text (the spine owns the hydrated text; a first-pass fix edited only the SSR copy and was caught by the manager's live-state gate).
- **MEDIUM, F4: the page had no register for a reader with no salary.** Zero occurrences of `week` / `cash` / `pension` / `retire` / `informal` / `student` anywhere in the served page. The FAQ now opens with "I don't earn a regular salary, can I still use this?", add up two or three weeks of cash or transfers, divide by the weeks, that is your rough monthly number; in a lean month the tool still says what has to be covered and does not punish a small income.
- **LOW, F5: the quick-fill chips started at ₦70k and skipped both outer ranges.** ₦25k and ₦180k are now in the chip row (P1 and P3 can one-tap fill for the first time), and the chips measure **44px** on this page (they were 34px; page-scoped rule, the shared .fx-chip class is untouched).
- **Gates:** `check` **7/7** · `build` **84 pages** · `test:calc` **130/0/7** · A21 acceptance contract **5/5** · E20 **5/5** · E19 **6/6 + 10/10** · phone-first 390 clean (chips 44 px, no h-scroll) · console 0.

## [0.7.80] - 2026-11-10, E20b: the eight silent rails get an audience, the verdict badge gets its word, the 320px chips reach the 44px floor

**E20b** (the A20 remainder, live site): **all three remaining A20 items closed, nothing held.**

- **NEW-4, the eight silent rails are audible now.** A screen-reader user heard none of the eight
  visible rails this page leans on: the reconcile rail that stops the page claiming a verdict,
  the ON PLAN banner, the share-total rail, the needs line, the what-now advice, the junk rail,
  the sumnote and the mirror panel. All eight now carry `role="status"` (implicit polite live
  region), the same semantics A16 already gave the four rails it fixed, and, the caveat A20
  flagged, every one of their writes goes through one shared **identical-text guard**, so a
  polite region announces a change, not a re-render of the same sentence on every keystroke.
  Console **0 errors** with the rails live.
- **NEW-5, the verdict badge no longer eats the first word of its sentence.** The badge and
  the sentence were one uninterrupted text run, which broke plain-English copy-paste and
  screen-reader reads ("SAVE GAPOur example is…"). Each verdict badge is followed by a proper
  separator inside the flex row (whitespace text items do not render inside a flex container,
  so the visuals are unchanged) and the mirror rows' reads likewise ("rent ₦50,000, add yours
  to score it"). 320 px and 390 px layout unchanged; no element moved a pixel.
- **NEW-6, the 320 px chip row is a 44 px tap target.** The fill chips measured 34–36 px on a
  320 px phone (every other control on this page is already padded to the 44 px floor). A
  page-scoped additive rule takes the chip rows to 44 px at ≤360 px. All chips now measure
  44 px; no other page's CSS was touched; no layout change at 390 px.
- **Gates:** `check` **7/7** · `build` **84 pages** · `test:calc` **130/0/7** · E20 acceptance
  contract **5/5** (re-run) · E19 contracts **6/6 + 10/10** (re-run, no regression) · live
  HTML **byte-identical** to the release dist (230,016 B) · console 0 · no horizontal scroll
  · the 320 px screenshot is saved alongside this note.

## [0.7.79] - 2026-11-10, A20 mid-program review: the truthfulness fixes, no more two verdicts about the same numbers, no more our-figure-as-yours

**A20** (mid-program review, live site): verdict **MIXED**, 29 promises kept · 5 broken · 1
regressed · 1 unmeasurable · 6 new problems. No new audit findings are shipped here except
the fixes for what A20 itself found wrong in **v0.7.78**, plus the two broken-promise items
in the same class. The remaining A20 items are queued as E20b (accessibility rails,
text-extraction seam, 320 px tap targets), see the ledger.

- **R2, the C8 banner picked up the E19 rule and the page now holds two identical verdicts
  no more than once.** v0.7.78 made the needs line and the needs advice line compare the
  *printed* figures, but the verdict banner still compared the engine's raw difference.
  Income ₦250,001 with the chip filled gave "₦125,001 vs ₦125,001 … within plan" on one line
  and "NEEDS OVER, ₦1 over" on another. The banner (and the WANTS OVER banner, on the same
  rule) now decide on the displayed figures, exactly as the needs line does.
- **NEW-2, the visitor's own chip-written spend is no longer called theirs either.**
  The three step-1 "Use my targets, …" chips write the plan's figure into the visitor's
  spend fields, and the field's Sample badge is dropped on write, so the page announced
  "You spent ₦125,000" beside its own "this came from the plan, not your month". The same
  per-field provenance the five step-2 actuals carry now covers the three step-1 spends:
  the visitor's own typing takes the figure back; the chip keeps it labelled
  *"From the plan: … That figure is ours, not yours, type what you really spent to score
  your month."*
- **NEW-3, a negative income earns no scolding.** Income `-50000` was read as ₦0 and the
  page still said "Needs and wants are ₦185,000 over budget, spend less there or raise the
  splits above" plus a four-item verdict banner against a plan that does not exist. F-P5, 
  the page's own rule: "a ₦0 plan is a plan that doesn't exist", now gates the advice line,
  the needs line and every verdict item, so the page says nothing it cannot support and
  keeps the visitor's own rail ("Negative entries are treated as ₦0.") for what happened.
  The `⚠` absurd-figure rail is untouched.
- **R1/R3, the mirror rail is short again and loses the seam.** v0.7.78's C2 clause was
  added on top of the 25-word "the other N still show their plan only…" sentence, making
  the rail 63 words (A17 filed 61 as HIGH; E17's log claimed it fixed) and opening a
  lowercase sentence start ("… from you. the other 4 …"). The 25-word clause is gone (the
  rows already say ", add yours to score it"), the sentence starts are plain, and the counted
  variant is ~46 words.
- **NEW-1, a restored split is the visitor's, and the page says so.** A visitor whose
  "Last used" income ₦450,000 and "Last used" split 60% were restored, beside two Sample
  fields, was told "Our example's splits add to 110%" and "buckets use your exact percentages".
  Ownership is now a per-field answer, not a group yes/no: the verdict reads *"Your Needs %
  and our example's Wants %, Savings % add to 110%, change them to add up to 100%."* and the
  sumnote reads *"buckets use your Needs % and our example's Wants %, Savings %, so bring
  them back to 100%."*
- **One defect introduced and caught before shipping this round:** the new per-field
  ownership helpers were declared inside `render()` *after* the sumnote that used them, 
  every render died midway with a TDZ ReferenceError, leaving the receipt restored but the
  allocator line and verdict at their server defaults. Caught by the live-vs-local restored
  state comparison and by a new error-tracking debug harness (the page's own `pageerror`
  listener); the helpers are hoisted to module scope and the page boots error-free again.
- **Gates:** `check` **7/7** · `build` **84 pages** · `test:calc` **130/0/7** · acceptance
  contract **5/5** (R2 · NEW-2 · NEW-3 · R1/R3 · NEW-1, the NEW-1 check now reproduces the
  restored state end-to-end: toggle ON, two fields typed, reload) · E19 contracts re-run
  **6/6 + 10/10** (no regression) · the seed state is byte-identical to v0.7.78 behaviour
  · 390 phone-first: verdict fits its box (306 px), no horizontal scroll, console 0.

## [0.7.78] - 2026-11-10, E19 confidence calibration: the page stops claiming more certainty, or more ownership, than its own arithmetic supports

**E19** (edit round 19 of 40, live site): **A19 FAIL resolved, 4 HIGH, 8 MEDIUM, 3 LOW, all 15 findings closed, nothing held.** A19 audited what the 50/30/20 page *claims* about its own certainty: a verdict, a badge or a figure whose confidence its evidence does not carry. No CRITICAL, nothing was fabricated and no sum was wrong; every defect was a misstatement of certainty or ownership. No caveat was deleted: the "true by construction" family, the junk rails, the dated context line and every other disclaimer survive unchanged.

- **HIGH, C1: the advice line no longer speaks against a plan that is not on screen.** With income ₦550,000, "Spent on needs" ₦99,000 and the example cleared, the page said *"Needs are ₦99,000 over budget, spend less there or raise the needs split % above"* while every plan surface printed ", " and the split field it advised was blank. `#bg-whatnow` now carries the same plan-present guard the live and mini lines already used, so it stands down exactly where they stand down; the existing "Nothing to compute yet, Needs % is empty, not zero." rail carries the moment.
- **HIGH, C2: a chip-written figure is no longer announced as the visitor's own.** "Use plan, food" wrote ₦31,250 and the row read *"you entered ₦31,250 … ON PLAN"* while the receipt rail said *"this came from the plan, not your month"*. Each of the five "you actually spent" fields now carries its provenance (typed, or written from the plan). A plan-written row reads **"from the plan"**, its badge inherits the caveat (**"ON PLAN (from the plan)"**), and the mirror sentence counts what the visitor typed and names what the plan wrote ("1 of 5 buckets came from the plan, not from you"). `#bg-pasted` is untouched, it was right.
- **HIGH, C3: no verdict beside a rail that refuses to score.** The page printed *"ON PLAN on all 1 scored bucket"* and *"they disagree, so we cannot score your month yet"* at the same time. The reconcile rail is now the authority: while it shows, the ON PLAN banner stands down, and when every scored bucket came from the plan the banner says so itself, *"those figures came from the plan, not your month, so it is true by construction, not by verdict."*
- **HIGH, C4: the visitor's own spend is no longer announced as ours.** Typing ₦90,000 into "Spent on needs" produced *"Example: ₦90,000 vs ₦125,000 plan on needs … Our example, not yours"* because the voice was decided by the plan's ownership, not the spend's. The spend's own badge decides its voice now, and the plan side is labelled by its owner: *"You spent ₦90,000 vs our ₦125,000 example plan on needs, within plan."*
- **MEDIUM, C5: the plan-provenance rail can move.** Once a bucket the visitor replaced with their own figure, the rail still said "Type what you really spent to score your month". It now follows the provenance: *"That one is yours now, the other four still show the plan only, with nothing real to score them against."*
- **MEDIUM, C6/C7: the share sentence quotes the same number as the naira.** 33.4% × 3 printed *"Shares add to 100%, 0% over the needs budget"* beside *"Over by ₦250"*. The exact sum is printed now: *"Shares add to 100.2%, 0.2% over the needs budget (₦250)."* And *"every naira of needs has a job"* is reserved for a true 100%, at 99.9% the page says *"Shares add to 99.9%, the other 0.1% is what \"Other needs\" holds, so the buckets still reconcile to ₦125,000."* The 97% wording is byte-identical.
- **MEDIUM, C8: the verdict is decided on the figures the page prints.** Income ₦250,001 made the plan ₦125,000.5, which displayed as ₦125,001, the same number as the spend, and the page still said *"₦1 over"*. Every comparison (the needs line, the step-1 advice line, the NEEDS OVER banner) now works on whole naira, so a half-naira residue is rounding, not a disagreement, and two identical numbers never carry a verdict.
- **MEDIUM, C9: no signed zero, and the parts add up to the income.** A −3e-8 float residue printed *"leftover −₦0"*, a minus sign on nothing. The leftover is now computed from the same rounded parts that are on screen, so the printed parts always add up to the printed income and a real rounding residue prints as the ±₦1 it is.
- **MEDIUM, C10: no hidden 1% tolerance.** A ₦1,000 disagreement between the buckets and "Spent on needs" was swallowed by a tolerance that appears nowhere on screen. The rail now fires on a whole-naira difference, with its wording unchanged.
- **MEDIUM, C11: the five step-2 share seeds now carry the Sample badge in the served markup.** 40 / 25 / 15 / 10 / 7 are our example, and the page said so seven times over in step 1 and not once in step 2, so before the page booted (and forever, with JavaScript off) they read as the visitor's own. The same `data-sd` attribute and the same badge the module re-creates; the value attribute is untouched, so the early-typing handoff still works.
- **MEDIUM, C12: the market strip's daily rate is disclosed in words.** Its visible word is "LIVE", but its currency pairs are the daily reference rate (its own title says so, and a phone has no hover path to a title). The page now states it plainly, with the snapshot's own date: *"The market strip above shows the site's daily reference rate for currency pairs, updated 10 Nov 2026, 00:02 UTC. Crypto and gold prices refresh on each visit."* The shared ticker label is site chrome on every page and is **not** this page's to change, it is parked for the King's word.
- **LOW, C13: "the other 0 still show their plan only"** is gone; that clause prints only when a bucket really is unscored. **C14: the printed percentage now matches the printed amount**, *"Needs budget (33.33% of income): ₦99,990"* instead of "33%", and the six bucket rows reconcile to the needs total they claim. **C15: a ₦0 plan earns no milestone**, "the fund is ready" is withheld until there is a plan to be within.
- **Gates:** `npm run check` **7/7 green** · `npm run build` **84 pages** · `npm run test:calc` **130 pass / 0 fail / 7 skip** · acceptance contract **5/5** (C1–C5) and **10/10** (C6–C15) against the built page · served markup carries exactly one Sample badge per share field · 390 phone-first visual clean, no horizontal scroll, console 0.

## [0.7.77] - 2026-11-09, fleet-wide: every money tool ships the currency box in its markup, so a visitor who taps and types before the page boots keeps every keystroke

**Fleet-wide follow-up to E18.** v0.7.76 closed the pre-hydration caret theft on the 50/30/20
page only; `money-controls.js` is shared by every money-tool page, so the same window existed
on the other thirteen. This release server-renders the same `.fi` wrapper, the box `glyph()`
would have built at boot, on every remaining `data-cur` decimal field. No JavaScript, CSS,
copy or figure changed.

- **Scope, counted on the built site.** 47 `<input inputmode="decimal">` inside `data-cur`
  fields across 14 money-tool pages. Nine were already wrapped on 50/30/20 by v0.7.76; this
  release adds **38 wrappers across 13 pages**, compound-interest 2, crypto-profit 4,
  currency-converter 1, dividend 3, emergency-fund 3, gross-to-net 6, inflation-savings 2,
  loan-repayment 1, money-transfer 1, naira-value 4, salary-tax 7, savings-goal 3,
  savings-rate 1. Every replacement is one line: the input tag is wrapped, every attribute and
  id stays byte-identical, no whitespace is introduced inside the inline box.
- **Why it works.** `glyph()` already early-returns when the field carries a `.fi-sym`
  ("the glyph is injected once and reused"), so the boot step becomes a no-op: the focused
  input is never moved, focus is never lost. The symbol is exactly `₦` (U+20A6) on NGN fields,
  so `sync()`'s multi-character `--fi-pad` branch never runs and the geometry is unchanged.
  `currency-converter` renders `{cur[seed.from].symbol}`, `$` at the shipped `USD` seed, so
  the SSR glyph equals the build-time selection and `sync()` sees no currency change on boot.
- **Pre-hydration gate, 14/14.** 390×844 Pixel 5, 4G 9000/1500 kbps + 85 ms, CPU 4×, raw CDP
  touch and key events, module bundles held 1200 ms per wave so the tap-and-type window is
  real: every page **0 focusout events during boot, focus still on the input, value exactly
  `300000`, all its fields wrapped, symbol correct, console 0 errors, no horizontal scroll, 
  14/14 pass**. Counter-proof on the live unfixed site, same harness: compound-interest and
  salary-tax **fail with exactly 1 focusout at boot and focus falling to `BODY` (0/2)**.
- **Gates.** `npm run check` **7/7 green** · `npm run build` **84 pages** · served markup
  **47/47 wrappers** (per-page counts exact) · `npm run test:calc` **130 pass / 0 fail /
  7 skip**. The build also refreshed `src/data/fx-snapshot.ts` and `src/data/site.ts` from
  their daily sources, as every release build does.
- **Still open elsewhere.** None from this finding: every money-tool page now carries the box.
  The shared script keeps its `appendChild` boot path for any future `data-cur` field added
  without the wrapper, which is the only remaining way to reintroduce this window.

## [0.7.76] - 2026-11-09, E18 follow-up: the currency field no longer steals the caret from a visitor who types before the page boots

**E18 follow-up.** v0.7.75 shipped the five A18 fixes, but the manager's own gate on the LIVE
page caught a HIGH that v0.7.75 did **not** close: a visitor who tapped the income box before
the page's JavaScript booted lost their caret mid-typing and every later keystroke was
dropped. This release closes it. No behaviour, copy or figure changed.

- **The bug.** `src/scripts/money-controls.js` `glyph()` builds the currency wrapper at boot
  with `wrap.appendChild(input)`, it **moves the focused input** into a new `.fi` span.
  `appendChild` is remove-then-insert, and the HTML "removing steps" unfocus the element; Chrome
  does not re-focus a re-parented node. Focus fell to `BODY`, so the input kept its identity but
  lost the caret and every keystroke after boot went nowhere. The in-page `focusout` stack
  pointed at the Layout bundle (money-controls is bundled there), and the page's own
  early-typing reconciliation, capture, revert, restore, all inside one synchronous module
  task, provably could not drop a keystroke, so the loss was entirely the focus theft.
  Measured live at human typing speed (100 ms per key): **3/3 runs lost**, values stuck at
  `30`, `300` and `3`, the receipt printing `₦15 · ₦9 · ₦6` instead of
  `₦150,000 · ₦90,000 · ₦60,000`. Typing after the page boots was always fine (23/23 runs at
  40–120 ms per key), the defect window is the first seconds on a slow connection.
- **The fix, the wrapper is server-rendered, so the boot step becomes a no-op.** `glyph()`
  already early-returns when the field carries a `.fi-sym` ("the glyph is injected once and
  reused"), and the stylesheet already styles `.fi` and `.fi-sym`. This release ships that box
  in the markup for the nine NGN fields on the page (income, spent-on-needs, spent-on-wants,
  put-to-savings, and the five "you actually spent" buckets), so money-controls finds it and
  never moves the input. The fix prevents the event instead of repairing it afterwards: no
  `blur`, no `focusout`, no digit regroup mid-typing, and no risk of the on-screen keyboard
  being dismissed by a programmatic refocus. The symbol is exactly `₦`, so the script's
  multi-character `--fi-pad` branch never runs and the geometry is unchanged.
- **A/B proof on the live page** (390×844 Pixel 5, 4G 9000/1500 kbps + 85 ms, CPU 4×, raw CDP
  touch and key events, pre-hydration window, 6 runs per arm): wrapper present → **0 focusout
  events, focus held, value `300000`, receipt `₦150,000 · ₦90,000 · ₦60,000`, 6/6**; wrapper
  absent (the v0.7.75 behaviour) → **1 focusout at boot, values stuck at 3/30/300/3000, 0/6**.
  @freebuff independently reproduced the same A/B on the built page with the bundles delayed
  2600 ms (3/3 each arm) and confirmed the diagnosis from the source.
- **One side effect, in our favour.** The currency field used to paint at a 14 px text inset
  and jump to 28 px at hydration, when the wrapper appeared. It now paints at 28 px from the
  first frame, so that hydration-time shift is gone. The label keeps its own `₦`; nothing is
  announced twice (the glyph is `aria-hidden`).
- **Still open, and it is not this page's to fix.** `money-controls.js` is shared by every
  money-tool page on the site and each page has `data-cur` fields, so the same pre-hydration
  caret loss likely affects the other money tools. It was found at this gate, outside A18's
  five findings, and is queued for its own round rather than folded into this fix.

## [0.7.75] - 2026-11-08, E18 speed and legibility fixes: an early tap replaces the sample, the card stops moving, the receipt stops dangling separators

**E18** (edit round 18 of 40, live site): **2 HIGH, 1 MEDIUM, 2 LOW, four closed here; F1's focus half was closed in 0.7.76.** A18
measured five speed/UX faults on the 50/30/20 calculator: a fast visitor's keystrokes appended
to the sample income, the above-fold split sat at 1.97:1 on the light card, the card grew after
first paint, JavaScript-off said nothing, and the receipt dangled separators on narrow screens.
Behaviour, copy and layout are otherwise unchanged.

- **F1 (HIGH), an early tap replaces the sample, it never appends.** The SSR `#bg-inc` now
  carries `onfocus="if(this.closest('.field').hasAttribute('data-sd'))this.select()"`, so
  select-all fires only while the field still wears its SAMPLE badge. A visitor who types before
  hydration now gets `300000`, not `250000300000`, cold proof 3/3 at 390 with 4G and 4× CPU:
  value `300000`, figure `₦150,000 · ₦90,000 · ₦60,000`, and a second focus after blur selects
  nothing (`[6,6]`, `stillSample:false`). A page-local early-typing reconciliation hands the
  visitor's own value back after hydration (server truth stays in the `value` attribute; the
  seed is restored only for the reset snapshot). **This half of F1 was not enough:** the live
  gate found that a visitor who typed in the pre-hydration window still lost the caret to
  `money-controls.js`, which moved the focused input at boot, closed by the server-rendered
  currency wrapper in 0.7.76.
- **F2 (HIGH), the split line is legible.** `#bg-live` alone takes `color:var(--text-mid)`,
  14 px and line-height 1.5 (page-scoped rule; `.receipt-note` and the dark receipt are
  untouched). Measured contrast is **11.375:1** on the light card and **9.512:1** on the dark
  card, and the element's top position is unchanged at 479.36 px.
- **F3 (MEDIUM), the card no longer grows after paint.** The seven `#bg-top` fields ship with
  `data-sd` and their `<span class="sd">SAMPLE</span>` badges server-rendered; `#bg-live` ships
  visible with its cold sentence
  (`Plan now: ₦125,000 needs · ₦75,000 wants · ₦50,000 savings`); a tiny inline script sets
  `aria-busy` only when JavaScript is present and clears it after the first render. Cold 390
  proof n=3: **zero layout-shift entries**, CLS 0, `#bg-top` 750.45 px and `#bg-live` top
  479.36 px identical at first paint and +4 s, `aria-busy` `true` → absent, live text
  byte-identical. The Guardian context line, the one growth the gate found after the badges
  were fixed (650.89 → 750.45 px, shift 0.0102), is server-rendered in the same slot and
  swapped for the fleet copy at boot.
- **F4 (LOW), JavaScript-off is not silent.** A small muted line inside the card says the
  figures are our worked example and the calculator needs JavaScript to work out your own split.
  JS-off: visible, 61.41 px, figure still correct. JS-on: no visible `<noscript>`.
- **F5 (LOW), the receipt stops dangling separators.** `#bg-fig` ships three
  `<span class="fig-amt">` amounts with `<span class="fig-sep" aria-hidden="true"> · </span>`
  separators, and a page-local `splitFig()` re-splits the figure after every render write, so
  clear, reset, blank and junk states all return to split spans. At 390 the receipt is three
  clean lines (100.31 px, no trailing `·`); at 1280 it is one line with ` · `.

## [0.7.74] - 2026-11-05, A17 plain-English sweep: shorter sentences, no jargon, every caveat kept

**A17** (round 17 of 40, plain-English sweep, live site): **FAIL, 3 HIGH, 9 MEDIUM, 7 LOW.**
380 unique visitor-visible strings measured (cold + every trigger state + 390): median Flesch
Reading Ease 77.9, prose worst −3.0 / FK 15.4, 97 strings below FRE 60, 75 prose strings failing
the bar, 51 strings over 20 words. What failed was readability, not honesty: the ownership and
junk rails ran 42–61 words, the Step 2 intro 73, article ¶8 94, the privacy notice 84, and three
verdict/CTA strings used unexplained finance words. All 19 findings fixed, nothing held; the
audit's jargon-inventory terms (`gross`, `allocate`, `unallocated`, `auto-transfer`, `inflation`)
are closed on this page too.

- **A17-F1–F5 (1 HIGH pair + 2 HIGH + 2 MEDIUM), the long rails are short.** The `.ctx`
  source line is three sentences (median, example-above-it, Guardian stamp untouched); the
  `#al-mirror-own` cold rail is 48 words and its triggered forms are split into four sentences
  with the N-of-5 counts intact; `#al-actual-hint` drops to 31 words; the `#bg-junk` and
  `#al-junk` rails keep the field name, the quoted bad value, "held back as, not guessed" and
  the CTA, at 23 words. Every "our example, not yours" and "nothing real to score it against"
  caveat survives.
- **A17-F6–F11 (MEDIUM), the caveats are easier to reach.** `#bg-pasted` keeps the verbatim
  `"Within plan" is true by construction, not by verdict`; `#al-reconcile` keeps both figures and
  both fix paths; `#bg-whatnow` now says `Needs are ₦X over budget` (both single and joint
  states) and keeps the "Step 2 itemises the plan figure, not the amount you overspent" tail
  wherever an overspend exists; the Step 2 intro is 63 words in four sentences; article ¶8 is a
  three-mistake paragraph at 59 words; the shared privacy notice is split into seven sentences
  with every promise and the Reset vs Clear-my-saved-numbers distinction intact.
- **A17-F12–F19 (LOW), small strings, plain words.** Hero lede "future you"; article ¶1 gives
  the reason directly; ¶4 loses "the seed that grows your future" and its comma splice; the
  gross/net FAQ is retitled `Should I use pay before or after tax?` and answers in 18 words; the
  needs/wants FAQ fixes its list punctuation; `discretionary` becomes `spending on
  non-essentials`; the splits verdict says `change them to add up to 100%` (the fix is to add,
  not trim) and loses the "every naira has a job" metaphor; `Fix needs overage` becomes
  `Needs too high`.
- **Jargon inventory closed on this page:** `gross` is written as `pay before tax` in article
  ¶3/¶7/¶8, the `allocate` FAQ heading becomes `How should I split a ₦250,000 salary?`,
  `unallocated remainder` becomes `leftover`, `auto-transfer` becomes `automatic transfer`, and
  `inflation erodes` reads `rising prices erode`. The three accepted `.jargon` glosses and all
  A16 `aria-*`/`role` work are untouched.

## [0.7.73] - 2026-11-04, A16 screen-reader journey fixes: the controls speak, the honesty rails are audible

**A16** (round 16 of 40, screen-reader journey, live site): **FAIL, 2 HIGH, 2 MEDIUM, 4 LOW.**
970 AX nodes / 831 non-ignored / 139 ignored; **0 nameless interactive**; 7 labelled landmarks;
all 17 textboxes carry the full visible label (the word "Sample" is inside every seeded name);
390 drawer absent from the tree when closed (`aria-hidden` + `inert`) and a `dialog` with focus
when open; FAQ native `<details>`; ticker duplicates `aria-hidden`. What failed was the journey:
two operable groups announced as text, three honesty rails silent, the one polite region reading
bare figures. All eight findings fixed, nothing held.

- **A16-F1 (HIGH), the five actuals-mirror rows were operable but role-less.** They are
  `div tabindex="0"` with Enter/Space handlers, so the AX tree called them `generic` and the
  snapshot collapsed all five into one text blob. They now carry `role="button"` (all three
  template branches) plus `title="See the field behind this figure"`, matching the receipt rows
  above them. AX now: 5 × `role=button`, each with the description.
- **A16-F2 (HIGH), the three honesty rails were silent.** `#bg-seedwarn`, `#bg-pasted` and
  `#al-junk` become visible with prose that stops a visitor believing a fabricated number, and
  carried no live semantics. Each is `role="status"` now (implicit polite + atomic), and every
  write is guarded: identical text is not re-written, so a re-render on each keystroke stays
  silent. Verified in the AX tree as `status / polite / atomic=true` when visible, and 0
  mutations on an identical re-render.
- **A16-F3 (MEDIUM), the polite region announced bare figures.** `#bg-fig` was the live
  region and its content is `₦150,000 · ₦90,000 · ₦60,000`, three numbers with no nouns. The
  labelled sentence lives in `#bg-live` ("Plan now: ₦150,000 needs · …") and was not live. The
  polite attribute moved to `#bg-live`; `#bg-fig` stays readable but no longer speaks alone.
  Writes are guarded (unhide before write, skip identical text), 6 live mutations for 6
  keystrokes, 0 on an unchanged re-render.
- **A16-F4 (MEDIUM), copy status was silent (A15 carry).** `#bg-copied` is `role="status"`
  now, and a repeat copy of the same message blanks and re-writes through a forced reflow so
  the second announcement is a real mutation. Refusal path and failure path both announce.
- **A16-F5 (LOW), five `aria-label`s sat on role-less containers and never reached the AX
  tree.** `role="group"` on `#bg-stepper`, `#bg-examplectl`, `#income-chips`, `#split-chips`;
  the FAQ block is `role="region"` named by `aria-labelledby="fx-faq-h"` with the visible
  "Questions" heading carrying that id (the old `aria-label` promised "Frequently asked
  questions" while the heading said "Questions", the name now matches what is on screen).
- **A16-F6 (LOW), jargon glosses were hover/focus-only on a span that cannot take focus.**
  The map is trimmed to the two terms whose gloss carries meaning ("itemise", "plan vs actual")
  and each carries the definition in a `.screen-reader-text` span, so the gloss travels with
  the word on every input path. "leftover" was dropped from the map because the sentence it
  sits in already defines it, a second gloss would say it twice. "Plan buckets" got the same
  SR-text treatment where it is wrapped.
- **A16-F7 (LOW), heading order skipped level 2.** `#step2` was an `<h3>` directly under the
  `<h1>` (h1 → h3 → h2). It is an `<h2>` now with every computed metric pinned inline, 
  18.72px/700/−0.3744px/29.952px, margin 0, padding 12px 0 0, so the pixels do not move
  (measured height 41.95px vs 41.9375px before at 1280; 72px wrapped at 390, unchanged).
  Sticky `top:0` preserved.
- **A16-F8 (LOW), the theme trigger promised a menu and opened a group.** `aria-haspopup="true"`
  removed from both triggers (desktop + mobile); the popup is `role="group"` of toggle buttons
  and `aria-expanded` already carries the state. Popup mechanics were verified correct in A16
  and are untouched.

**Accepted, not changed:** the SAMPLE badge `title` is not exposed as a description, "Sample"
is already in every input's accessible name, and adding it as a description would repeat the
word 12 times with no information gain.

**Gates:** `npm run check` 7/7 · build 84 pages · `npm run test:calc` 130 pass / 0 fail / 7 skip.
Verified on local built bytes before ship: AX probe shows 5 `role=button` rows with descriptions,
4 named groups + 1 named region, 0 `haspopup`, 3 `status` rails `polite/atomic`, `#bg-live`
polite with the labelled sentence and `#bg-fig` no longer live, 0 live mutations on an
unchanged re-render, 0 console errors at 1280 and 390. No gate edits; additive CSS only; the
byte-locked vibe sheet is untouched.



## [0.7.72] - 2026-11-04, A15 keyboard audit fixes: the stepper navigates, Clear keeps your place

**A15** (round 15 of 40, keyboard-only journey, live site): **FAIL, 2 HIGH, 1 LOW note.**
105 focus stops @1280 (full pass), 80 @390, console 0. Skip link, focus rings (0 stops
without one), theme menu + Esc, dark amber ring, 390 drawer containment (14 Tabs), and
focus retention while typing all passed. Only real occlusion in the whole walk: the stepper.

- **A15-K1 (HIGH), the stepper was two dead controls.** Both `.fx-step` buttons were real
  `<button>`s in the tab order with no click handler; step 2 also carried `aria-disabled`
  and `pointer-events:none` while inactive, yet still took keyboard focus. Enter, Space and
  click were all silent no-ops in both states. They are navigation now: step 1 lands on
  `#bg-inc`, step 2 on `#al-rent`, with focus moved to the destination. The dimmed inactive
  state stays a progress signal (`aria-current`), not a locked door; the contradictory
  `aria-disabled` is gone from markup and from the state sync, and pointer events are
  restored page-scoped (no shared CSS touched).
- **A15-K2 (HIGH), Clear destroyed focus.** `#bg-clear-example` delegates to the shell's
  Clear and then hides itself when no seed survives; a focused element that disappears hands
  focus to `<body>`, so the next Tab restarted at the skip link. Both clear paths (in-card and
  footer) now land the keyboard on `#bg-inc`. The user's own typed income is still kept, 
  only the example is cleared. Reset untouched: it never hides and keeps focus.
- **A15-K3 (LOW note, accepted):** the "read the source" trust link sits between income and
  Needs % because `smart-fields.js` injects each citation after the field it sources. Moving
  it would separate the birth certificate from the claim; no change.
- **A16 carry:** `#bg-copied` is a plain span, not `aria-live`, screen-reader copy status
  belongs to the A16 journey, not this round.

**Gates:** `npm run check` 7/7 · build 84 pages · `npm run test:calc` 130 pass / 0 fail / 7 skip.
Fix verified on local built bytes before ship (step 2 Enter → `al-rent`, step 1 → `bg-inc`,
Clear Enter → `bg-inc`, reset focus held, typing/preset/fill regressions clean, 390 parity,
console 0). No changes to `smart-fields.js`, the check gates, or shared CSS.



## [0.7.71] - 2026-11-03, the live moving ticker restored (King's order)

**King:** "That before header strip used to be a live … moving [one], lets get that back.
Don't like the 'Daily reference rate · updated 3 Nov 2026, 00:02' stuff."

- **What actually broke the strip.** v0.7.57 (commit `4c651ff`, "LIVE claims honest on a
  once-daily feed") replaced the R6 plan signature, green pulsing dot + gold `LIVE`, with
  the long exact-stamp string. Uppercased at 9px/0.14em it is ~360px wide: at 390px the label
  alone filled the entire strip row and pushed the `.ticker-drag` marquee stage past the right
  edge, so phones got zero pixels of the moving pairs. The marquee itself never stopped; it
  just had nowhere to be seen. The King's strip served as a static stamp line.
- **Restored, minimal:** Layout.astro's `.tl-tx` is `LIVE` again (the §P1-4 signature, gold on
  the mon 11px strip); the once-daily honesty is MOVED, not deleted, the `.tl` carries the
  full "Daily reference rate (FX) · updated …" as its title/tooltip, the nav aria-label now
  says which sources are live vs daily ("live BTC/ETH/gold, daily reference FX"), the
  `data-ts` build stamp stays, and every rate page keeps its "Daily reference rate · updated
  …" badge (methodology documents the pipeline). ethers/live feed mechanics in ticker-live.js
  are untouched: BTC/ETH/XAU genuinely refresh per visit, FX re-reads its daily 00:02 window,
  60s cache + freshness skip exactly as S2b built them.
- ** Recorded word supersession:** v0.7.57's wording rule ("no LIVE badge on a once-daily
  feed") stands as superseded by this King's default order; the underlying feed facts are
  unchanged and now disclosed in-place via title/aria rather than in the strip's face.
- **Hardened:** `chrome.css` adds the additive rule `.ticker-drag { flex: 1 1 auto;
  min-width: 0 }` so no future label length can pinch the marquee to zero width again (this
  is exactly the failure mode above; adds only properties header.css never sets).
- **Gates:** check 7/7 (no gate anchors moved, the header gate never pinned the label text) ·
  build 84 · test:calc 130/0/7. Verified at 390px and 1280px: strip = ● LIVE + USD/NGN ₦1,346
  · GBP/NGN ₦1,805 · EUR/… with 317px/1179px of visible sliding stage; marquee motion proven
  mechanically (inner transform moved −2.48 → −5.49 over 1.2s at 390; −9.98 → −21.18 at 1280);
  horizontal overflow 0; console errors 0; honest title present.

## [0.7.70] - 2026-11-03, R-1/R-2/R-3 fix batch (King: "Fix all 3 if safe")

The three King-held leftovers from the 2026-11-03 audit, each on a safe path: gates untouched,
byte-locked sheet untouched, additive layers only, no `!important`.

- **R-1, sub-24px tap targets (AA 2.5.8).** New additive layer `src/styles/r8.css` (imported in
  Layout.astro after chrome.css; footer.css / home.css / article.css untouched, so every fidelity
  gate anchor keeps its exact string). Block footer-column links `.fl` get `padding-block: 3px`
  with the verbatim `margin-bottom` 8px → 2px on the same selector, the row pitch is preserved
  exactly (19+8 = 25+2). Single-line inline links (`.fcredit-link`, `.ftoplink`, `.slink`,
  `.a-rd`, and the classless legal/rates links via `.flegal a` / `.frates a`) grow invisible
  `::after` hit-skins (±4–6px insets) so the pointer target reaches ≥24px while nothing visual
  moves. `.badge` gets `min-height: 24px`, the one visible change, a two-pixel pill growth.
  `.a-rd` additionally joins `.ac .badge` at `z-index: 2`, above the sanctioned stretched-card
  overlay (`z-index: 1`, same href, the link simply reclaims its own pointer). Reasoned WP
  divergence, recorded here by port law: hit areas are corrections, not WP parity.
- **R-2, iOS zoom trap on the comment edit window (real fix).** The prior release's entry
  claimed `.vibe-edit-textarea` was bumped to 16px, the edit was made inside that run and then
  REVERTED before landing (the article gate byte-locks the plugin sheet at 38,197), leaving the
  CHANGELOG bullet stale; the landed tree still read `font-size: 0.95rem`, 15.2px, under the
  16px iOS force-zoom floor. Correction shipped now, without touching the 38,197-byte-locked
  sheet: doubled-class `.vibe-edit-textarea.vibe-edit-textarea { font-size: 16px }` in r8.css
  wins by one specificity step, order-independent. The sheet stays byte-exact.
- **R-3, author archive tails missing from sitemap.** `sitemap.xml.ts` now emits `page/N/`
  URLs for every author whose post count exceeds posts_per_page (PER_PAGE = 10, same contract
  as the articles archive and `author/[slug]/[page].astro`); `/author/gwill-chijioke/page/2/`
  becomes the first such URL. Nothing was removed; the WP-parity emitter (dead DNS today)
  remains out of reach, so the additive mirror is the port-faithful reading.

**Gates:** check 7/7 · build 84 · test:calc 130 pass / 0 fail / 7 skip · byte-lock 38,197 intact ·
pointer hit-sweep (elementFromPoint, real taps not rectangles) at 390px on home + article: all
corrected targets reach hit runs of 24–26px, horizontal overflow 0 on home/article/50-30-20.

## [0.7.69] - 2026-11-03, design + features audit fixes (values-level set from the fresh whole-site audit)

The King ordered another audit for design and features bugs. This release fixes the three
boolean-real defects the audit proved on live; the report names the King-held further
candidates it deliberately did not touch.

- **Every page served a console error.** The meta-delivered CSP carried `frame-ancestors 'none'`,
  which browsers ignore *by spec* inside `<meta>` CSP, the only effect on visitors was a noisy
  console error on all 84 pages (one-line abort, visible the moment a phone toggles devtools on).
  The directive is gone; Layout's comment now states the truth (real framing control = the /mod/
  frame-buster). No other CSP policy clause changed.
- **iOS zoom trap on the comment edit window.** `.vibe-edit-textarea` shipped `0.95rem` (15.2px), 
  Safari force-zooms the page whenever a textarea under 16px takes focus (the 5-minute
  edit window makes this user-reachable). Bumped to a fixed `16px` per the sub-16px input law.
- **The installable app had SVG-only icons.** The manifest listed only the SVG; the
  apple-touch-icon was the same SVG with `sizes="any"`, which iOS ignores, so home-screen
  installs degraded to a screenshot snapshot. Added 192/512 PNG app icons and a 180×180
  apple-touch PNG rendered from the same brand mark; manifest + Layout updated.

**Audit verdict on the rest of the site (read-only, no change shipped):** 84/84 pages built;
check 7/7; test:calc 130/0/7; overflow 0 on 13 pages × 390/768/1280; duplicate ids 0; blind
controls 0; orphan inputs 0; og:image 82/82 present; dead internal links 0; keyboard-driven
calculator repaint re-proved live (50/30/20 on ₦600,000 → ₦300,000/₦180,000/₦120,000), the
budget-allocator pointer lands on its merged page with zero errors, and the theme pill keeps
its focus-return law (no page drag). The reported-not-decided items stay as report findings:
sub-24px tap targets on WP-verbatim footer/card chrome, and the author/date pagination
consistency nit (WP emitter unverifiable today, its DNS is dead from this box).

## [0.7.68] - 2026-10-26

### Changed
- Brand mark: header and footer updated to `₦ gwillchijioke` per brand identity v1.0
- Gates: header/footer fidelity contracts updated to pin the corrected mark

# Changelog

All notable changes to the finance-astro port. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); dates are UTC.


## [0.7.67], 2026-10-26, audit-corpus re-run fixes: the visible `&#039;` entity, stale copy, hub/manifest copy, repo-hygiene paths

The read-only QA sweep of the whole audit corpus against v0.7.66 found the remaining defects; this release fixes the confirmed ones. The sweep's own verdict is PARTIAL (3 areas out of its time budget, named honestly in its report), nothing here is a guess.

**The reader-visible entity bug (P1, SITE-7 / P1-4#1).** Seven tool pages printed the literal text `&#039;` where an apostrophe was meant (e.g. "a dividend stock&#039;s future value"). Cause: the long-form `copy={[[…]]}` prose strings carried the 6-character token `&#039;`; Astro escapes the `&`, so the served HTML was `&amp;#039;` and the browser showed the raw entity. The FAQ blocks on the same pages already used a plain `'` and rendered correctly. Fixed by replacing the literal `&#039;` token with `'` in the seven prose arrays, 16 occurrences across 7 pages. The Oct-11 master list had closed this finding as "does not reproduce" on a 4-page sample; a dist-wide sweep proves it reproduced on seven.

**Stale inflation copy (P1, P1-3 copy half).** The naira-value page's prose still told readers "Recent Nigerian inflation has run 20-30%". Replaced with the dated, sourced figures the page's own FAQ already uses (NBS Aug-2026 national headline 15.39%, Lagos 23.68%). **The 24% default is unchanged**, that is a King-held decision, and this release touches copy only.

**Other copy fixes:** the crypto page's dev-voice sentences removed; the 50-30-20 page's internal jargon ", cold, this copies our example" reworded to plain English (markup + both script assignments kept identical); the naira-value FAQ question reworded to ask about the label the UI actually shows ("Buying power lost"); the rate-history Base selector's "(more coming)" dropped; a missing full stop restored on the amount pages.

**Hub & manifest copy:** the exchange-rate-history card description no longer claims the chart "starts empty" (v0.7.62 seeded 12 build-time reference points); two duplicated emojis in `tool-manifest.ts` resolved so every tool has a distinct one; the repeated "Free · no sign-up" badge dropped from all 16 hub cards and stated once in the hub header.

**Repo hygiene (PROC-3 tail).** Internal absolute paths (`/home/opc/…`, `/var/www/…`) stripped from the shipping source comments across 13 files. The `docs/**` path set and any git-history rewrite are **left untouched, King's call, not an agent's**.

**Scope deviation, on record:** the hygiene leg's brief was comment-only. It also made four behaviour-preserving portability changes (`vectors.php`, `ship-pages.sh`, `merge-proof.mjs`, `port-posts.py`, absolute paths → `$HOME` / `__file__`-relative, identical on this box). Accepted only after the manager verified each: syntax checks clean, and `php scripts/php-harness/vectors.php` still regenerates `vectors.json` **byte-identically** (PHP oracle frozen, `HIST_ORACLE_MS` and `DECLARED_REANCHORS` untouched).

**Gates (manager's own runs):** `check` **7/7** · `build` **84 pages** · `test:calc` **130/0/7**. Entity sweep on built output: **0**. `grep /home/opc|/var/www src/ scripts/` → empty.

## [0.7.66], 2026-10-25, dividend page: last hardcoded "September 2026" copy removed

Caught during manager verification of 0.7.65: the dividend page's own FAQ answer still hardcoded "…indicative figures last verified in September 2026", so the same page printed **2026-10-24** in its chip and **September 2026** in its FAQ, the exact one-page-two-dates defect 0.7.65 was meant to end, surviving in a string the stamp-plumbing pass never reached.

- The FAQ answer now interpolates `dividendVerified()` at build time, the page reads the NGX table's own stamp, one source of truth.
- Two stale code comments (`verified 2026-09-01`) corrected to `2026-10-24`.

Verified on the built output: `dist/money-tools/dividend-calculator/index.html` serves **0** occurrences of "September 2026" and **2** of "2026-10-24". `npm run check` 7/7 · `npm run build` 84 pages.

## [0.7.65], 2026-10-25, maintained-table stamps split + PHP oracle repaired

Maintained-table "verified" stamps split one-per-table so a YMYL money site never publishes a false freshness claim:

- **NGX dividend table** now carries its own frozen stamp `NGX_PRICES_VERIFIED_ON = "2026-10-24"` (re-verified Oct 2024; ZENITHBANK DPS 8.75). The page-level "NGX table verified …" stamp reads that table alone, it no longer borrows the September stamp from two other tables nobody re-checked.
- **Savings-rate** and **transfer-fee** tables keep their honest `"September 2026"` stamps (`SAVINGS_RATES_VERIFIED_ON`, `TRANSFER_FEES_VERIFIED_ON`). The shared `MAINTAINED_VERIFIED` was **NOT** bumped to October, doing so would claim October verification for tables nobody re-checked, the exact honesty defeat the frozen-stamp design exists to prevent.
- The stray third date (`src/lib/dividend.ts` said "verified 2026-10-01" while staleness + examples said "2026-10-24") is gone. `src/lib/staleness.ts` now reads each date from the module that owns it (`NGX_PRICES_VERIFIED_ON` from `dividend.ts`, `dividendExamplesVerifiedOn()` from `dividend-examples.ts`), exactly one source of truth per table.

**PHP parity oracle repaired honestly (not hand-edited):**
- `scripts/php-harness/vectors.json` regenerated from PHP truth (`php scripts/php-harness/vectors.php`) → 0 diverging rows out of 95 when anchored to the oracle instant.
- `fxhist_range90_count` time-bomb fixed: PHP `gwill_fx_history_range()` cut its window off the wall clock while the TS checker anchors at a fixed instant, fresh regeneration silently wrote 44 where the committed value was 60. Fix: additive optional `$now` anchor in `gwill_fx_history_range()` (defaults to `time()`, live theme behaviour byte-identical), and `scripts/php-harness/vectors.php` passes `HIST_ORACLE_MS = 1791449911` so regeneration reproduces the committed 60.
- `dividend_stocks` divergence declared in `DECLARED_REANCHORS` + fail-guard: the TS table was re-verified Oct 2024; the retiring PHP theme still carries September figures. Intentional, now proven by the gate instead of hidden by a hand-edit.

Gates on the combined tree (manager's own runs): `npm run check` → **7/7** · `npm run build` → exit 0, **84 pages** · `npm run test:calc` → **130/0/7**. Built dividend page serves "NGX table verified 2026-10-24" with no "September 2026"; savings-rate + transfer pages still serve honest "September 2026".

## [0.7.64], 2026-10-15, dependency pass: esbuild clears the last LOW advisory; playwright patch; typescript 7 held with the reason on record

The "update all software packages" ledger item, repo half. The box half (dnf+pip, 43 security packages
incl. a staged kernel) ran as a separate leg and is reported there.

**esbuild 0.27.7 → 0.28.2**, clears the surviving LOW advisory (GHSA-g7r4-m6w7-qqqr, arbitrary file read
in the dev server, Windows-only, unreachable on this Linux static build, but the advisory stood).
`npm audit`: 2 vulnerabilities → **1** (the remaining HIGH is `http-cache-semantics@4.2.0`, a transitive
dep under astro with **no fixed release anywhere**, recorded, not hidden).

**playwright 1.64.0 → 1.64.1**, lockfile-only (the package.json range already admitted it). **The Chrome
pin law was checked, not assumed:** both versions expect chromium rev **1248**, the pin did NOT move, no
browser was downloaded, and the suite ran against the existing chromium-1243 binary. Zero-diff cache
inventory before/after.

**typescript 7.0.2 HELD, the reason on record:** `@astrojs/check` peer range is `typescript:
'^5.0.0 || ^6.0.0'`, 7.0.2 falls outside it, and npm would refuse or break `astro check`. No newer
@astrojs/check exists (0.9.10 is latest; alpha/beta tags are older). **The one-line unblock:** an
@astrojs/check release whose peer range includes `^7.0.0`, then this same gate chain re-run.

**Gates on the combined tree (manager's own runs):** build exit 0, **84 pages** (+3, exactly the two
reader-request articles from 079b911 landing with their category page, not a drop) · **check 7/7**, 
article 147/147, vectors 94/0 (95 vectors, 3 declared royal divergences fail-guarded), independent 116/0,
appendix-a 67/0, staleness clean, footer 64, homepage 128 · **suite 130/0/7 under the systemd shelter**
(226s, chromium-1243).

## [0.7.63], 2026-10-13, Astro 5 → 7: the double-major security upgrade (PROC-2 / 7.1)

`npm audit` reported 7 vulnerabilities, one CRITICAL, all on the build pipeline. Target `astro@7.3.8`, 
a **double major jump**, so both v6 and v7 breaking changes had to be absorbed.

**The exposure analysis came first, because a CRITICAL label is not a threat.** All seven advisories were
checked for reachability *before* upgrading:

- **RCE, CVSS 9.8 (GHSA-26w7-cxv4-gfx2, AVIF image optimization), NOT REACHABLE.** No `astro:assets`
  import, no `<Image>`/`<Picture>`/`getImage`, no image service configured, no `.avif` anywhere. All 15
  articles carry `image:` frontmatter but the schema declares `z.string()` (not the `image()` helper) and
  `ArticleCard` emits a raw `<img src>`, so Astro's image service is never invoked. `sharp` was installed
  and is now upgraded anyway, but it was dead weight, not a live path.
- **`define:vars` XSS, reachable in principle, unexploitable in fact.** Used at `mod.astro:248`; all four
  values (API literal, desk-version literal, `base`, article titles) are first-party build-time data. No
  runtime or user input reaches them.
- **Not reachable:** no hydrated islands (`client:*` is zero) kills the `transition:*` XSS; static build
  kills the prerendered-error-page SSRF; no spread props kills the two spread-attribute XSSes.

**So this was a build-pipeline hardening task with no live exploit path, and the honest reason to ship it
is that the maintenance floor had moved two majors, not that an attacker was at the door.**

**Breaking changes absorbed (each with the guide's own wording):**
1. **v6, legacy collections removed.** *"All content collections must now use the Content Layer API … No
   backwards compatibility support is available."* Symptom: `The collection "articles" does not exist or is
   empty`, **zero articles**. Fixed with an explicit `glob()` loader; `z` moved to `astro/zod`.
2. **v6, `entry.render()` / `entry.slug` gone.** `getCollection()` returns `ContentEntryResult`; switched
   to `render(entry)` and `entry.slug` → `entry.id` across 14 call sites.
3. **v7, Sätteri is the default Markdown pipeline.** *"The deprecated … still work, but now also require
   `@astrojs/markdown-remark`."* Added the dep and pinned `processor: unified()`, **non-optional here,
   because `rehype-slug` is the WordPress-parity mechanism for server-rendered heading ids.**
4. **v7, the Rust compiler is stricter.** *"Unclosed tags now produce errors."* A real failure: an HTML
   comment inside a ternary branch (`ArticleCard.astro:44`) reads as JSX to the new parser.
5. **v6, Node ≥22.12.0**; `engines` corrected from a false `>=18`.

**A real bug the upgrade exposed, and the byte gates caught it.** The first `.slug`→`.id` rename was too
broad: in templates `p` is the *mapped* array, only in `getStaticPaths` is it a collection entry. Nine
`<ArticleCard slug={p.id}>` and two `mod.astro` runtime-API sites shipped **`id="undefined"` across 25
pages**. The dist byte-diff caught it; exactly those 11 were reverted and the 16 genuine renames kept. This
is the strongest argument the repo has for asserting on built bytes.

**One gate changed, STRENGTHENED, not reworded.** The rehype-slug assertion matched the literal substring
`markdown: { rehypePlugins: [rehypeSlug, rehypeWpTable]`, which the v7 config no longer contains. That was a
source-text match, never the semantic claim its own name made. It now still pins the config **and reads a
served article to assert the heading ids are really in the bytes**, so a future pipeline swap that drops
them fails the gate. Equivalence evidence: 8/8 ids on the sample article, an id-set sweep across all 81
pages, `POST_NAMES` keys and values byte-identical 15/15 (proving `entry.id === entry.slug` at runtime), and
all 8 TOC anchors resolving. **No gate was skipped or deleted.**

**Byte-level truth:** normalizing three cosmetic differences (CSS declaration reordering, the guide's
documented Rust-compiler change; `&`→`&amp;`; comments) leaves **77/81 pages byte-equivalent**. The other 4
are live build-time market data, proven by rebuilding twice on the same tree and getting the same 3 pages
differing. `&amp;` is decode-identical to the raw `&` Astro 5 emitted inconsistently; **Astro 7 is uniformly
spec-correct where Astro 5 was not.**

**Audit: 7 → 2** (critical 0 · high 1 · low 1). Verified by tree inspection, not audit silence:
**sharp 0.34.5 → 0.35.5** and **devalue → 5.9.4** genuinely cleared. **Two survive and are recorded rather
than hidden:** `http-cache-semantics` (high) is Astro's own transitive dep with **no fixed release**
(the advisory range is `<=4.2.0`), so it cannot be cleared from here; `esbuild` (low) is a Windows-only dev
server advisory, unreachable on Linux + static build, and clearing it needs another semver-major.

**Pages 81 → 81. Build 9.42s → 3.96s. Gates 7/7. Suite 130/0/7.** Every number re-run by the Manager.

## [0.7.62], 2026-10-13, BATCH S5: the audit's last tail, and the old theme's good calculator habits kept

The final audit batch, two legs (audit tail + the WP-adoption study), the WP-calculator study
(/home/opc/work/reports/2026-10-13-wp-calculator-study.md: the port is parity-or-better on 16 of 20
patterns; five were worth keeping), and the manager's oracle fold. Gates on the combined tree:
check **7/7** (parity 94/0, independent 116/0, appendix-a **67/0**, staleness 7/0) · build **81
pages** · calc-regress **130 pass / 0 fail / 7 skip** (325.6s, service unit this run).

**S5-audit-tail · the rate history finally has a past.** The exchange-rate tool cold-started: every
new visitor saw one point until they used it repeatedly. It now seeds from the repo's OWN committed
build-time USD/NGN snapshots, a maintained table of 12 real dated points, 2026-09-30 →
2026-10-12 (2026-10-09 is a real gap, the feed missed it; nothing is papered over). The
"device-collected, no invented history" principle stands: the engine, the frozen-clock oracle
vectors and the generated snapshot are untouched; the page paints a real trend on first paint and
live fetches layer on top. **NGX dividend examples**, three chips (GTCO, MTNN, DANGCEM) whose
price and DPS are READ from the maintained ngxDividendStocks() table (the build throws if a ticker
leaves it, so a quote can never drift into being invented), growth figures labelled illustrative,
the reading stated net of 10% WHT. **Amount-page meta descriptions**, all ten are now unique
(7 overrides; the two P0-2 pages keep their corrected wording verbatim; 50-dollars stays on its
generated template, unique by elimination, so the amount_seo_50 oracle row stays green).

**S5-WP-adopt · the five keepers.** (1) **Quick-pick chips** through the port's own component, 
compound-interest rate 4/6/8/10/12/15/20%, naira-value inflation 18/20/24/30%, gross-to-net rent
None/₦1.2m/₦2.4m/₦3.6m, savings-goal rate. (2) **The salary tool answers its own question**, 
chips jump to the worked ₦300k/₦500k/₦1m figures the prose carried, and `?gross=` deep-links work
(sanitised, clamped 0–₦100M, garbage falls back silently) on salary-tax and gross-to-net.
(3) **The loan APR now says what it means**, a verdict band beside the effective APR: ≥60%
"Expensive, compare other lenders.", ≤35% "A typical formal-lender cost.", elevated between; the
seed's app-loan case (2,333.9% APR) reads expensive, a 30%/yr bank quote reads typical. The band is
prose ABOUT the number, the APR figure and its oracle-gated fee behaviour are untouched, and
"Out of range" keeps its path with the band hidden. (4) **Monthly/annual period toggles** on the
two tax tools, display-only, through the engine's own annual field. (5) **The savings goal
projects the win**, "If it just sits there at this rate → in 12 months", shown only when the goal
is reached, from the engine's own compoundGrowth, ", " in every other state. What was deliberately
NOT adopted back: WP's habit of showing first-timers receipts for numbers they never entered.

**Manager's oracle fold.** The A6 savingsEffective rows move informational→gated, their promote
condition ("when the P2-1 disclosure fix lands") shipped in S2c, so the identities gate: the
monthly-compounding solve, the same goal under ANNUAL compounding (engine 157,606.50 vs the
oracle's 157,606.51), and the disclosed effective yield from the page's own effFrom derivation.
Appendix-a: pass 64→67, informational 13→11, fail 0.

**Leg history, recorded honestly.** The first WP-adopt leg died under the harness with 470 lines
uncommitted but intact; the retry found the suite's loan-console failures and died mid-diagnosis.
The manager closed it: the band's frontmatter const was referenced from the client scope (a
ReferenceError of the S2c TDZ class), fixed with a documented client twin, re-probed on the
served bytes (seed, driven, and the fee≥loan NaN edge all correct), rebuilt, regated. And a
lineage note: the reader-complaints accounting found **zero** complaints across the 39 approved
comments; the 16 pending rows were the security battery's own test residue and were trashed and
deleted from the desk (final store: pending 0 / approved 39 / reactions 115 intact).

## [0.7.61], 2026-10-12, BATCH S4 (trust/brand): identity unified, methodology + corrections + sponsorship pages, reviewed dates, honest claims

The S4 leg, the big audit's SITE-6 and SITE-9 (finance-astro-audit-2026-10-08.md,
sections at lines 359/385) plus the fifth audit's launch-checklist line 412
("Methodology/sources page and a corrections policy"). The King's brand ruling
(held-calls bundle, Oct 11): on-page brand unifies to **"GWill Finance"**. The
fidelity gates that pinned the old strings were re-pinned to the King's
corrected strings in the manager's fold (the SITE-1 precedent), so this batch
ships with `npm run check` PASS 7/7, no gate was weakened, only moved with the
ruling. Behavioural suite re-observed on this batch's build: 130 pass / 0 fail /
7 skip, exit 0 (systemd shelter, real Chrome).

**SITE-6, identity, handles and links.**
- Brand lockup unified: header `.logo`/`.mlogo` (×3) and both footer `.flogo`
  instances now read `₦ GWill Finance`; `og:site_name`, the JSON-LD
  `WebSite`/`Organization` names and every `<title>` template were already
  "GWill Finance" (grep: the only variants were the three lockups + the footer
  network line, which the fold kept verbatim as a domain-family reference).
  *Proof:* `check-header-fidelity` new drift guard, old `nm">gwillchijioke<`
  absent from Layout, new lockup pinned; footer lockup pin ×2 green.
- Author name unified to **"G-will Chijioke"** (the byline form): footer
  copyright line (was "Gwill Chijioke"), About meta description; article
  frontmatter and JSON-LD `Person` already carried the byline form.
  *Proof:* footer `.fbot` pin amended and green; `grep "Gwill Chijioke" src/`
  → comment mentions only.
- GitHub link moved to **github.com/godschi10** (the gwillchijioke account has
  no public repos, audit's portfolio-audit finding): article author box
  (`content.ts` AUTHORS), JSON-LD `sameAs` in Layout, `SITE.socials`.
- **tech.gwillchijioke.com retired → androidscroll.com** in all three places
  (footer network ×2 via `FOOTER_NETWORK`, About "Elsewhere").
- **All profile URLs in ONE table:** new `PROFILES` const in `src/data/site.ts`
  (site, portfolio, github, x, instagram, linkedin, youtube), footer network
  column, author box, About Elsewhere and JSON-LD `sameAs` all read it, so
  handle/domain drift is structurally dead.
- **KING-HELD (do not guess-swap):** the social handle stays `gwillchijioke`
  (no underscore), the audit warns `@gwill_chijioke` and `@gwillchijioke` are
  different accounts and says to confirm with the owner; unconfirmed, so the
  existing links stand and the PROFILES comment records the pending
  confirmation.

**SITE-9, YMYL trust structure (the honest part).**
- **New `/methodology/` page:** what the calculators are and are not; what
  "the daily reference rate" means (baked snapshot, twice-daily builds, stamped
  with the feed's own update time); the accuracy story exactly as the repo
  backs it, three independent oracle sets (PHP parity 95 vectors, the
  law-derived independent set, the fifth audit's statute-derived Appendix A),
  the seven-gate release check, the behavioural suite **130 pass / 0 fail /
  7 skip** (observed 13 Oct 2026), and every divergence declared publicly. No
  invented credentials; every number on the page is a number the repo prints.
- **New `/editorial-policy/` page** (corrections + sponsorship on one page, 
  two pages would have been padding; the call is recorded here): how to flag
  an error, how corrections are checked/dated/logged, sponsorship labels,
  no-editorial-verdict-on-sponsored-posts, affiliate separation. Corrections
  log seeded with the true entry for this batch (see below). Both pages are in
  the sitemap and the footer ("Methodology", "Editorial Policy"), and linked
  from About, Contact and the affiliate disclosure.
- **Per-article "Reviewed" dates:** new `reviewed` frontmatter field (schema in
  `content.config.ts`), set explicitly on **all 15 articles**, `updated ??
  pubDate` (the publish/edits WERE the review; git-date computation is not
  available at build). Rendered in the article meta row ("Reviewed …") and fed
  into JSON-LD `dateModified` + OG `article:modified_time` (now the later of
  `updated`/`reviewed`, falling back to `pubDate`; a date is never invented).
- **Home-page claims:** already count-true since the SITE-2 leg (stats strip
  computes articles/apps/tools from real data; "In-depth guides" → "Guides");
  this batch swept the REMAINING claim family the audit named, "tested with
  real money over four months", "six months of real usage", "I tested … for
  three months", "in-depth", "tested with real money", out of article
  descriptions/bodies (4 articles beyond the 3 flagged ones carried the same
  phrases), the remittance/dollar-accounts category descriptors, the About
  promise ("real transfers, real fees measured against the mid-market rate,
  real screenshots" → the checks the site actually runs), affiliate
  disclosure, apps and newsletter pages, and the 4 hand-listed tool-card
  excerpts. Tone stays warm; nothing grovels; every rewrite is listed
  before→after in the leg report.
- **Sponsored/affiliate labels:** About "Brand Partnerships" card now links the
  sponsorship policy; Contact's Work-With-Me card states "Sponsored posts are
  labelled as sponsored"; the article-top affiliate disclosure is untouched
  (gate-pinned) and now links the methodology page's testing definition.

**Housekeeping.** The dead `POSTS` array + `Post` interface in `site.ts`
deleted (84 lines). *Grep proof:* the only reference outside site.ts was a
historical comment in `Layout.astro` ("The old 7-item POSTS-only array"); zero
importers.

**Version/README.** 0.7.61 (package.json + lock only). README: gate table now
lists all seven gates (the staleness gate was missing), the vectors row names
all three oracles, build page count 78→81.

**Data note.** The two builds on this leg refreshed the ticker's crypto/metals
values (BTC/ETH/XAU moved; the NGN pairs and `fx-snapshot.ts` are unchanged), 
build-owned data riding the same file as the S4 edits, per the v0.7.60 refresh
precedent.

**Gates (observed):** build 79→81 pages, exit 0 · `npm run check` PASS 7/7 ·
calc-regress 130/0/7 exit 0 · served-byte greps on the new pages green ·
changed files limited to the S4 set (+ the manager's two checker re-pins,
his fold).


## [0.7.60], 2026-10-12, BATCH S3a (engine features): the loan upfront fee, the 31-day rounding fix, the dividend WHT toggle, custom stock

The S3a leg, the fifth audit's P1-1/P1-2 feature cluster (finance-astro-calculator-audit-1.md,
2026-10-11), plus CALC-4a/4c and the reducing-balance schedule. Every engine value verified
against the audit's own Appendix A figures before a line of page copy was written; every gate
re-run and observed (outputs pasted in the leg report). The S3b UX leg rides the same ship as a
no-bump companion; nothing in its file set is touched here.

**P1-2, the loan upfront-fee input (the P0 trust feature).** `loanRepayment()` gains an optional
6th parameter `upfrontFeePct` (default 0), and the effective APR now solves on the amount actually
RECEIVED (net disbursement = amount × (1 − fee%)) while the repayment stream stays contract-sized
, the fee is a fee, not interest. A fee at/above the loan leaves nothing to solve against, so the
engine returns `apr: NaN` and the page's finite-guard answers "Out of range" naming the fee,
never a confident 0%. The page field is labelled "Upfront fee (% or ₦)": a plain number reads as
a percent (the way lenders quote; the hint and the page's own FAQ say fees are "often 3–5%
upfront"), a ₦-prefixed value is a naira fee converted against the amount. A "You receive (after
the upfront fee)" receipt row shows the net the APR solved on, only while a fee is entered.
Receipt label per the audit: "Effective annual rate (including the upfront fee when entered)"
, title, badge, verified-line, copy and the fees FAQ updated to match (the page no longer claims
fees are excluded). **Proof:** the fifth audit's A3 fee rows, both PROMOTED informational→gated
in `vectors-check.mjs` (the JSON stays frozen): ₦100k/30d/1%-day + 5% fee → engine APR
4442.97% vs the audit's ≈4,443 (receive ₦95,000) · flat 5%/mo ×3 + 5% fee → 220.65% vs ≈220.6.
Both inside the house half-printed-digit tolerance. No PHP parity vector passes a fee, the
parameter defaults to 0 and the parity calls are untouched.

**P1-2, the 31-day rounding fix.** `ceil(days/30)` charged a 31-day flat loan as TWO months, 
₦10,000 interest where the calendar month is ₦5,000 (the audit's worked example). Replaced with
days ÷ 30.4 rounded to the NEAREST month (minimum 1); daily mode stays exact. **Proof, oracle
safety, enumerated before the change:** every gated loanApr row is a 30-day or month tenor
(30/30.4 → 1; the PHP parity `loan_flat_days` 90d → 3 either way; month tenors never round), so
no oracle count moved and no divergence entry is required, checked: no PHP parity vector covers
a 31-day flat loan. The corrected case is pinned in `vectors-check.mjs` as a CITED checker case
(the B2 bonus pattern, hardcoded, the vector files are never hand-edited): "31 days at flat
5%/mo = ₦5,000 interest, days÷30.4; the old rule charged ₦10,000; verified 11 Oct 2026", with
a 30-day boundary guard beside it. The receipt foot and the dual-reading block now state the new
rule ("a 31-day loan is one month, not two").

**P1-1/CALC-4b, the dividend WHT toggle, default ON at the page.** Nigerian dividends carry 10%
withholding tax, final for most resident individuals (fifth audit P1-1 [Certain]).
`dividendProject()` gains `whtPct`, in PERCENT, defaulting to 0 at the function level, so every
pre-S3a call (the PHP parity vectors, the v1 oracle's gated gross row 1221922/351823/19.57) is
byte-identical; the page passes 10 explicitly from a "Dividend tax (WHT) 10%" checkbox. Each
year's dividend is taxed before it lands: DRIP reinvests the net, the cash total is the net
received, and gain/CAGR follow. The receipt's starting-yield row shows the NET yield while the
toggle is on (8.27% on the seed, the audit's own figure; 9.19% gross when unchecked). **Proof:**
the A4 WHT row PROMOTED informational→gated (checker calls with whtPct=10): end 1,173,810 · net
dividends 310,727 · CAGR 18.61%, the engine lands 1,173,809.61 / 310,726.66 / 18.6112, inside
the audit's ±₦1 / half-printed-digit tolerances. The v1 oracle's own 10%-WHT row stays
informational as a cross-note (same numbers, gated once, in the dividendGross pattern).

**P1-1, the custom stock input.** The dropdown blocked custom figures; a "Custom, enter your
own figures" option now reveals Share price ₦ and Dividend per share ₦ fields (the engine already
took both, pure UI). While Custom is selected, the two fields join the figure-dependency set,
so a blank price withholds as ", " instead of publishing a confident ₦0 projection (the zero law).

**CALC-4c, the DRIP label honesty.** "Cash dividends ₦351,823" no longer prints while Reinvest
is selected: the label follows the mode, "Dividends (reinvested)" in DRIP, "Cash dividends" in
cash mode, server and client.

**CALC-4a, the convention disclosure (minimal, no flip).** One line beside "Starting yield":
"Year-1 dividend applies the growth rate (year 1 pays dividend × 1.08).", restated live from
the dividend-growth field so it never goes stale. The convention FLIP (year-1 at today's
dividend) is King-held, deliberately not this leg.

**P1-2/file-C, the reducing-balance repayment schedule.** For reducing-balance loans, a
month-by-month schedule (interest, principal, running balance) behind a "Show schedule" toggle,
phone-first. Derived display only: every number comes from the engine's own annuity
(`r.installment`) with the final principal closing the floating-point residue; the month count
mirrors the engine's day-convention exactly. Hidden for flat/daily (no amortisation to show) and
withheld while any headline input is blank.

**P1-1 tail, the CGT note.** One line in the dividend receipt's notes: "Share gains are taxed
at personal income-tax rates from 1 Jan 2026, this projection does not model capital gains
tax." Source: the fifth audit's P1-1 finding (finance-astro-calculator-audit-1.md, 2026-10-11,
marked [Likely] there; gains on shares taxed at the shareholder's personal income-tax rates,
0–25%, from the NTA 2025 commencement date), cited rather than restated as statute-verified.

**Gates (observed, pasted verbatim in the leg report).** build: exit 0, 79 pages · check: 6/7, 
the 7th (vectors-check) reddened ONLY by the two manager-DECLARED amount-family copy leaves
(`amount_100usd.cfg.content.faqs[4].a`, `amount_1mngn.cfg.content.lede`, the King's P0-2
daily-reference relabel, manager-fold commit 634373a; the checker extension for those two leaves
is the manager's fold at ship, per the B2/S2b precedent). Inside that gate: parity 90 pass / 2
fail (exactly those two, no other movement) · independent 116/0, informational 4 (the 113
unchanged rows + the cited 31-day case's three assertions: 31-day interest, 31-day total, and
the 30-day boundary guard) · appendix-a gated rows 29 → 32, pass 54 → 60, informational 20 → 17
(the two A3 fee APRs, and the A4 end / net dividends / CAGR / net starting yield) · maintained
staleness 7/0. No parity vector covers a changed case; no divergence entry required on my side.

**Version note.** 0.7.59 → 0.7.60 (npm version patch, package.json + package-lock.json). The S3b
UX leg rides this ship as a no-bump companion.

**BATCH S3b, the UX-FEATURES cluster (companion to S3a, no version bump).** The share surface
ships in the ToolShell spine so every calculator inherits it: Copy result (clipboard + fallback,
"Copied" confirmation, never an alert) and a WhatsApp share (`wa.me/?text=` with the honest receipt
summary, an empty receipt shares "no figures yet", never ₦0), plus a print stylesheet that strips
the real chrome (ticker, both headers, mobile nav, search, both footers, ads, CTA rows) and
repapers the dark receipt ink-on-white so it prints legible. The converter gains URL-state
(`?amt=&from=&to=`, read after the seed paint, debounced replaceState on change, unrecognised input
falls back to the seed silently) and an optional Provider-margin reading (empty = no line, Zero
Law; clamped 0–100% with the clamp disclosed). The crypto tool keeps its card's promise: the gap
row is labelled P2P spread with its signed ₦ and % on buy; coin quantities print to 8dp trimmed (at
₦110M/BTC the old 4dp rounded away real money); the Nigeria Tax Act 2025 tax note sits on the
receipt; the reverse mode was examined and deliberately not built (cryptoProfit() has no reverse
path, new maths, skipped per the brief). The Savings Goal tool gains the time-driven reverse mode
("how long if I save ₦X/month?", phone-first segmented control, `savingsMonthsToGoal()`), and
Inflation Savings gains step-up deposits (`savingsStepUpStart()`, the A7-verified solver, all
five appendix-a stepUpDeposits rows reproduced exactly, the 0% row equal to the already-gated 307188
baseline). Persistence is now OPT-IN: "Remember my numbers on this device", default OFF, off is
session-only, on is the existing localStorage behaviour; the consent flag sits outside the
cleared-numbers sweep so clearing numbers never flips the privacy choice; the storage notice is
conditional to match, and the privacy policy's "every calculator remembers" sentence is corrected
in this ship's policy fold.


## [0.7.59], 2026-10-11, S2c completion (sibling seat): ticker scope, rate-convention disclosures, last name unification, progress basis

The sibling seat's S2c leg, run AFTER the sibling's 0.7.58 had already landed on origin/main. The sibling's entry
below stands unmodified; this entry closes the items that leg did not reach, plus one receipt row it omitted.
No oracle count moved; every gate re-run and observed by this leg (outputs in the leg report).

**P2-12, ticker scope.** BTC/ETH/XAU showed on every page, including tax and budget pages where they help
nobody. `Layout` gains an `fxTicker` prop (`ToolShell` forwards it): the three FX pages, converter, rate
history, transfer comparator, render the full six-pair set; every other page renders the USD/GBP/EUR→NGN
reference pairs only. `TICKER_STATIC` itself keeps all six (the header-fidelity gate reads it;
`ticker-live.js` refreshes per `data-src`), and the aria-hidden marquee-duplicate rule is untouched.

**P2-1, rate-convention disclosure on the two pages that still lacked it.** Savings Goal carried the receipt
line from 0.7.58; Compound Interest and Inflation-Adjusted Savings did not. Both engines were re-read before
writing a word: `savingsPeriodicRate(annualRate, "monthly")` divides by 12 and compounds monthly, and the
inflation page hardcodes `"monthly"` in its render call. Added one honest hint beside each rate field, with
each page's own default re-derived: Compound "…10% nominal is 10.47%" ((1+0.10/12)^12−1 = 10.4713%),
Inflation "…15% nominal is 16.08%" ((1.0125)^12−1 = 16.0755%).

**P1-6, the "Other reliefs" receipt row the 0.7.58 pass omitted.** The input field, engine wiring and
deduction warnings landed in 0.7.58, but the receipt still showed Pension/Rent relief/PAYE only. Added
"Other reliefs (annual)" riding `st-other` via `sfFig`, mirroring the Net to Gross page's `gn-other2` row and
the engine's own `otherMonthly × 12` annualisation.

**P3-3, the last name unification surfaces.** 0.7.58 aligned the hub cards and `<title>` tags; three display
surfaces still carried the old names: the inflation page's breadcrumb, the budget page's related-guides card,
and the search-index names in `data/content.ts` ("Inflation Savings", "Dividend / ROI Estimator"). All now
read the manifest names ("Inflation-Adjusted Savings Calculator", "Dividend & ROI Estimator").

**P2-6, the emergency progress basis, on the number.** "Progress 50%" is measured against TODAY's target
(`progress_pct = saved / (essentials × monthsCover)`), not the inflated finish line shown one row up, on the
seed that is 50% vs 44%. The receipt foot already said so; the row label now carries the basis itself:
"Progress (of today's target)".

**P3-4, "Nigeria Tax Calculator .", closed NOT-FIXABLE-HERE.** Grep of `src` AND the built `dist` finds no
"Nigeria Tax Calculator" followed by a stray space and period on any surface (hub card, page title, hero H1,
manifest). Not reproducible on the current tree; recorded rather than manufactured.

**P3-5 / P3-2, verified, no change needed.** (a) Both controls exist and are labelled in the shared shell:
`data-sf-clear` → "Clear examples", `data-sf-reset` → "Reset", and the salary page's bar-note names both.
(b) The "Best" badge is server-rendered only on the winner: `st-tag-old` ships `display:none` in the static
HTML (the seed's winner is the new regime); quoted from the built page in the leg report.

**Version note.** 0.7.58 was taken by the sibling's already-pushed commit; this completion therefore bumps to
**0.7.59** (npm version patch, package.json + package-lock.json). Nothing in 0.7.58's entry below was edited.

## [0.7.58], 2026-10-11, BATCH S2c: reversed calculator says what it does, repealed regime labelled, street premium dated

The fifth audit's S2c queue, run after the sibling seat stopped. Every item verified against source or statute,
none taken on trust.

**P1-8, the reversed calculator now says so.** The page titled "Gross to Net" solves **net → gross**: its own
description said "what gross salary do you need for your target take-home". Renamed to
**"Net to Gross (Take-Home to Salary)"** across H1, card, title and manifest. **Slug frozen** at
`gross-to-net-calculator/`, renaming it would break inbound links, and a wrong title on a right URL is a far
cheaper defect than a dead URL.

**P1-6, the old regime is labelled repealed, and cited.** "Old (Finance Act)" → **"Old (PITA, for comparison
only, repealed 1 Jan 2026)"**. The repeal was **not** taken on the audit's word: NTA 2025 s.196(g) repeals
PITA Cap LFN 2004, commencement 1 Jan 2026, read in the primary text (`nta2025.txt:5342,5355`). The comparison
itself is legitimate and is kept, only the framing was wrong.

**P1-6, "Other reliefs" parity: the audit's direction was right.** Measured, not assumed: `grep -c other` = **11
on gross-to-net, 0 on salary-tax**. The engine was never the gap, both pages call the same `payeCalculate()`;
salary-tax simply passed a hardcoded `0`. Wired the real input; live proof moves the taxable base from
₦3,312,000/yr to ₦2,712,000/yr.

**P1-6, bonus input wired** to the engine already fixed in v0.7.55 (B2). No rate restated: the effective rate
is read back off `bt.tax / bt.bonus`. Citations are the pre-existing verified ss.4(2)(a), 26(2), 163(1)(t), each
re-read before reuse. A cleared bonus withholds the house ", " rather than printing a gold ₦0.

**P1-7, the street premium stops being a bare constant.** `FX_PARALLEL_SPREAD = 1.045` (undated, no source)
became a **dated observed range 2.2%–4.4% (Jul–Oct 2026, checked 11 Oct 2026)** with a 3.3% point estimate.
`transfer.ts` held a **second private copy** (`markup: -0.045`) that nothing kept in step, it now reads the
shared constant, so drift is structurally impossible. **No source URL was invented**: the range follows the
repo's existing `savings-rate.ts` precedent, where observations carry dates and `sourceUrl` is deliberately
empty. This **moves real figures**, $100 parallel ₦139,090 → ₦137,492. The audit's own "≈₦139,089" reproduces
exactly at the old constant, which confirms its observation.

**P2-1, the convention is disclosed where it is typed.** A reader entering 15% on savings-goal is planning on
15% while the engine pays 16.08%. The receipt now states the effective yield: nominal ÷12 = 1.25%/mo,
(1.0125)^12 − 1 = 16.0755% → **16.08%** (arithmetic re-derived, not copied). Withheld as ", " when the field is
cleared. Placed on savings-goal, where the rate is typed and compounded monthly, not on the savings-rate
comparator, which only lists providers' headline rates and never divides by 12.

**P2-12 and P2-9 were already done**, reported rather than manufactured into work. The ticker duplicate already
carried `aria-hidden`; a gate assertion was added so it cannot regress. P2-9's debug files are gitignored and
absent from `origin/main` (closed v0.7.50).

**P3-6, a staleness gate was added, not a gate loosened.** `check-maintained-staleness.mjs` fails every
maintained table that stops carrying a resolvable date, and was **proven to go red on a stale table before being
restored**. Gates are now **7/7** (an addition, not a weakening): article 147/147, vectors 95/95, footer 64,
homepage 128, independent 113/0, appendix-a 54/0, staleness 7 assertions. Suite **130/0/7**.

**Two self-caught defects, disclosed not hidden.** An introduced TDZ `ReferenceError` (the bonus block read
`grossKnown` before its `const`), caught by the suite's rails/console checks, fixed. Then an `aria-hidden`
wrapper that leaked a stale `0.0%` through `.receipt-row b`, caught by the reset/clear checks, fixed to the
house withhold. Both verified at 130/0/7 before shipping.

**OPEN, for the King, P1-3.** The master list records "default → National 15.39% (D1 adopted)". **The CHANGELOG
does not record it**, and the code still opens at 24% (Lagos) behind an explicit HN-2 comment defending it. The
ruling was either never applied or deliberately reversed. **Left at 24%**, changing a default the King may have
overruled is not an agent's call. Presets (National/Food/Lagos + dated NBS source) were added without touching
the default. Quantified: national 15.39% gives real monthly ₦207,168 vs ₦307,188 at 24%, a **33% swing**.

## [0.7.57], 2026-10-11, the street rate points the right way, and nothing says LIVE on a once-a-day feed

Batch S2b (@builder leg): the fifth audit's P0 cluster, the Transfer
Comparator's inverted street-rate direction (P0-1) and the dishonest LIVE
claims on a once-daily feed (P0-2). Local commit only, the Manager ships.

**ITEM 1, P0-1, the street premium now DIVIDES, never multiplies.** The
comparator's from-nigeria P2P row applied the parallel-market premium as
`mid × (1 + 4.5%)`, i.e. the visitor was told ₦100,000 on the street buys
$78.51, MORE dollars than the official rate gives ($75.13). Selling naira on
the street must DIVIDE by the HIGHER ₦/$ street rate: `src/lib/transfer.ts`
now computes a negative markup (the street premium) as `mid ÷ (1 + premium)`,
so the payout lands BELOW the official-rate figure, at the build snapshot
(₦1,330.995/$) the served seed reads: official mid-market $75.13 · Wise
$74.68 (Best) · bank $72.53 · P2P $71.90 (₦100,000 ÷ (₦1,331 × 1.045)). Wise
(as modelled) now outranks P2P, and the seed table's Rate column renders
naira-face ("₦1,390.89 / $") instead of 6-decimal USD-per-₦, with currency
symbols on every fee and payout figure (server seed AND client render, no
bare "78.51"/"600.00"). P2P stays rankable; any P2P win now carries the
disclosure "Parallel-market rate, platform risk applies" beside the receipt
(server and client alike; hidden while another provider wins). The default
view stays NGN→USD (₦100,000), the manager approved proving the direction fix
from the served seed; the fifth audit's "default to Send to Nigeria" rides the
S4/launch checklist, and the PROMISE was reworded to match the view instead
(H1/title/meta + index card now say "to or from Nigeria" and name the bank
channel and street-rate P2P alongside the inbound providers).

**ITEM 2, P0-2, a once-daily feed stops being sold as live.**
- Every LIVE badge relabelled: the site-wide ticker badge
  (`Layout.astro`) is now "Daily reference rate · updated {feed time}"
  (the green pulse dot stays, chrome signature), and the converter's gold
  badge reads "Daily reference rate · updated {time}". Honest strings that
  described the feed's own stamp ("live · {time}" setters) went with the
  removed fetch (below).
- Attribution added (the free feed's terms): "Rates by
  [Exchange Rate API](https://www.exchangerate-api.com)" in BOTH footers
  (desktop `.fbot` + mobile `.mfbot`, the CSS swaps these blocks by
  viewport), inheriting the footer's own 10px dim style.
- The per-visit client refetch is GONE: `fxFetchLive()` calls removed from
  currency-converter.astro, money-transfer-comparator.astro, and the ticker's
  live-price section removed from ticker-live.js (marquee interaction kept).
  The pages now serve the build snapshot honestly, the fetch path itself
  stays in src/lib/fx.ts, unwired, per the brief's minimal-diff option.
- The two false sentences rewritten: the converter FAQ ("re-fetches that feed
  on every visit and swaps in the live rate") and the copy paragraph ("so the
  figure you are looking at is the current market rate") now state the
  snapshot model, the page carries the rate the build fetched, the build runs
  twice a day, the stamp is the exact freshness. The comparator's FAQ and
  receipt note got the same treatment. The conversion pages' "30-minute
  cache" line is the SIBLING leg's file, NOT touched here (noted for the
  manager). "Nothing on this page is typed in by hand" is scoped honestly:
  "No conversion figure on this page is typed in by hand … the one maintained
  input on the page is the parallel-market spread estimate, a model constant,
  not a market number" (the premium's dated-range fix is S2c).
- `.github/workflows/pages.yml`: schedule cron `7 3 * * *` → `7 3,15 * * *`
  (twice-daily snapshot rebuilds; one workflow line + its comment).

**ITEM 3, ticker sources (brief note, not a blocker):** BTC/ETH ride a
Coinbase spot → CoinGecko → Binance fallback chain; XAU uses api.gold-api.com
(all free, keyless, CORS-open; documented in the removed section's header).
Their public market-data endpoints are offered for public display use within
rate limits; with the client fetch removed this leg, visitor-side exposure is
now zero and the build's once-daily snapshot pulls sit comfortably inside
every source's fair-use terms.

**Gates (all observed, not claimed):** `npm run build` exit 0, 79 pages ·
`npm run check` 6/6 green, parity `pass=94 fail=0` (transfer_from_ng moved
to a declared divergence, see below), independent `pass=113 fail=0`,
appendix-a `pass=54 fail=0` (A5 transfer rows STAY informational; promotion
is the manager's post-ship re-gate) · calc-regress in the systemd shelter:
130 pass / 0 fail / 7 skip, the comparator has no behavioural vector row, as
the brief expected · served-bytes: relabelled ticker badge + attribution link
+ the corrected seed direction (P2P $71.90 < official $75.13) verified in
dist, and the old $78.51-class figure absent.

### Divergences (this batch)

- **transfer_from_ng (P0-1, fifth audit [Certain], King's order 2026-10-11)**
 , the PHP truth oracle snapshot PINS the inverted direction (p2p rate =
  mid × 1.045, received 70.51 > Wise 67.07): the defect itself, parity-pinned.
  The TS engine now applies the corrected street-rate direction, that ONE
  oracle row is excluded from the strict deep-compare, and the corrected
  values + direction (P2P below the official-rate payout) are fail-guarded in
  vectors-check.mjs's declared-divergence block, third divergence this
  mission, each a place the parity gate pinned something the law or the
  King's order has moved. NOTE: scripts/vectors-check.mjs intentionally rides
  the Manager's fold UNCOMMITTED, it carries BOTH legs' declared-divergence
  blocks (this one + the sibling P0-4 copy block).
- The A5 appendix-a transfer rows (₦100,000 → $75.13 / $73.42 / $72.99 /
  $71.94 at street ₦1,362–1,390/$) stay informational this leg by order, the
  engine's corrected direction matches them at page level; their promotion to
  gated is the Manager's post-ship re-gate.

## [0.7.56], 2026-10-11, the receipt speaks only what changed, and the APR label carries the fee truth

Batch S2a (@builder leg): the fresh audit's single highest-impact UX fix (U1),
the P0 APR honesty relabel (F01/F10), the day→month dual reading (#2), the
client half of the Worker's minted guest identity, and two verify-tails closed
with evidence. Local commit only, the Manager ships.

**ITEM 1, U1, aria-live scoped to what matters.** Every tool receipt wrapped
its ENTIRE region (figure, sub, rows, notes, foots) in `aria-live="polite"`, 
a screen-reader user typing a 6-digit salary heard the whole receipt re-read
per keystroke. The receipt container no longer carries aria-live on any of the
15 tool pages (17 receipts). The live regions are now only the elements whose
change is worth speaking: each receipt's primary figure (`.receipt-fig`; on
the 50/30/20 allocator receipt, which has no `.receipt-fig`, the
`data-sf-fig` label line that carries its figures), and the warn rails
(`*-warn` receipt-notes, the honesty rail; a state change there speaks).
Deliberately NOT live: the receipt-notes rewritten per keystroke with
interpolated amounts (50/30/20's #al-sharesum, #al-needsline, the converter's
#cc-par), scoping those would have reintroduced the exact chatter this fix
removes. No ids moved, no timing added (scoping over debounce, so the
behavioural suite's settle waits are untouched), and calc-regress reads only
`.receipt-fig/.receipt-row b/[data-sf-fig]` and
`.receipt-note/.bar-note/.receipt-sub` text, no vector asserted aria, so all
130 vectors pass unchanged.

**ITEM 2, F01/F10, the loan APR honesty relabel (the audit's P0).** The loan
page called its result "True APR" while lender fees are excluded. Every
user-facing instance now puts the exclusion IN the label: `<title>` ("Loan
Repayment Calculator, Effective Annual Rate (Fees Excluded), GWill Finance"),
meta description ("the effective annual rate (excluding fees) behind flat,
daily, and reducing-balance loans"), the gold badge ("Loan cost · effective
annual rate (fees excluded)"), the verified line, the receipt sub line, the
receipt row ("Effective annual rate (fees excluded)"), and the client render's
sub line. The maths did not change, CALC-10's Intl.NumberFormat grouping
stays. The frontmatter's historical CALC-10 comment still quotes `true APR
2333.9%`: it documents the v0.7.47 bug verbatim and serves no bytes.

**ITEM 3, #2, the day→month dual reading on the loan page.** Day tenors round
UP to whole months for flat and reducing rates (a 31-day flat loan is billed
as 2 months, one extra day, a whole extra month of interest). The receipt now
shows BOTH readings side by side when the unit is days AND the mode is flat or
reducing: the rounded-month figure (current behaviour, labelled "Rounded to
whole months (N mo), the headline above") and the exact-day equivalent
(labelled "Exact days (N d)"), plus a one-line disclosure ("The headline
figures above use the rounded-month reading."). Both readings come from the
EXISTING engine functions run at page level, the exact-days reading is the
same loan through `loanRepayment()`'s daily mode with the quoted rate
converted by the engine's own month convention (flat %/mo ÷ 30, reducing
%/yr ÷ 365), disclosed on the block itself. The engine is untouched (the
loanApr oracle vectors pin its behaviour), the block runs only after the
zero-tenor and range guards so it can never show a figure the headline
refused, and it ships hidden (the seed is a daily-mode loan).

**ITEM 4, the client X-Vibe-Guest echo (pairs with the Worker's server-minted
identity deployed today).** The comments client now stores and echoes the
Worker-minted guest identity: `captureGuestHeader()` keeps the X-Vibe-Guest
response header in sessionStorage (`vibe_guest_identity`, session-scoped,
matching the vibe_guest_email PII pattern) after every response, and
`withGuestHeader()` echoes it as an X-Vibe-Guest request header on every
subsequent request through the `fetchWithTimeout()` transport seam, writes
must carry it (identity continuity across IP/UA churn), reads may (the Worker
validates but never mints on reads). The notify toggle and the (unreachable)
Q&A accept call were bare `fetch()`s bypassing the seam; both now route
through it, so every write carries the header. "Not you?" also clears the
stored identity so the next speaker mints a fresh one. No API semantics
change. Server-side note: for a cross-origin Worker the header must be in
Access-Control-Expose-Headers or browsers hide it from
`response.headers.get()`, Worker-side concern, outside this repo.

**ITEM 5, two verify-tails.** F04 (salary seeded receipt): verified
works-as-designed in the built dist, the seed renders as the page's example
(wearing SAMPLE badges), `data-sf-foot` ("Nothing entered · no figures
invented") ships `hidden` and takes over only when every required field is
cleared; evidence quoted in the leg report. CALC-8 (converter empty
sections): the audit guessed right, "How to get the best rate, every time"
was an h2 with no body, and "You can convert naira to and from:" promised a
list then delivered a paragraph. Fixed minimally: the "single most useful
habit" paragraph moved under the empty h2 (it is that section's body), and
the list paragraph now names the fifteen currencies the snapshot actually
converts.

**Attribution.** The hard-coded 4.5% parallel premium: verified absent since
≤0.7.46; attributed 2026-10-11. (The estimate spread that replaced it is
disclosed at every served use, "Parallel estimate ≈ … (estimated, not a
quote)" on the receipt, "roughly 4.5% above official. It is an estimate,
always labeled as one." in the FAQ.)

**Gates (all observed, not claimed):** `npm run build` exit 0, 79 pages ·
`npm run check` 6/6 suites, parity pass=94 fail=0, independent pass=113
fail=0 · calc-regress in the systemd shelter 130 pass / 0 fail / 7 skip ·
served-bytes greps: relabelled APR string present + "True APR" absent,
aria-live on the figure element and absent from the receipt container,
X-Vibe-Guest echo in the built VibeComments chunk. Engine maths untouched:
no oracle count moved.


## [0.7.55], 2026-10-11, the oracle's finding is fixed, and the tax copy now carries the law

Batch S1 (@builder leg): the PROC-1 oracle's CRA finding, the B2 bonus-on-exempt
law fix, all six tax copy blocks from the researcher's verified deliverable
(`/home/opc/work/research-notes/tax-law-verification-2026-10-11.md`, used
verbatim with its "Last verified 11 Oct 2026" stamps), and the master list's
small bug cluster.

**ITEM 1, the CRA floor (the oracle's finding).** `payeCalculate`'s old-regime
relief was `₦200,000 + 20% of gross`, missing the PITA floor
`max(₦200,000, 1% of gross)`. It is now
`Math.max(OLD_CRA_BASE, grossAnnual * 0.01) + grossAnnual * OLD_CRA_RATE`.
The oracle's tax[10] row (₦5M gross monthly, old regime) reads exactly the
oracle's numbers: old tax **₦10,016,000/yr** (was ₦10,112,000, Δ +96,000) and
old take-home **₦3,765,333/mo** (was ₦3,757,333). Every other independent row
and all 6 winner-flip points sit below the ₦1,666,666.67/mo threshold where the
floor stops binding, and are bit-identical before and after.

**ITEM 2, B2, bonus on an exempt earner (research claim 4, wrong in law).**
`payeBonusTax` gated on `!base.exempt` and returned an unconditional ₦0 for a
minimum-wage earner's bonus. NTA ss.4(2)(a), 26(2), 163(1)(t): a bonus is
employment income, it is income of the day it is paid, and the exemption tests
GROSS income, a bonus lifting gross above the national minimum wage defeats
the exemption, and the amount runs the band table with the first ₦800,000 of
chargeable income still 0%. The `!base.exempt` gate is gone; the marginal-rate
machinery (tax on `base.taxable + bonus`, minus the ₦0 base tax) already prices
exactly that. New gated case in the checker's independent section (hardcoded, 
the JSON is the audit's verbatim set, never hand-edited):
`payeBonusTax(70000, 500000)` must return tax > 0; the pre-fix engine
returned 0 (post-fix: ₦70,920, ₦472,800 of chargeable income above the
0% band at 15%).

**ITEM 3, the six tax copy blocks, verbatim with stamps.** Block 1 replaced
the salary page's "straight % of the gross you type" pension hint (base is
monthly emoluments, 8%/10%, per PRA 2014 + PenCom); block 2 replaced the
"8% of your basic salary" pension answer; block 3 deleted the false
"capped at ₦15,000 a month" NHF claim, both the FAQ answer and the live warn
rail's cap disclosure now carry the uncapped 2.5%-of-basic wording; block 4
replaced the exemption wording on the salary FAQ, the salary copy's "fully
exempt" sentence and the gross-to-net page's "completely exempt" line with the
gross-vs-chargeable distinction (s.163(1)(t) tests GROSS income; the ₦800k
0% band is a chargeable-income concept); block 5 replaced the bonus receipt
note, whose "the minimum-wage exemption covers salary only" was precisely
backwards; block 6 replaced the NRS FAQ line, retitled "Did the NRS replace
the FIRS, and when do the new tax rules start?", with the split dates:
NRSEA commenced 26 June 2025, the NTA rules take effect 1 January 2026. F11
rode along: "to get your exact figure" is now "to get an estimate" in the tax
copy.

**ITEM 4, the small bug cluster.**
- **B3**, `ReverseGross` now carries `unreachable: boolean`, true when the
  capped search's net at the ₦100M/mo ceiling still sits below the target; the
  gross-to-net page prints "Out of range, that take-home is beyond this
  solver's ₦100M/month ceiling" off the engine's word instead of re-deriving
  it.
- **B4**, garbage in Years no longer falls through `|| 5` into the 5-year
  seed on compound-interest and dividend pages: pmBlank() catches it, figures
  withhold as ", ", the table empties, and the rail says "Years doesn't hold a
  number we can read, enter a number of years, like 5."
- **B6**, smaller-diff option taken: the emergency page labels the real
  target " at the 50-year planning cap" when the display cap binds, instead of
  letting capped years disagree with exact months; the engine's exact
  `months_to_reach` is untouched, so no oracle vector moves.
- **B7**, money-controls blur grouping strips leading zeros before grouping
  ("007500" grouped as "07,750"; the maths always read 7, the display
  didn't); a bare "0" and "0.50" keep their zero.
- **B8**, a typed ₦0 investment on the dividend page keeps its REAL ₦0
  receipt figures (the zero law, never dashed) but no longer renders a full
  five-row zero table; the rail says the projection starts when an investment
  is entered.
- **#3**, the 50/30/20 page states it outright: "Buckets are % of Needs
  (50%), not of total income. Defaults leave ~3% in Other."
- **#5**, input-side inline nudge on salary + gross-to-net: when the
  deduction fields outrun the gross (salary) or the targeted take-home
  (gross-to-net), a hint beside the fields names the totals; the v0.7.52
  Out-of-range guard stays untouched on the receipt.
- **D2**, `cryptoUsdt()` deleted from `src/lib/crypto.ts` (dead code; no page
  imported it; the P2P framing copy covers the need).
- **D4**, the `FX_PARALLEL_SPREAD` comment now tells the truth: a build-time
  constant; the WP admin tunability did not port.

**Honest gate status.** `npm run build` green (79 pages, exit 0);
`npm run check` green, 6/6 gates, parity `pass=94 fail=0 cases=93
vectors=95` plus 1 corrected declared-divergence assertion (see Divergences:
one vector less than 0.7.54's 95 because cryptoUsdt left WITH its vector), and
independent `pass=113 fail=0 informational=4 rows=37`, the brief's 106 plus 7
further assertions this leg itself ordered into existence (1 mandated B2 bonus
case + 6 B3 unreachable assertions over the oracle's 5 grossToNet rows and one
₦200M/mo beyond-ceiling proof); both tax[10] fails are green. calc-regress in
the systemd shelter: 130 pass / 0 fail / 7 skip, unchanged, as ordered to
verify (any change would have been a finding and a STOP).

### Divergences

Convention from 0.7.54 carries on: every DELIBERATE engine-vs-oracle
difference carries its source and the date it was verified, right here.

- **The TS engine now deviates from the PHP ENGINE's formula in the divergence
  zone** (gross above ₦1,666,666.67/mo): old-regime CRA relief is
  `max(₦200,000, 1% of gross) + 20% of gross` per the PITA CRA definition, and
  the retiring WP theme's PHP engine still carries `₦200,000 + 20%`, the same
  defect the audit's independent oracle caught in the port. Source: PITA CRA
  definition + the audit's independent oracle (PROC-1). Verified 11 Oct 2026.
  The PHP engine is OUT OF SCOPE this mission, flagged to the King.
- **B2 bonus-on-exempt**, the TS engine now applies NTA ss.4(2)(a)/26(2)/
  163(1)(t) (verified 11 Oct 2026): a bonus lifting gross above the minimum
  wage defeats the exemption. The PHP parity oracle's `paye_bonus_exempt_base`
  vector records tax 0, the PHP engine's own B2 defect, so that ONE vector is
  re-anchored in `vectors-check.mjs` as a DECLARED DIVERGENCE: the stale PHP
  expectation is not asserted, the corrected value (₦9,360 on the
  60k+200k vector) is, with the citation in code. The PHP engine carries the
  same defect, flagged to the King, out of scope this mission.
- **crypto_usdt (D2)**, `cryptoUsdt()` was deleted from the TS port as dead
  code; the PHP oracle still carries its vector, recorded in the checker as a
  DECLARED REMOVAL, never silently. Verified 11 Oct 2026.
- Unchanged from 0.7.54: the three informational alternative-convention rows
  (compound start-of-period, dividend year-1-at-today's, dividend +10% WHT)
  stay carried, informational, not gated.


## [0.7.54], 2026-10-11, a second oracle takes the stand, and immediately catches one

The big audit's §0 made an uncomfortable point about `npm run check`: it proves
the TS engines are FAITHFUL to the ported PHP, not that they are CORRECT. If
the PHP carries a wrong assumption, the port reproduces it and the parity gate
stays green forever. PROC-1 is the fix: `scripts/independent-vectors.json`, a
from-scratch vector set generated 2026-10-08 by an independent implementation
(NTA 2025 Fourth Schedule bands and rent relief; old PITA with
CRA = max(₦200k, 1% of gross) + 20% of gross; standard annuity/IRR maths),
copied VERBATIM from the audit's Appendix B, not one value regenerated,
recomputed or hand-edited. `scripts/vectors-check.mjs` now runs every engine
against BOTH oracles in the same `npm run check` gate; failure on either
reddens the gate, and the independent one outranks parity. Naira fields carry
the oracle's own ±₦1 tolerance; percentages and fractional months are held to
half the oracle's last printed digit. Three oracle rows describe conventions
the engines deliberately do not implement and are carried as clearly-labelled
informational entries, excluded from pass/fail (see Divergences below); they
are candidates for promotion by their own future legs (CALC-4, start/end
toggle), not by editing this file.

**HONEST GATE STATUS, the second oracle is red on its first run, and that is
it working, not it failing.** Parity side: `pass=95 fail=0 cases=95
vectors=95`, unchanged, still green. Independent side: `pass=104 fail=2
informational=4 rows=37`, the two failures are one finding on one row:

    tax[10] grossMonthly=5000000
      oldTaxYear:      engine 10,112,000    vs oracle 10,016,000  (Δ +96,000/yr)
      takeHomeOldMonth: engine 3,757,333.33  vs oracle  3,765,333  (Δ −8,000/mo)

The new-regime figures on the same row match exactly (₦11,730,000 /
₦3,622,500), as do all 10 lower tax rows and all 6 winner-flip points. The
divergence is surgical: the old-regime (PITA) relief in `salary-tax.ts` is
`₦200,000 + 20% of gross`, missing the `max(₦200,000, 1% of gross)` floor the
law and the independent oracle both carry. The floor only binds when 1% of
ANNUAL gross exceeds ₦200,000, above ₦1,666,666.67 gross monthly, so every
row the PHP parity oracle owns (highest old-regime row: ₦300k/month) sits
below the threshold and parity never had the chance to catch it. This is the
audit's thesis demonstrated live: a wrong assumption ported faithfully, green
gate and all. Per the finding protocol, NOTHING was "fixed" this leg, not the
vector, not the engine. The gate stays red by design until the correction
lands at the PHP source of truth first and is ported, per the C1 procedure
(fix PHP → regenerate the parity oracle by running PHP → port the same one-line
change → bump the fx-history clock pin only if the regeneration moves it).

### Divergences

Convention from here on: every DELIBERATE engine-vs-oracle difference carries
its source and the date it was verified, right here. Deliberate differences
are decisions; anything else is a finding, and findings get reported, not
listed.

- (none added this leg, no deliberate difference was introduced or discovered)
- UNRESOLVED FINDING, not a divergence: `tax[10]` (₦5M gross monthly,
  old regime), engine missing the `max(₦200k, 1% of gross)` CRA floor, above;
  found 2026-10-11 by the independent oracle's first run. Gate red by design
  pending the fix order.
- Informational (alternative conventions, carried in the oracle, excluded from
  pass/fail; verified 2026-10-11 against `compoundSchedule`/`dividendProject`):
  compound start-of-period fv ₦4,068,650 (engine is end-of-period per CALC-9,
  v0.7.47); dividend year-1-at-today's-dividend endValue ₦1,186,135; dividend
  +10% WHT endValue ₦1,173,810 (`dividendProject` has no WHT parameter).


## [0.7.53], 2026-10-11, the swap bug the King caught on his phone: the glyph now follows the currency

The King himself reported this one from his phone: "when I swap currency with
the swap icon below it doesn't change the currency instantly." His screenshot
showed the exact split state, FROM read NGN, TO read USD, "YOU GET 37.57" had
recomputed for the swapped pair, but the amount field still read "$ 50000"
under the label "AMOUNT IN US DOLLAR ($)", the OLD currency, until the next
real interaction happened to move it.

**THE SWAP, a programmatic write nobody heard.** What was wrong: the swap
handler set both select values programmatically and called render() directly.
render() re-declares `data-cur` and recomputes the receipt, so the figures
were right, but money-controls.js owns the in-field glyph, the label's
`[data-cur-unit]` words and the announced unit switch, and it re-syncs only at
boot and on delegated change/input events on `document`. A programmatic
`.value` write fires NO event, so the glyph, the label words and the
live-region voice all stayed on the old currency. What changed: after
swapping the values the handler dispatches user-shaped bubbling change events
on BOTH selects (`new Event("change", { bubbles: true })`), so every delegated
listener hears the swap exactly as if both selects were flipped by hand, the
glyph and label follow instantly, the polite live region announces
"Amount is now in Nigerian Naira (₦)", and the direct render() call stays
(idempotent; the selects' own change listeners re-run it too). Observed proof:
the new `swap` vector in scripts/calc-regress.mjs drives the exact phone case
, reset, type 50000, ONE tap on #cc-swap, zero further interaction, and
asserts from/to swapped, `data-cur` = the new from-currency, the in-field
glyph = the page's own symbol for it, the label words switched, and the hero
recomputed for the swapped pair (expected hero derived from the page's own
printed unit rate, the engine is linear, never a hardcoded number). Green
record: `one tap: USD→NGN flipped to NGN→USD, glyph "$"→"₦", hero "37.57" =
50000/1330.995081 (page-printed rate)`. Served-bytes proof: the dist module
greps `r.dispatchEvent(new Event("change",{bubbles:!0})),m.dispatchEvent(new
Event("change",{bubbles:!0}))` inside the #cc-swap handler.

**F6, small-rate half, the unit line must reproduce its own conversion.**
What was wrong: moneyTrim trimmed the effective unit rate with a fixed
6-decimal cap; on NGN→USD that printed "1 NGN = $0.000751" while the hero
printed 37.57 for 50,000, and 0.000751 × 50000 = 37.55, breaking the F6
comment's own promise that the unit rate reproduces the shown conversion.
What changed: below 1 the fraction span widens to hold 10 SIGNIFICANT digits
(`9 − floor(log10|v|)`, capped at 20) instead of a fixed 6 decimal places;
rates ≥ 1 keep the exact 6-decimal look they have always had, and
trailing-zero trimming is unchanged for both. Observed proof (page's own
engine, snapshot NGN 1330.995081): NGN→USD now prints "$0.0007513175776" and
× 50000 = 37.5659 → the hero's own "37.57"; USD→NGN still prints
"₦1,330.995081" and × 50000 = ₦66,549,754.05 → the hero's "₦66,549,754".
Served-bytes proof: the dist module greps the sig-digit branch
`n!==0&&n<1?Math.min(20,9-Math.floor(Math.log10(n))):6`.

**Honest gate status.** `npm run build` green (79 pages, exit 0, 52.85s);
`npm run check` green (6/6 gates, article gate 147/147, engine vectors
95/95); `scripts/calc-regress.mjs` run in a systemd-run shelter per BOX LAW, 
**130 pass / 0 fail / 7 skip in 218.2s, PASS** (was 129; the new `swap` vector
is the +1, currency-converter only, other 14 tools print no cell). All gates
observed this leg, none blocked.

**Also in this version.** The build regenerated the ticker statics (BTC/USD
$82,972 → $82,959; ETH/USD $2,505 → $2,498; the FX snapshot itself unchanged, 
same daily feed value), committed as its own `chore(data)` commit per
convention.

## [0.7.52], 2026-10-11, the audit quick wins: a named search, valid navs, no negative take-home

Three OPEN findings from the 2026-10-10 reconciliation closed in one small batch
(MINOR-5, MINOR-7, COSMETIC-1), plus the comments-api secrets hygiene (S4.8) done
in that repo's working tree, no deploy, no Worker touch, per the King's order.

**MINOR-7, the /articles/ search input finally has an accessible name.** The
`<span class="screen-reader-text">Search for:</span>` sat in the label with no
explicit association, the audit's screen reader met an unnamed field. Both
articles templates (`/articles/` and `/articles/page/N/`, which duplicate the
form) now carry the audit's own fix: `id="articles-search-q"` on the input and
`for="articles-search-q"` on the label, so the span's "Search for:" IS the field's
accessible name. Served-bytes proof: both dist routes grep the paired attributes.

**COSMETIC-1, no `<ul>` nests directly inside `<ul>` anymore, anywhere.** The nav
builders generated a whole `<ul class="snav-list">…</ul>` string and the layout
then injected it into a SECOND static `<ul class="snav-list">` (same for the mobile
`mno-list`), the WP-menu-emulation artifact, on every page. The generated strings
now carry only the `<li>` rows; the static element is the one list. Proof: the fresh
dist greps zero `<ul…><ul` adjacency across all 79 pages, the homepage renders
`<ul class="snav-list"><li class="menu-item…` at a single `<li>` level, and the nav
rows are byte-identical to the live deploy's, the only change is the deleted
pass-through wrapper (diffed against the served v0.7.51 dist).

**MINOR-5, the salary calculator cannot print a negative take-home anymore.** The
engine computes `net = gross − deductions` unfloored by design, and the NHF field
has no max, the audit's scenario class (₦500k gross + ₦500k NHF → −₦40,000/mo with
the seeded 8% pension; engine-verified this leg) printed a number no payslip can
show. The fix mirrors the emergency-fund guard (v0.7.16): no silent clamp, the
hero and both comparison take-homes answer "Out of range" when the maths goes below
₦0, the comparison prose withholds its tie/winner claim over that state, and the
warn rail names the fields to check against the payslip. A `negnet` vector now drives
the exact case in `scripts/calc-regress.mjs` (gross 500000 + NHF 500000 → hero
"Out of range", zero `₦-` text anywhere in the DOM, rail naming it).

**Honest gate status.** `npm run build` green (79 pages, 73.57s); `npm run check`
green (6/6 gates, article gate 147/147, vectors 95/95). The calc-regress run was
BLOCKED BY THE BOX this leg: Chrome's CDP layer answered in minutes, not
milliseconds (page-target WS open 64s, `Page.enable` 175s, `Runtime.evaluate`
318s on the pinned Chrome), so the suite's deterministic timeouts cannot complete
on today's box state, two full-suite attempts and one single-tool attempt died at
startup, before any assertion ran. The suite is therefore UNATTESTED for this
version; re-run it on a settled box before shipping. The engine-level proof above
is observed; the browser-level vector is coded and waiting for its green.

**Also in this version.** The FX snapshot + ticker static were regenerated by the
build (11 Oct 2026, 00:02 UTC; NGN 1330.995081; ticker ₦1,331 / ₦1,761 / ₦1,491 /
$82,972 / $2,505 / $4,196), committed as its own `chore(data)` commit per the
v0.7.51 convention.

**comments-api S4.8 (separate repo, no Worker touched, no deploy):** `.dev.vars` is
finally mode 600 (it sat 644 since the audit) and the stale pre-rotation
`src/index.js.bak-v6` is deleted. Both were untracked and ignored under bce744f's
convention, so that repo needed no commit, the fix is on the filesystem; verify
with `stat`.

## [0.7.51], 2026-10-10, the green build now deploys itself (PROC-2)

The King's decision, 2026-10-10: **deploy enabled**. The PROC-2 workflow ran the gates + build only and
left `dist/` as a downloadable artifact; it now publishes to GitHub Pages when the tree is green.

**Two changes made together, because either alone breaks:**
- The Pages source is flipped to **"GitHub Actions"**, until that is set, a `deploy-pages` run has no
  Pages site to publish to and fails.
- The workflow gained a `deploy` job (`actions/deploy-pages@v5`, environment `github-pages`) and the
  upload step switched to `actions/upload-pages-artifact@v5`, `upload-artifact@v7` produces a different
  (zip) artifact shape that deploy-pages does not consume.

**Least privilege kept.** The top-level floor stays `contents: read`; `pages: write` + `id-token: write`
ride the `deploy` job alone, so nothing in this workflow can rewrite `main`, and it publishes only
through the deploy step.

**`include-hidden-files: true` is load-bearing.** `dist/.nojekyll` exists, and upload-pages-artifact's
tar drops dot-files by default; without the flag Pages would run Jekyll processing and lose the
underscore-prefixed `_astro/` assets.

**Auto-deploy is safe on a dead feed.** `scripts/fetch-snapshot.mjs` exits 0 and keeps the previous
snapshot when a feed fails, so a broken third-party API cannot ship broken data, the build degrades
honestly and the previously published bytes stand.

**Also in this version.** `scripts/calc-regress.mjs` resolves Chrome portably, `CHROME_BIN` verbatim,
then the browser this repo's Playwright pins, then system Chrome/Chromium candidates, every candidate
`existsSync`-checked, with no machine-specific path baked in; the suite was re-verified green with
`CHROME_BIN` unset. The FX snapshot + ticker static were regenerated (10 Oct 2026, 00:02 UTC;
NGN 1331.267014; ticker ₦1,331 / ₦1,761 / ₦1,492 / $82,759 / $2,492 / $4,196).

## [0.7.50], 2026-10-09, repo hygiene: the public portfolio repo was publishing our internals (PROC-3)

`gh api repos/godschi10/finance-astro` → `"private": false, "visibility": "public"`. Everything tracked here is
world-readable, and this is the repository a reviewer opens. Audit item PROC-3.

**Measured first, so this is not inflated:** a credentials scan across every tracked file found **no secrets**.
Every `token`/`key`/`secret` hit is prose about design tokens or the moderation token's *behaviour*, no
credential, no private-key block. This is a hygiene and judgement matter, not a security incident.

**Untracked (still on disk, still working):** `PENDING-WORK.md`, the team's live working ledger, kept at the
repo root where daily work and the Manager's notes reference it, plus one round's scratch: six
`a7-503020-*.png`, `a7-results.json`, `a7-test.mjs`, `test-budget.mjs`. Each ignore rule carries a comment
saying why it exists.

**Sanitized:** `README.md` published the production theme path `/var/www/finance/wp-content/themes/…`. It now
states that the WordPress theme is maintained in its own repository, `gwill-finance-theme`, which is true, and
was verified to exist before the sentence was written. That repository is private; the wording claims nothing a
reader cannot check.

Tracked files **277 → 267**. Files leaking an infrastructure path **27 → 24**. `docs/` untouched at 63. `src/`
untouched at 123. **No served byte changes**, the version is not surfaced in `dist/`, `README.md` is not
published, and none of the ten files reach the build. `main` only; no `pages-dist` deploy for this one.

**A near-miss worth recording.** The obvious ignore glob for the scratch files is `*budget*`, which would have
silently unpublished `src/lib/budget.ts`, `50-30-20-budget-calculator.astro` and `budget-allocator.astro`, two
live money tools and their engine, gone from the repo with no error and no failing gate. The exact filename
`test-budget.mjs` was used instead, and all three were confirmed still tracked. **Any future `.gitignore` work
in this repo should be pattern-checked against `git ls-files` before committing.**

**Open, and not closed by this commit.** Untracking a file does not remove it from history:
`PENDING-WORK.md` (386 lines), the six screenshots (~12 MB) and the scratch scripts **remain retrievable from
every earlier commit** in a public repository. Closing that needs `filter-repo`/BFG, a force-push and a
re-clone by every collaborator, **not authorised, not done, and the King's call.** The remaining 24 files
(`src/` comments ×4, `scripts/` ×7, `docs/` ×11, `CHANGELOG.md` ×2) are itemised in the OUTSTANDING-LIST.

Gates 6/6 (article 147/147, vectors 95/95; footer 64, homepage 128), suite 128/0/7, both re-run by the Manager,
not taken on the worker's transcript.

## [0.7.49], 2026-10-09, the currency glyph must follow the currency (King-found)
The King found it himself, 9 Oct 16:12: on the converter with **From = USD**, the amount field
showed a **₦** glyph. A naira symbol on a dollar amount mislabels the number you just typed, on a
finance site a currency symbol is a claim about the unit.

**Root cause.** `src/scripts/money-controls.js` injected the glyph into every `.field` whose **label
text merely CONTAINED the character ₦** and whose input was `inputmode="decimal"`:
`if (label.textContent.indexOf('\u20A6') === -1) return;`. The converter's label is
*"Amount (₦ $ £ € and 12 more)"*, where ₦ is one item in a list of fifteen. A substring test with no
notion of which currency the field holds. Injected once at boot and **never updated when the select
changed**, so it was wrong for every currency except the one it happened to assume.

**The substring test is gone from the source entirely.** A field now declares its unit, 
`<div class="field" data-cur="NGN">`, and the script renders that. **42 decimal fields** declare it
across the fleet; the 36 that were genuinely naira got the attribute, with every label string
byte-identical and **no hand-edited labels**.

**Symbols come from the site's own table** (`fxCurrencies()`, `lib/fx.ts`, the same object the
converter's `<select>` is built from), so there is no second symbol map and none invented. A code the
table does not know prints **itself**, which is still honest.

**Dynamic, and it survives the re-render.** A delegated `change`/`input` listener re-syncs after the
page's own render, and injection is idempotent. Each conditional page re-declares `data-cur` in the
render it already had, the converter from `from.value`, the comparator from the origin currency it
had already computed.

| From | Before | After |
|---|---|---|
| USD | ₦ | **$** |
| NGN | ₦ | ₦ |
| GBP | ₦ | **£** |
| JPY | ₦ | **¥** |
| AED | ₦ | **د.إ** |
| ZAR / XOF / CAD / … | ₦ | R / CFA / CA$ / … |

**Manager follow-up, the same lie one line lower.** The worker flagged and did NOT touch it: the
transfer comparator's receipt hardcoded `q.dest === "NGN" ? "₦" : "$"`, so with Send-currency GBP the
field correctly read **"£ 100,000"** while the receipt on the same page still printed **"$100,000"**.
That is the identical lie, one line below the one just fixed, so it is fixed here, symbols now come
from the same table the field uses, and the two cannot disagree.

**Fleet-wide file touched, and it is the one that groups digits on blur.** `money-controls.js` is
additive here: the removed lines are the defective test and the old hardcoded glyph creation, the
**blur/comma-grouping logic is not in the removed set at all**. Suite confirms **15/15 tools, 128 pass /
0 fail / 7 skip**.

**Verified live, 42 fields swept:** 41 show ₦ and the one non-NGN field is the converter's USD seed
showing $, correct by design. No field carries a duplicated glyph. 0 page errors.

**Left open and reported, not hidden:** the accessible name reads `AMOUNT IN BRITISH POUND (£) SAMPLE`
because smart-fields' SAMPLE badge lives inside the `<label>`. Pre-existing, not from this change, and
fixing it means touching the spine.

Gates 6/6 (article 147/147, vectors 95/95; footer 64, homepage 128), 79 pages, suite 128/0/7.

## [0.7.48], 2026-10-09, SITE-4 + PROC-5: the privacy policy, rewritten from the real flows
Audit Appendix A step 4. The policy had been describing a site that is not this one.

**The first thing found was worse than a wrong sentence.** The old "Last updated" date was derived
from `new Date()`, so **every single build silently re-dated a legal document.** The page carried two
different dates (October at the top, August at the bottom) because nothing tied them. The date is now
a human-edited literal in `src/data/policy.ts`, deliberately kept out of `site.ts` because that file
re-dirties on every build. One date, one place, and it can only move when someone means it to.

**It claimed an analytics service that does not exist.** "Anonymous analytics… a privacy-respecting
analytics service." Verified across the whole build: plausible, gtag, googletagmanager, analytics.js,
umami, goatcounter, counter.dev, **zero files**, the privacy page itself being the only mention. The
claim is gone, replaced by the honest and far more favourable truth: **"No analytics. No analytics
script and no tracking script runs anywhere on this site."** Replacing it with a different vendor
would have reintroduced the exact error being fixed.

**It named no processor for the newsletter.** Now established from source rather than guessed: the
newsletter and contact forms post to **the same Cloudflare Worker the comments use**
(`comments-api.gwill.workers.dev`), `gwill-forms.js` reads `data-forms-api` off `<html>` and attaches
to every `.gwill-form`. There is no separate email platform. The audit had this as `[Guessing]`.

**It said "Cookies, a small storage flag".** The site uses `localStorage`, not cookies, and the
calculators remember far more than a preference. Corrected. The FX request to `open.er-api.com` and
the Gravatar requests to `secure.gravatar.com` are now disclosed at all, neither was mentioned.

**The policy is now a real data-flow table**: what / why / who receives it / where / how long, ten rows,
every one sourced from the built output. Where the answer is not knowable, chiefly how long the Worker
keeps a name, email or comment, the cell says **"Not published"** rather than inventing a period. No
lawful basis, controller identity, regulator or response deadline is asserted anywhere; those are legal
positions, not copy, and the audit itself says it is not a lawyer.

**Regime:** the **Nigeria Data Protection Act 2023** is named as what applies. GDPR/UK GDPR is
explicitly *not* claimed, because the site is not directed at those audiences and offering rights
handling we would not honour is worse than saying nothing.

**PROC-5, the calculators remember salary, rent and income, and nobody said so.** On a finance site
that data sits in `localStorage` including on a shared or public computer, which is the most likely
way this policy could actually hurt someone.
- **Transmission audit, driven live, not assumed:** typing `487500` into income fired **0 requests,
  0 non-GET, 0 bodies containing the number**, while the number *was* written to
  `gwill-sf-50-30-20` and returned on reload wearing LAST USED. Nothing you type leaves the device.
  (A first attempt typed into a field the site deliberately excludes from memory and proved nothing;
  it was discarded and re-run against a genuinely remembered id.)
- **A visible "Clear my saved numbers" control at 44px**, sweeping every `gwill-sf-*` key while
  preserving the theme key and ticker cache. Verified: 1 key -> 0, label confirms, page returns to
  the worked example.
- **One sentence under every calculator** saying the numbers stay in that browser and Reset clears
  them, shared through `ToolShell`, so **no calculator page was hand-edited**.

**A fleet-wide file was touched, and it is the one that broke nine contracts once before.**
`src/scripts/smart-fields.js` is additive: 63 insertions, 1 deletion, and that deletion is only the
literal `"gwill-sf-" + tool` being replaced by the shared `PREFIX` constant. `clearExamples()`,
`takeSnapshot()`, `register()` and `sfFig()` have **zero removed lines**, the functions that caused
the earlier failure are untouched. Suite confirms: **15/15 tools, 128 pass / 0 fail / 7 skip.**

**Two corrections the leg made to itself, kept rather than hidden:** it first wrote the ticker row
naming CoinGecko while the browser showed the default call is **Coinbase**, and rewrote it, naming an
uncontacted vendor while omitting the contacted one is the same error under repair. And `vibe_guest_email`
goes to `sessionStorage`, not `localStorage` as the audit's note assumed; the policy says so precisely.

**⏸ OPEN, and it is a pre-launch blocker, not a finished policy:** the "Not published" retention
cells are honest, but retention, a named controller and a response deadline for the Worker's data have
to be settled properly before this goes live. The audit's own closing line stands: have it reviewed.

Gates 6/6 (article 147/147, vectors 95/95; footer 64, homepage 128), 79 pages, suite 128/0/7.

## [0.7.47], 2026-10-09, CALC-5/9/10: the label, the prose, the assumption, the separator
Audit Appendix A step 1, remainder. Four pages, copy and formatting only, **no maths changed.**

**CALC-5, the label named the wrong quantity.** The tile read *"Discount to today 34.1%"*, but
682,215 ÷ 2,000,000 = 34.1% is the share you **keep**; the discount is 65.9%, which the same page
already printed correctly as "Buying power lost". The page contradicted itself inside one card. Now
**"Worth today (share of face value) 34.1%"**, with the number bound to it. The false *label* is gone;
the word "Discount" still appears three times on the page in correct uses, the element id
`nv-pv-disc`, the foot "Discounted at the inflation above, the reverse direction", and prose about
*discounting* future naira, none of which claim 34.1% is a discount. (An earlier draft of this entry
claimed the word appeared nowhere in the served bytes; that was wrong and is corrected here.)
The raw `e+23` print the audit flagged is already fixed; confirmed, nothing to do.

**CALC-9, the prose described controls that do not exist.** Savings-goal claimed it *"converts any
of the four frequencies, monthly, quarterly, daily or annual"* and an FAQ told you to *"set the
number of years"*. The page has **four inputs and no frequency selector, and the unit is months**.
Three statements about controls that were never there. Both retired. The replacement says what is
true and useful: one compounding mode, monthly, converted from the annual rate you type, with the
rate field and the months field as the two controls that move the answer. No selector was invented to
rescue the prose, inventing a control to justify a sentence is how a calculator grows a lie.

**CALC-9, deposit timing was undisclosed. This was the real harm.** Both savings-goal and
compound-interest assume deposits land at the **end** of each period. A salary-day deposit lands at
the **start**, and the difference is material: on the audit's own figures ₦100,000 + ₦50,000/month at
10% for 5 years is **₦4,036,385** end-of-month against **₦4,068,650** start-of-month, ₦32,265 of
difference between an assumption the page never stated. Each page now says so in a plain visible line
under the figure: **"Deposits land at the end of each month"** / **"...of each period"**.

**CALC-10, `true APR 2333.9%` in the receipt while the FAQ said `2,333.9%`,** on the same page.
Both now use `Intl.NumberFormat("en-NG")`, defined in the frontmatter **and** in the client script,
because a fix that formats only the server-rendered copy leaves the live figure wrong the moment a
visitor types. Verified by driving the page: 2,333.9% → 1,250.5% → 2,303.1% across recalculations,
comma present every time.

**CALC-10, the rounding footnote was measured, not reasoned about, and it was wrong.** It claimed
*"day tenors round up to whole months"* as though it governed every rate type. Measured across
29/30/31/45/60 days under all three rate types:
- **daily** runs on the exact day count and is perfectly smooth, month rounding has no effect at all;
- **flat** steps **discontinuously at 31 days** (19.6% → 26.7%, +7.1 points for one extra day, because
  a whole extra month of flat interest is charged: ₦101,500 → ₦103,000);
- **reducing** holds 34.5% at every tenor while its total still steps.
The footnote now says exactly that: month rounding applies to flat and reducing, 31 or 45 days is a
2-month loan, one extra day can step a flat APR, and daily uses the exact day count.

**HELD, as ordered:** the deposit-timing **toggle** (the full feature, new inputs, two engines, and
an oracle regeneration on PHP-first terms, is its own leg, deliberately deferred rather than
forgotten; the disclosure removes the misunderstanding today), and CALC-9's rate-guidance
disagreement across three pages, left quoted and unsourced rather than unified on a guess.

Gates 6/6 (article 147/147, vectors 95/95; footer 64, homepage 128), 79 pages, suite 128/0/7.

## [0.7.46], 2026-10-09, CALC-6/7/8: stop promising automation the site does not have
King's audit, Appendix A step 3. Honesty only: every claim now matches what the code does today.
The real data infrastructure (a daily FX-history append and CI) is PROC-2, a later leg.

**CALC-6, the rate-history page described three different systems, one of them fiction.**
It promised *"30 and 90 days, the real recorded rates, updated daily"* and a
*"30/90-Day & 1-Year History"* title, offered a *"6-month"* window that does not exist, and carried
two FAQ answers describing a **server-side dataset that does not exist**, while its own receipt read
**"0 points on this device"**. The mechanism is genuinely device-local: the browser fetches the rate
on each visit and stores dated points in `localStorage`. A 12-month window therefore takes about a
year of daily visits from the same device.
Both server-dataset FAQs are **deleted**, not softened. The honest one now states the consequence
plainly instead of hiding it: the chart starts empty, fills one point per day as you visit, and
**lives on this device, it does not follow you to a new phone, another browser or a private window.**
The title, the badge, the disclaimer and the hub card copy all say the same thing now.

**CALC-7, the tools hub claimed *"updated automatically so it never goes stale"*.**
False for the comparison tables, which are hand-kept snapshots. It now says the exchange rates
refresh on every build and again in your browser, while the comparison tables are checked by hand and
each row shows the date it was verified. Counted on the served hub: `never goes stale` = 0,
`always updated` = 0, `updated automatically` = 0.

**CALC-7, per-row provenance.** The comparator showed one page-level month ("verified September
2026"). It now shows **`verified Sep 2026` on every row**, in the bar note and a new table column.
`sourceUrl` is deliberately left empty on all ten rows: `PENDING-WORK` R19 records 8 of the 10 rates
as UNVERIFIED, so naming a provider deep link would have been an invented citation. Every row carries
the month the data already claimed; no date was invented. The provenance rides a map beside the data
rather than new fields on the rows, because `savings_rate_data` is a vectors-oracle vector and
mutating the row objects would have failed the parity gate on a pure-metadata change, and
hand-editing the oracle to match would have inverted the gate's purpose.

**CALC-8 partial, the converter's automation FAQ invented a cache.** It claimed the rate was
*"cached for thirty minutes"*. **There is no cache anywhere in the code.** The real mechanism is both
stages, verified by reading `scripts/fetch-snapshot.mjs` and the compiled bundle: the page is built
from a snapshot taken at build time and stamped with the feed's own update time, and on every visit
the browser re-fetches the same feed and swaps the live rate in with an 8s abort. A failed fetch
leaves the snapshot in place and labels it, never pretending stale is live. The FAQ now describes
exactly that.

**A second false claim on the same page, caught and fixed by the Manager after hand-off.** The
converter's other FAQ asserted *"Static pages cannot call the rate feed at build time and stay
fresh"*, which is false in this very repo: `fetch-snapshot.mjs` is step 1 of `npm run build`. A
worker left it as "outside scope", but a false claim I have personally verified is not something to
ship past. Rewritten to describe what actually happens.

**HELD, and deliberately not "tidied":** CALC-7's inconsistent headline basis (Kuda 12% against its
own note "up to 16%, flex ~8%"; bank FD 12% against "Zenith 7–11%, Access 7–10%"; PiggyVest 18.5% as
a maximum) and the NDIC ₦5m wording, both unverified, and picking a rule would give unverified
numbers a confident frame. All three contradictions are quoted in the audit; **zero rate figures were
changed.**

Gates 6/6 (article 147/147, vectors 95/95; footer 64, homepage 128), 79 pages, suite 128/0/7.

## [0.7.45], 2026-10-09, copy truth pass (audit Appendix A step 1)
King's audit, six copy/data items. Every legal fact independently verified by me against the
**official Nigeria Revenue Service Act PDF** and PwC before any copy was touched, a YMYL site does
not get its tax law from a secondhand claim.

**SITE-1, the footer put a URL after a copyright symbol.** Live it read
`© 2026 https://godschi10.github.io, Gwill Chijioke`, and at launch it would have read
`© 2026 https://gwillchijioke.com`. The port deliberately reproduces WP's `home_url()` so a migrated
site shows its new domain, sensible for a *link*, wrong for a *copyright holder*. Now
`© 2026 GWill Finance, Gwill Chijioke`; the "Designed & built by G-will Chijioke" credit is untouched.
**The gate that pinned this was fixed with it**: `check-footer-fidelity.mjs` asserted
"copyright line is the site host, like WP home_url()", so the bug was protected. Both the assertion
and its reason now recorded in the gate file, and it was negatively proven (re-pinning the old
string turns the gate red).

**CALC-2, the tax FAQ claimed the old bands win "from around ₦400k/mo".** They don't. The winner
flips four times: new below ~₦150k, old ~₦150.5k–₦215k, new ~₦215k–₦324.5k, **old ~₦325k–₦535k**,
new up to ~₦1.285m, and old again above. The audit's replacement copy is shipped verbatim, it names
the ₦325k–₦535k window, the ~₦1,000 peak and the high-earner reversal.

**CALC-3a, "Is this the official FIRS figure?"** FIRS was replaced by the **Nigeria Revenue Service**
on 1 January 2026 under the NRS (Establishment) Act 2025. Confirmed on nrs.gov.ng and in the Act
itself. Heading now names the NRS; the answer is unchanged.

**CALC-3b, "NTA 2026" does not exist.** The Act's own text: *"This Act may be cited as the Nigeria
Tax Act, 2025 and shall come into effect on the first day of January, 2026."* All three real
occurrences fixed (`grep -rn "NTA 2026" src/` is now empty).

**SITE-2, the home stat advertised 16 calculators for 15.** The count came from a directory scan
that still includes `budget-allocator`, which the King merged into 50-30-20 and whose URL is now only
a pointer. It now comes from the same `TOOL_MANIFEST` the tool hub renders, so the number and the
listing can't drift apart again, with the reason recorded, because the directory scan *looked* right.

**SITE-2, "In-depth guides"** became **"Guides"**. A derived count was considered and rejected: the
only length field is a hand-authored `readMins` that disagrees with the posts' own word counts
(7 min on 316 words, 11 min on 355, 2 min on 482), so any threshold would have been invented. Better
an honest plain word than a confident false number.

**HELD, not touched, CALC-3c/d/e (pension base, NHF cap, minimum-wage exemption).** The audit's own
confidence is `[Likely]`/`[Guessing]` and it records that the sources conflict. Rewriting legal claims
on a YMYL site from a guess is worse than leaving them. Awaiting the King's word.

Gates 6/6 (article 147/147, vectors 95/95; footer 64 checks, homepage 128), 79 pages, suite 128/0/7.

## [0.7.44], 2026-10-09, CALC-1: "Months to finish" now measures against the finish line the page promised

**The definition changed.** `months_to_reach` in the emergency-fund engine no
longer answers *gap ÷ monthly saving*, the flat-price question. It answers the
question the page's own copy asks: how long to reach the **inflation-adjusted
finish line**, which moves while you save. On the seed (₦150,000 essentials,
₦450,000 saved, ₦80,000/month, 6 months' cover, 24%) that is **about 7.2
months**, not 5.6. At the 5.6-month horizon the real target is ₦995,483, so a
visitor who planned on 5.6 was about 1.5 months short of six months' cover.

**Why.** CALC-1 in the King's audit (2026-10-08). The page told the reader *"the
real target is the inflated finish line, the one to measure against"* and then
printed a number measured against the nominal target. v0.7.38 fixed the other
half of the same line, the whole target was being divided by the monthly rate,
so `saved` was ignored; that fix survives unchanged.

**What the row shows now.** Both figures, each named for what it is:

    Months to finish      about 7.2
    at 24% inflation · 5.6 months if prices stood still

The real answer carries "about" (it is a projection over the inflation you
typed); the flat-price figure is exact division and does not. The nominal number
is not hidden, it is informative, but it can no longer be misread as the
finish.

**New engine field: `never` (boolean).** The fund can never reach the inflated
finish line when inflation takes more each month than the visitor puts in. The
audit's reference implementation returned `Infinity` there; PHP cannot
`json_encode` INF and the vectors oracle is JSON, so the engine carries the fact
as a boolean instead and the page renders real words:
*"your saving doesn't catch up with inflation at this rate."* Nothing prints
`Infinity`, `NaN`, or `-0`. `months_to_reach` is `0` with `never: true`, which
keeps the derived horizon fields (`years_to_reach`, `future_essentials`,
`real_target`) finite and leaves the pre-existing "no monthly saving" convention
(0 months) untouched.

**The audit's loop was wrong and was not copied.** Its `while (n < 1200 …) n += 1`
walk cannot tell "never" from "slow": at zero inflation a plan that needs 1,401
months is entirely legitimate and it would have reported `Infinity` for it, after
walking 1,200 iterations to get there. Replaced with an exact constant-time
solve: with `g = 1 + inflation` and `f(n) = saved + monthly·n − target·g^(n/12)`
(concave: rises, peaks, then falls to −∞), the finish line gains
`drag0 = target·ln(g)/12` in month one and that only grows, so
`monthly ≤ drag0` means never; otherwise `f` peaks at
`nPeak = 12·ln(monthly/drag0)/ln(g)`, any crossing is bounded above by
`nHigh = 12/ln(g) − saved/monthly`, and a crossing exists **iff** `nPeak ≥ nHigh`
, then it lies in `[(target−saved)/monthly, nHigh]` and is found by bisection to
full double precision. It returns the audit's 7.17 on the seed, and it correctly
returns 6,000 months for a zero-inflation plan that genuinely needs 6,000.

**PHP was fixed first, exactly as v0.7.38 did.** `inc/emergency-fund.php` carries
the identical definition, so the port never diverged from its source of truth.
One further PHP fix came out of the parity proof: the 50-year cap on
`years_to_reach` existed only in TS, so for any horizon over 50 years the two
engines disagreed (`real_target` ₦Infinity in the theme). The cap is now in PHP.

**Oracle.** `scripts/php-harness/vectors.json` was regenerated by **running**
`php scripts/php-harness/vectors.php` (never hand-edited). Exactly two vectors
moved, both emergency, both downstream of the changed line:

| vector | before | after |
|---|---|---|
| `emergency_seed.months_to_reach` | 5.625 | 6.861037939217053 |
| `emergency_seed.years_to_reach` | 0.46875 | 0.5717531616014211 |
| `emergency_seed.future_essentials` | 163383.2264486119 | 166480.5058562274 |
| `emergency_seed.real_target` | 980299.3586916714 | 998883.0351373644 |
| `emergency_seed.never` |, | false |
| `emergency_nosave.never` |, | true |

The old `monthsToReach` vector (5.625) is **superseded**: it is the answer to a
different question, and it still appears on the page under its own name ("if
prices stood still"). `emergency_nosave` keeps every value it had, 0 months,
real target ₦1,200,000, and only gains `never: true`.

**Oracle regeneration clock.** `gwill_fx_history_range()` windows on the real
clock, so a regeneration on 2026-10-09 moves `fxhist_range90_count` from 60 to 59
(next vector released on 2026-10-08), calendar drift, nothing to do with CALC-1.
The gate pins `HIST_ORACLE_MS` to the generation instant and this leg may not
edit the gate, so the generator was run with its clock pinned to the same instant
(`php -d date.timezone=Pacific/Midway`), which reproduces 60/0 exactly. The
result is that the ONLY movement in the regenerated oracle is the emergency-fund
change above. The next person to regenerate at the real clock must bump
`HIST_ORACLE_MS` in `vectors-check.mjs` in the same change (README, "The PHP
oracle", consequence 1).

**v0.7.38 behaviour preserved.** `saved >= target` still prints *"done, target
reached"*, and the two answers agree: a fully-funded fund is finished, not "more
months", the months row shows no figure and no note in that state. `gap`,
`progress_pct` and `runway_now` are unchanged in meaning.

Gates 6/6 (article 147/147, vectors 95/95), 79 pages, suite 128/0/7 green.

## [0.7.44], 2026-10-09, CALC-1: emergency-fund months-to-finish keeps its own promise
**King's audit (`~/work/finance-astro-audit-2026-10-08.md`), first item on the list. Manager-verified
on live bytes before anything was ordered.**

The page promised *"the real target is the inflated finish line, the one to measure against"* and
*"the real target prices your essentials at the inflation you set, so the fund still covers six months
when you finish it."* It then answered **`gap ÷ monthly saving`**, measured against the **nominal**
₦900,000 target, the exact thing it had just told the visitor not to measure against. On the seed
that printed **5.6 months** while the inflation-adjusted finish line is not reached until **month 8**;
a user who trusted it planned about a month and a half short.

A parity oracle cannot see this. The PHP engine carried the same definition, so both stayed green
while the page contradicted itself.

**Fixed PHP-first** (`inc/emergency-fund.php`, theme `2e2cd6e`), exactly as v0.7.38 did, so the port
never diverged from its source of truth. Months-to-finish now solves
`saved + monthly·n = target·(1+i)^(n/12)`, the finish line moves while you save, so the answer has
to chase it.

**The audit's own reference implementation was wrong, and it was not used.** Its `n < 1200` walk
returns `Infinity` for a perfectly legitimate 6,000-month plan (₦6,000,000 target, ₦1,000/mo saved,
0% inflation), it conflates *never* with *slow*. Replaced with an exact constant-time solve:
`f(n) = saved + monthly·n − target·g^(n/12)` is concave, so a crossing exists iff `nPeak ≥ nHigh`,
and then lies in a bracket on which `f` is monotonic, bisected to full double precision.
"never" is carried as a boolean rather than `Infinity`, because the vectors oracle is JSON and PHP
cannot `json_encode` INF.

**A second divergence this proof exposed:** the 50-year cap on `years_to_reach` existed only in the
TypeScript port, so any horizon over 50 years made the two engines disagree and the theme could
print a `real_target` of `Infinity`. The cap is now in PHP as well. PHP and TS agree to 6dp across
every case tested, including inflation of 0%, 100%, and a ₦9bn-essentials absurd input.

**The row now names both answers, and never lets the comfortable one pass as the work being done:**
> `about 7.2`, *"at 24% inflation · 5.6 months if prices stood still"*, `real (inflated) target ₦1,023,391`

₦1,023,391 is exactly `450,000 + 80,000 × 7.167`: the finish line and the answer are the same
number, which is the whole point. The projection carries "about"; the flat-price division does not.

**Edges kept honest:** already funded → `done, target reached` (v0.7.38 behaviour survives); no
monthly saving → `, (save something monthly)`; saving that can never outrun inflation →
`never` + *"your saving doesn't catch up with inflation at this rate"*, never `Infinity`, `NaN` or
`-0`; gap that closes then reopens → the same honest words; absurd inputs → the existing rail.

**Oracle: regenerated by running PHP, never hand-edited.** Exactly four fields moved, all in
`emergency_seed` and all downstream of this line (months_to_reach 5.625 → 6.861038, plus
years_to_reach, future_essentials, real_target), and two `never` flags were added. Nothing else in
the 95 vectors moved. The generator's clock had to be pinned to the gate's own `HIST_ORACLE_MS`
instant to keep the unconnected fx-history window from drifting in the same regeneration; that
consequence is recorded here rather than left as a surprise for the next person who regenerates.

Gates 6/6 (article 147/147, vectors 95/95), 79 pages, suite 128/0/7 green.

## [0.7.43], 2026-10-09, housekeeping: remove committed scratch (foreman + tautology test)
King: "make a list of everything left to do then attack this first". First item on that list.

The repo carried scratch committed into `d582a25` (v0.7.31) that was never ours to keep:
- `.foreman/`, 21 files of foreman scratch: `PROTOCOL.md`, `events.jsonl`, `foreman.json`,
  `state.json`, and four `runs/T00{1,2}/run-*/` transcripts plus their tickets. Nothing in
  `src/` or `scripts/` reads `.foreman/`, and it was never gitignored, so it sat tracked
  in the working tree of every clone.
- `test/hello.test.js`, `assert.strictEqual('hello', 'hello')`. A tautology. Passing.
- the `"test": "node --test test/**/*.test.js"` script, whose only test was that tautology,
  so `npm test` could show green while asserting nothing at all.

`npm run test:calc` (the real suite) never read `test/`, so this changes no behaviour. It
removes 22 tracked files and two package.json entries.

The foreman integration itself is verified working and stays installed separately at
`~/.config/opencode/skills/gwill/foreman-integration/`; only the per-run scratch goes.

Gates 6/6 (article 147/147, vectors 95/95), 79 pages, suite 128/0/7 green, unchanged.

## [0.7.42], 2026-10-09, 50-30-20 E14: a near-miss number no longer prices your month
A14 audited the crash path and found a defect nobody had looked for: the junk rail
was blind to the most plausible typo on the page.

**A trailing comma.** Typing `250,` into monthly income, a fat-finger, since comma
is the thousands separator, was read as **₦250**, and the page then printed
*"Plan now: ₦125 needs · ₦75 wants · ₦50 savings"* and *"AHEAD, Our example puts
₦39,950 extra to savings"*. A 1000× wrong plan, delivered with total confidence,
with **no rail**, because `,` is legal in the money alphabet so the input looked
well-formed by the page's own test.

Fixed at the page level, since `pm()` is the fleet's shared reader and off-limits:
`malformedOf()` gains a `separator` kind from a new `misplacedComma()` predicate,
routed through the same `#bg-junk` rail with the same voice, *"the comma in there
is not a thousands separator (one sits between three-digit groups), so it was
dropped and the box was read as ₦250."* The plan, the three "left" rows, the live
and mini lines, step-2 buckets, mirror panel, verdict, CTAs and clipboard all
withhold together, and the verdict reads CANNOT SCORE.

**A bare comma**, `,`, withholds every figure correctly but left
`#bg-whatnow` printing *"needs and wants ₦185,000 over"*: invented figures on a
page where the plan is officially absent. Same predicate now closes it.

**Actuals.** Negatives were silently clamped to ₦0 and shown as "you entered ₦0";
they now leave the bucket **unscored**, a different truth, in the labels' own
words, naming the field. Spending and shares no longer share one blanket sentence
either: shares clamp and say so, spends stay unscored.

**No false positives**, which is the part that could have gone wrong: `250000`,
`₦1,500,000`, `1 234`, `1,234.50`, `007`, `1e5`, `+500`, `8.5%`, `0` are all
accepted as they parse today, and `1,500,000` prices ₦750,000/₦450,000/₦300,000.
`250,000` is accepted; `1,2,3`, `250,,000`, `,500`, `1,5000`, `12,34` are caught.

Two honest corrections to the audit, recorded rather than smoothed over: its
"actuals swallow all junk" claim was wrong for `abc`, `.` and `12.5.5`, which
already fired under E13; and the multi-tab lost write is plain last-write-wins
localStorage, accepted as browser semantics with no storage locking added.

Gates 6/6 (article 147/147, vectors 95/95), 79 pages, suite 128/0/7 green.

## [0.7.41], 2026-10-08, 50-30-20 E13: malformed input can no longer price a month
A13 claimed four CRITICALs; the Manager re-proved on live bytes and **three were
false** (a striking lesson in never shipping an auditor's unverified claim): both
Clear buttons work, and the seed disclosure fires. The one TRUE critical stood:
**zero input validation.**

`12.5.5` typed into income sat verbatim in the field while `pm()` read ₦0, and the
page then printed *"AHEAD, Our example puts ₦40,000 extra to savings"*, a verdict
about a figure that does not exist. `1e9` and `abc` were equally silent.

New rails, each naming its field and routing the visitor to it:
- **`#bg-junk` / `#al-junk`**, malformed input, split into two honest shapes
  because the page does two different things: "12.5.5" is in the money alphabet
  but not a number (reads ₦0, and the rail says so), "abc" is outside it (reads
  as never-entered, and the rail says that instead).
- **`#bg-range`**, a share outside 0–100, the range itself being the only fact.
- **`#bg-big`**, implausible magnitude, reusing the page's own ₦100M threshold and
  the salary-tax voice, now over income and the step-1 spends too. No invented
  salary benchmark; magnitude is the whole signal.
- **`#al-verdict`**, CANNOT SCORE, replacing every bogus verdict the moment a
  feeding field is unreadable.

False positives were tested for, not assumed: `₦1,234.50`, `1 234 500`, `8.5%`,
`007`, `1e5`, `+500`, `12.5e-3`, `.` and blank all stay silent.

**Manager follow-up, closing the boundary the leg logged rather than hid.** With
"12.5.5" in income the three receipt rows still printed *"Needs left −₦120,000"*
and the advice line still said *"needs and wants ₦185,000 over, spend less
there"*, confident numbers in the visitor's voice, derived from nothing. Both now
withhold on exactly the verdict's own predicate and print ", ". Valid input
restores the real figures; proven false-positive-free on the clean seed.

Gates 6/6 (article 147/147, vectors 95/95), 79 pages, suite 128/0/7 green.

## [0.7.40], 2026-10-08, 50-30-20 E12: every named problem now offers a real action
A12 (next-action clarity) found the verdict's ownership gating was clean, one
auditor claim did not reproduce, but nine "problem named, no action offered"
spots. All closed.

- **"Splits at 115% → Rebalance to 100%"** overpromised, it only scrolled. Now
  honestly reads "→ Adjust splits to 100%".
- **"Fix rent overage"** always named rent regardless of which bucket overshot.
  Now it names the bucket that actually deviates most and routes to it; when none
  dominates it says "Adjust shares to fit your needs" and invents no field.
- **Reconcile mismatch** named the fix but offered no way to reach it. The line
  now carries a real button to the first empty bucket's actual field.
- **Absurd-figure rail** said "double-check" but not which field. Now it names
  the offending field and adds a Fix chip that routes to it.
- **NEEDS OVER advice was generic.** Now carries size plus a derived fix from
  their numbers: "cut about ₦75,000…, or raise Needs % from 50% to 80%."
- **Silence at a clean month** is a dead end. The banner now says so and names
  Savings Goal Calculator as the next destination; it does not manufacture a problem.
- **"ON PLAN"** had no closing note; "ON PLAN on all 5" now closes with a real next step.
- **Two variance definitions** (mirror "what you spent" vs foot "what you entered")
  settled to one, "what you entered", because the user types a figure, it is not
  already theirs.
- **Actuals forgot their data** whilst the page claimed a save. They now persist,
  restore with a Last Used pill, and are honestly wiped by Reset/Clear/footer.
- **Actuals had zero affordances.** Five `Use plan, rent/food/transport/data/bills`
  chips now write that bucket's live plan and raise the same disclosure as the
  step-1 fill chips; blank income still fires the disclosure, never a fake pill.

The verdict banner's ownership gating was left untouched: the audit's contrary
claim did not reproduce, and the Manager verified the banner reads "Our example…"
about seed numbers.

Gates 6/6 (article 147/147, vectors 95/95), 79 pages, suite 128/0/7 green.

## [0.7.39], 2026-10-08, 50-30-20 E11: honesty sweep after A11 FAIL
A11 found E10 regression clean (11/11) but 9 dishonest sentences. E10's repair
opened a fabrication of its own; this round closes it and three false claims.

**The CRITICAL (Manager-confirmed live before ordering).** The disclosure for
"we just wrote a plan figure into a spend field" existed, but was bound to ONE of
the two controls that perform the write. The `.offer [data-use]` rail disclosed.
The three `Use my targets` chips wrote the same plan into the same fields
SILENTLY: one tap put ₦125,000 into "Spent on needs", left "Needs left" at ₦0 as
if the visitor had simply spent exactly their target, and printed "within plan"
for a month nobody lived. Now both paths call one `disclosePlanWrite()`, so there
is one voice for one fact. The call sits AFTER the `dispatchEvent` on purpose:
the dispatch is synchronous and the bg-spn input listener lifts the note in the
same tick, so disclosing first would be undone instantly.

**Three false claims corrected.** "Leave the rest blank and they print no figure"
was untrue twice, a blank bucket still prints its plan amount. "Variance = your
figure" and "Variance = what you actually spent" were two definitions of one term
40px apart; now one. "you spent ₦X" became "you entered ₦X", which is what the
user did.

**New feature, the one A11 called a real gap.** Nothing reconciled the aggregate
needs spend against the scored buckets: ₦150,000 sat beside ₦80,000 of buckets
with the contradiction never mentioned. `#al-reconcile` now names the gap and
asks which side is wrong. It refuses to compare absurd figures, reusing the
page's existing too-large vocabulary, because a single stray keystroke otherwise
became a confident statement about a ₦12.5bn gap.

Two of those bugs were caught by calc-regress and not by eye, the line first
printed "the buckets are missing −₦1,696,968", and rails then rejected it as a
bare naira assertion because it never asked for anything. Both fixed; the line
now asks instead of reporting.

Gates 6/6 (article 147/147, vectors 95/95), 79 pages, suite 128/0/7 green.

## [0.7.38], 2026-10-08, C1: emergency-fund months-to-finish honours `saved`
King: "do the best recommendation", fix the bug properly, PHP-first, no shortcuts.

**The bug.** `months_to_reach` divided the whole target by the monthly saving
rate, so it was mathematically independent of what the visitor had already put
away. `gap` was computed three lines below and ignored. Live proof on the seed
(essentials ₦150,000 / saved ₦450,000 / ₦80,000 a month): the receipt showed
**gap ₦0, a 100% bar, and still "11.3 months to reach."** A fully-funded user was
told they had 11 more months to go.

**Fixed in the required order, so the port never diverged:**
1. `inc/emergency-fund.php`, the PHP source of truth, first (theme repo `12bf9ea`).
2. `scripts/php-harness/vectors.php`, the oracle generator pointed at
   `/home/ubuntu/gwill-finance-theme/inc/`, a path from another machine, so it
   died on `require_once` and the oracle could not be regenerated AT ALL. That
   was the real reason C1 sat unfixed. Now `GWILL_INC`-overridable with
   auto-detection.
3. **Regenerated `vectors.json` by running PHP, never hand-edited.** Exactly
   four fields moved, all in `emergency_seed`, all downstream of the fix
   (months_to_reach 11.25 -> 5.625, plus years_to_reach, future_essentials and
   real_target). No other vector moved, proof the regeneration was surgical.
   Regeneration verified idempotent.
4. `scripts/vectors-check.mjs`, `HIST_ORACLE_MS` re-pinned to the generation
   instant, as that gate's own comment requires.
5. `src/lib/emergency.ts`, the port, following PHP.

Clamped twice in both languages: `max(0, target - saved)` so oversaving reads 0
and never negative; `monthlySave > 0` unchanged. PHP and TS agree to 6dp on five
cases including both clamp edges.

**Follow-on honesty defect found and fixed in the same round (Manager-caught).**
Fixing the maths made a THIRD zero case reachable, a closed gap, and the page
had no honest wording for it, so a fully-funded user was told ", (save something
monthly)": an instruction to change the one input they had nothing wrong with.
The three zero cases are three different facts and only one is advice:
gap closed → "done, target reached"; no cover asked → "0.0 (no cover asked
for)"; no monthly saving → the dash.

Gates 6/6 (article 147/147, vectors 95/95), 79 pages, suite 128/0/7 green.

## [0.7.37], 2026-10-08, 50-30-20 E10: honesty restoration (A10 FAIL fixed)
A10 milestone audit returned FAIL with two trust CRITICALs. Both fixed.

**The mirror measured nothing.** E9 computed each bucket's "actual" by rescaling
one aggregate: `actualAmt = planAmt/needs × spent`, so `variance = planAmt ×
(spent/needs − 1)` and sign(variance) = sign(spent − needs) for every bucket.
Five badges could never disagree, and the page asserted a ₦48,000 rent the user
never entered; there were zero per-bucket actual inputs on the page. Now five
optional `al-act-*` naira inputs ship EMPTY, `variance = actual − plan` per
bucket, blank = unknown prints no figure and no badge, and the fabricated
rescaling is deleted with no fallback.

**The page deleted its own safety disclosure.** `#al-actuals` held the honesty
sentence at `:419` and was overwritten by `innerHTML` at `:522`. The disclosure
now lives in `#al-mirror-own`, which nothing else writes, with the Example badge
riding inside the panel so ownership travels with the numbers.

The verdict banner no longer says "You're…" about seed figures on cold load. Also
repaired: both dead jargon glosses as visible labels; dark `--action` contrast
2.77:1 → 6.45:1; mirror panel heading; in-card Clear at a 44px target (the shell
pair untouched); allocator sum printed; theme token replaces hardcoded `#e8e4dc`.
Manager-caught: `clearExamples()` only walks `.field[data-sd]` so the unseeded
`al-act-*` fields survived Clear, a silent half-reset. Both exits wipe them now.

Gates 6/6, 79 pages, suite 128/0/7 green.

## [0.7.36], 2026-10-08, 50-30-20 E9: actuals mirror, verdicts, next actions, jargon
Shipped, but later AUDITED AND CORRECTED in 0.7.37: its "actuals mirror" never
measured anything real, and the correction is recorded there in full. Kept here
because the round genuinely shipped, and because deleting a shipped round from
the record would be exactly the kind of tidy history this changelog exists to
prevent.

## [0.7.35], 2026-10-08, 50-30-20 E8: stepper, active chips, gated fill, apply defaults
Visual stepper ("1. Plan" / "2. Itemise"), split-chip active state, fill-from-plan
gating with `aria-disabled`, and an "Apply defaults" button restoring the
allocator 40/25/15/10/7. A10 later rated E8 the second-highest regression risk
(4/5) for the stepper's second-person claims before badges existed.

## [0.7.34], 2026-10-08, 50-30-20 E7: mobile quick-fill + keystroke reduction
Income quick-fill chips (₦70k–₦500k), split presets (50/30/20, 60/20/20,
70/15/15), "Fill from plan" for the three actuals, button heights ≥44px, a sticky
Step 2 anchor, and autocomplete attributes across the calculator fields.

## [0.7.21], 2026-10-05, Architecture close-out: the four parked findings
King: "Fix all findings before we move on to the next one."

- **The stylesheet split, measured rather than assumed.** The audit said every
  page shipped the whole theme stylesheet; @builder built a ground-truth matrix
  of "classes defined per sheet × classes rendered per built page" and found
  **13 of 14 sheets are genuinely consumed by every page**, home.css,
  article.css, pages.css, search404.css, tools.css and hub.css all render
  vocabulary on every archive, tool and legal page. Only `r7.css` (the R7
  featured-stamp layer, every selector `.feat`-scoped) is genuinely
  homepage-only, so it alone moved to the page that renders it. Result: every
  non-homepage page ships **856 bytes less CSS**, the homepage is unchanged
  (+1 B, the `<style>` wrapper moving). Zero rule edits, `git diff src/styles/`
  is empty, and visual parity proven by computed-style comparison plus pixel
  diffs inside run-to-run noise (0.75%, confined to the live ticker marquee).
- **One archive, one door.** `/category/fixed-income/` is now canonical; the
  nested `/category/investing/fixed-income/` is a 652-byte canonical pointer
  instead of 181KB of duplicate archive HTML. Chosen on evidence: 26 distinct
  entry points already build the flat shape from the shared category list, and
  the nested href is pinned by the header gate. One door, no duplicate content.
- **The orphaned year archives are now reachable.** A footer **Archive** block
  (both footers, matching the footer's own link idiom, zero CSS, zero gates)
  exposes all 11 date routes, years and months, both previously unreachable.
  They were kept, not deleted: they are WordPress-faithful, fully populated, and
  the site's only chronological index.
- **The tool manifest.** One list of 16 tools now drives the hub page and the
  per-tool share card; the 16 duplicated `ogImage` props are gone. Measured
  honestly: only 2 of 16 props were real identity duplication (12.8% of lines), 
  the other 87% is ported WordPress copy with citations, which stays where it
  is. Meta parity proven byte-identical on 16/16 tool pages and 10/10 amount
  pages.

## [0.7.20], 2026-10-05, Smart fields: the fleet stops pretending it filled them in
King: *"I want fields like these to change dynamic and be smart… all my
calcutors have no ux plan at all, they don't actually find out how user would use
the product and be amazed and keep coming back."*

- **The real defect was honesty, not staticness.** Every calculator baked a
  seed value, so a first-timer saw a full ₦250,000 receipt he never entered.
  Now every non-user number wears a gold `SAMPLE` tag with a dashed rule, and
  the moment he types in a field that tag disappears, the field becomes his.
- **Three states, one law:** `SAMPLE` (gold = ours) · `LAST USED` (neutral,
  dated = his) · plain (his, no badge). Gold never means "yours".
- **`Clear examples`** empties every worked example in one tap and hands the
  receipt an honest empty state: the shape stays, the figures show `, ` in dim
  ink. No confident gold ₦0, a zero nobody entered is not a result.
- **₦ fields work properly now:** 57 fields converted from `type=number` to
  `type=text` + `inputmode` (63 minus 6 genuine integer counts), with the
  recovered in-field ₦ symbol, blur-time comma grouping and a tolerant parser
  that reads `"1,234.5"`, `"₦1,234.50"` and `""` correctly. `type=number` was
  silently rounding large values in Safari and exponentiating them in Chrome.
- **Memory:** the last numbers he used are restored, dated and badged neutrally
 , rent and gross never restore, because a stale rent silently moves a
  take-home claim.
- **Sourced context lines only:** Guardian median pay, NBS 15.39% inflation,
  the ₦70,000 statutory minimum wage, each with a "read the source" link. Two
  context lines were DROPPED because no citable source existed; a statistic with
  no source does not ship.
- **A real bug fixed:** the calculator receipt hardcoded `#0d0b08`, identical
  to the page background in dark mode, so the card dissolved into the page.
- Proofs: 79 pages; 6/6 gates (article 147/147, vectors 95/95); live probes on
  4 tools x 2 themes x 4 interactions; +1,338 B per page average, one shared
  8KB chunk per session, inside the 3KB budget.

## [0.7.19], 2026-10-04, The real logo on every card, and the controls I left raw
King rejected v0.7.18: "These are not my logos… og image doesn't have a single
place with my finance blog actual logo" + "why is the check box in the calculator
unstyled… there are plenty unstyled elements u added to calculators."

- **The logo.** I had invented a `#`-in-a-plate mark. His real lockup was in
  the repo the whole time (`Layout.astro:552`, `header.css:70-92`): `₦` in gold
  + `gwillchijioke` in ink + the gold→green underline. All 34 cards now carry
  that exact lockup; the invented plate is gone from source. The ₦ is typeset
  after proving the bake face renders it as a real glyph (not tofu).
- **The unstyled sweep.** My own class-vs-stylesheet diff found the rest of
  what he suspected: `.tool-h2` (11 uses, 8 pages, styled nowhere) now carries
  the tool heading scale; `.tool-faq` proven dead and removed. The 80+ unclassed
  number inputs were proven NOT defects (styled via `.field` descendants).
- **The checkbox** is now `.tgl`, a gold switch in the site's own vocabulary:
  44px target, gold focus ring in both themes, behaviour unchanged.
- **A wrong glyph swap** printed "N50k" on one card, removed; the real ₦ bakes.
- Proofs: 79 pages; 6/6 (article 147/147, vectors 95/95); 0 tofu across 74
  codepoints in all 34 cards; brand card gold 4,235px.

## [0.7.18], 2026-10-04, Premium OG cards: 34 brand-true share images
King: *"the og image is looking like shit… use our logo and all that and design
a premium OG image… all the pictures and brand files are made SVG logo."*

- **Root cause, found before designing:** the shipped card was 1200×**675** with
  a clipped calculator screenshot (not a brand card) and the wrong height baked
  into `og:image:height`. Two facts forced the design: the shipped JetBrains Mono
  subset has **no ₦ glyph** (U+20A6 missing → the mark is 4 SVG rects, never
  text), and the 7 category art files each carry a stale `₦ gwillchijioke`
  wordmark plus 7 files cover 15 articles → article art is **not** overlaid.
- **Design (@designer, coordinate contract + 3 rendered proofs):** dark ink
  ground (gold-on-ink 9.15:1 vs 3.4:1 on cream, cream vanishes in a WhatsApp
  bubble), 1200×630, footer baseline 524 (clear of the Twitter bottom-10%
  crop), 168px mark on the brand card / 64px elsewhere, dot-grid + gold glow
  ported from the site's own hero CSS, 88×4 gold rule, category-coloured chip.
- **Generator (@builder):** `scripts/og-card.mjs` + `scripts/gen-og.mjs` as the
  first build step, 34 cards (brand, 16 tools + hub + amount family, 15
  articles), idempotent, rsvg stdin, output gitignored. Brand card is
  **byte-identical** to the designer's proof.
- **Wiring:** ToolShell now forwards `ogImage` (26 tool pages were falling back
  to the brand card); article pages point at their own card; `BRAND_SHARE`
  height 675→630; the orphaned `gwill-social-share.png` deleted behind a
  zero-reference gate.
- **Proofs:** 79 pages; 6/6 gates (article 147/147, vectors 95/95); meta census
  reconciles (37 brand + 27 tool + 15 article, one og:image per page, zero old
  refs); 34/34 PNGs present; PIL: 1200×630, gold present, **0 bright pixels in
  the bottom 10%**, 80px margins.

## [0.7.17], 2026-10-04, Architecture audit fixes: the one broken link, concurrent counts, type-checking

- **Author page 2 route added**, `author/[slug]` rendered pagination to a page
  that never existed; every author with >10 posts was serving 404s.
- **Concurrent comment counts:** 15 serial `AbortSignal.timeout(4000)` Worker
  fetches at build → `Promise.allSettled` (route phase 7.16s → 0.9s; worst case
  with a hanging Worker 60s → ~4s).
- **`gwill-forms.js` route-scoped** via a Layout `forms` prop + `FormsScript`
  component (Astro hoists `src` scripts out of expressions, the component
  boundary is the working pattern).
- **Drawer `aria-modal="true"`** (was `false` while scroll-locked + focus-trapped).
- **`/search/` corpus dedupe**, one shared `#gwill-search-index`.
- **tsconfig + `@astrojs/check` + `typescript`** wired (`npm run check:types`);
  the 21-error backlog is reported, not gated.

## [0.7.16], 2026-10-04, Calculator correctness mission: every tool audited, proven, fixed
King: 50-30-20 screenshot showed empty % fields computing ₦0·₦0·₦1,000,000
silently. Fix this calculator, research ALL calculators for missing
fields/features/bugs, fix all while respecting UI/UX.

- **50-30-20**: Savings % field added (cleared fields used to zero the buckets
  and hand the full income to savings); trio math literal; sum-honesty note;
  negative leftover honest; zero CSS changes.
- **All tools researched** (3 readers, disjoint sets); worst bugs fixed:
  transfer from-Nigeria non-USD overstated +74.8% GBP / −50.7% CAD → corrected,
  USD legs untouched; allocator silent 3× oversum → warning rail; salary "Best"
  tag lied at ₦500k → crossover-aware; emergency Infinity → clamped + rail;
  NaN/Infinity class + empty/absurd silent zeros closed everywhere with honest
  "Out of range" notes; dividend cash headline labelled; savings-goal cleared
  field no longer reads "goal reached"; compound example + inflation copy
  synced to reality; amount-page blanks/{PARALLEL} removed; Reset on all tools.
- **Verification:** 6/6 gates (article 147/147, vectors 95/95); QA interaction
  proof across 20 components (zero JS errors, no overflow, every fix
  reproduced); v0.7.0 design LOCKED, no visual changes.

## [0.7.15], 2026-10-04, Portability fixes: base un-baked, config single-sourced, toolchain pinned
King: *"Fix all findings before we move to the next one"*

- **CRITICAL:** article media fields no longer bake the deploy base, base-less
  frontmatter + render-time prefix; importer emits base-less going forward;
  served bytes byte-identical.
- **Config:** ORIGIN/BASE single-sourced (site.ts → astro.config), SITE_ORIGIN/
  SITE_BASE overrides, trailingSlash trialed and reverted honestly, Worker URL
  one const (CSP stays explicit), MOVE-CHECKLIST.md, ship-pages.sh.
- **Toolchain:** lockfile regen (astro 5.18.2, npm ci works).nvmrc,
  packageManager, py CWD anchoring. Icons → icon.svg; dead link + Rickroll gone.
- Proofs: build exit 0 / 78 pages; 6/6 (article 147/147, vectors 95/0); QA SHIP, 
  images 32/32 200, prefixes exact, og absolute, zero JS errors, zero overflow.

## [0.7.14], 2026-10-04, Fingerprint fixes: human comments, human copy, closed escaper hole
King: *"fix all findings from latest audit before we move on to the next"*

- **Comment trims** (zero behavior change): lightbox TOC collapsed + echo banners
  deleted (incl. the one false gallery-skip claim rewritten true), search-core's
  7 name-echo banners deleted, vibe restatements + empty docblock deleted, desk
  banners downgraded.
- **Desk speaks English:** "approveing/spaming/trashing" → explicit verb map;
  past-tense confirmations; token/session/API notes in plain words.
- **Stale stub deleted:** the homepage "not connected" hijack contradicted the
  live list, the form now subscribes via gwill-forms.js like /newsletter/.
- **Seeds unified** to consts; dead guards/ternaries deleted; dividend casts
  removed (`divs: number`); renames (label/labelLower, cur, initialYield,
  payeBands2023 with alias for the gate).
- **escHtml hole closed:** the search escaper was a 4× identity no-op feeding
  innerHTML, now escapes (`&` first); highlight rewritten mark-before-escape
  after probes proved entity shredding. Adversarial-proven, no consumer changes.
- **Microcopy:** server errors in plain words, push/iOS notes fixed, "Questions",
  "today's rates", emoji stripped, 6 tone unifications.
- **5 gate pins updated** with overrides recorded. Proofs: build exit 0 / 78 pages;
  6/6 (article 147/147, vectors 95/0); QA SHIP, strings live in served bytes,
  XSS probe inert, marks intact, zero JS errors, zero overflow.

## [0.7.13], 2026-10-04, Cleanup audit fixes: dead code pruned, phantom deps pinned
King: *"Fix all findings before we move to the next."*

- **50 dead rules pruned from tools.css** (−8.8KB), an abandoned calculator
  vocabulary nothing rendered. tools.css ships globally, so this weight rode
  every page. Live vocabulary (fx-card, receipt-*, bar-*, st-table, tool-h)
  untouched, verified rule by rule.
- **Dead ad/ticker/vibe/micro-orphan rules pruned** (≈−10.6KB more across
  article/home/header/search404/vibe skins). Carve-outs kept honestly: the
  `.ad-slot` base system (article.js queries it), the 4 `.vibe-rx-t-*` rules
  (live via JS composition), all wp-block/align forward-compat styles (the WP
  importer can bring articles carrying any block).
- **Phantom deps pinned:** esbuild + postcss (used by load-bearing gates, missing
  from package.json) added to devDependencies at their locked versions.
- **Hygiene:** tracked zero-width-space file deleted.gitignore gains .env,
  engines node>=18, 3 gates de-absoluted to fileURLToPath (zero assertions
  touched), dead audit line removed, node: prefixes, 3 unused imports + 5 dead
  exports removed (payeBreakdown proven redundant, the page renders bands
  inline), public/sw.js removed (shipped but never registered; registering
  would be a new feature, not cleanup).
- **Records refreshed:** README (6 gates, 78 pages, fetch-snapshot step, retired
  prose note, real header anchors), TRANSFER layer chain (the King-reverted
  reality), article.css token block (RESOLVED, its own suggested fix is what
  shipped), port-posts.py comment (keep policy).
- **2 gates updated with the override recorded** (same sanctioned pattern as the
  hero CTA and category map): the article byte-pin 40720→38197 (the pin exists
  to force manager review, reviewed), and homepage reduced-motion now asserts
  the invariant (no unguarded animation) instead of pinning a duration value
  that existed only in dead code.
- Proofs: build exit 0 / 78 pages; `npm run check` 6/6 (article 147/147,
  vectors 95/0); QA visual proof, 8 phone pages unchanged (home luminances
  185.3 vs 17.3), converter computes 2500→₦3,325,350, salary bands render,
  comments validation holds with zero POST, ticker paints live figures, zero JS
  errors, zero overflow. Report: ~/work/research-notes/cleanup-proof-qa.md
- Deliberately parked (the King may overrule): tsconfig creation, CI, retention
  of prose.retired/port-posts.py/backup branch, receipt-div/tool-h
  used-but-undefined (pre-existing mirror image).

## [0.7.12], 2026-10-03, Every category gets its own brand-matched pill
King: *"savings crypto and dollar account category pill has a custom color
that match the brand. I want others to auto claim a new color on creation so
that all categories have color pill. and make sure which ever color matches
the site brand color palette."*

Before this, savings (green), crypto (purple) and dollar-accounts (gold)
were the ONLY categories with distinct pills, investing shared savings'
green and banking, remittance, budgeting and fixed-income were all grey
slate. After: every category carries its own hue.

- **Five new badge hues** added to article.css in the theme's OWN
  Tailwind-pastel badge vocabulary (`.bpu`/`.bsl` already are Tailwind
  pastels, this extends the theme's pattern rather than inventing a new
  design language): `.bte` teal, `.bbl` blue, `.bcy` cyan, `.bpk` rose,
  `.bin` indigo, light pastel + dark rgba, exactly matching the existing
  light/dark patterns.
- **Five matching chip classes** in home.css (`.db-te/.db-bl/.db-cy/.db-pk/
  .db-in`) so the hero "Topics:" row stays coherent with the cards.
- **New mapping:** investing→teal, banking→blue, remittance→cyan,
  budgeting→rose, fixed-income→indigo. **The King's named three are
  untouched:** savings=green, crypto=purple, dollar-accounts=gold.
  Uncategorized deliberately keeps slate, it is the catch-all, and grey is
  its semantic colour, not a real category's claim.
- **AUTO-CLAIM (the King's core requirement):** `autoClaim(slug)` in
  site.ts, a deterministic djb2 hash over a 9-colour palette (slate last,
  so it is claimed least). `catBySlug`'s unknown-slug fallback now calls it,
  so any category created without an explicit mapping **claims a stable
  colour on creation**, same slug, same colour, forever, across builds.
  Proven: `autoClaim("insurance")` → cyan, `("loans")` → green,
  `("side-hustles")` → purple, deterministic across runs. A category later
  promoted to an explicit CATEGORIES entry should pin its badge+chip.
- **GATE:** the homepage fidelity gate asserted the WP-verbatim mapping
  (investing=bgn, banking/bsl, remittance=bsl, unknown-slug→bsl). Those
  assertions encoded WP fidelity, the live theme still maps them that way
 , and the King has now deliberately overruled that fidelity decision, as
  he did for the hero CTA in v0.7.10. The assertions were UPDATED to expect
  the new mapping with the override, date and his stated reason recorded in
  the gate, and the gate now also asserts budgeting and fixed-income
  explicitly (they had no assertions before) plus the existence of
  autoClaim and the palette arrays. The gate stays live and will catch any
  future drift of this mapping.
- Proofs: build exit 0 / 78 pages; `npm run check` **6/6 green** (article
  147/147, vectors 95/0); dist carries all five new light+dark badge rules
  inlined; new badges verified across dist (bte 29, bbl 27, bcy 16, bpk 7,
  bin 2 across archives and cards); hero chips exactly one of each new
  class; the King's three unchanged in dist; the only remaining `bsl`
  anywhere is the uncategorized archive page.

## [0.7.11], 2026-10-03, Security audit fixes: frame-buster, CSP, session-scoped desk token
The 2026-10-03 four-auditor security audit (master report:
`~/work/research-notes/security-audit-MASTER-2026-10-03.md`) found
2 HIGH · 14 MEDIUM · ~20 LOW across this site and its comments Worker.
This release ships the site-side half; the Worker half shipped as
comments-api `cf7ceea` + a full secret rotation the same day.

- **Frame-buster on the /mod/ desk (MEDIUM).** `src/pages/mod.astro:50-59`, 
  a synchronous inline script breaks the desk out of any frame before the
  desk markup parses. GitHub Pages cannot set `frame-ancestors` as a header
  and browsers ignore meta-delivered `frame-ancestors`, so this script is
  the REAL control; the meta value ships anyway as defence-in-depth.
  Verified in-browser both directions: no misfire top-level, and a framed
  desk navigates the top window out.
- **Desk token now session-scoped (MEDIUM).** The moderation token moved
  from localStorage to sessionStorage (same key, `gwill-mod-token`), and
  desk boot wipes any legacy localStorage forever-token on every visit.
  UX change the King should know: **the desk now asks for the token once
  per tab session** instead of remembering it forever.
- **Meta CSP (MEDIUM).** `src/layouts/Layout.astro:165`, script/style
  'self' 'unsafe-inline' (Astro inlines both; nonce plumbing is a larger
  change), img-src self + gravatar/ytimg/vimeocdn + data:, connect-src
  self + comments-api + the five FX/crypto APIs, frame-src the three video
  facades, form-action self + comments-api, base-uri 'self',
  object-src 'none'. Every runtime fetch origin in dist is in the policy, 
  verified live in-browser with zero blocked resources and the FX ticker
  still populating from all external APIs.
- **`</script>` escaping (LOW).** `VibeComments.astro:356`, the config JSON
  is now serialized with `<` escaped to `\u003c`, same pattern the JSON-LD
  block already uses. Build-time data today; structurally safe forever.
- **Commenter email now session-scoped (LOW).** `vibe-comments.js:2476-2519`
 , the comment form's email field persists to sessionStorage, not
  localStorage (identity is saved on blur, not submit, so clear-after-submit
  would not have worked; session scope does). Display name unchanged.
- **http:// link upgraded (LOW).** `gutenberg-elements-showcase.md:157`, 
  `http://finance.gwillchijioke.com` → `https://`. Honest note: the domain
  has no public DNS at all right now (NXDOMAIN), so the link is dead under
  both schemes; https is the only future-correct endpoint.
- **Referrer-Policy (NICE-TO-HAVE).** `Layout.astro:171`, 
  `strict-origin-when-cross-origin`, matching the referrerPolicy the site's
  own video facades already use: same-origin referrers kept, cross-origin
  sites get the origin only, never article paths.

Proofs: build exit 0 / 78 pages; `npm run check` 6/6 green (homepage 123,
article 147/147, vectors 95/0); CDP on the live preview, 0 real console
errors across homepage/article/mod, 0 blocked resources, FX ticker live
across all external APIs, 9 comments rendering from the Worker, frame-buster
proven both directions, legacy localStorage token wiped on boot.
The homepage hero's secondary button now routes to the 18 calculators
instead of the apps hub. King: *"that 'Finance Apps' button should be
changed and linked to the finance calculators I feel they will bring more
clicks from my homepage"*, then confirmed *"money calculators I mean"*.

- `src/pages/index.astro:47`, `<a class="bhg" href={`${base}apps/`}>Finance Apps</a>`
  becomes `<a class="bhg" href={`${base}money-tools/`}>Money Calculators</a>`.
  One line. The `.bhg` ghost-button class is untouched, so the button keeps
  its exact appearance; only href and inner text moved.
- Copy reuses existing site vocabulary rather than inventing new wording, 
  the `/money-tools/` hub H1 (index.astro:72) and the footer link
  (`src/data/site.ts:121`) are both already "Money Calculators".
- **`/apps/` is NOT orphaned.** It keeps 5 inbound links on the homepage
  (2 in the header mega-menu + 3 in the footer, from `NAV` and
  `FOOTER_GROUPS` in `site.ts`), and both pages serve 200.

**GATE, a deliberate, recorded divergence, not a softened check.**
`scripts/check-homepage-fidelity.mjs:83` asserted the hero's secondary CTA
must target `/apps/` with the copy "Finance Apps". That assertion encodes
WP fidelity: the live WordPress theme routes that button to the apps hub.
Fidelity to WP is the correct default for this port, and it was correct
until today, the King has now deliberately overruled it on conversion
grounds. The assertion was UPDATED to expect `/money-tools/` and its
comment records the override, its date, the King's stated reason, and the
fact that the live theme still sends the CTA to `/apps/`.

This was the only option that keeps the gate meaningful. The alternatives
were rejected deliberately: leaving the gate red would have shipped 5/6 and
trained everyone to ignore red gates (the state in which real bugs hide),
and reverting would have ignored a direct King order. The gate remains
live and will catch any future drift of this CTA away from the new target.

Proofs: build exit 0 / 78 pages; `npm run check` **6/6 green** (homepage
fidelity 123/123, article gate 147/147, vectors 95/0); dist confirms
`class="bhg" href="/finance-astro/money-tools/"` present in `hero-acts`,
the old `/apps/` CTA string absent (0 occurrences), and `/apps/` still
referenced 5 times.

## [0.7.7], 2026-10-02, Design Language R7: the featured stamp corner
The featured card's media plate stops being one flat ink field carrying
a lone centred emoji, and becomes a corner-anchored stamp on a framed
band (plan §P0-2 "stamp corner", rung R7, the work 0.7.6 left open).
ADDITIVE only: one new stylesheet, 78 lines, imported after `chrome.css`
so the cascade reads R1 → … → R6 → R7. `home.css`, `article.css`,
`header.css`, `base.css` and `hub.css` are untouched by design, and
`index.astro:68` was not edited, the homepage fidelity gate asserts
`feat-img` + `feat-emoji` in that template and it stays green.

- **The void was real; a bigger dot was the wrong remedy.** 0.7.6
  removed the duplicate category wordmark from this card, which left the
  plate as a single `#0d0b08` field holding one centred emoji, measured
  **99% one flat colour / 96.8% empty ink** (0.7.6's Known issue (a)),
  and in dark mode the plate was `rgb(13,11,8)` on a `rgb(13,11,8)`
  page: a **1.00:1 collapse**, no edge at all. @qa-inspector explicitly
  recommended AGAINST a bigger-glyph remedy, even an impossible 56×56
  emoji caps at **5.33%** coverage, and the residual single-colour share
  is C4's *mandated* honest flat colour, not slack. So this is a
  **structural fix, not a scale change**: the plate had to stop being an
  undifferentiated field and stop being centre-anchored.
- **Corner-anchored stamp.** `.feat .feat-img` flips to
  `align-items: flex-end` / `justify-content: flex-start`, and the glyph
  is re-targeted as `.feat .feat-img > span.feat-emoji`, 
  `position: absolute; left: 26px; bottom: 22px`, `z-index: 1`,
  `font-size: clamp(48px, 9vw, 84px)`, `line-height: 1`, colour
  `#f0ede6`, `pointer-events: none`. A centred orphan becomes an
  off-centre anchor: **□3** is the check the old plate actually failed.
- **The plate became a band on the phone.** `min-height` **170px →
  116px**, with a 768–1023px tier at **140px**. Phone only, see the
  deliberate limit below, which is stated rather than buried.
- **Dot-grid field, `::before`**: `radial-gradient(circle,
  rgba(240,237,230,0.055) 1px, transparent 1px)`, `background-size:
  28px 28px`, `background-position: 14px 14px`. Same 1px-dot,
  28px-pitch texture the hero already carries at `home.css:59`
  (`.hero::before`), in cream, because this plate is dark in BOTH
  modes. It is a sanctioned texture, not a wash.
- **Inset hairline plate edge, `::after`**: `inset: 14px`,
  `1px solid rgba(240,237,230,0.20)`, `border-radius: var(--r-sm)`
  (6px, R1's closed ladder). D1's default elevation is a hairline, no
  shadow; this edge is also what makes the plate legible in dark mode,
  where the fill lift on its own is thin.
- **Dark-mode lift**: `[data-theme="dark"] .feat .feat-img` →
  `var(--surface-2)` = **`#171512`**, step 3 of the C2 warm-black
  ladder (`Layout.astro:405`). This is what breaks the collapse, the
  plate is no longer the page colour, and the hairline above is what
  makes the difference read.
- **Fidelity guard, real photos always win**:
  `.feat .feat-img:has(> img)::before.feat .feat-img:has(> img)::after
  { content: none }`. Both new layers are absolutely positioned and
  would paint OVER a static `<img>` if this slot ever gains one, so the
  fallback decoration yields the moment a thumbnail is present. Today
  `index.astro:68` emits no `<img>` at all, so this is the plan's P0-2
  law made **enforceable** instead of merely stated.
- **Specificity was the fix, not a footnote.** The glyph rule lands at
  **(0,3,1)** and beats the pre-existing `.feat-img>span:first-child` at
  `src/layouts/Layout.astro:442`, **(0,2,1)**. *Line 442, not 441:*
  earlier notes, and 0.7.6's own Known issue (b), said 441. That older
  rule was silently defeating the phone downscale, **media queries add
  zero specificity**, so the verbatim `.feat-emoji { font-size: 32px }`
  in the 767px blocks (`home.css:497`, `article.css:881`) at
  **(0,1,0)** had never once applied, and the glyph rendered **56px at
  390**. This release closes that latent bug by out-specifying the rule
  that was eating it: no `!important`, and neither file edited.
- **Laws held**: no `!important` anywhere in the file, no gradient wash
  (C4), **no gold added**, the card's existing 3px gold left bar on
  `.feat-body` (`hub.css:89`) remains its single rationed D2 accent,
  and the frame, dots and glyph are all cream. No DOM and no JS change.
  `header.css`, `base.css`, `home.css`, `article.css` and `hub.css` are
  all untouched. Zero edits under `scripts/`.
- **Deliberate limit, desktop plate height is NOT reduced.** At
  ≥1024px the plate is grid-stretched to `.feat-body`: with
  `min-height: 116px` applied it still measured **290.016px**. So there
  `min-height` is not the binding constraint, and **a height fix is not
  a lever**, only the frame and the corner stamp carry the desktop
  read. Said plainly because it deserves saying: this release does not
  shrink the desktop plate, and it does not pretend to.

**Proof (Manager's runs, this tree)**: build exit 0 (78 pages) ·
`npm run check` **6/6 gates green** (vectors `pass=95 fail=0`) ·
`node scripts/tool-accuracy-audit.mjs` **26 pass / 0 fail** · `dist`
confirms the r7 rules present in served bytes, `.feat .feat-img
{ min-height: 116px }`, the dark `var(--surface-2)` lift, both pseudo
layers, the `clamp(48px, 9vw, 84px)` glyph, and the fidelity guard
`.feat .feat-img:has(>img):before.feat .feat-img:has(>img):after
{ content: none }`, and shows the r7 block served *before*
`.feat-img>span:first-child{font-size:56px}` in source order while still
winning, which is the specificity claim above, proven in bytes. The
accuracy audit needed a slow **serial** run on this memory-constrained
box (**26 cases over ~10 min**); an earlier attempt was abandoned rather
than trusted, because shared CDP tab contention had previously produced
a false 15/11 and only one clean serial run counts. Served-byte CDP
verification is a separate @qa-inspector run, no screenshot or
luminance figure from it is quoted here, because none was handed to this
entry.

## [0.7.6], 2026-10-01, King's phone fixes: hero underline out, double category out
Two retraction edits, both from the King's own phone screenshots, both
pure subtraction, nothing added, no gate touched, no verbatim-WP rule
reinterpreted. This is a CORRECTION release: it takes back two things the
design run had proudly stamped, and it leaves one visible debt open and
unfixed on purpose (see Known issues).

- **The ledger rule is RETRACTED, and it was a signature.** The 48×3px
  solid `var(--gold-b)` bar between the hero sub and the CTAs was R5's
  named SIGNATURE (see 0.7.4), implemented as `.hero-sub::after` because
  the homepage fidelity gate forbids a real `.ledger` DOM element, the
  pseudo delivered the plan's exact geometry with zero markup invention,
  and the gate was never edited. The King: *"remove that small underline
  in the hero section it's useless."* The rule and its SIGNATURE comment
  are gone from hub.css, replaced in place by a plain retraction note.
  Said plainly, because it should not be dressed up: **this retires a
  signature the King himself stamped in R5.** The plan's 28px sub→CTAs
  contract (12 + 3 + 13) loses its middle term by order, and the gap now
  rides alone on `.hero-sub{margin-bottom:13px}`, measured 13px live,
  neither collapsed to 0 nor doubled.
- **The C7 `.hold-title::before` bar is a DIFFERENT element and is
  deliberately untouched.** It is also a 48×3 gold rule (`Layout.astro:468`),
  it is also a pseudo, and it is the section-anchor bar for the
  `.hold` rhyme on tools/legal pages. Same geometry, different job, its
  own approval, one King's order retracting the hero rule does not
  generalize to it. (Correction of record: this rule lives in
  `src/layouts/Layout.astro:468`, not `base.css`.)
- **Duplicated category label in the featured card, one kept, fidelity
  wins.** The featured card printed the category TWICE: R5's `ac-artword`
  wordmark on the ink tile AND a verbatim `a.badge` pill in the body. King:
  *"bad and ugly keep one."* **The `a.badge` pill was KEPT** because it is
  verbatim WordPress `template-parts/content.php` markup AND it is the
  working category-archive link (`href={base}category/{slug}/`), the wordmark
  was decorative. Removing the pill would have been a functional regression
  dressed as a cleanup, so the decorative span lost instead: the
  `ac-artword` was removed from the featured card only (`index.astro:68`).
  Fidelity over novelty, and the archive link still works.
- **Ink tile height unaffected, by construction not by luck.** `.feat-img`
  is `min-height`, 260px base / 200px tablet / 170px phone, by tier, and
  the removed `ac-artword` was `position: absolute`, so it never
  contributed a single pixel of height in the first place. Measured
  **348×170 phone, 501×290 desk**.
- **`ArticleCard.astro` deliberately UNCHANGED.** The grid cards still carry
  the same wordmark-plus-badge doubling the featured card just lost. That is
  a second call, not a freebie: it awaits the King's decision and was
  declared out of scope here rather than half-decided.
- Diff is 2 files, 5 insertions / 14 deletions, `index.astro` one line,
  `hub.css` the rule plus its comment. No `src/**` beyond those two, no
  `scripts/**`, no `!important`, no gate edit.

**Proof (@qa-inspector's runs, built/served bytes)**: build exit 0 (78
pages) · `npm run check` **6/6 gates green** (article gate 147/147, vectors
95/0) · tool-accuracy-audit **26 pass / 0 fail** · `.hero-sub::after` count
**0** in `src`, `dist` and served, computed `content: none` · sub→CTA gap
measured **13px** · `.feat-img .ac-artword` count **0** · `.feat-body .badge`
count **1** · **0 JS errors** · sheen **0** · screenshots
`r7-hotfix-hero-light-phone.png` (lum 68.0),
`r7-hotfix-hero-dark-phone.png` (33.9),
`r7-hotfix-featured-light-phone.png`,
`r7-hotfix-featured-dark-phone.png`,
`r7-hotfix-home-desk-light.png` (94.3)
(/home/opc/work/research-notes/).

**Known issues, OPEN, not fixed in this release:**
- **(a) The ink tile now reads as a void.** With the wordmark gone, the
  flat `#0d0b08` tile sits at **~96.8% empty ink / ~3.2% glyph coverage**
  and reads as a black hole on the cream page. Flagged by @designer.
  Recommended remedy, a **96px / 64px `min-height` + glyph pair inside the
  existing 767px block in `hub.css`**, is **NOT applied**: it is queued for
  the King's approval, and shipping an unapproved second change under cover
  of a retraction release is exactly the over-reach the design law forbids.
- **(b) Latent specificity bug, phone emoji downscale never applies.**
  `Layout.astro:441` `.feat-img>span:first-child{font-size:56px}` scores
  **(0,2,1)** and beats the 767px `.feat-emoji{font-size:32px}` rule at
  **(0,1,0)**, so the featured emoji measures **56px at 390** where the
  verbatim phone rule says 32px. Pre-existing, unrelated to this release's
  intent, and left in place rather than silently folded into a design
  retraction, it needs its own approval like any other change.

## [0.7.5], 2026-10-01, Design Language R6: Chrome + live dot
The chrome stops being a frame the content sits in and becomes the site's
dark-on-cream boundary (DESIGN-LANGUAGE rung R6, plan §P1-4 · Chrome:
ticker + header + search + theme pill). Everything here is ADDITIVE, one
new stylesheet, 89 lines, imported after hub.css so the cascade reads
R1 → … → R5 → R6. `header.css` is deliberately untouched: the header
fidelity gate reads that file directly and asserts its media queries
(tablet fit-size, 767px show/hide switch), so it stays anchor, not edit
target.

- **Gold hairline**: 1px `rgba(245,158,11,0.22)` under BOTH sticky bars
  (`.sh` desktop, `.mh` mobile), border-COLOR only, the 1px geometry and
  both bar heights (64/56px) are untouched. The header is the
  dark-on-cream edge; it earns the one gold rule in chrome.
- **Nav hierarchy**: `.snav-list > li > a` font-weight 700 at ALL widths
  (was 500, links and the Newsletter CTA stop competing at one weight);
  font-size 13px only inside `@media (min-width: 1024px)`, so header.css's
  tablet 11px fit-size still governs 768–1023px where the bar is tightest.
- **Ticker voice**: `font-family: var(--font-mono)` on the strip.
  `.t-pair` (10px) and `.t-rate` (11px) carry explicit sizes and inherit
  the family, the rate line was already plan-correct, unchanged.
- **SIGNATURE, the live dot**: 6px solid `var(--green)` pulsing dot
  (`tl-pulse`, 2s ease-in-out, opacity 1→0.35 + scale 1→0.72), plus "LIVE"
  in 9px uppercase `0.14em` gold (`--gold-b`). It appears ONCE, never
  per-item. `prefers-reduced-motion: reduce` sets `animation: none`.
  Placed as a flow child of `.ticker` BEFORE `.ticker-drag`, outside the
  marquee entirely, so the two ticker halves stay byte-identical and the
  seam is untouched; its `--dark` bed + 1px `#2c2822` edge masks the items
  sliding cleanly behind it as they pass.
- **Drawer touch targets**: `.mno-list > li > a` → 15px, padding
  `14px 20px`. `font-weight: 700` and `min-height: 48px` are already in
  header.css and are preserved, so every item keeps a 44px+ target.
- **Search panel on phone**: `.gs-input` `min-height: 48px` with 13px
  vertical padding (box-sizing: border-box, so the 40px right clear-button
  gutter is not clipped); `.gs-foot` hidden below 768px. The kbd hint
  markup STAYS in the layout, the header fidelity gate asserts
  `<kbd>↑</kbd><kbd>↓</kbd>`, `<kbd>Enter</kbd>`, `<kbd>Esc</kbd>` are
  present, so this hides the row with CSS rather than deleting markup the
  contract owns.
- No `!important` anywhere, no WP rule rewritten (the single grep hit is
  the word inside chrome.css's own header comment), zero edits to any
  file under `scripts/`.

**Proof (Manager's runs)**: build exit 0 (78 pages) · `npm run check`
**6/6 gates green** (accuracy audit re-run on this tree: **26 pass /
0 fail**) · CDP: exactly **1 `.tl`** in the DOM, dot computed `6px × 6px`
at `rgb(21,128,61)`, animation `tl-pulse 2s`, the two marquee halves
measured **equal at 897 × 2** (no seam drift), gold hairline present on
`.sh` AND `.mh` in light AND dark, nav links `13px / 700` at desktop,
`scrollWidth` 390 on phone with no horizontal overflow, **zero JS
errors** · screenshots
`r6-desk-light.png`, `r6-desk-dark.png`, `r6-phone-light.png`,
`r6-phone-dark.png`, `r6-phone-drawer.png`, `r6-phone-search.png`,
`r6-phone-search-light.png`, `r6-phone-light-top.png`
(/home/opc/work/research-notes/).

## [0.7.4], 2026-10-01, Design Language R5: Hub + Hero
The homepage stops being a flat stack and becomes a designed spread
(plan §P0-1 hero + §P0-2 cards, rung R5). **Executed DIRECTLY by the
Manager**, all three delegation paths were down simultaneously (native
engine's schema-module fault, freebuff 0/25 Freebucks, opencode opt-in-gated
+ 3-min leg limit), which is the delegation law's stated condition for
direct work; freebuff retakes the ladder at refill.

- **P0-1 hero**: plan-exact spacing/type now live, phone padding
  56/20/52 (was 40/20/48), tablet 64/32/60, desktop 72/48/68 stands;
  phone H1 floor 38px (verbatim media had 30px), phone sub 15px (was 13);
  tag 10px/0.16em 6/14; chips row gets its hairline (1px
  rgba(245,158,11,.18) + 20px pad-top) and pills 10px/5/12 with 44px phone
  targets; CTAs 48px phone min-height.
- **SIGNATURE, the ledger rule**: 48×3px solid `var(--gold-b)` between sub
  and CTAs, left-aligned, static. Implemented as `.hero-sub::after` (the
  homepage fidelity gate explicitly forbids a `.ledger` DOM element, the
  pseudo-element delivers the plan's exact geometry with zero markup
  invention, and the gate stayed untouched).
- **P0-2 stamp corner**: `.ac-img`/`.feat-img` art tiles now flat brand ink
  `#0d0b08` (pastels overridden by cascade, `.i-*` class hooks kept), the
  category emoji stays at 40px card / 56px featured in warm-cream, plus a
  10px uppercase category wordmark bottom-left in the badge tint
  (`ac-artword` on ArticleCard fallback + featured). Real-photo thumbs
  always win, all 9 homepage cards are photos today, the ink tile is the
  fallback the archive (10 cards, photo:false) proves live.
- **Sanctioned subtractions** (the only verbatim-WP removals of the whole
  design run so far): the three `::after` white-sheen gradients
  (home.css ×2, article.css ×1), commented in place with the §P0-2
  citation.
- **Hierarchy**: featured body earns the single 3px gold left bar (D2's
  ration: the grid's only gold accent); `.ac:hover` drops `sh-gold` bloom →
  `sh-sm`, title→gold becomes the one hover signal; grid gaps 16/20/24.
- **M3 motion**: hub cards once-in-view translateY(6px)+fade 0.55s,
  fires once, reduced-motion mirrored. Armed BY JS ONLY inside index.astro's
  existing WP-ported script block (the gate truncates the template at the
  first `<script`, mid-file scripts break its structural predicates), with
  a viewport-scoped 2s safety so below-fold cards keep their scroll reveal.
- All homepage overrides are scoped `.hero:has(.hero-cats)` so tools/legal
  article heroes keep their own anatomy (C7 rhyme untouched there).

**Proof (Manager's runs)**: build exit 0 (78 pages) · **6/6 gates green**
including the homepage fidelity contract (after re-structuring to satisfy
it: pseudo-element ledger + in-script M3, the gate was NEVER edited) ·
accuracy **26/26, 0 fail** · CDP: phone hero 56/20/52 + H1 38px + sub 15px,
ledger `48px×3px rgb(245,158,11)` in light AND dark, chips hairline
`1px rgba(245,158,11,0.18) pt:20` + db `10px 5px 14px`, featured bar
`3px rgb(245,158,11)`, sheens `none` both tiles, M3 armed 9 cards →
6 revealed on scroll (opacity 1), **no-JS: 9/9 cards visible, unarmed**,
archive: scrollW 390 + ink fallback + wordmark "Investing", no stray tabs ·
screenshots r5-{home,archive}-{light,dark}-{phone,desk} (light 64/92,
dark 33.5/22.2, archive 170, separation verified, homepage light reads
darker than tools pages because the dark hero slab + ink tiles are the
brand, not a regression).

## [0.7.3], 2026-10-01, Design Language R4: Calculator Anatomy (K3/K5/K6/K7)
Every calculator now explains itself, restarts itself, and signs its work
(DESIGN-LANGUAGE §11 rung R4). Executed via freebuff shelter, the run
crashed mid-flight at 12:57 (provider stream death, zero session memory) and
a continuation session resumed from the on-disk diff, repairing two of the
crashed session's defects (a build-breaking brace in budget-allocator, three
reset buttons missing their `data-anat-reset` binding) without reverting any
completed work. Manager re-verified every claim independently.

**Phase-1 audit first (K5/K6/K7, before any visual edit):**
- **K5 default honesty: 73 inputs across 16 tools, 0 unrealistic.** No
  default was changed (changing honest zeros like rent/NHF would be
  manufacture, not repair). Full table in /tmp/r4-freebuff/AUDIT.md.
- **K6 reset: 0/16 tools had one.** All 15 interactive tools now carry
  `.anat-reset`; amount pages have no inputs (honest n/a).
- **K7 methodology: 0/16 tools had a disclosure.** Now 16/16.

**Implemented (additive only, 210 insertions / 20 deletions):**
- **K3**, 12 rationale hints reusing the existing `.hint` class, only where
  the formula is genuinely non-obvious (pension, rent relief, rate
  frequency, drip…); self-evident fields untouched.
- **K6**, `src/scripts/anatomy.js` (new, 46-line IIFE): captures
  server-rendered defaults at boot; reset sets `.value` + dispatches the
  `input`/`change` events each tool's own compute listens to. Scope is
  ToolShell's `.con` (verified to contain exactly the tool's inputs, a
  prior-session `.fx-card` scope silently skipped fields outside the card).
- **K7**, `.anat-verdict` runtime sentence on all 15 interactive tools,
  computed from each script's own values (effective PAYE rate, true APR,
  annuity monthly, runway months…), no hardcoded claims; savings-goal
  adopts the site's own `.prog` bar as its progress signal; and
  `details.anat-methodology` "How we calculate this" on all 16 surfaces,
  describing each script's ACTUAL math as coded.
- **C6 signature**, one `.anat-stamp` per tool (gold mono 9px, hairline
  border, unique per tool: `TRUE APR · LENDING · NIGERIA`,
  `NGX TOTAL RETURN · DRIP-AWARE`…), slot-compatible with C3 since tool
  heroes carry no filled-gold CTA. Existing strong signatures (ladder,
  split-figure, ranked tables) kept.
- `src/styles/anatomy.css` (new, 71 lines), the ONE new control (reset)
  + verdict/stamp type; K3 needed zero new CSS (`.hint` already matches the
  spec). Imported after ladder.css: cascade R1→R2→R3→R4.

**Proof (Manager's own runs)**: build exit 0 (78 pages) · 6/6 gates ·
accuracy **26/26, 0 fail** · independent CDP probe on two tools the worker
did NOT probe: loan-repayment perturb ₦100,000→₦777,777 figure
`₦130,000→₦1,011,110` (777,777×1.3 ✓), reset restored all three inputs +
`₦130,000` exactly; dividend select+number reset restored `3/500000`;
methodology text dumps real formulas (verdict's 2333.9% true-APR checks out
as 1.3^(365/30)−1) · stamps present, zero `!important`/gradient in diff
(the 2 grep hits are the English word in article prose) · screenshots
`r4-st-tax 156.7/23.2 phone · r4-goal 143.9/17.0 desk`.

## [0.7.2], 2026-10-01, Design Language R3: Converter Composition + Rates Ladder
The converter stops being an empty box you type into and becomes an
*instrument panel* (DESIGN-LANGUAGE §5 steps 1–5, 8, 9, steps 6/7
stats-band/sparkline DEFERRED by the King and deliberately NOT built).
Executed via freebuff shelter (first attempt died on a provider stream
failure, "Giving up after repeated stream recoveries", zero file changes;
retry landed clean), then independently re-verified by the Manager.

- **Dynamic ladder on the converter**, `#cc-ladder` (new id, sole addition)
  mounts inside the .fx-card after the receipt: two verbatim `.st-table`
  tables side by side, forward q ∈ 1/5/10/25/50/100/500/1000 FROM→TO,
  reverse q ∈ 1/100/500/1000/5000/10000 TO→FROM (non-NGN targets use the
  1/5/10/25/50/100 step set), rebuilt by the same `render()` on every
  input/swap/select through `fxConvert`/`money()`. Row 1 always equals the
  hero unit line (`1 USD = ₦1,329` verified equal by string compare).
- **Build-time ladder on all 16 amount pages**, `[amount].astro` adds the
  same two-column anatomy as a `.con` child (the pattern that engages the
  verbatim ≤767px full-bleed rule), values from `amountFmt(q * d.unit_rate)`
  / `d.rev_rate`, the SAME helpers as the hero, zero recomputation. The
  "Neighbouring conversions" link block stays untouched (SEO).
- **N6 disclosure (step 8)**, single stamp under each ladder reusing
  `.receipt-foot.hint` / `.fx-result-note`: `mid-market · {as_of} · live at
  build, refreshes in your browser · informational, not a quote`, no new
  trust block invented.
- `src/styles/ladder.css` (new, 36 lines), imported AFTER controls.css
  (R1→R2→R3 cascade documented in Layout) and contains ONLY the `.fx-ladder`
  flex shell: tools.css already owns `.st-table th` (9px/0.14em uppercase),
  `.st-amt` (mono right), and tbody hover, grep-verified, so NOTHING was
  redeclared. No `!important`. css-parse gate passes.
- `scripts/r3-cdp-probe.mjs` kept as the rung's idempotent probe harness.

**Proof (Manager's own runs, not the worker's word)**: build exit 0 (78
pages) · 6/6 gates PASS · accuracy **26/26, 0 fail** · independent CDP probe:
ladder visible @390, 8 fwd rows, 2 tables, row1 `1 USD = ₦1,329` == `#cc-unit`,
swap flips header `USD → NGN` → `NGN → USD` and row1 → `1 NGN = $0.00`,
amount page row1 `$1.00 = ₦1,329` matches `1 × 1,328.6457` via `amountFmt`,
`scrollWidth == 390` on both pages (no sideways scroll), stamp present in
card, zero JS errors, neighbours links intact · screenshots
`r3-cc-light-phone 152.2 / r3-cc-dark-phone 23.9 / r3-cc-light-desk 125.7 /
r3-am-light-phone 140.8 / r3-am-dark-desk 17.0` (v3 storage-key seeding).

## [0.7.1], 2026-10-01, Design Language R2: The Control Law
**Money inputs are now instruments, not spreadsheet cells** (DESIGN-LANGUAGE §6
F1–F4, rung R2). Executed via freebuff shelter (native delegate engine threw
its schema-module fault again this session, the ladder held), then
independently re-verified file-by-file by the Manager.

- **F1, no more `type=number`**: all 54 money inputs across the 15
  money-tools pages are `type="text" inputmode="decimal"` (stepper arrows and
  comma-rejection gone; every id/value/label/step attribute byte-identical, 
  the diff is exactly the type word). Each page script gained a parse-tolerant
  reader `pm()`, typed `₦1,500`, `1,500.25`, even stray letters never break
  the live compute; all 54 `Number(.value)` reads rewired through it. Selects
  untouched. No formula changed anywhere (diff math: +123 = 54 type + 15 pm-def
  + 54 reads; −108 = 54 + 54; zero other lines).
- **F3, ₦ inside the field**: `src/scripts/money-controls.js` (new, dep-free
  IIFE) wraps every `.field` with a ₦ label + decimal input in a `span.fi` and
  paints an aria-hidden gold-dim ₦ at `left:12px` (28px text gutter reserved);
  Years/Months (inputmode=numeric) and non-₦ fields are skipped by design.
  Wired sitewide exactly like spotlight-search/ticker-live; selector-gated so
  it is inert elsewhere.
- **F2, the reformat cue**: blur comma-groups the integer part only
  (fractional tail byte-preserved), then a 200ms opacity dip (`.fx-dip`) says
  "I reformatted your number"; focus strips commas back for clean caret math.
  pm() re-tolerates commas on the next input event, the loop is closed.
- **F4/press**: phone `@media` min-heights (inputs/selects 48px, `.swapbtn`
  44px, restates ToolShell, cannot shrink desktop), `.swapbtn:active`
  press dip (translateY(1px)+brightness .96, 120ms). Focus gold 2px stays
  owned by the verbatim ToolShell rule, NOT duplicated (documented in
  controls.css header; re-declaring it would only risk a cascade fight).
- `src/styles/controls.css`, new additive layer, imported AFTER numbers.css
  (R1→R2 cascade order); no `!important`, no WP-verbatim rule rewritten;
  prefers-reduced-motion mirror pinned. `scripts/r2-*.mjs` kept as audit trail.

**Proof**: build exit 0 (Manager's own rebuild) · 6/6 gates PASS · accuracy
audit **26/26, 0 fail** on the R2 build · CDP probes: type 1500→blur→`1,500`
with ₦ inside field (rect+color+pointer-events verified), focus→`1500`,
`1500.2500`→`1,500.2500` (tail byte-exact), live results still recompute
through pm() (converter 2500→₦3,321,614; salary-tax 2,500,000→₦1,860,167).
Screenshots `r2-{st,cc}-{light,dark}-{phone,desk}.png` (theme seeded via the
real v3 localStorage key, media-emulation alone is defeated by the stored
choice; noted for all future dark proofs).

## [0.7.0], 2026-09-30, Design Language R1: The Number Law
**Phase change.** The King approved the sitewide design upgrade: research
complete (`~/work/research-notes/finance-design-research-2026-09-30.md`),
constitution stamped (`docs/DESIGN-LANGUAGE.md` v1.0, all five §9 decisions:
mono-everything KEPT · rates ladder YES · history DEFER · sticky result YES ·
dark tier YES). This is rung R1, additive only.

- `src/styles/numbers.css`, NEW additive layer (DESIGN-LANGUAGE §1):
  `font-variant-numeric: tabular-nums` on every figure that refreshes or
  column-aligns, `.fxap-figure`, `.receipt-fig`, `.fx-big`, `.receipt-sub`,
  `.receipt-note`, `.fx-line b`, `.fx-rate-*`, `.st-table td`, `.st-amt`,
  `.sr-rate`, `.t-rate`, `.si-n`. No verbatim WP rule rewritten; the layer
  only ADDS properties the fidelity sheets never set, so the v0.6.8 cascade
  contract is untouched. Imported LAST in Layout.astro by design (no conflict
  to win; future rungs extend this file instead of scattering number rules).
- `--surface-3:#1c1a15`, dark theme's 4th warm-black tier (King's Q5;
  Linear surface-ladder doctrine). Token-only: nothing consumes it until the
  R6/R9 floating-panel rungs.
- `docs/DESIGN-LANGUAGE.md`, draft-1 → **v1.0 STAMPED**; §0 rule of
  construction: additive layers only, 6-gate battery green per rung.

**Proof (CDP, localhost preview mount):** six surfaces × phone 390 + desktop
1280 × light + dark, every money figure computes `tabular-nums` at the
feast scale (floor 30.4px @390, cap 48px @1280, tracking −0.912/−1.44px
unchanged); `--surface-3` resolves `#1c1a15` in dark, empty in light;
screenshots `r1-*.png` luminance-verified per theme. Gates: css-parse covers
numbers.css automatically (scan is directory-wide), **6/6 PASS**; tool
accuracy audit re-run on the R1 build.

## [0.6.8], 2026-09-30

### Sitewide spacing repair, the port's copy ran smaller and tighter than the theme

- **[FIX · ROOT CAUSE] article.css had a CORRUPTED comment** (introduced in
  6cad5a6): `@media (max-width: 767px) at style.css:2413-2417` lost its `/*`
  opener, so Chrome parsed the comment prose as an at-rule and SWALLOWED the
  base `.art-body { font-size:16px; line-height:1.8 }` typography rule that
  followed it, while every source grep still saw the bytes. Result: every
  calculator's copy silently fell through to `.fx-copy` 15px/27px (live serves
  16px/28.8px), the "not enough space between text" the King photographed
  across the money pages. Restored the comment opener; the base rule parses
  again (verified at render: 16px/28.8 + 20px/36 h2 at 390px AND 17px/32.3 +
  24px h2 at 1280px, matching live byte-for-byte).
- **[FIX] Layout import order**: tools.css now imports BEFORE article.css so
  `.art-body` wins `.fx-copy` on the shared `.fx-copy art-body` wrapper, 
  the same source order WP's style.css produces (art-body at line 2040 after
  fx-copy at 1341). Comment pins the contract.
- **[FIX] Amount ("conversion") pages**: the section copy + "Neighbouring
  conversions" + "The other direction" blocks were pulled OUTSIDE the live
  `.fx-copy art-body` wrapper with `.95rem/10px` inline overrides, flush
  under each other. Restored inside the wrapper exactly like
  page-amount-converter.php renders (28px h2 seat, 10px under, 16px body).
- **[FIX] FAQ answers** (net-new port block): answers read at 14.4px with an
  8px seat, now full body texture (1rem/1.8) under a 12px gap, card padding
  12/14 → 14/16. The FAQ wrapper's 8px top margin → 24px.
- **[FIX] Calculator result tables** (st): .75rem/10px → the theme's own
  st-table anatomy (12px rows, 10px/14px header, 12px/14px cells, --text-mid).
- **[FIX] Related-tool cards**: excerpt 11px bare → 13px/1.6, title seat
  6px → 8px.
- **[FIX] Footer gate conflict resolved honestly**: the mobile-blurb inline
  `margin-top:4px;font-size:11px` IS WP footer.php:122's own bytes, restored
  verbatim (a fidelity gate pinned it; my sitewide sweep had deleted it). The
  11px blurb is the theme's design, not port cramp; left as the theme ships.
- **[NEW] scripts/check-css-parse.mjs** (wired into `npm run check` as the
  FIRST gate): postcss-parses every stylesheet with zero warnings, fails on
  at-rule prose outside comments (the swallow signature), pins the cascade
  anchors (.art-body 16px/1.8 + h2 20px.fx-copy 15px verbatim) and the
  Layout import ORDER. Proven it can fail: re-inserting the corruption makes
  it torch the build.
- **[NEW] scripts/spacing-audit.py**: cramp inventory over dist/ (font/margin
  floors on reading copy), the 58 remaining hits are theme-verbatim rules
  (receipt labels, st-table 9-10px headers, ftag) that ALSO sit on the live
  site: parity, not drift. Deliberate floor excludes dense chrome.
- NOT touched: ticker digits, mono figures, badges/chips, receipt stamps,
  the /mod/ desk's dense console look, vibe-comments plugin vocabulary, all
  theme-shipped sizes; changing them would be re-design, not fidelity.

## [0.6.7], 2026-09-30

### Build-time data freshness, ticker, converter, amount pages, stats strip

- **[FIX] Home stats strip** (King: "All data current seems useless"): the
  invented trio (10+ / 12+ / "2+ All data current") is replaced with REAL
  build-computed counts, articles from the content collection, apps from
  APPS, money calculators from the shipped money-tools pages (15 / 3 / 16 /
  ₦ 0 today; they update themselves every build).
- **[NEW] scripts/fetch-snapshot.mjs** runs as step 1 of `npm run build`:
  fetches open.er-api.com (the converter's own feed) + Coinbase BTC/ETH +
  gold-api XAU and REWRITES fx-snapshot.ts + TICKER_STATIC at build time.
  The top currency strip and the calculators now share ONE source of truth, 
  the stale "₦1,336 vs ₦1,482 vs live ₦1,327" three-way disagreement is
  structurally impossible now. Fetch failure keeps the previous stamped
  snapshot (honest, never blanked).
- **[NEW] ticker-live.js ported VERBATIM** from the theme (assets/js/
  ticker-live.js): live price refresh (60s localStorage cache + data-ts skip)
  and the hover/drag marquee pause, which the port never had. .ticker now
  carries data-ts={FX_SNAPSHOT_TS}.
- **[FIX] currency converter**: hero badge + verified line + baked prose
  figures ($100→₦132,724.16, $1,000→$0.75, £50→₦, spot) all COMPUTED from
  the build snapshot (was four hardcoded stale numbers, incl. a fake
  "updated 30 Sep 2026, 00:02" badge); receipt foot falls back to the real
  as_of, not "Sep 2026".
- **[FIX] amount pages unit line now prints 4dp both directions** exactly
  like page-amount-converter.php (1 USD = ₦1,327.2416 · 1 NGN = $0.0008, 
  the tiny ₦→$ rate no longer truncates to "$0.00"), server + live-refresh.
- **[FIX] exchange-rate-history** snapshot anchor derives from the build
  feed (was "₦1,482 · Sep 2026"); footer stamps derive likewise.
- Savings-rate "verified September 2026" STAYS, it is a human-maintained
  marketing table, the stamp is honest and not build-fetchable.
- Gates: header gate pins ticker ANATOMY + generation marker (not frozen
  values); homepage gate pins the computed stats contract. All 5 gates PASS;
  accuracy audit 26/26; browser-proven local: ticker refreshes from cold
  cache, converter receipt goes "Live · Wed, 30 Sep 2026", $1,000 page reads
  ₦1,327,242 · unit line matches live bytes.

## [0.6.6], 2026-09-30

### Content pages imported + canonical posts imported, forms are REAL now

- **About, Affiliate Disclosure, Privacy Policy, Disclaimer, Newsletter,
  Contact, Newsletter-Thanks ported from the live templates** (King's order):
  page-about.php (.about-hero + .what-i-do six-card $hc array + .sb-layout
  editorial/Elsewhere/Newsletter sidebar), page-legal.php dark hero + sticky
  TOC + gold-dot .legal-body for the three legal pages with the live
  post_content VERBATIM (heading ids match live anchors), page-newsletter.php
  (.nl-hero ₦ mark, perks, the page content) and template-contact.php
  (.phd + routed form + Contact Details/Work With Me/Newsletter sidebar with
  the template's inline styles verbatim). New src/styles/pages.css carries
  the verbatim §31/34/35/43/44/45 style.css blocks; the port's invented
  legal CSS and prose.css layer were retired in favour of the theme's.
- **Contact + newsletter forms went from placeholder to real**: the WP
  admin-ajax leg is replaced by new Worker endpoints on comments-api
  (POST /forms + GET /forms/nonce + GET /api/forms/list desk). Contract
  mirrors inc/forms.php: honeypot fake-success, HMAC-hour nonce, 5-min/IP
  rate limit, WP's exact error/success strings, newsletter dedupe, routed
  messages stored in D1 (form_submissions / newsletter_emails tables
  created remotely). gwill-forms.js ports assets/js/forms.js behaviour
  (nonce first, FormData, aria-busy loading, success-msg replace, redirect
  to data-success-url). Browser-proven end to end: newsletter submit
  redirects to /newsletter-thanks/ and lands a DB row; contact form shows
  "Thank you. Your message has been sent." and persists the row.
- **All 10 canonical live posts imported** (item 7: "any other page or post
  left"): scripts/port-posts.py converts WP REST content to the port's
  markdown (wp-block tables kept as raw HTML so .wp-block-table CSS styles
  them, WP dates, featured 1200x675 covers downloaded with srcset variants,
  categories mapped). 7 new article pages + 3 port files replaced by the
  canonical live copy under the existing canonical slugs (no shipped URL
  breaks); 4 port-only guides kept alongside. 78 pages built; sitemap 74;
  category/filter/search/OG/comments/related verified in browser.
- **[FIX] homepage + every newsletter form now carries data-success-url**, so
  the thanks redirect matches live on all 4 form instances.

## [0.6.5], 2026-09-30

### Calculator accuracy certification + two real bugs fixed

- **New gate: `scripts/tool-accuracy-audit.mjs`**, drives all 26 money-tool
  pages in a real browser (CDP): feeds each calculator its input ids, asserts
  zero JS exceptions/console errors, every wired result element exists, the
  figure recomputes with the right currency token, and no
  NaN/undefined/Infinity ever reaches visible text. Result: 26 PASS / 0 FAIL,
  alongside 95/95 vectors-check against the PHP oracle.
- **[FIX] Amount pages: live-FX refresh never ran.** The inline script used
  `<script define:vars>` + ESM `import`, which Astro emits verbatim
  (`SyntaxError: Cannot use import statement outside a module` on all 10
  amount pages). Rewired as a bundlable module script reading the slug from a
  `data-amount-slug` holder. The "refreshes live" promise is now true.
- **[FIX] 50/30/20 calculator froze after the first keystroke.** The render
  wrote `#bg-else` into `#bg-sub`, then overwrote `#bg-sub`'s whole
  textContent, destroying the span; every later update threw
  `TypeError: null.textContent`. The clobbering line is deleted (the span
  update alone renders the leftover); full recalc works on every keystroke.
- **[FIX] Amount pages had no `#am-foot` node** for the live timestamp to
  land in, snapshot-stamped footer line added, honestly swapped for "Live ·"
  when the feed answers.

## [0.6.4], 2026-09-30

### Money Calculators imported (/tools/ → /money-tools/)

- **The calculator hub + all 16 calculators imported from the live site**
  (King order: "import the money calculator. finance.fitnesslova.qzz.io/tools/
  … also import the calculators and tools themselves, maybe change the URL
  path"): page-tools.php ported faithfully, dark apps-hero with the "Free ·
  No sign-up · Always updated" gold pill, 16 .tool-card in the template's own
  order with verbatim titles/emoji/gradient tiles/descriptions ("Open tool →"),
  the 8 "Popular conversions" .fx-chip landing links, banner + rect ad slots
  and the "Why use these calculators?" hub copy. URL moved to **/money-tools/**
  per the King's suggestion; /tools/ is gone (404), sitemap, nav, search index,
  SW shell cache and every internal link followed (27 sitemap locs).
- **Every calculator page rebuilt on the live anatomy** (16 templates + the 10
  amount landing pages): ToolShell now renders the same dark hero as WP
  (3-level breadcrumb Home › Money Calculators › Tool, per-tool gold badge
  pill, the live hero H1 verbatim, e.g. "Dollar to Naira & Every Currency"),
  inputs+receipt wrapped in the theme .fx-card, dark receipt panel,
  st-table/st-table-wrap tables with the mobile full-bleed breakout,
  fx-disclaimer honesty line, the live .fx-copy art-body long-form section
  (14–24 paragraphs of the site's own copy per tool), FAQPage JSON-LD kept,
  .fx-aff affiliate CTA blocks + "Related guides" .g3 cards on the converter
  and the six tools that carry them (links remapped to articles that exist in
  this port, no 404 bait).
- **Theme calculator CSS imported verbatim**: new src/styles/tools.css carries
  style.css 1244–1500 (.fx-card .fx-field .fx-input .fx-swap .fx-result .fx-big
  .fx-chips .fx-rate .fx-copy .fx-aff .tool-card .st-table .st-compare .sr-chart
  .fx-rate-mode .hx-* .fxap-* + winner-row/tbl-best matrix), loaded globally via
  Layout so hub and calculators speak the same vocabulary as WordPress. Engines
  and math untouched (vectors gate PASS); only markup/classes moved.

## [0.6.3], 2026-09-30

### Search clear-X branded, /apps/ imported, OG images done properly

- **The X that clears the search text is now tied to the design** (King
  screenshot, /search/ on mobile): the pill was letting WebKit draw its own
  `type=search` cancel glyph, a bare UA ✕ with zero brand. Suppressed in CSS
  and replaced with the theme's OWN clear anatomy (the spotlight panel's
  `.gs-clear` contract): 28px transparent circle, `--text-dim` stroke ✕, gold
  fill on hover, 2px gold focus ring, truly `hidden` at zero text. Same SVG,
  same class logic, ported onto the search pill + the 404 page; click empties
  the field, re-runs live results, keeps focus. Browser-proven: shows with
  text, 28px circle, vanishes on click, cards re-render.
- **/apps/ imported from the live page** (finance.fitnesslova.qzz.io/apps/):
  the old port page was an invented legal-hero anatomy, replaced with a
  faithful `page-apps.php` (v1.0.163) port: dark `.apps-hero` with dot-grid +
  gold-glow layers, Home › Finance Apps breadcrumbs, the inline gold "No paid
  placements · Independent rankings" pill, exact h1/sub inline styles; sticky
  `.apps-tabs` with derived category pills (emoji prefix, letters-only
  `data-filter` slugs); `.shd` count line "All Apps, 3 listed" · "Sorted by:
  Our Rating"; 3 live ACF slot cards (PiggyVest/Grey/Risevest, verbatim
  desc/stats/tile gradients/badges from the capture), `.app-card` anatomy
  (§36 CSS block completed in home.css from style.css:2444-2487 incl. the
  dark-hero breadcrumb overrides), `apps-filter.js` ported verbatim, empty
  state + hidden Load-More + rect ad slot. Live-slug Full-Review links remap
  to the port's own articles. Filter proven live: Savings → 1 card / count 1
  / label swaps; All → 3.
- **OG images done properly** (King: "make sure the og image is done properly
  and looks and has the brand logo and design"): the port pointed every page
  at `images/og-default.png`, a FILE THAT NEVER EXISTED (404; every share
  card rendered imageless). Now mirrors `inc/social-meta.php` exactly:
  single posts use their featured hero (all 8 verified 1200×675) with
  width/height/alt + `og:type=article` + `article:published_time` /
  `article:modified_time` (only when the post carries an updated date) /
  `article:author`, dates formatted like get_the_date('c'); every other page
  falls back to the theme's branded share card, the wordmark on the finance
  palette, `assets/brand/gwill-social-share.png` (1200×675) copied into the
  port's `public/images/` and served from there, so Twitter/FB/WhatsApp
  previews are rich brand cards everywhere, never bare text, never broken.

## [0.6.2], 2026-09-30

### King's 3 reports: author archive, fully-clickable cards, the orange focus ring

- **Author archive ported for real**, the old page was an invented anatomy
  (`.con.sg` + `.author-bio` + text-link socials). Now it is the theme's
  `author.php` verbatim: `.phd` → `.bc` Home › {display_name} (helpers.php
  is_author branch carries no "All Articles" crumb) → `.author-head` →
  `.author-av` with the 96px get_avatar output (the real godschi10@gmail.com
  Gravatar, shared `GRAVATAR` constant) → `.author-id` h1 + bio p →
  `.abio-s.author-socials` icon row (AuthorSocials gains the `extraClass`
  prop exactly as the template renders it) → `.con` margin-top:28 /
  padding-bottom:48 → `.ad-bg` + `.g3` + the_posts_pagination contract, and
  the empty state `.page-surface` > h2 "No posts from this author yet".
  Theme §30 CSS (`.author-head/.author-av/.author-id/.author-socials`) ported
  from style.css:2313-2331; §50 phone override (64px avatar) verified live:
  64px @390w, 88px @1280w. SEO description matches inc/seo.php
  ('Articles written by %s on GWill Finance.'). Dead invented CSS removed
  from Layout.astro.
- **Cards clickable everywhere**, ROOT CAUSE: the theme's stretched-link
  selector `.ac h3 a::after` matches NOTHING on its own markup (content.php
  emits h2.ac-t, truth: 9/9 h2, zero h3; the comment says "Fully clickable
  card" but only the body ever was). The port inherited the dead rule.
  Fixed on `.ac .ac-t a::after` (title link is the only per-card anchor),
  `.ac-body` set static so the overlay spans the FULL card box including the
  art strip, and the featured-image anchor (`a.ac-img`, z-index:2) keeps its
  own href. Badge stays z-index:2: tapping the category pill navigates to its
  category, not the post. Browser-proven at 390px: art → article, body →
  article, Read → article, badge → /category/savings/. Search-result cards
  (same vocabulary) inherit the fix.
- **Thick orange border inside the search form, gone at the root.** Two
  rings were stacking on every mobile tap (Chrome/Android matches
  :focus-visible on tapped text inputs): (1) the port's stale global
  `a/button:focus-visible { outline:3px solid var(--gold-b); offset:3px }`, 
  the theme's is `2px var(--gold-btn)`/dark `--gold-b`, offset 2px, and also
  covers [tabindex]; (2) `.search-field:focus-visible` drawing its own gold
  ring INSIDE the pill. The field now outlines none: the pill itself is the
  focus indicator (:focus-within gold border + soft glow, WCAG 2.4.7 held
  by the pill ring, as the theme's anatomy intends). Verified: computed
  outline-width 0px while focused.

## [0.6.0], 2026-09-30

### King's 2 orders, the /search/ count gap + the whole archive family

- **"Let there be space between '1 result for gut' and the card below it"**, 
  real bug: the port printed the count line TWICE. WP keeps it once in the
  `.phd` result header; the port also had a `<p id="result-count">` wedged
  between the search pill and the grid with 0px computed gaps (measured
  `gapToGrid: 0` at 390px and 1280px on the live build). The duplicate is
  gone, the controller writes the header line only. Verified @390px:
  header reads "1 result for gut", no duplicate node, pill margin 24px, card
  80px below the pill.
- **Archives imported, every type the live site actually has:**
  - `/articles/` rebuilt as WP's "All Articles" archive: `.phd` breadcrumb
    header + verbatim intro ("No filler. No AI slop."), the
    `.flex.aic.jsb.g16.mb20` toolbar (10 pills, All + the 9 categories, 
    plus the inline search form posting into `/search/`), 8 cards, ad slot.
  - **Three new category archives**: `budgeting`, `fixed-income`,
    `uncategorized` (WP's archive descriptors captured verbatim; badges
    `bsl`), plus the CHILD route `/category/investing/fixed-income/` (WP
    answers both the nested and the flat path). Every archive strip now
    carries all 9 categories with the current one `.cp.on`.
  - **Date archives** `/2026/` + `/2026/03/07/08/09/`, h1 "Articles" with
    the date in the breadcrumb, exactly WP's anatomy (`.pill-strip`
    surface-2 strip, `.con` 28/40, collapsed `.ad-bg`).
  - **Pagination** (§38): WP's `posts_per_page = 10`, page N at
    `<archive>/page/N/`. `src/lib/pagination.ts` + `ArchivePagination.astro`
    reproduce `nav.navigation.pagination` byte-for-byte, wired into
    `/articles/page/N/`, `/{year}/page/N/` and `/category/{slug}/page/N/`.
    Renders only when an archive exceeds one page (at 8 posts WP prints
    nothing either); proven with a forced PER_PAGE=2 probe build that
    emitted pages 2/3/4 with the exact WP markup, then reverted to 10.
  - **Tags: nothing to import**, the live site has no tag archives
    (every `/tag/` probe 404s; zero tag links on any post). Author archives
    and day archives do not exist there either.
  - Homepage chips/pills now list all 9 categories, matching WP.
  - Sitemap carries the new archive routes (60 URLs).
- Article fidelity gates: 147/147 PASS. Build: 64 pages.

## [0.5.2], 2026-09-28

### King's 2 orders, the author badge/star + the real gravatar

- **Author label/star on his comments**, the Worker hardcoded
  `is_author: false` on every row, so the gold AUTHOR pill
  (vibe-comments.gold.css §6, the plugin's own badge, gold skin) never
  rendered on the author's replies. Derived truth, no new column:
  `is_author = avatar_hash ∈ AUTHOR_HASHES` (SHA-256 of each deploy-time
  author address), computed once per request and passed down the tree
  (children included). Live-proven: desk reply is_author TRUE, public tree
  carries it, guest comments stay FALSE. Smoke extended to 66 (15b block:
  desk-reply identity + public-tree flag), live 65/65 ALL GREEN.
- **The real gravatar**, "my gravatar is on godschi10@gmail.com": the
  author surfaces hashed hi@gwillchijioke.com, which serves the wavatar
  placeholder cartoon; the Gmail address serves the REAL photo (verified by
  vision: grayscale portrait on teal). Worker KING_EMAILS = [gmail, hi@]
  (gravatar from the Gmail), production D1 migrated: 9 author rows moved
  7d22209… → cd2c5f95… (verified: 9/9 on the new hash), and the article
  page's GRAVATAR constant + the moderation-desk reply path all key off the
  Gmail hash. Local + served article pages verified: .art-avatar +
  .abio 48px both serve cd2c5f95 (real photo, 48×48 natural on scroll).
- Worker deployed `83628b89`; smoke rows purged from production D1 (14
  rows, verify: only the King's own seeded QA row id 1056 remains).
- Gates 5/5 green (95/95 vectors).

## [0.5.1], 2026-09-28

### King's verdict on v0.5.0, 4 live-reported search defects, all fixed

All four reported from phone screenshots + live navigation ("You failed me,
why is your design always having bugs"). Root causes established by
measuring, not looking:

- **1. Search form ugly and large, excessive space**, REAL BUG: the port's
  own pre-fidelity layout CSS (Layout.astro) carried
  `.search-form{...;margin-top:20px;flex-wrap:wrap}`, which leaked into the
  theme's .search-pill on /search/ + /404/, rendered 74px tall vs live
  WP's 54px (found by measuring both; the pill's own arithmetic said 54,
  the box measured 74, the 20px was the form margin, nothing else).
  WP carries NO form margin (its margin is scoped to .gwill-form, the
  newsletter). Fixed: `.search-form{display:flex;align-items:center;gap:8px}`.
  Re-measured @390 after the fix: pill 350×54, field 16px (iOS zoom-on-focus
  rule, WP bumps the field to 16px on phones too), submit 36px, PIXEL-
  IDENTICAL to live WP at 390. docOverflowX false (the pill no longer
  overflows the 390px viewport).
- **2. Search drop-down not upgraded**, REAL BUG: the spotlight's embedded
  corpus was the OLD 7-item POSTS-only array (keys
  cat,date,excerpt,mins,title,url, zero calculators, no badge/art map),
  while the /search/ page searched 31 items. The layout's index builder was
  never upgraded when the engine landed. Fixed: ONE corpus shared by both
  surfaces, 8 articles (title/excerpt/category-name/date/read-mins +
  badge/art/emoji/category) + 16 calculators = 24 items. Live-proven on the
  public site: "loan calculator" → 8 rows, first = Loan Repayment
  (Calculator pill); "savigs" → 3 savings matches; "naira" → 6 rows incl.
  Currency Converter + Crypto Profit.
- **3. Enter in the drop-down redirects to the homepage**, REAL BUG + WP
  contract gap: the theme's handler navigates ONLY with a highlighted row
  (spotlight-search.js:541); with no highlight WP SUBMITS ?s=, which WP
  routes to its search template, but the static build's /?s= is the
  homepage. Fixed: Enter with no highlighted row now routes to
  {base}search/?q={term} (the highlighted-row path unchanged). Live-proven
  on the public site: type "savigs", press Enter with no row selected →
  lands on /search/?q=savigs, count "3 results for savigs".
- **4. /search/?q=naira directed to an empty search page**, REAL BUG:
  the static Pages build bakes value="" into the input (no server to
  interpolate ?q=), and the initial() block only MIGRATED ?s= (a ?q= load
  never seeded the input), so the page ran() on an empty query and showed
  "Showing all 0 entries" + the no-results block. Fixed: initial() now
  seeds the input from ?q= / ?s= (or a raw querystring fragment) on load,
  then run() fires. Live-proven on the public site: /search/?q=naira →
  input "naira", "2 results for naira", 2 cards; /search/?s=emergency fund
  → migrates to ?q= and finds 2 results; /search/?q=zzqxjvvv → "0 results"
  + the .es no-results block with the ₦ glyph. The 404 page's own search
  pill submits natively (requestSubmit) → /search/?q=naira, 2 results.
- Gates 5/5 green (95/95 vectors); shipped main `ec346fa` → pages-dist
  `be95893` (Pages `built`, served /search/ sha-identical to the build).

## [0.5.0], 2026-09-27

### King's next round, search upgrade + pages, single-image lightbox, copy-link follow-up

- **Search engine upgraded (order 2)**, the port's bare AND-containment
  replaced with the theme's own relevance engine
  (`scripts/search-core.js`, ONE engine shared by the spotlight overlay and
  the /search/ results page): title-weighted Google-ish scoring (exact
  title +150 / prefix +110 / substring +70, per-token title-word
  exact/prefix/fuzzy, ALL-tokens bonuses), typo tolerance with the
  first-letter anchor ("andriod"→"android" passes; "battery"↔"matter"
  can't), diacritic folding ("naıra", "NAÏRA RATES" find results),
  newest-first tie-break, and the no-match recent-posts fallback instead
  of a dead end. Zero speed cost: the corpus is an embedded JSON index,
  zero network per keystroke; the module is 5.6 KB minified. The old
  inline engine (7.4 KB) is gone from Layout.
- **Live-proven (overlay)**: typo "andriod" → 3 relevant posts; "savigs"
  → savings matches; two-token "savings vs" → PiggyVest #1 with both
  tokens <mark>ed; "zzqxjvvv" → "No matches…, try these recent posts:" +
  3 newest; caps/diacritic "NAÏRA RATES" → 4 results; ↑↓ keyboard nav
  sets aria-activedescendant; outer X closes keeping the text;
  perf.getEntriesByType resource footprint unchanged (1 _astro script).
- **/search/ results page (order 2)**, rebuilt in the theme's SERVED
  vocabulary (was an invented .hold-title/.phase-tag rebuild): .phd
  result header (surface bg + bottom border + h1 28px/800), breadcrumbs
  "Home › Search: {q}", "{n} results for <strong>{q}</strong>" count
  line.search-pill site search (form + icon + 12px field + gold
  submit), category pill filter (Everything + 6 + Calculators), card
  grid in the theme's anatomy (.ac > .ac-img art gradient + emoji +
  .ac-body > badge + h2.ac-t + .ac-ex + .ac-ft) with the badge/art/emoji
  map baked into the index (theme's gwill_finance_cat_style map).
- **No-results page (order 2)**, the theme's .es block ported: ₦ glyph
  circle + h2.es-title "No results found" + p.es-copy + .cp-strip
  category links + "← Back to Home" gold button.
- **404 page (order 2)**.error-404 ported: breadcrumbs "Home › 404
  Not Found" + .error-404__code (96px→clamp 64-120px, 800 weight, gold,
  glow text-shadow) + h1.es-title "Page Not Found" + p.es-copy + its own
  .search-pill + 6 category links + "← Back to Home". The page's search
  submits WP's ?s= dialect; /search/ accepts both ?s= and ?q=.
- **search404.css slice**, 31 rules ported verbatim with media context
  (incl. dark-mode variants + pointer:coarse + print), rule map in
  `docs/port/19-search404-rules.md`. article.css import moved into the
  layout so the category art gradients reach the search cards (the
  gradient was transparent before, found by measuring).
- **Single images lightbox (order 1)**, VERIFIED, not a port bug: the
  theme's own lightbox.js IS the single-image lightbox (every .art-body
  image, gallery grouping, decorative alt="" excluded, the accepted
  v0.4.8 verdict). Live click-through proof: standalone figure opens the
  overlay (opacity 1, z 99999, counter "1 / 4"), close + keyboard open
  work, tabindex 0 + role=button + "Enlarge image: <alt>" (WCAG). No
  code change, singles already lightbox on BOTH sites.
- **Copy-link SVG (order 3)**, copyDone's `btn.textContent = msg`
  destroyed the ordered inline SVG glyph (WP's own button ships no SVG,
  so its handler never hit this); the restore wrote plain text and the
  glyph never returned. Fixed by swapping only the label's TEXT NODE.
  Live-proven: served article module carries the label-node swap.
- Gates 5/5 (95/95 vectors); shipped main `44731b2` → pages-dist
  `0c18711` (Pages `built`, served bytes sha-identical to the build).

## [0.4.11], 2026-09-27

### Full audit round, the three remaining MAJOR findings, fixed and live-proven

- **Ghost pending comments (MAJOR-2)**, the Worker hardcoded `approved:"1"` in
  its wire format, so a just-submitted PENDING comment arrived claiming to be
  live; the client appended it to the thread with a working Reply button. On
  refresh it vanished, and replying to the ghost 400'd ("parent not found"), 
  because the Worker only nests replies under APPROVED parents. Fixed both
  sides: the Worker reports the row's real state (`approved:"0"` while
  pending), and the client no longer renders a comment that is
  `awaiting_moderation`, it shows the acknowledgement only, exactly like WP's
  guest path. Live-proven: submit now returns `approved: 0`.
- **New-comment detection structurally dead on busy posts (MAJOR-4)**, the
  30s live poll fetched page 1 in oldest-first order; once a post passes 20
  top-level comments, a brand-new comment is on the LAST page, so the "↑ N
  new" banner could never fire. Thread batches stay oldest-first (verified
  against the live WP site's served order, exact parity), but the poll now
  requests `order=desc` so the newest comment is always inside page 1.
  Live-proven: desc returns newest-first, asc unchanged.
- **Turnstile trap (MAJOR-1)**, the Worker enforced a Turnstile token that
  no client widget could ever produce. Had the secret ever been set, ALL
  commenting would have bricked with a silent 400. The verifier now treats an
  empty/unset secret identically (fail-open is explicit and documented;
  honeypot + rate limits remain the guard).
- **Unbounded reply depth (MAJOR-6)**, a script could nest replies 200-deep,
  collapsing the mobile content column. Both write paths (guest submit + desk
  reply) now cap chains at depth 5 and flatten deeper replies at the floor.
  Live-proven: an 8-long chain reports depths [0,1,2,3,4,1,2,3].
- Worker `567caf80`, smoke 60/60 ALL GREEN; site gates 5/5. main `b06d970`
  → pages-dist `ddb4be1` (Pages built, served bytes re-probed).

## [0.4.10], 2026-09-27

### Comments audit round, the King's order: "Verify the logic, ux and ui
### has no bugs or errors"

- **Copy-link SVG replaced** (his report: "looking like shit", correct).
  The old icon was a stroke-based chain drawn on a mismatched 14x14
  viewBox whose second path extended to y=14.36, clipped at the bottom
  and outline-styled next to three solid brand glyphs. Now Bootstrap
  Icons' square solid link (16x16, fill=currentColor, both paths).
- **Live poll crash fixed (MAJOR)**, `vibe-comments.js` typo:
  `insertBefore(bannerWrap, list)` referenced an undeclared variable inside
  a strict-mode IIFE. Every 30s poll that found a new comment threw
  ReferenceError, so the "↑ N new, click to load" banner NEVER rendered
  on the live site. Live-proven broken → fixed → banner renders and
  click-loads.
- **Char counter no longer stale after posting**, form.reset() fires no
  input event; counter now syncs on the form's reset event.
- **Real API errors now surfaced**, the Worker reports failures as
  data.error; the client only read data.message, collapsing everything
  to "Failed to post comment." Rate limits now say the retry seconds.
- **Worker: mod-link approve left ghost pending rows**, the email
  approve-link set approved=1 without status='approved', leaving the row
  visibly public but stuck in the desk's pending queue. Fixed; Worker
  redeployed, smoke 60/60.
- **16-check live E2E on the public site**: validation, drafts, submit,
  moderation queue, author-reply auto-approve, banner, cleanup, all pass.

## [0.4.9], 2026-09-26

### The King's verdict round, three failures repaired

- **Share row restored to WordPress truth** (his verdict: "Why the fuck did
  you center them like this and remove the share label. Inline it and
  return share label"). v0.4.8's `justify-content:center` and label-hiding
  were MY inventions, not the theme's, deleted. The row is again the
  theme's exact rule (style.css:2250): label inline+visible, buttons
  left-aligned, natural wrap. The 4 inline SVG glyphs and aria-labels
  (his actual orders) remain. Article gate re-pinned to the verbatim rule.
- **Desk links 404, FIXED** (his report: "Clicking any link in moderation
  desk loads 404"). Root cause: Astro renders `import.meta.env.BASE_URL` as
  `/finance-astro` (no trailing slash) while `postUrl()` concatenated
  `base + "articles/…"` producing `/finance-astroarticles/…`. The define:vars
  now appends the slash. Live-verified: all queue and ranked-row hrefs now
  resolve (`/finance-astro/articles/<slug>/`).
- **Desk header spacing, the real fix** (his verdict: "look at the image
  you sent to me", the jam was visible in my own screenshot). Root cause:
  `.mod-wrap con`, the shared `.con` class declares `padding: 0
  var(--con-pad)`, which overrode the 44px top padding in the cascade, so
  the "Comments desk" title rendered flush against the sticky header
  (rendered gap 0px). v0.4.8's 44px never applied. `con` dropped from the
  wrap; the desk keeps its own gutter. Live-proven at 390px: title 44px
  under the header.
- Cross-checked the article verse block (his #7 screenshots show the
  "$ naira watch" region): gaps are byte-identical to live WP
  (18/18/28/20px, verse box 350×130 both sides), no article-side defect.

### Evidence
- Gates 5/5 (article 147/147 with the verbatim share rule, footer 64/64).
- Render probes @390px live: desk gap 0px→44px; desk hrefs all correct;
  share label inline+visible, justify normal, 4 SVGs.
- main `868a06b` → pages-dist `a494930` (Pages built, served bytes
  re-probed after CDN propagation).

## [0.4.8], 2026-09-26

### The King's seven orders, executed
- **Share row rebuilt** (his order: "not aligned well, asin centered, also
  add svg"): `justify-content: center` at every width; on phone the wrapped
  pills center per line with `row-gap` and the label leaves the flex line
  (visually hidden, still in the a11y tree). All four buttons carry inline
  14px SVG glyphs, X and LinkedIn reuse the footer's own brand paths,
  WhatsApp is the simple-icons mark, Copy Link an in-house chain glyph, 
  plus aria-labels. `.share-b` is now inline-flex with 6px icon gap.
- **"Add to Google News" removed** (his order: "it's useless"): both
  anchors, the gnews icon, the four dead `.fgooglenews` CSS rules, and the
  home.css flex-wrap reference, zero occurrences anywhere in src/ or the
  served bytes. Footer gate now asserts ABSENCE.
- **Author reply auto-approves the parent** (his order from the queue
  screenshot): `POST /api/moderation/reply` now flips a pending parent to
  approved the moment the King answers it, the conversation publishes
  itself. Response carries `parent_auto_approved` + the fresh parent row;
  the desk note explains what happened. Proven end-to-end on live D1 with
  seeded rows (seed → pending → desk reply → parent auto-approved → public
  thread shows both), cleaned up after. Worker `bf4498c4`, smoke 60/60.
- **"Updated" meta restored**: the showcase post was heavily edited after
  publish, so its frontmatter now carries `updated: 2026-08-19` (WP's real
  modified date) and the article renders "Updated Aug 2026" per
  single.php:98. The other 7 posts were never edited post-publish, WP
  shows no updated chip for them either (day-precision rule).
- **Comments hover-kill transcribed verbatim** (his order: "remove that
  ugly hover… the WP site solved this"): the theme's v1.0.151 block
  (style.css:2497-2515) the port had never transcribed, plugin blue card
  lift, author-link flips, summary bg, option transform, reply/view/
  sort/logout/load-more hovers, all neutralized to resting state.
  Focus-visible and :active press feedback kept (a11y intact). Nested
  threads verified already-correct by probe: 22px indent + 2px thread
  line, transparent chrome-less reply cards, 32px avatars, reply form
  breaking out of the indent chain, byte-identical nesting rules to the
  live WP override.
- **Lightbox: no port bug**, probe-proven the only non-zooming images
  are the two authored `alt=""` decorative ones (cover background,
  media+text), which the theme's isPresentational guard deliberately
  excludes, identical behavior on live WP.
- **Desk breathing room** (his order: "no space between the header and the
  first two text elements"): `.mod-wrap` top padding 28px → 44px.

### Evidence
- Gates 5/5 green (147/147 article, 64/64 footer, both evolved to pin the
  NEW truth: centered+iconed share row, gnews absent, 8 footer icons).
- Served-byte proofs on godschi10.github.io: aria-labels ×3 + 4 inline
  SVGs in the share row; zero gnews bytes; "Updated Aug 2026" meta;
  `padding:44px` desk wrap; hover-kill rules in the served CSS.
- Render probe @390px: share row centered on both wrapped lines, 4 icons
  at 14px, label out of flow; desk content 84px below the sticky header.
- main `0001f2b` → pages-dist `41b252e` (Pages `built`), Worker
  `bf4498c4`.

## [0.4.7], 2026-09-26

### The King's four orders, executed
- **Real comments live**: 41 genuine reader comments + 127 reactions imported
  from the WP SQLite snapshot into production D1 (WP id + 1000; the King's
  own test/agent threads excluded, his live pending comment preserved as
  id 17). Verified on the wire: real names, real reaction tallies, relative
  dates, SHA-256 gravatars across all 8 articles.
- **Moderation desk**: Worker gains the desk API, `list` / `stats` /
  `action` (approve/spam/trash/restore; delete-forever only from trash) /
  `reply` (reply-as-author auto-approves), all Bearer-gated; `status`
  lifecycle column + index. New `/mod/` page: one unlock gate, Overview /
  Queue / All Comments tabs, action buttons derived from row status, post-name
  links, two-tap delete confirm, phone-restore session law, version stamp.
- **Guest form exposed by default**: the Comment-as-Guest ceremony is gone;
  name + email render open with a quiet "never shown publicly" note. The
  reply-move and cancel paths never collapse the form.
- **Faster**: the 153KB client module is lazy, zero requests until Load
  Comments is clicked (one press, replayed via `__vibeLoadRequested`);
  the per-view count fetch now waits for scroll proximity (IO); the count is
  baked at build. UX-audit upgrades: count-bearing trigger label
  ("Load 6 Comments"), comment-shaped skeleton on click (reduced-motion
  honored), email-why hint.

### Evidence
- Gates 5/5 green, article gate 147/147 (contract updated: exposed form,
  lazy single-bind, desk-era gold skin).
- Real-Chrome CDP proof on the public URL: 0 module scripts before click →
  1 press → 6 real comments (Chiamaka O., Tunde Bakare…), skeleton retired,
  heading "6 Comments", 42 reaction elements, guest form `display:grid`,
  desk lock + wrong-token rejection + version stamp.
- Served bytes byte-identical to dist; Worker endpoints live (stats: 41
  approved / 1 pending / 127 reactions; delete-guard 400; reply-as-author
  auto-approved then probe rows cleaned).

### Added
- **The comments surface, the King's own vibe-comments UI, live against a
  Cloudflare Worker** (plan `docs/port/15`, integration `docs/port/17`). The
  comment area now renders in WordPress's own position, inside
  `.comments-area.mt48`, after the related posts and before the mobile
  newsletter (`single.php:212-226`), and talks to
  `https://comments-api.gwill.workers.dev` instead of WP admin-ajax.
  - `src/components/VibeComments.astro`, byte-faithful port of the plugin's
    `templates/comments.php` guest path: every id and class matches the source,
    and the click-to-load shell is preserved (zero requests until the reader
    asks for comments).
  - `src/scripts/vibe-comments.js`, the plugin's OWN 3,087-line client script
    with only its transport seam patched: **233 changed lines**. The render
    core, markdown-lite pipeline, i18n dict, draft autosave, char counter,
    relative-time sweep and guest-identity rail are verbatim. No admin-ajax,
    no nonce; the slug replaces the numeric post id; only the v1 inits boot.
  - `src/styles/vibe-comments.base.css` + `.gold.css`, the two shipped
    sheets, byte-identical (40,720 B / 24,412 B), in the theme's cascade order:
    plugin sheet first, our override second (`inc/enqueue.php:491-505`).
  - Build-time comment count (parity: WP bakes the stored count), non-fatal
    with a 0 fallback, the heading hides itself at zero through the plugin's
    own `:empty` rule.

### Held, absence, never a dead control
- The reply-push opt-in, the email opt-in and the `.vibe-or` separator are
  **removed**, not inert: the port has neither rail in v1 (plan §6).
- The sort toolbar stays **hidden**: WP ships that markup hidden and reveals it
  only from the P2 sort code, so v1 must not reveal it either (it would put an
  inert sort button on screen).
- No WP-login and no Google button, declared divergence, no WP auth behind a
  static site.

### Fixed (Worker side, found by comparing against live WP's own payload)
- **Gravatar URLs were MD5 with `s=64`.** Live WP runs WordPress 7.1, whose
  core hashes the address with `hash('sha256', strtolower(trim($email)))` and
  is called as `get_avatar_url($email, ['size' => 48])`. The Worker now stores
  and emits the SHA-256 digest with `?s=48&d=wavatar&r=g`, byte-identical to
  what the plugin emits. The hand-written MD5 helper is deleted (40 lines of
  dead crypto).
- **`date` was an ISO timestamp.** The plugin's payload carries WP's
  `human_time_diff()` string ("2 weeks ago"); the Worker now ports
  `human_time_diff()` and `gmdate('Y-m-d H:i:s')`, and the wire object carries
  the same 20 keys as live.

### Verified
- Article gate: **147/147** (was 124), 24 new assertions for presence, WP's
  render position, cascade order, byte-faithful stylesheets, the live Worker
  base, the holds staying absent, single-bind, and the served bytes.
- Worker: **60/60 against the deployed URL**, now asserting the wire parity
  above alongside the existing approve-first, reactions, antispam, HMAC and
  CORS checks.
- Real Chrome at 390px: collapsed shell → Load Comments → live fetch → submit
  → "pending review" → approved → the card renders (author, gravatar, 7
  reaction controls, reply affordance, relative time) with **0 JS errors**.

## [0.4.5], 2026-09-25

### Fixed
- **"Why is TOC showing &amp;"** (King, screenshot img_febf26ee0d1b), the
  raw-HTML TOC extractor kept entity-encoded heading text, and Astro escaped
  it a second time, so the phone TOC printed `&amp;amp;` (visible as `&amp;`).
  Live WP's DOM textContent is entity-decoded and escaped once on output;
  the port now decodes (`< > " &#39; &#x27; &#x3D; &amp;`) before
  Astro escapes once. Dist bytes for all four ampersand headings now equal
  live WP byte-for-byte. Gate: 4 new assertions (decode helper present,
  ampersand unescape single-pass, no `&amp;amp;` in served dist, all four
  headings single-escaped), 124/124.

## [0.4.4], 2026-09-24

### Fixed
- **"Subtitles and posts meta are too close"** (King, screenshot
  img_30a2b4d4b69e), the post deck (`.art-sub`, the net-new subtitle
  element from docs/port/08) had `margin-top: 16px` and **no
  `margin-bottom`**: its last line sat 0px on the author pill. Given the
  theme's own callout rhythm, the disclosure is `class="discl mb24"`, 
  the deck now carries `margin-top: 24px; margin-bottom: 24px`, symmetric,
  matching `.mb24`/`.mt24` scale. Measured at 390 dark after the rebuild:
  title→deck **24px**, deck→meta **24px** (was 20 / 0).



**King's verdict on v0.4.2: "Why do I have to press the × twice to close?" +
"You still didn't fix the spacing issue, these elements are too close to each
other."** Both real; both root-caused with measurements; both fixed.

### Fixed
- **Double lightbox (× twice)**, the port bound the lightbox TWICE: the
  v0.4.2 verbatim `src/scripts/lightbox.js` import AND a full folded copy
  (§11, 211 lines) inside `article.js`. Two document-level click listeners →
  two stacked `.gl-overlay` per click → × closed only the top one. The folded
  copy is removed with a tombstone comment; the theme's architecture (lightbox
  as its own enqueue, `main.js` with no lightbox section) is now the port's.
  Proven: one click → `overlays: 1, open: 1`; one × press → `gl-open` gone,
  body scroll unlocked.
- **Spacing utilities were never extracted**, the theme's §48 LAYOUT
  UTILITIES (style.css:2966-2982) landed only partially (`.con/.g2/.g3/
  .sb-layout`); `.sg .mt20 .mt40 .mt48 .mb12 .mb20 .mb24 .flex .aic .jsb
  .g16 .fw3 .fz11/12/14 .cm-c .cd .lh .cl-layout` were missing from the
  served bundle on ALL 54 pages. Result: the disclosure sat flush on the
  body (0px vs live's 24px), the author box lost its 20px top gap, related
  lost its 40px. Installed GLOBALLY in base.css (the theme ships them in the
  one global stylesheet; 14 non-article page templates use them too).
  Measured after the fix, port vs live at 390 dark: toc→discl 20/20,
  discl→body 24/24, body→share 28/28, share→abio 20/20, abio→related 64/64, 
  **0 divergent pairs**.

### Note
- The v0.4.2 spacing matrix measured box HEIGHTS (all matched); margins
  between boxes were the untested dimension, the gap chain probe is the new
  acceptance instrument, and the gate now asserts the utilities' presence in
  the global sheet.



**King's verdict on v0.4.1: "Still highly unfinished, so many issues, lightbox
doesn't even work. Some elements aren't spaced enough." + "And no featured
images on posts."** All four measured against live WP; all real, all fixed.

### Fixed
- **Lightbox**, the theme's `assets/js/lightbox.js` (266 lines, enqueued on
  every singular page since enqueue.php:170) was never ported, and the `.gl-*`
  base CSS slice (style.css:2192-2237) was missing from the extracted
  article.css (only the 767px overrides had survived). Both ported verbatim;
  the `GwillLightbox` i18n object is printed exactly as `wp_localize_script`
  emits it. Proven with real input at 390 dark: click → overlay opens (opacity
  1, rgba(0,0,0,.92), z-index 99999, backdrop blur 8px, counter "1 / 4", the
  figure's caption, focus on .gl-close, body scroll locked); Esc → closes and
  returns focus to the triggering image; ArrowRight → 1/4→2/4 swapping to the
  next gallery image; Enter on the focused image opens it too. Rule-diff
  script: every `.gl-*`/`.art-cover` selector present, matching declarations.
- **Featured images**, the port's articles carried no image data at all. Live
  WP gives every post a category-art cover (verified: showcase and four probed
  live articles all render `.art-cover`). Schema gained
  `image`/`imageAlt`/`imageSrcset`; all 8 articles now map to the same category
  art WP serves; `.art-cover` renders WP's `get_the_post_thumbnail('gwill-hero')`
  markup (single.php:106-120); `inc/card-media.php` ported with BOTH branches, 
  homepage grid 8/8 image cards, 0 emoji fallbacks (previously 8/8 emoji).
- **Author bio height (+19px)**, the port's authored bio was longer than the
  live ACF bio. Byte-matched to the live text ("Web developer and finance
  writer. I build this site and write everything on it. I test every app
  before recommending it. Based in Nigeria."), abio 197→178px.
- **Spacing, measured**, port vs live at 390/768/1280, light+dark: cover,
  disclosure, TOC and share-row heights identical at every width; all
  remaining top-offsets trace to the declared subtitle divergence (live's
  title carries the ", Every Block Styled" suffix and wraps two lines; the
  port splits it into title + subtitle) and to different related-post sets, 
  content flow, not styling.

### Added
- 12 new upload assets (banking/remittance/showcase ×4 sizes each) so every
  cover and card is served locally; no hotlinking.

**King's verdict on v0.4.0: *"Terrible spacing in so many places. Table is not
styled properly, so many elements were not ported and styled properly."* He was
right; measuring against his four screenshots found four real defects, and his
standing order, port the WordPress `gutenberg-elements-showcase` post so every
block style is exercised, is what exposed them.

1. **Tables rendered completely unstyled.** Markdown emits a bare `<table>`;
   Gutenberg (and this theme's `style.css:896-924`) always wraps tables in
   `<figure class="wp-block-table">`, which owns the border, radius, `thead`
   tint, cell padding and the thin gold scrollbar. Measured before the fix:
   `thPad 0px, tdPad 0px, border-collapse: separate`. New rehype plugin
   `scripts/rehype-wp-table.mjs` inserts exactly WordPress' wrapper
   (`[rehypeSlug, rehypeWpTable]`). After: table geometry identical to the
   live WordPress showcase at 390/768/1280, light *and* dark.
2. **`assets/css/embeds.css` was never ported**, a stylesheet outside
   `style.css` that `enqueue.php:471` loads on every singular page. Without it
   the click-to-play facade sat in normal flow: YouTube/Vimeo facades measured
   42px too tall at every width, Spotify collapsed to 42px instead of its
   152px box. The JS was already ported; only the CSS was missing. Now imported
   by `[slug].astro`; facades measure identical to WordPress.
3. **Desktop cascade order wrong at ≥1024px.** The theme places its
   `min-width: 1024px` block *before* the base `.art-body` rules, so on the
   live site the base shorthand WINS for lists and blockquotes
   (measured at 1280: `ul/ol margin 0 0 16px 20px`, `blockquote 18px`). The
   port had the media block after the bases, shipping `18px 0 22px` /
   `30px 0`, four margins WordPress never serves. The block now sits in the
   theme's source position, and source order itself is a gate assertion.
4. **The showcase page had no TOC on the port.** Astro's markdown `headings`
   cannot see headings inside raw HTML blocks; WordPress builds the TOC from
   the RENDERED content (`inc/table-of-contents.php` DOMXPath `//h2 | //h3`).
   `[slug].astro` now falls back to the theme's own pass over the raw body, 
   11 rows render, matching WordPress' row heights.

Plus: the showcase post itself is ported as content, all 40 top-level blocks
byte-captured from the live page (headings, lists, quote, pullquote, table,
code, preformatted, verse, image, gallery, three embed facades, cover, columns,
media+text, buttons, details, search, categories, archives, social links,
latest comments), with its 16 image assets downloaded locally under
`wp-content/uploads/` so no page hotlinks the WordPress origin. Block-for-block
geometry diff vs the live post: **42/42 blocks, zero differing fields at
390/768/1280**. And the byline now mirrors `get_the_author()`'s display name, 
**"G-will Chijioke"**, as the live site renders it, not the site title's
"Gwill Chijioke" (measured in both sites' meta pills and author boxes).

Gate: `check-article-fidelity.mjs` 79 → **106 assertions** (table wrapper,
embeds stylesheet, media source order, showcase block inventory). All 5 gates
green. King's meta-row screenshot (wrapped read-time + orphan separator dot at
a very narrow viewport) was measured on WordPress too: at 320px both sites wrap
h=64 with the dot orphaned, theme behaviour, faithfully ported; a joint
theme-level fix is offered separately rather than diverging the port alone.

## [0.4.0], 2026-09-23

**The article page is now a port of `single.php`, not a page in the theme's
general idiom.** King's correction, *"you only focused on the subtitles, why
didn't you port the rest of the blogpost template"*, was right: the previous
article page shared almost no class vocabulary with WordPress, so nothing on it
could be checked against the original.

The class names are now WordPress's, which means the theme's own stylesheet
applies to the markup unchanged:

- **Markup**, `.art-hd` header (`.bc` breadcrumb → `.badge` → `h1.art-t` →
  subtitle → `.art-meta`), `.prog > .prog-f` progress, `.con` container,
  `.sb-layout` two-column grid, `.art-reading-surface` → `.art-surface-pad`,
  the mobile `.toc-dropdown.toc-mobile` with its `.toc-summary`/`.toc-caret`/
  `.toc-list`/`.toc-sub`, `.discl.mb24`, `.art-body`, `.share-row` with all four
  controls, `.abio.mt20`, the `.mt40`/`.shd`/`h2.stitle`/`.g2` related block,
  `.m-nl-wrap`, and `aside.article-sidebar[position:sticky;top:72px]` with its
  three `.sw` cards.
- **Copy** byte-exact, punctuation included: the affiliate sentence with its
  period inside `<strong>`, `In this article` (lower-case) in the mobile summary
  against `In This Article` in the sidebar, `Weekly digest.` in both newsletter
  blocks, the ⚠ at U+26A0, `Read →`, `{N} min read`.
- **Removed**: the invented `.art-h`, `.disc-box`, `.author-bio`, `.art-main`,
  `.art-side`, `.legal-toc` article sidebar, `.art-hero`, the `.progress`
  bar, and the *"Comments, read-only in v1"* staging notice, the kind of
  visible placeholder the porting rules forbid.
- **New components**: `NewsletterForm.astro` (the theme's partial, with the id
  passed in the way `wp_unique_id()` varies it) and `AuthorSocials.astro`, a
  **generated** file whose seven inline SVG icons are lifted verbatim from
  `inc/author.php` rather than hand-copied.
- **New files**: `src/styles/article.css` (the article slice of the theme's
  stylesheet, verbatim, with `style.css` line provenance) and
  `src/scripts/article.js` (progress, TOC scroll-spy, mobile dropdown, copy
  button, comment-ad cloning, ported from the theme's `main.js`).
- **Heading ids are server-rendered now.** WordPress injects them on
  `the_content` at priority 9; `rehype-slug` does the same at build time, so the
  TOC anchors exist in the served HTML and the old client-side id-patching hack
  is gone.
- **No `.art-cover`**, WordPress emits it only with a featured image, so with
  no featured image the correct behaviour is to omit it. **No ad slots** and
  **no `.comments-area`**: WordPress emits nothing for the former when no ad
  code is configured, and the latter needs a comment backend this build does not
  have (a posting form that cannot post would be a fake control).

**Three real divergences found by measuring against the live article, all
fixed:**

1. The copy button was 30px tall against WordPress's 27px, because an invented
   `button { font: inherit }` forced `line-height: 1.6` onto every button.
   WordPress leaves the browser default (`normal`) in place. Fixed globally and
   verified: every homepage button now matches WordPress exactly
   (`.btn b-gold b-sm` 32px/17.6, `.gwill-form__submit` 46→48, `.fpush` 40/13),
   at the cost of 3–4px of homepage document height, movement toward
   WordPress, which is why it stands.
2. The port's own `.art-body` prose (`max-width: 72ch`, `margin-top: 12px`, and
   a gold `h2::before` bar WordPress does not draw) leaked into the article page
   from `Layout.astro`. Moved verbatim to `src/styles/prose.css`, imported by
   about and contact only; both pages measure identical afterwards.
3. Two tokens the theme's `.brd` badge needs (`--red-muted`, `--red-border`)
   were never installed; the port had only `--red` and its own literal-rgba
   copy. The theme's values are installed and the duplicate rule removed.

**Evidence**, `docs/port/10-article-template.md`, specs in
`~/work/article-port/`, measurement runs in `~/work/regression/`. Behaviour and
geometry compared against the live WordPress article at 390/768/1280: identical
font sizes, line heights, letter spacing, colours, avatar sizes, disclosure
chrome, share-button chrome, sidebar padding/radius and grid columns. The
dropdown's default state, click state and stored value match. The only
differences are content-driven and listed in the doc (longer title, no
`Updated` fragment on this post, longer bio).

4. The related block showed **3 cards where WordPress showed 2**.
   `relatedTo()` appended other-category posts after the same-category matches,
   so every article always filled three slots. `gwill_get_related_posts()`
   queries the **primary category only**, capped at 3, and `single.php` falls
   back to the **2 most recent** posts only when that returns nothing. Fixed and
   verified across all seven articles: each now renders
   `min(same-category, 3)`, or 2 when its category has no siblings, which is
   why the live WordPress article shows 2.

Gate: `check-article-fidelity.mjs` grew from 22 assertions describing the stub
to **80 describing WordPress's contract**; all 5 gates green.

## [0.3.4], 2026-09-23

**Base layer completed, and proven layout-neutral**, the last unported rules from
the theme's `RESET / BASE` section (`style.css:170-199`). The header, footer and
homepage ports each measured their own surface in isolation and deliberately left
this layer out; parity on the single-post page (in progress) requires the theme's
base underneath it, so it lands first.

Installed verbatim in `src/styles/base.css`, from `style.css:184, 185, 189`:

- `img, picture, video, canvas, svg, iframe, input, textarea, select, table { max-width: 100% }`
 , the port capped only `img`, so an oversized embed, video or data table could
  overflow a phone column. The theme never lets that happen.
- `img { height: auto; display: block }`, removes the inline baseline gap the
  theme does not have under figures and card images.
- `h1, h2, h3, h4 { letter-spacing: -0.02em }`, the theme's global heading
  tracking; any heading carrying its own tracking still wins on specificity.

Already installed by the v0.3.1 pass: `*, *::before, *::after { box-sizing:
border-box; margin: 0; padding: 0 }`, `a { text-decoration: none; color: inherit }`,
`button` / `input, select, textarea { font-family: var(--font) }`,
`.skip-link` / `.screen-reader-text`, and `html { scroll-behavior: smooth;
scroll-padding-top: … }`. **M-BASE-LAYER is closed.**

**Evidence that it moved nothing**, the same commit was built twice (CSS at `HEAD`,
then CSS with the three rules), the two trees served on separate local origins, and
measured over 15 page/width combinations (home, `/articles/`, a real article, about,
affiliate disclosure × 390/768/1280):

- the served byte diff is exactly **+143 bytes**, the three rules and nothing else
- the layout diff is **0 fields across all 15 combinations**: document height,
  horizontal overflow, section offsets, heading tracking and underlined-link count
  all identical
- `/ @768` reads 4209px on the new build, matching the live v0.3.3 baseline, which
  is what shows the agreement is real rather than a coincidence of two stale runs
- the port renders **no `<img>` elements** on those five pages today, so
  `display: block` is a no-op until the article port brings embedded media in

One outlier is recorded rather than smoothed over: the first old-build pass read
`/ @768` at 4159px against 4209px for the new build. Four repeat runs of that
combination on *both* builds read 4209 every time, a flaky render in the first
pass, not a layout shift.

Gates: 5/5 green (header 31, footer 18, homepage 123, article 22, vectors 95);
build 53 pages.

## [0.3.3], 2026-09-23

**Article subtitles, designed into the theme's idiom**, King's order ahead of
the blog import: *"I want to add subtitles after the title, if you can design it
to match."*

WordPress has no post subtitle (`single.php` goes breadcrumb → badge → `h1.art-t`
→ `.art-meta`), so this is a net-new element rather than a port. It is built
**only from values the theme already uses**: supporting copy in the theme is
`font-weight: 300` in a dimmed colour, and its accent idiom for a passage that
stands apart is a **3px `--gold` left rule**, the treatment `.callout`,
`.art-body blockquote`, `.wp-block-pullquote` and `.tbl-best` all share.
The standfirst therefore takes 17px/300/`--text-mid`, line-height 1.6, a 62ch
measure, and that same gold rule with a 16px inset. No new tokens, no new
colours, no invented ornament.

- **Content model:** optional `subtitle` field in `src/content.config.ts`.
  The article page renders `subtitle` and falls back to `description`, so posts
  without an authored subtitle still show a complete header; `description` keeps
  its own jobs (card excerpt, search result, meta description, JSON-LD).
- **Placement:** `p.art-sub`, directly after `h1.art-h`, before `.feat-meta`.
- **Demonstrated:** the dollar-corridor article now carries an authored
  `subtitle` distinct from its excerpt, proving the field, not just the
  fallback.
- **Declared divergence:** the port now shows a line under titles that WordPress
  does not. Recorded in `docs/port/08-article-subtitle.md` so a later fidelity
  pass cannot "fix" it back out.
- **New gate:** `scripts/check-article-fidelity.mjs`, the article surface had
  **no contract gate at all** (header/footer/homepage did, article did not).
  22 assertions covering the title stack, the subtitle's placement, field and
  design contract, and the rest of the page. `npm run check` now reports
  **5/5 gates green**.
- Measured at 390/768/1280: 17px · weight 300 · line-height 27.2px · `--text-mid`
  · `border-left: 3px rgb(180,83,9)` · `padding-left: 16px` · `max-width: 632.4px`
  · 16px below the title · 5 lines at 390 → 3 at 768/1280.

## [0.3.2], 2026-09-23

**The theme pill no longer jerks the page when tapped.** Reported from a phone:
"clicking on any darkmode toggle option jerks the page up."

The pill's JavaScript returned focus with a plain `.focus()`. The pill lives in
a sticky header, and the document carries `scroll-padding-top: calc(--header-h +
20px)` = 76px, so the browser scrolled the page to bring the focused segment
clear of that padding, **measured as a 19px upward jump on every tap** at
390px, and it happens on both paths: focusing the current segment when the menu
opens, and returning focus to the trigger after an option is chosen.

The theme already fought this exact bug and documented it in its own voice
(`assets/js/spotlight-search.js`, v1.0.199: *"plain .focus() scrolls the
sticky-header trigger into its DOCUMENT position, on Android Chrome this drags
the whole page up, browser-verified: 257px jump live"*). The fix is the theme's
fix: `focus({ preventScroll: true })` on all three focus returns in the pill
(open, option chosen, Escape). Arrow-key navigation keeps its plain `.focus()`,
matching the theme.

Verified with real taps against the rebuilt page at 390px: scroll 3000 → **3000**
on open (was 3000 → 2981), Dark applied with focus returned and no movement,
and a repeat at 4200 held at 4200. Focus return still works (WCAG 2.4.3), it
just no longer moves the page.

### Added

- 2 assertions in `scripts/check-header-fidelity.mjs`: every focus return in the
  pill must use `preventScroll`, and no bare `sel.focus()` / `trigger.focus()`
  may reappear.

## [0.3.1], 2026-09-23

**Phone-review fixes: the stray underlines are gone and the newsletter form is
styled.** Three defects reported from a phone screenshot, all three traced to
theme stylesheet sections the earlier scoped extractions could not see, the
homepage port was scoped to the sections the homepage renders, and the theme
styles anchors and form controls elsewhere.

### Fixed

- **Every link was underlined**, 79 of the homepage's 109 links. The theme
  resets anchors in its RESET/BASE section (`style.css:186`:
  `a { text-decoration: none; color: inherit; }`) and that layer had never been
  ported; without it, every link falls back to the browser default. The
  WordPress original measures 3 underlined links (the footer credit link and the
  cookie-consent policy link, both styled deliberately). The port now measures
  **2**, the credit link, twice, exactly as WP styles it. The banner's policy
  link is the third and arrives with the consent banner (footer part 2).
- **The newsletter email field was a browser-default box**, measured at 390px:
  `175×19`, radius 0, `2px` grey border, no padding, 13.33px text, against
  WordPress's `261×46`, radius `10px`, `1px` border, `12px 16px` padding, 16px
  text. The homepage rules only override that field's *colours*; its geometry
  lives in the theme's FORMS section. Now: `300×46`, radius `10px`,
  `1px rgba(245,158,11,0.4)`, `12px 16px`, 16px, WP's geometry, on our
  container width.
- **The newsletter's "Email" label was visible**, WordPress hides it with
  `.screen-reader-text` (base section, `style.css:191-198`); the placeholder
  already carries the meaning. Installed verbatim: the label measures `1×1`
  again.
- **The hidden "Subscribing…" label, the `[data-loading]` swap and the
  honeypot rule moved out of `home.css`** into `forms.css`, where the theme
  keeps them. Those three had been added to `home.css` as an ad-hoc patch, the
  reason they were ever missing is that they were the only part of that section
  anyone had noticed.

### Added

- `src/styles/base.css`, the theme's RESET/BASE rules the port was missing
  (`style.css:172-198`), scoped deliberately: antialiased text, the anchor
  reset, control font inheritance, and the visually-hidden utility. The theme's
  element resets that would re-flow pages already verified and reviewed
  (`* { margin: 0; padding: 0 }`, `img { display: block }`, `max-width: 100%` on
  img/iframe/table, heading letter-spacing) are **not** included; that debt is
  tracked as **M-BASE-LAYER** in `PENDING-WORK.md`.
- `src/styles/forms.css`, the theme's FORMS section verbatim (`style.css:2883-
  2948`): control geometry, label styling, focus ring, autofill guards, the
  brand select chevron, submit base + hover + loading states, status and
  field-error chrome.
- **17 new gate assertions** in `scripts/check-homepage-fidelity.mjs`
  (**123 total**), each pinning one of the moved or added rules in the file that
  now owns it, plus assertions that the anchor reset is present and that no
  underline declaration creeps back into the base layer.

## [0.3.0], 2026-09-22

**The homepage is ported.** `front-page.php` sections 2–8, the hero, the stats
strip, the featured article, the latest grid, the category pills (with their
filter), the ad slots and the newsletter band, now render from Astro with the
theme's own class vocabulary, copy and CSS. The old homepage's invented markup
(`.ledger`, `.card`, `.chip`, fake ad notices, a count-up animation and a
placeholder newsletter) is gone.

### Added

- `src/pages/index.astro`, the homepage in WP's vocabulary: `.hero` /
  `.hero-grain` / `.hero-tag` / `.hero-h .g`+`.w` / `.hero-acts` with the real
  `.bh` and `.bhg` CTAs, `.stat-strip` with four `.si`, `.feat` with
  `.feat-meta`, `.g3` of `.ac` cards, `.cp-strip` pills, an empty `.ad-bg`, and
  `.nl-s` with WP's actual `.gwill-form` newsletter markup.
- `src/components/ArticleCard.astro`, the card anatomy from
  `template-parts/content.php` + `inc/card-media.php`: `.ac`, `.ac-img`, the
  no-thumbnail branch (`.ac-emoji` + the category art class), `.badge` in the
  theme's per-category colour, `h2.ac-t`, `.ac-ex > p`, `.ac-ft` with `.a-dt`
  (`M Y · n min`) and `.a-rd`.
- `src/styles/home.css`, the homepage slice of the theme stylesheet in source
  order: 191 rules, every media context (`print`, `@supports not
  (aspect-ratio)`, touch, `prefers-reduced-motion`, 767/1023/1024+), and the
  custom properties they depend on.
- `scripts/check-homepage-fidelity.mjs`, **106 assertions** covering section
  order, class vocabulary, byte-exact copy, the pill/filter contract and the
  stylesheet values, wired into `npm run check` (now 4/4 green).

### Fixed, every one of these was found by measuring, not by reading

- **The legacy stylesheet out-voted the theme.** `Layout.astro`'s
  `<style is:global>` is emitted *after* the imported CSS, so the homepage's old
  rules beat the ported theme for the same selectors: `.con` was
  `calc(100% - 32px)`, `.g3` had `gap: 24px`, `.feat` was `1fr 1.4fr` and
  `.cp.on` was dark. 50 legacy rules removed; the theme's values now win, 
  the 1280 grid measures `324px 324px 324px` gap 16px and the featured
  `501px 501px`, exactly WP's.
- **`--con-pad` had no responsive values.** WP shrinks it 48 → 28 → 20px;
  the port only carried 48, making every container 16–64px too narrow. Added.
- **Three category badge values were wrong in the port's own data.**
  `investing` → `bgn`, `remittance` → `bsl`, `dollar-accounts` → `bg`; the chip
  tints (`.db-g/.db-gr/.db-p/.db-s`) were missing entirely.
- **The newsletter button rendered both labels**, "Subscribe Subscribing…" in a
  198px button where WP measures 105px. The hide rule lives in the theme's FORMS
  section, outside the homepage scope the extraction covered.
- **The honeypot was visible.** `"Leave this blank"` printed in the form because
  `.gwill-honey`'s off-screen rule (`style.css:2948`) was in that same missed
  block. Now `left: -9999px`, `opacity: 0`, `height: 0`.
- Both missed rules were added to `home.css` as a documented port addition and
  are pinned by assertions.

### Divergences (deliberate, reasoned)

- **No AJAX.** WP swaps the grid through `admin-ajax.php`
  (`action=gwill_filter_posts`); a static build has no endpoint, so the filter
  produces the identical visible result locally, same active pill, same
  `aria-pressed`, same empty-state copy, no network call, no spinner. WP's own
  two bugs in that path (`cache['']` always refetching, and the empty category
  dropping the `.g3` wrapper) are not reproduced.
- **The newsletter form does not fake a subscription.** It stays pixel-identical
  to WP's, validates the address the same way, and on submit says the list is
  not open yet instead of redirecting to `/newsletter-thanks/`.
- **Ad slots render empty, as they do live.** `gwill_ads_enabled` is true but
  every ad code is empty, so WP emits wrappers and zero `.ad-slot` nodes and
  reserves 0px. The port matches that exactly, with no placeholder text.
- **Cards carry this repo's own articles** (7 with a category chip, vs WP's 9).
  The grid, the featured pick (`FEATURED_SLUG`, the theme-mod article) and every
  class come from WP; the content is the port's.

## [0.2.0], 2026-09-22

**The footer is ported.** `footer.php` sections 2–5, the desktop grid, the follow
CTAs, the social nav, the bottom bar, and the phone-only `.mfooter`, now render
from Astro, with the same visibility switch the header uses (`.footer` hidden at
≤767px, `.mfooter` hidden at ≥768px).

### Added

- `src/components/Footer.astro`, desktop and phone footers extracted against
  theme 1.13.39: the brand block and blurb, the four link columns of
  `inc/footer-links.php`, the network column, the four socials, the bell /
  Google News / install CTAs (including the iOS "Add to Home Screen" guide), the
  legal + credit bottom bar and the `#top` back-to-top link. Every icon is the
  theme's own SVG, copied verbatim.
- `src/styles/footer.css`, 94 lines, 65 rules: the footer's slice of stylesheet
  section 19 plus every media query and touch rule that touches those classes,
  declarations and breakpoints intact, and the custom properties it depends on.
- `scripts/check-footer-fidelity.mjs`, **64 assertions** against the WP source:
  markup structure and copy, class-by-class CSS values, the responsive contract,
  the icon-escape guard and the print rules. Wired into `npm run check`
  (now 3/3 green).

### Fixed, both found by measuring, not by looking

- **Four footer icons were rendered as literal text.** `{ICON.bell}`, and the
  install, iOS and Google News glyphs, in both footers, were interpolated
  without `set:html`, so Astro escaped them and the buttons printed
  `&lt;svg …&gt;` on the page. The bell measured 320×178 instead of 234×40. All
  ten icon interpolations now use `<Fragment set:html={…} />`, and the gate fails
  if a bare `>{ICON.x}` ever comes back.
- **A tablet rule was missing.** WP section 49's `@media (max-width: 1023px)
  { .footer { padding: 36px var(--con-pad) 20px } }` was not ported, 12px of
  extra height at 768px. A rule-by-rule diff of every footer selector against
  `style.css` is what caught it; it located nothing else in scope.
- **The bell no longer pretends to subscribe.** There is no push service behind a
  static build, so tapping it appends the theme's own inline-note style
  explaining that push needs a backend. `PUSH_ENDPOINT` is the single switch.
- Touch rule ported: `@media (hover: none) { .fsoc .soci:hover … }` (WP §54), so a
  tap on a social button no longer leaves the hover style stuck on a phone.

### Verified, measured against the live WordPress footer

| Viewport | `.ftop` grid template | `.fpush` | `.fgooglenews` | `.soci` | `.fbot` | overflow |
| --- | --- | --- | --- | --- | --- | --- |
| 1280px | `435.188px 217.609px 217.594px 217.609px`, identical | 234×40 | 203×40 | 34×34 | 1184×37 | 0 |
| 768px | `340px 340px`, identical | 234×40 | 203×40 | 34×34 | 712×65 | 0 |
| 390px | 2×2 `165px 165px`, `.mfgrid` 350×290, identical | 234×40 | 203×40 | 34×34 |, | 0 |

Footer height: **461px at 1280** and **667px at 768**, exactly WP's own CSS
arithmetic (48 + 312 + 40 + 37 + 24, and 36 + 506 + 40 + 65 + 20). Two explained
deltas versus the live site:

- the live site's docked ad bar zeroes the footer's bottom padding
  (`body.ad-sticky-bottom`), so it measures 20–24px shorter; the port has no ad
  bar and keeps WP's designed padding;
- on a phone the port's install CTA is genuinely visible (Chrome fires
  `beforeinstallprompt`, the build is installable), which adds one 40px row plus
  the 10px gap. WP's headless render never qualified for it.

Screenshots: `docs/evidence/footer-port-{390,768,1280}.png`. Full record:
`docs/port/05-port-verification.md`.

### Not ported (deliberate)

Footer sections 6 (consent banner) and 7 (sticky ad bar), the bell's push panel,
the `.fs-lg` font-scale variants and the `no-flex-gap` Safari-14 fallbacks, all
need a service a static build lacks, or are inert without the JS class the WP
theme adds. Tracked in `PENDING-WORK.md`.

## [0.1.3], 2026-09-22

### Fixed

- **On phones the popover came up icon-only, no words.** The
  `@media (max-width: 480px)` rule that hides the *trigger's* text was written as
  `.tp .tp-tx`, which also matched the three option rows inside the popover. On a
  handset the dropdown therefore showed three unlabelled icons. The rule is now
  scoped to `.tp-btn .tp-tx`: the trigger stays compact (icon + caret) while
  **System / Light / Dark stay readable inside the popover**. Reported after
  checking on a phone.
- Gate: new assertion pins the text-hide to the trigger, so `.tp .tp-tx` cannot
  come back.

### Verified

- 360 / 390 / 480px: all three option labels `SHOWN`; trigger label hidden as
  designed; popover 134px wide, fully inside the viewport; horizontal overflow 0.
- Screenshot: `docs/evidence/theme-menu-390-labels-fixed.png`.

## [0.1.2], 2026-09-22

Theme control rebuilt as a single button. Requested change: one button, default
**System**, click to open, without losing any dark-mode feature or adding weight
to the page.

### Changed

- **One button instead of a three-segment pill.** The header used to render
  Dark · System · Light side by side in both headers. It is now a single compact
  pill showing the *current* choice (monitor / sun / moon icon + label) which
  opens a small popover containing the three options, System first.
- **Default is System**, unchanged: no stored key means "follow the device", and
  the trigger shows the monitor icon and the word *System* out of the box.
- **Same engine, same storage.** Still `gwill-finance-theme-v3`; still the inline
  pre-paint restore in `<head>` (so no flash of the wrong theme); System still
  tracks the OS live through the existing `prefers-color-scheme` listener, and a
  pinned Light/Dark still ignores the OS. No feature was dropped.
- **Keyboard support extended, not reduced.** With the menu closed the arrow keys
  still cycle the theme (legacy behaviour); with it open they move the focus ring
  and never change the theme. Escape and outside-click close it; the choice
  returns focus to the trigger.
- Active row now uses the brand amber (`--gold-b`, the accent used by the
  headline and stat numbers) in both themes, instead of the light-mode burnt
  orange, and the popover is sized to its trigger (`min-width: 100%`) so the two
  are flush; the panel radius is 12px so the 6px rows nest concentrically.

### Added

- Two gate assertions: exactly one theme trigger per header with the menu closed
  by default, and the popover styled + `hidden` until opened.
- `docs/evidence/theme-menu-{light-1280,dark-1280,dark-390}.png`.

### Verified (Chrome for Testing 153, CDP)

- One button per header; `aria-expanded="false"`, `aria-haspopup="true"`, menu
  `hidden` at first paint; label `System`; theme follows the OS (light here).
- Click → opens: `data-open="true"`, `display:flex`, `z-index:60`, focus lands on
  the current option, popover fully inside the viewport.
- Pick Dark → `data-theme="dark"`, storage `dark`, label/aria/label icon update,
  both headers' pressed state sync, menu closes, body background flips to ink.
- Reload → still dark, label `Dark`, menus closed (persistence intact).
- Pick System → storage key **removed**, theme matches the OS.
- **Forced-dark OS preference, no stored key** → page painted dark
  (`prefers-color-scheme: dark`, `data-theme="dark"`, no storage key): the System
  default genuinely follows the device.
- Escape closes; outside-click closes; 390px mobile variant opens 134px wide,
  fully inside the viewport, zero horizontal overflow, icon-only trigger with the
  label hidden as designed.
- Geometry: trigger and popover both 118px wide, identical left/right edges
  (922 → 1040) at 1280px.

### Cost

- Inline markup + CSS + ~45 lines of vanilla JS. **No new network request, no
  library, no build change**, the control is parsed with the document it already
  lived in.
- Measured transfer delta on the served page: 86,061 → 92,492 bytes raw and
  **19,288 → 20,413 bytes gzipped (+1.1 KB over the wire)**; resource requests
  unchanged at 5.

## [0.1.1], 2026-09-22

Header-fidelity release. Closes the responsive header defects found once a real
browser was available on this box, and fixes two gates that were certifying
nothing.

### Fixed

- **Duplicate headers on mobile.** The WP theme shows the desktop header (`.sh`)
  *or* the mobile header (`.mh`) per breakpoint, never both. The first port pass
  carried no visibility switch, so both rendered stacked on phones. Ported WP
  sections 50/51 into `src/styles/header.css`: `≤767px` hides `.sh`, shows `.mh`;
  `≥768px` hides `.mh` and the drawer.
- **Phantom horizontal overflow on tablet (288px).** At 768–1023px the desktop
  header row (`.snav`, 882px of links + theme pill + search + newsletter CTA)
  overflows the viewport. WordPress clips this on `body`; the port clipped only
  `html`, so the document advertised 288px of overflow that production does not
  show. Added `overflow-x: hidden; overflow-x: clip; overflow-wrap: break-word`
  to the `body` rule in `src/layouts/Layout.astro`, matching WP line-for-line.
  Verified against the live WP site: identical header geometry, and overflow now
  reports 0 at 390 / 768 / 1280, same as production.
- **Tablet ticker ran at desktop height.** WP section 49 sets the ticker to 30px
  (with 16px item padding) on tablet; the port left it at the 36px desktop value.
  Ported into a new `@media (max-width: 1023px)` block in `header.css`.
- **`npm run check` died with `MODULE_NOT_FOUND`.** `package.json` pointed at
  `scripts/check.mjs`, which did not exist in the tree, so the documented gate
  ran nothing, on every release. Added `scripts/check.mjs` as an umbrella that
  runs each gate and propagates failure.
- **fx-history vectors failed a little more each day.** The PHP oracle windows on
  `strtotime('-N days')` (a live clock at generation), while the TS gate called
  `fxHistoryRange()` with the default `Date.now()`. The gate therefore compared a
  moving window against a frozen count and drifted daily (observed 16/76 against
  the oracle's 20/80, 4 days behind). The engine already accepts a clock
  argument; the gate now pins `HIST_ORACLE_MS` to the oracle's generation instant.

### Added

- Two header-fidelity assertions covering the fixes above (body-level clip; the
  tablet ticker rhythm), so the gate cannot regress silently.
- `README.md` and this changelog.
- `docs/HEADER-FIDELITY-INDEPENDENT-REVIEW.md`, verification record with exact
  commands and results.
- `docs/evidence/`, rendered screenshots at 390 / 768 / 1280.
- `scripts/.vectors-bundle.cjs` is now gitignored; it is a generated artifact of
  `vectors-check.mjs`, not source.

### Verified

- `npm run check` → `check: PASS, 2/2 gates green` (header contract PASS;
  vectors `pass=95 fail=0`).
- `npm run build` → 53 pages, exit 0.
- Rendered matrix in Chrome for Testing 153 via `agent-browser` (CDP), cache-busted:
  | viewport | `.sh` | `.mh` | ticker | `--con-pad` / `--header-h` | overflow |
  | --- | --- | --- | --- | --- | --- |
  | 390×844 | hidden | flex | 28px | 28px / 56px | 0 |
  | 768×1024 | flex | hidden | 30px | 28px / 56px | 0 |
  | 1280×800 | flex | hidden | 36px | 48px / 64px | 0 |

  No duplicate headers at any width.

- **Live staging** (`pages-dist` `88b28d6`, GitHub Pages reported `built` for that
  exact commit): served bytes carry all three CSS fixes, and the same matrix re-run
  against https://godschi10.github.io/finance-astro/ returned identical numbers, 
  overflow 0 at 390/768/1280, ticker 28/30/36px, no duplicate headers. Evidence
  shots: `docs/evidence/live-header-*.png`.

### Known gaps (not in this release)

- WP's `@media (max-width: 1023px)` block also carries non-header tablet rules
  (`.footer` padding, `.nl-s` row layout, `.hero`, `.hero-h`, `.feat`,
  `.stat-strip`, `.si` borders, `.art-surface-pad`). Only the header-related lines
  were ported here; the rest is a separate tablet-parity workstream.
- On tablet the WP theme clips the desktop header's right side (search + theme
  pill edge + newsletter CTA) at 768px. The port now reproduces this exactly,
  because parity is the target, noted so it is not mistaken for a port bug.
- `scripts/php-harness/vectors.php` hardcodes the old box's theme path and so
  cannot regenerate the oracle here without editing `$INC`.

## [0.1.0], 2026-09-21

Initial port: 53 pages green, chrome, homepage, legal, 17 calculators, articles,
search, about/apps/contact, WP-parity header (`sh`/`mh`/`mno`/`gs`/`tp`).
