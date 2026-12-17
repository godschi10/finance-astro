// Savings-goal teaching contract, `npm run check` member.
//
// Why this gate exists: A10 found the article paragraph naming a ₦2,000,000
// goal while the worked example is ₦5,000,000, and no on-edit delta line. Both
// are source-level behaviours that can silently regress. This gate pins:
//   - the article example and the seed target to the same number;
//   - the last-change line and its invalid/Clear/Reset hide hooks exist;
//   - partial ownership wording exists;
//   - the first-use preview trust pill exists.
// It reads the page source, no browser and no network.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const src = readFileSync(join(root, "src/pages/money-tools/savings-goal-calculator.astro"), "utf8");
const sf = readFileSync(join(root, "src/scripts/smart-fields.js"), "utf8");
const shell = readFileSync(join(root, "src/components/ToolShell.astro"), "utf8");
const header = readFileSync(join(root, "src/styles/header.css"), "utf8");
const layout = readFileSync(join(root, "src/layouts/Layout.astro"), "utf8");
const checks = [];
const check = (name, ok, detail = "") => checks.push([name, !!ok, detail]);

check("seed target is 5,000,000", src.includes('id="sg-target"') && src.includes("n(5000000)"));
check("article example names the seed target", src.includes("In our worked example, a ₦5,000,000 goal"));
check("article no longer names ₦2,000,000 as the example", !src.includes("Your ₦2,000,000 goal"));
check("last-change line exists", src.includes('id="sg-last-change"'));
check("last-change hides on Clear/Reset", src.includes('[data-sf-clear],[data-sf-reset]'));
check("last-change hides on invalid outcome", src.includes("ratePct > 100"));
check("last-change uses rounded displayed values", src.includes("Math.round(curr.value)"));
check("partial ownership wording exists", src.includes("Partly yours:") && src.includes("still our worked example"));
check("preview trust pill exists", src.includes('id="sg-preview-trust"'));
check("progress comparison row exists", src.includes('id="sg-progress-row"') && src.includes("Progress to goal"));
check("progress withholds on failure paths", src.includes('t("sg-progress-row").hidden = true'));
check("progress shows percent and amount left", src.includes("left") && src.includes("pctTxt"));
check("copy ownership reads trust pills", sf.includes("badgeExample") && sf.includes("Our worked example, not your figures"));
check("share bar hides without a figure", sf.includes("bar.hidden = !hasFigure") && sf.includes("copy.disabled = !hasFigure"));
check("share URL carries four inputs", src.includes("data-share-url") && src.includes("q.set(\"target\"") && src.includes("q.set(\"rate\""));
check("share params applied after register", src.includes("sfBind(\"savings-goal-calculator\", gv);\napplyShareParams();\nrender();"));
check("share payload adds input note", src.includes("data-share-note") && src.includes("Target ₦"));
check("out-of-range rate has a recovery action", src.includes("id=\"sg-fix-rate\"") && src.includes("Fix the yearly rate") && src.includes("min-height:44px"));
check("recovery action focuses the rate", src.includes('addEventListener("click"') && src.includes('rate.focus()') && src.includes("sg-fix-rate"));
check("recovery action hides when valid", src.includes("fixRate.hidden = false") && src.includes("fixRate.hidden = true"));
check("Sample badge is hidden from the accessible name", sf.includes('b.setAttribute("aria-hidden", "true")'));
check("rate and time-mode hints are associated", src.includes('id="sg-rate-hint"') && src.includes('aria-describedby="sg-rate-hint"') && src.includes('id="sg-sav-hint"') && src.includes('aria-describedby="sg-sav-hint"'));
check("table has a caption and scoped headers", src.includes('<caption class="sr-only">Year-by-year path to the goal</caption>') && (src.match(/scope="col"/g) || []).length >= 4);
check("last-change line is a status region", src.includes('id="sg-last-change" role="status"'));
check("preview and receipt are named groups", src.includes('role="group" aria-label="Current answer preview"') && src.includes('role="group" aria-labelledby="sg-lbl"'));
check("light preview uses accessible gold", /\.sg-preview-fig\{[^}]*color:var\(--gold\)/.test(src));
check("receipt dim uses the dark-surface token", src.includes(".receipt-dim{color:var(--dark-dim)"));
check("input focus ring uses accessible gold", shell.includes(".field input:focus,.field select:focus{outline:2px solid var(--gold)"));
check("always-dark drawer uses bright gold", header.includes(".mno .mlogo .n{color:var(--gold-b)}") && header.includes("color: var(--gold-b);"));
check("pre-hydration input is marked before boot", layout.includes("sfTouched") && layout.includes("addEventListener(\"input\""));
check("touched fields survive normalize and restore", sf.includes("n.dataset.sfTouched") && sf.includes("el(id)?.dataset.sfTouched") && sf.includes("i.dataset.sfTouched"));
check("JS-off notice exists", src.includes("<noscript>") && src.includes("changing the fields needs JavaScript"));
check("preview rate is never called a quote", !src.includes("quoted annual rate") && src.includes("assumed yearly rate") && src.includes("rateIsSample"));
check("delta baseline is captured on focus", src.includes('g(id).addEventListener("focus"') && !src.includes("sgLast = curr"));
check("progress hides without a figure", src.includes("progressRow.hidden = !hasFigure"));
check("effective yield carries its own trust pill", src.includes('id="sg-eff-trust"') && src.includes('filter((pill) => pill.id !== "sg-eff-trust" && pill.id !== "sg-progress-trust")'));
check("progress carries an ownership pill", src.includes('id="sg-progress-trust"') && src.includes('progressPill.hidden = !receiptHasFigure'));
check("receipt figures keep badges on zero months", src.includes("receiptHasFigure") && src.includes("#sg-receipt .receipt-fig, #sg-receipt .receipt-row b"));
check("main figure does not inject a stray badge", src.includes('sfFig(t("sg-fig"), ALL, r.goal_reached ? "₦0: goal reached" : nn(r.monthly), false)') && src.includes('sfFig(t("sg-sub"), ALL, r.goal_reached ? "Nothing left to save into this goal." : `Over ${mo} months · monthly compounding`, false)'));
check("exact 100-year cap is disclosed", src.includes("const moCapped = moRaw >= 1200;") && src.includes("This plan is capped at 100 years"));
check("sub-naira monthly is withheld", src.includes("monthlyShown < 1") && src.includes("Monthly below ₦1") && src.includes('tb.innerHTML = ""'));
check("no-income hides effective yield", src.includes('t("sg-effnote").textContent = "No yearly return until a plan has a target."'));
check("monthly-equivalent scope is above fields", src.includes("weekly or irregular savers should enter a monthly equivalent"));
check("rate unit instruction is visible", src.includes("15 means 15%, not 0.15") && src.includes('id="sg-rate-unit"'));
check("months unit instruction is visible", src.includes("Enter months, not years") && src.includes('id="sg-mo-unit"'));
check("soft unit rails are wired", src.includes("function syncUnitRails") && src.includes("Check the rate:") && src.includes("Check the unit:") && src.includes("enter ${months * 12} months"));
check("low-literacy labels are in place", src.includes("Saved so far ₦") && src.includes("Yearly interest rate %") && src.includes("Yearly return after monthly interest"));
check("dark remember toggle has a visible boundary", shell.includes('[data-theme="dark"] .tgl-track{background:var(--surface-3);border-color:#8a7c63}'));
check("back clears stale Sample markers before repaint", sf.includes("function clearStaleSeedBadges") && sf.includes("clearStaleSeedBadges();\n    groupDisplayValues();\n    repaintAfterHistory();") && sf.includes('if (String(i.value) !== String(defaultOf(i))) mark(f, "", "", "");'));
check("cross-tool CTAs are real links", src.includes("ctaTitle=\"Keep planning\"") && src.includes("money-tools/inflation-savings-calculator/") && src.includes("money-tools/naira-value-calculator/") && src.includes("do not carry this goal"));
check("restored raw money is grouped", sf.includes("function groupDisplayValues") && sf.includes("groupDisplayValues(); // A27-L1") && sf.includes("groupDisplayValues();\n    repaintAfterHistory();"));
check("bare trailing dot is completed before grouping", sf.includes("if (frac === '.') frac = '.0';"));
check("rate hint is action-first and short", src.includes("Enter the yearly rate your bank shows") && src.includes("15 means 15%, not 0.15"));
check("FAQ count is seven", (src.match(/\{ q: "/g) || []).length === 7);
check("FAQ covers target and saved", src.includes("What is the difference between Target and Saved so far?") && src.includes("swapping the two gives a believable but wrong plan"));
check("FAQ covers the two modes", src.includes("What is the difference between Monthly needed and Time to goal?") && src.includes("Time to goal works the other way"));
check("FAQ covers rate and month units", src.includes("Enter 15 for 15%, not 0.15") && src.includes("2 years is 24 months"));
check("FAQ explains ownership words", src.includes("What do Example, Partly yours and assumed mean?") && src.includes("Assumed on the rate line"));
check("FAQ jump points at a real section", src.includes('href="#fx-faq-h"') && shell.includes('id="fx-faq-h"'));
check("rate quick-picks are marked shortcuts", src.includes('smartFields.markShortcut("sg-rate"') && sf.includes("function markShortcut") && sf.includes("data-shortcut"));
check("shortcuts are never saved as visitor memory", sf.includes('w.hasAttribute("data-sd") || w.hasAttribute("data-shortcut")'));
check("Clear examples clears shortcuts", sf.includes('$$(".field[data-sd], .field[data-shortcut]")'));
check("Clear rule names Samples and Shortcuts", src.includes("Clear examples</strong> removes only our Sample and Shortcut values"));
check("quick-pick delta names its source", src.includes('" Rate quick pick."'));
check("blank time share is not zero", src.includes('if (!savRaw || sav === "")') && src.includes('if (digits === "") return "";'));
check("print hides dead controls and web-only copy", shell.includes(".tp,.sf-mem,.sg-jump,.sg-legend,.sg-preview-link,.nojs-note{display:none!important}") && shell.includes("[data-print-hide],.sf-share,[data-sf-copy]") && shell.includes(".skip,.sg-rate-check{display:none!important}") && shell.includes('data-print-hide><span class="stitle">'));
check("junk target gets the not-a-number sentence", src.includes('reads "${targetRaw}": not a number') && src.includes('const junk = targetRaw !== "" && pmBlank(targetRaw)'));
check("negative target leads its own sentence", src.includes('"Enter a target greater than ₦0. " + negTarget'));
check("cleared-field clause only for empty fields", src.includes(': "Enter a target greater than ₦0: a cleared field is not a reached goal."'));
check("withheld states never print a default-field schedule", src.includes("if (missing.length) {") && src.includes('Waiting on: ${missing.join(", ")}.') && src.includes('t("sg-dep-lbl").textContent = "";'));
check("blank rate asks for a rate, not 0%", src.includes('rateRaw === ""') && src.includes("Enter a yearly rate to see what one year actually pays"));
check("cleared form is a waiting state, not a scold", src.includes("warn.hidden = allEmpty;"));
check("first-use guide is a live region listing missing fields", src.includes('id="sg-guide"') && src.includes('role="status" aria-live="polite"') && src.includes("Still needed:"));
check("mode toggle exposes pressed state and a group label", src.includes('role="group" aria-label="Planning mode"') && src.includes('data-sg-mode="target" aria-pressed="true"') && src.includes('data-sg-mode="time" aria-pressed="false"'));
check("rate chips meet the 44px touch target", src.includes('.fx-chips[aria-label="Annual rate quick picks"] .fx-chip{') && src.includes('min-width:44px;min-height:44px'));
check("FAQ schema answers run through the plain-text sanitizer", shell.includes("faqText") && shell.includes("acceptedAnswer"));

let bad = 0;
for (const [name, ok, detail] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " ; " + detail : ""}`);
  if (!ok) bad++;
}
if (bad) {
  console.error(`savings-teaching: FAIL ${bad}/${checks.length}`);
  process.exit(1);
}
console.log(`savings-teaching: PASS ${checks.length}/${checks.length}`);
