/* smart-fields.js ; v0.7.20 smart fields SPINE (design spec §1–§4).
 *
 * Vanilla ES module, ZERO dependencies. Loaded exactly once, from
 * ToolShell.astro, so it is route-scoped to /money-tools/* and inert on every
 * other page. It only ADDS labels, badges and controls: it never rewrites an
 * element ID, never calls a page's render(), and never invents a figure.
 *
 * THREE STATES ; and the state is legible BEFORE you touch a field (§1):
 *   data-sd  SAMPLE     gold pill + dashed gold underline ; a scenario WE invented
 *   data-r   LAST USED  neutral pill, no underline       ; YOUR number, restored, dated
 *   (none)   plain                                          ; YOUR number, this session
 * Gold means "ours" and NEVER means "yours": a restored value of your own must
 * not wear the sample gold, or the mark would lie in the other direction (§2g).
 * Tapping a SAMPLE field selects it; the first input event drops the badge, the
 * dashed rule and the hint in the SAME frame ; no animation, no toast, no
 * confirm step (§3.3) ; and a dismissed seed never returns this session (§3.4).
 *
 * API ; a tool page declares metadata and nothing else:
 *   smartFields.register({
 *     tool:     "slug",                            // localStorage key namespacing
 *     seeds:    ["bg-inc", ...],                   // ids that wear the SAMPLE state
 *     derive:   [{ field, text, use, hideUntil }], // -> .offer pill, fills THAT field only
 *                                                                 (hideUntil = ids; the offer stays
 *                                                                  hidden until one of them is touched)
 *     context:  [{ field, text, src, href }],      // -> .ctx line + its sourced stamp
 *     remember: ["bg-inc", ...],                   // ids persisted per tool
 *   })
 *   smartFields.markEmpty(receipt, isEmpty)        // withhold figures as "; " (§4)
 *   writeInto(inputEl, value)                       // THE ONLY way a tool writes an
 *                                                    // input: fires the page's own input
 *                                                    // event AND marks the id derived, so
 *                                                    // save() never persists it as the
 *                                                    // visitor's own "Last used" (HN-4)
 *
 * RESET (v0.7.22) ; the button owns no markup of its own; the module binds it.
 * Reset means "forget me, give me the worked example back" (§2a): it drops this
 * tool's key, puts every control in the calculator back to the value the SERVER
 * sent (snapshotted in register(), before restore() can touch anything), re-runs
 * the page's own render by dispatching the events that page already listens for,
 * and re-arms SAMPLE / LAST USED / the derive offer. No page reload, because a
 * reload is precisely what handed the visitor their remembered numbers back.
 *
 * Contracts honoured: call register() BEFORE your own first render() (memory is
 * restored first, so the receipt already shows it); call markEmpty() from
 * render(), AFTER you write the figures. Rent and gross never restore silently
 * (§2g exclusion list) and a value the user cleared is never persisted. Storage
 * is read AND written inside try/catch for private mode, copying the only
 * tool-scoped precedent in the repo (exchange-rate-history.astro:43-49).
 *
 * CLEAR MY SAVED NUMBERS (PROC-5) ; one more markup-free control, bound the
 * same way: `<button data-sf-clear-saved>`. Reset clears ONE tool; this sweeps
 * every `gwill-sf-*` key. It exists because a shared-computer visitor's
 * question is "get my salary off this machine", and one tool's Reset cannot
 * answer a question about sixteen calculators. See clearSaved() for the scope
 * it deliberately does and does not claim. (E27-I1 amended: the sweep is
 * storage-only ; it never calls reset(), never touches the visible month.)
 */

/* The §2g exclusion list is a LAW, not a preference: a remembered ₦90,000 annual
   rent silently inflating a rent-relief claim is a WRONG number, and this site's
   whole brand is "we don't fudge numbers". A wrong number is worse than none. */
const NEVER = ["st-rent", "gn-rent", "st-gross"];
const EXPIRES = 30 * 864e5; // §2g ;  past 30 days a LAST USED value is dropped, not offered
/* PREFIX is the only place in the repo that says what a remembered number is
   called, so clearSaved() can enumerate every tool's memory WITHOUT hardcoding
   the prefix a second time. KEY stays the one way a key is ever built. */
const PREFIX = "gwill-sf-";
const KEY = (tool) => PREFIX + tool;
/* ── P2-8/D5 ; THE PERSISTENCE OPT-IN (adopted) ──────────────────────────────
   "Remember my numbers on this device" (ToolShell's .tgl, DEFAULT OFF) now
   gates BOTH storage directions: off = nothing is written and nothing is
   restored across reloads (the numbers live only in the page session);
   on = the existing localStorage behaviour, unchanged.

   THREE DELIBERATE SCOPE DECISIONS:
   1. The consent flag lives OUTSIDE the PREFIX, on purpose. clearSaved()
      sweeps every gwill-sf-* key ; if consent sat there, "Clear my saved
      numbers" would silently flip the visitor's own privacy choice off, and
      a shared-computer visitor who opted IN would come back to find their
      preference reset. Consent is a preference, not a calculator number; 
      the same class as the theme key, and the sweep does not touch that
      either.
   2. Opting OUT does not wipe stored numbers. The adopted decision says
      "existing stored data remains until cleared" ; the sweep button is the
      honest way to remove them. Opt-out only stops reading and writing.
   3. Flipping ON persists the CURRENT fields immediately (save()), so "on"
      means "these numbers are now remembered", not "from your next
      keystroke". */
const CONSENT = "gwill-remember-consent";
function rememberOn() {
  const t = el("sf-remember");
  return !!(t && t.checked);
}
function bindRemember() {
  const t = el("sf-remember");
  if (!t) return;
  try { t.checked = localStorage.getItem(CONSENT) === "1"; } catch {}
  t.addEventListener("change", () => {
    try {
      if (t.checked) localStorage.setItem(CONSENT, "1");
      else localStorage.removeItem(CONSENT);
    } catch {}
    if (t.checked) save();
    syncPlanLink();
  });
}
/* ── A DERIVED VALUE IS NEVER THE VISITOR'S (HN-4) ───────────────────────────
   save() persisted ANY non-empty value in MEM, and restore() hands it back
   wearing data-r "Last used". So a figure the TOOL computed ; the §2(b) offer's
   "Use this" writing budget503020(...).needs into a field ; came back next
   visit stamped as the visitor's own remembered number. A number no human typed
   must never be presented as the user's memory: it is the same wrong-number
   class as the §2g exclusion list, in the opposite direction, and it goes LIVE
   the moment any tool writes an input.

   THE GUARD IS GENERAL, NOT A SPECIAL CASE. Every write the tool makes into a
   field goes through writeInto(), which flags the id as derived for exactly the
   duration of its own synthetic input event. A visitor who then types in that
   field CLEARS the flag in the same listener, so "the current value is the
   tool's" is never confused with "the visitor has taken it over". Anything that
   writes a derived value later must use writeInto(); that is the whole contract.
   Writing the value without it is the bug this replaces. */
const DERIVED = new Set();
let writing = false;
function writeInto(el, value) {
  writing = true;
  try {
    el.value = value;
    /* The page's own rails must recompute, so the event still fires ; it just
       no longer counts as the visitor having typed. */
    el.dispatchEvent(new Event("input", { bubbles: true }));
  } finally { writing = false; }
}
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const el = (id) => document.getElementById(id);
const wrap = (id) => { const i = el(id); return i ? i.closest(".field") : null; };
const dead = new Set(); // §3.4 a dismissed seed never comes back in that session
let TOOL = "", MEM = {}, OFFERS = [];
/* ── RESET STATE (v0.7.22) ───────────────────────────────────────────────────
   SNAP is every control as the SERVER delivered it, taken in register() BEFORE
   restore() ; so it is OUR worked example, never the visitor's remembered number.
   It is the whole calculator, not just the seeds: Reset must also hand back the
   ₦0 relief rows a visitor may have typed into (salary-tax's st-rent, gross-to-net's
   gn-nhf) and the direction selects a page remembers (cc-from, dv-stock). */
let CFG = {}, SNAP = [], resetting = false, storageReady = false, historyRepaint = false;

/* The calculator region. .con is the shell's own content wrapper and the button row
   lives inside it, so the nearest .con above Reset IS the calculator, and it
   excludes the header search and the footer forms. Falls back to the document so a
   button placed outside .con can never leave Reset with nothing to restore. */
function scope() {
  const b = $("[data-sf-reset]");
  return (b && b.closest(".con")) || document;
}

/* Snapshot the delivered state. `checked` for toggles, `value` for everything else;
   a control with no id is left alone ; nothing could address it. */
function defaultOf(n) {
  if (n.type === "checkbox" || n.type === "radio") return n.defaultChecked;
  if (n.tagName === "SELECT") {
    const o = Array.prototype.find.call(n.options, (opt) => opt.defaultSelected);
    return o ? o.value : (n.options[0] ? n.options[0].value : "");
  }
  return n.defaultValue;
}

/* A27 ; browser form restoration can repaint a reloaded/back-forward page with
   values the site never stored, bypassing the "Remember my numbers" consent and
   handing Reset's work back after a reload. The server's value attribute is the
   only honest default; use it before takeSnapshot(), then let restore() apply
   the remembered fields on top. */
function normalizeToDefaults() {
  $$("input,select,textarea", scope()).forEach((n) => {
    if (!n.id || n.id === "sf-remember" || /^(hidden|submit|button|reset|image)$/.test(n.type)) return;
    if (n.dataset.sfTouched) return; // A18: keep real typing, not server default
    if (n.type === "checkbox" || n.type === "radio") {
      if (n.checked !== n.defaultChecked) n.checked = n.defaultChecked;
      return;
    }
    const d = defaultOf(n);
    if (String(n.value) !== String(d)) n.value = d;
  });
}
function takeSnapshot() {
  normalizeToDefaults();
  SNAP = $$("input,select,textarea", scope())
    .filter((n) => n.id && !/^(hidden|submit|button|reset|image)$/.test(n.type))
    .map((n) => ({ el: n, checked: /^(checkbox|radio)$/.test(n.type), value: /^(checkbox|radio)$/.test(n.type) ? n.checked : n.value }));
}

/* ── RESET = "forget me, give me the worked example back" (§2a) ─────────────
   The button used to be `onclick="location.reload()"`, and that is why it read as
   dead: the reload handed the page straight back to restore(), which put the
   visitor's own last-used numbers into the very fields we had just emptied. A reset
   that goes through the memory layer cannot beat the memory layer ; so it must not
   go through it. In order: drop this tool's key, put every control back to what the
   server sent, re-run the page's OWN render so the receipt repaints with the worked
   example, then re-arm the SAMPLE / LAST USED / offer state. */
function reset() {
  resetting = true; // save() stands down for this whole pass, so memory cannot
  try { localStorage.removeItem(KEY(TOOL)); } catch {} // re-persist the seeds we are writing now
  dead.clear(); // a dismissed seed is welcome again ;  Reset is the way back to it
  DERIVED.clear(); // nothing here is the visitor's any more, so nothing is "derived"

  /* Nothing was ever registered here (no calculator called register()), so there is
     no delivered state to go back to. Forget the key and reload: the button still
     ends somewhere honest rather than nowhere. */
  if (!SNAP.length) { resetting = false; location.reload(); return; }

  /* (b) every control back to the delivered value, event-free: the repaint below
     then fires one coherent burst so each page renders from the restored values. */
  const restored = SNAP.filter((s) => {
    if (s.checked) { if (s.el.checked === s.value) return false; s.el.checked = s.value; return true; }
    if (String(s.el.value) === String(s.value)) return false;
    s.el.value = s.value;
    return true;
  });

  /* (d) state, not storage: SAMPLE comes back gold (it is ours again) and LAST USED
     goes away entirely ; nothing here is the visitor's any more. */
  $$(".field[data-r]").forEach((f) => mark(f, "", "", ""));
  (CFG.seeds || []).forEach((id) => mark(wrap(id), "data-sd", "Sample", "Example, ours, not yours. Tap to replace it."));
  $$(".offer").forEach((o) => o.remove());
  OFFERS = [];
  (CFG.derive || []).forEach(offer); // rebuilt, so a previous Clear examples can never leave it held

  /* (c) THE RENDER HOOK ; generic, zero page edits. Every one of these pages binds
     its own render() to `input` on its own fields and to `change` on its selects
     (verified in all 16), so dispatching the two events the page already listens
     for re-runs its own maths on the restored values. The page keeps every figure
     it owns; we only press its own buttons. */
  groupDisplayValues(); // A27-L1: reset must hand back the same grouped display as boot
  restored.forEach((s) => s.el.dispatchEvent(new Event(s.checked || s.el.tagName === "SELECT" ? "change" : "input", { bubbles: true })));
  if (!restored.length) { // Reset with nothing to put back must still repaint
    const f = SNAP.find((s) => !s.checked && s.el.tagName === "INPUT");
    if (f) f.el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  syncClear();
  paint();
  resetting = false;

  /* ── The receipt's own state ──────────────────────────────────────────────
     The withheld state is the SPINE's own vocabulary ; markEmpty() sets
     data-sfe, and ToolShell styles it ; and this page has just re-rendered
     real figures straight over the dashes, so the spine is the right place to
     unpick it. Same for the honest lines Clear examples raised: after Reset the
     page reads exactly as delivered. A figure still showing "; " afterwards means
     the page's render genuinely did not finish, which would be a real bug ; the
     honest blank's voice line now HIDES the render's children instead of
     deleting them (tool-fields.ts, speak()), so nothing it writes into can be
     destroyed by the blank. The key is already gone, so the safety reload that
     guard still allows lands on the server's example, never the visitor's. */
  let unfinished = false;
  $$(".receipt[data-sfe]").forEach((r) => {
    markEmpty(r, false);
    if ($$(".receipt-fig,.receipt-row b,[data-sf-fig]", r).some((n) => n.textContent.trim() === "–")) unfinished = true;
  });
  const card = $("[data-sf-card]"), foot = $("[data-sf-foot]");
  if (card) card.hidden = true;
  if (foot) foot.hidden = true;
  if (unfinished) location.reload();
}

/* ── CLEAR MY SAVED NUMBERS (PROC-5) ──────────────────────────────────────────
 * Reset clears ONE tool. A visitor on a shared computer does not think in tools
 * ; they think "get my salary off this machine" ; and Reset alone cannot answer
 * that, because the numbers they want gone are spread across every calculator
 * they ever opened (one key each). So this sweeps every key THIS MODULE mints.
 *
 * THE VISIBLE FORM IS NOT SWEPT (E27-I1 amended). The visitor's in-flight
 * figures are not "saved numbers"; wiping them behind a button with no warning
 * copy and no undo is precisely the failure mode this control exists to
 * prevent. The sweep drops storage keys and leaves every field untouched;

 * SCOPE IS HONEST AND DELIBERATE: it removes `gwill-sf-*` ; calculator numbers,
 * which is what this button is named for and what the privacy policy promises
 * it does. It does NOT touch the theme choice (`gwill-finance-theme-v3`), the
 * ticker cache, or a saved comment name: those are not calculator numbers, and
 * silently widening a button's stated scope would make it describe something
 * other than what it does. The privacy policy names exactly this scope. */
function clearSaved() {
  let dropped = 0;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf(PREFIX) === 0) keys.push(k);
    }
    keys.forEach((k) => { localStorage.removeItem(k); dropped += 1; });
  } catch {}
  /* E27-I1 ; the button is named "Clear my saved numbers"; the visible
     month is NOT a saved number ; it is what the visitor is holding right
     now. reset() here used to fire the full Reset-to-seed handler, wiping
     everything on the page behind a button with no warning and no undo.
     The visible fields now stay exactly as they are; only the gwill-sf-*
     keys are swept. The announcement rides the button's own aria-live
     label swap in boot(). */
  return dropped;
}

/* The badge. A falsy attr means plain state: both pills AND the dashed rule go. */
function mark(f, attr, text, title) {
  if (!f) return;
  const p = f.querySelector(".sd");
  if (p) p.remove();
  f.removeAttribute("data-sd");
  f.removeAttribute("data-r");
  /* Preserve a shortcut on a bare field clear; Clear examples removes it explicitly.
     A new Sample/Last-used mark still replaces a stale shortcut. */
  if (attr && attr !== "data-shortcut") f.removeAttribute("data-shortcut");
  const l = f.querySelector("label");
  if (!attr || !l) return;
  f.setAttribute(attr, "");
  const b = document.createElement("span");
  b.className = "sd";
  b.textContent = text;
  /* A16: the badge is provenance, not part of the field's accessible name. */
  b.setAttribute("aria-hidden", "true");
  if (title) b.title = title;
  l.appendChild(b);
}

/* Storage. Both directions are wrapped for private mode; a value the user
   cleared is dropped from the record rather than written as "" ; so a cleared
   seed can never come back wearing LAST USED. */
/* E30 ; a site-written shortcut (rate quick-pick, derived offer) is not the
   visitor's number. Mark it with the same visible provenance grammar as a
   Sample, and keep it out of save()/Clear-the-samples ambiguity. */
function markShortcut(id, text = "Shortcut", title = "") {
  mark(wrap(id), "data-shortcut", text, title);
}

function save() {
  /* P2-8/D5: the opt-in is OFF by default ; no write at all while it is off.
     `resetting` stays first: during a reset, silence is the contract. */
  if (!TOOL || resetting || !storageReady || !rememberOn()) return;
  const v = {};
  /* A1-F4 ; an untouched seed is OURS, never memory. save() used to persist
     ANY non-empty remembered id, so typing into one field stored all six
     untouched seeds with it, and the next visit wore them all as LAST USED; 
     the visitor's own numbers indistinguishable from our example. A field that
     still wears its SAMPLE badge has not been touched, so it is skipped: only
     what the visitor actually entered (badge gone, value present, not derived)
     is ever remembered. */
  Object.keys(MEM).forEach((id) => {
    const w = wrap(id); if (w && (w.hasAttribute("data-sd") || w.hasAttribute("data-shortcut"))) return;
    const s = MEM[id].value;
    // A27 ; a default is already what a reload shows. Writing it back makes
    // "Clear my saved numbers" look defeated on the next load for no gain.
    if (w && !w.hasAttribute("data-r") && String(s) === String(defaultOf(MEM[id]))) return;
    if (s !== "" && !DERIVED.has(id)) v[id] = s;
  });
  try {
    if (Object.keys(v).length) localStorage.setItem(KEY(TOOL), JSON.stringify({ t: Date.now(), v }));
    else localStorage.removeItem(KEY(TOOL));
  } catch {}
  syncPlanLink();
}

/* Restore. The badge is MANDATORY on every restore ; that is what keeps a
   remembered number from reading as data we invented. Expired past EXPIRES, so
   stale rent/gross cannot linger even where they are allowed at all. */
function restore() {
  /* P2-8/D5: OFF means session-only ; nothing is handed back across a
     reload. The stored record (if any) is left in place, unread until the
     visitor opts in or clears it. */
  if (!rememberOn()) return;
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY(TOOL)) || "null"); } catch {}
  if (!s || !s.t) return;
  /* F7 ; expired state is indistinguishable from never-stored: drop the dead
     key instead of leaving it to sit until the visitor's next keystroke
     happens to overwrite it. */
  if (Date.now() - s.t > EXPIRES) { try { localStorage.removeItem(KEY(TOOL)); } catch {} return; }
  const d = Math.floor((Date.now() - s.t) / 864e5);
  const when = d <= 0 ? "today" : d === 1 ? "yesterday" : d + " days ago";
  /* B4-F1 ; a valid-t envelope with v:null (or v absent/non-object) passed the
     guard above and threw on s.v[id], aborting register() so sfBind + the first
     render() never ran. Read through the honest object or an empty one. */
  const vv = (s.v && typeof s.v === "object") ? s.v : {};
  Object.keys(MEM).forEach((id) => {
    if (!vv[id]) return;
    if (el(id)?.dataset.sfTouched) return; // A18: a pre-hydration edit outranks old memory
    MEM[id].value = vv[id];
    mark(wrap(id), "data-r", "Last used", "Restored from your last visit · " + when);
  });
  /* E27-I5 ; a reload used to drop focus to BODY, orphaning a keyboard or
     screen-reader visitor mid-entry. When a restore actually happened, put
     focus on the first restored field. preventScroll: leave the browser's
     own scroll decision alone (reload scroll heuristics are out of scope). */
  const first = $$('.field[data-r] input,.field[data-r] select,.field[data-r] textarea', scope())[0]
             || $$('.field[data-r] input,.field[data-r] select,.field[data-r] textarea')[0];
  if (first) { try { first.focus({ preventScroll: true }); } catch {} }
}

/* §2(b) the derived-value offer. One action per line, and it fills THE field it
   belongs to and nothing else ; never on load, never another field. */
function offer(o) {
  const f = wrap(o.field);
  if (!f) return;
  const p = document.createElement("p"), s = document.createElement("span"), b = document.createElement("button");
  p.className = "offer";
  b.type = "button";
  b.setAttribute("data-use", o.field);
  b.textContent = "Use this";
  /* E6 F4 ; a native <button> is already focusable and button-roled, so the old
     tabindex/role stand-ins are gone. The keydown path stays verbatim: it still
     reuses the click handler below (which owns the aria-disabled inertness
     guard), and preventDefault keeps Enter/Space to a single activation. */
  b.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); b.click(); }
  });
  b.addEventListener("click", () => {
    /* BREAK-3. Inertness used to be CSS-only: `pointer-events:none` stops a real
       tap but a programmatic .click() ignores it, and the handler wrote the
       withheld figure anyway. aria-disabled is already the spine's own marker
       for "held", so it is the right thing to test ; and this only fires in the
       state where writing was already wrong, so the released path (attribute
       absent) is byte-identical to before. */
    if (b.getAttribute("aria-disabled")) return;
    const i = el(o.field);
    if (!i) return;
    const fld = i.closest(".field");
    if (fld) fld.setAttribute("data-shortcut", o.provenance || "shortcut");
    writeInto(i, String(typeof o.use === "function" ? o.use() : o.use));
  });
  p.appendChild(s); p.appendChild(b);
  f.insertAdjacentElement("afterend", p);
  OFFERS.push({ o: o, p: p, s: s });
}

function paint() {
  OFFERS.forEach((x) => {
    x.s.textContent = typeof x.o.text === "function" ? x.o.text() : x.o.text;
    /* An offer is visible by default; `hideUntil` is the OPT-IN gate for the
       fields the spec forbids offering before they are touched (50/30/20's
       bg-spn). Nothing is ever auto-filled, so showing one is safe. */
    x.p.hidden = !!x.o.hideUntil && !x.o.hideUntil.some((id) => dead.has(id));
  });
}

/* §2(c) the sourced context line. NO URL, NO LINE: a claim about the world
   ships only with its birth certificate, or it does not ship at all. */
function ctx(c) {
  const f = wrap(c.field);
  if (!f || !c.href || !c.src) return;
  const p = document.createElement("p"), st = document.createElement("span"), a = document.createElement("a");
  p.className = "ctx";
  p.appendChild(document.createTextNode(c.text + " "));
  st.className = "ctx-src";
  st.appendChild(document.createTextNode(c.src + " · "));
  a.href = c.href; a.rel = "noopener"; a.textContent = "read the source";
  st.appendChild(a); p.appendChild(st);
  f.insertAdjacentElement("afterend", p);
}

/* §4 the empty state. Withhold the FIGURES, keep the STRUCTURE: the labels and
   rows stay so the receipt reads as WAITING, not broken. The "; " is dimmed and
   never gold ; a confident ₦0 is a number the user never entered, wearing the
   site's most persuasive typography. */
function markEmpty(box, isEmpty) {
  if (!box) return;
  if (!isEmpty) { box.removeAttribute("data-sfe"); return; }
  box.setAttribute("data-sfe", "");
  $$(".receipt-fig,.receipt-row b", box).forEach((n) => { n.textContent = "–"; });
}

/* The one NEW control in the spec: the bulk dismissal for the "I want the
   honest blank version" case. It appears only while at least one seed
   survives (§2a/§3.2). Reset is untouched ; its meaning changes, not its code. */
function syncClear() {
  const b = $("[data-sf-clear]");
  if (b) b.hidden = !$(".field[data-sd], .field[data-shortcut]");
}

function clearExamples() {
  $$(".field[data-sd], .field[data-shortcut]").forEach((f) => {
    const i = f.querySelector("input");
    if (!i) return;
    if (i.value !== "") { i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); }
    if (i.id) dead.add(i.id);
    mark(f, "", "", "");
    f.removeAttribute("data-shortcut");
  });
  save(); // a cleared value is never persisted, and the stored one is gone
  $$(".receipt").forEach((r) => markEmpty(r, true));
  syncClear();
  paint();
}

function register(cfg) {
  TOOL = cfg.tool || "";
  dead.clear(); // A27: browser form restoration can fire input before register;
                // clear its dismissed-seed traces so the delivered seeds stay ours.
  CFG = cfg;
  takeSnapshot(); // BEFORE restore(): this must capture the server's example
  MEM = {};
  (cfg.remember || []).forEach((id) => {
    if (NEVER.indexOf(id) < 0 && el(id)) MEM[id] = el(id);
  });
  (cfg.seeds || []).forEach((id) => {
    const f = wrap(id), i = el(id);
    if (!f || !i || dead.has(id)) return;
    if (i.dataset.sfTouched) { f.removeAttribute("data-sd"); return; } // A18: typed before boot
    mark(f, "data-sd", "Sample", "Example, ours, not yours. Tap to replace it.");
    i.addEventListener("focus", () => { if (f.hasAttribute("data-sd")) i.select(); });
  });
  (cfg.context || []).forEach(ctx);
  (cfg.derive || []).forEach(offer);
  restore(); // after the seeds: your own remembered number outranks our example
  groupDisplayValues(); // A27-L1: restored raw digits get the same grouping as typed ones
  paint();
  syncClear();
  syncPlanLink();
}

/* ── F5/P2-10 ; THE SHARE SURFACE: Copy result + WhatsApp (items a/b/d) ──────
 * ONE implementation in the spine, so every ToolShell receipt inherits it.
 * The bar is injected AFTER the receipt (never inside it): the page's own
 * DOM is untouched, and the print stylesheet drops the bar with one class.
 *
 * (d) THE ZERO LAW EXTENDS TO SHARED TEXT: a receipt whose figures are
 * withheld ("; " or a demand line like "Enter a target") shares "no figures
 * yet" ; never a confident ₦0. Every figure is read from the receipt AT
 * CLICK TIME, so the shared text agrees with what is on screen; the page
 * URL is read at click time too, which is how the converter's URL-state
 * (F6) rides along in the shared link. */
function shareText(receipt) {
  const h1 = $(".apps-hero h1");
  const title = (h1 ? h1.textContent : document.title).trim();
  const lines = [];
  const fig = $(".receipt-fig", receipt);
  const figTxt = fig ? (fig.textContent || "").trim() : "";
  if (/\d/.test(figTxt)) {
    const lbl = $(".receipt-lbl", receipt);
    lines.push(lbl && (lbl.textContent || "").trim() ? (lbl.textContent || "").trim() + ": " + figTxt : figTxt);
  }
  const sub = $(".receipt-sub", receipt);
  if (sub && !sub.hidden && /\d/.test(sub.textContent || "")) lines.push((sub.textContent || "").trim());
  $$(".receipt-row", receipt).forEach((row) => {
    if (row.hidden) return;
    const s = $("span", row), b = $("b", row);
    if (!s || !b) return;
    const v = (b.textContent || "").trim();
    if (v && v !== "–" && /\d/.test(v)) lines.push((s.textContent || "").trim() + ": " + v);
  });
  $$("[data-sf-fig]", receipt).forEach((n) => {
    if (n.hidden || n.closest("[hidden]")) return;
    const v = (n.textContent || "").trim();
    if (v && v !== "–" && /\d/.test(v)) lines.push(v);
  });
  /* E14 ; a page may publish a reproducible share URL on the receipt. Use it
     when present; ordinary pages keep the current URL. */
  const url = (receipt.getAttribute("data-share-url") || "").trim() || location.href;
  if (!lines.some((l) => /\d/.test(l))) {
    return title + ", no figures yet; enter your numbers and this tool works them out.\n" + url;
  }
  /* E14 H1/M1, A19 H1 ; a shared receipt must carry its ownership and
     provenance. The page's own [data-own] markers are the truth: visible
     "Ours" = our example, visible "Partly yours" = a hybrid. */
  const ownNodes = $$("[data-own]", receipt).filter((n) => {
    if (n.hidden || n.closest("[hidden]")) return false;
    const s = getComputedStyle(n);
    return s.display !== "none" && s.visibility !== "hidden" && (n.textContent || "").trim() !== "";
  });
  /* E12 H1 ; trust pills are the newer ownership truth (Example / Partly
     yours / Yours). Pages that ship pills but no [data-own] markers ; savings
     goal ; must not fall through to the static "Your figures" line. */
  const trustNodes = $$(".trust-badge[data-trust]", receipt).filter((n) => {
    if (n.hidden || n.closest("[hidden]")) return false;
    const s = getComputedStyle(n);
    return s.display !== "none" && s.visibility !== "hidden" && (n.textContent || "").trim() !== "";
  });
  const badgeExample = trustNodes.some((n) => n.getAttribute("data-trust") === "example");
  const badgePartial = trustNodes.some((n) => /partly yours/i.test(n.textContent || ""));
  const badgeUser = trustNodes.some((n) => n.getAttribute("data-trust") === "user");
  const ownVisible = ownNodes.length > 0 || badgeExample;
  const partialOwn = ownNodes.some((n) => /partly yours/i.test(n.textContent || "")) || badgePartial;
  lines.push(partialOwn
    ? "Partly yours: your entered numbers plus our worked example for the rest."
    : ownVisible ? "Our worked example, not your figures."
    : badgeUser ? "Your figures, estimate only."
    : "Your figures, estimate only.");
  const note = (receipt.getAttribute("data-share-note") || "").trim();
  if (note) lines.push(note);
  return title + "\n" + lines.join("\n") + "\n" + url;
}

function initShare() {
  $$(".receipt").forEach((r) => {
    /* Idempotent: a bar is never injected twice over the same receipt. */
    if (r.nextElementSibling && r.nextElementSibling.classList.contains("sf-share")) return;
    const bar = document.createElement("div");
    bar.className = "sf-share";
    bar.setAttribute("data-print-hide", "");
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "btn b-ghost b-sm";
    copy.setAttribute("aria-live", "polite");
    copy.textContent = "Copy result";
    copy.addEventListener("click", async () => {
      const text = shareText(r);
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch {}
      if (!ok) {
        /* Non-secure contexts have no navigator.clipboard ; the same copy,
           through the legacy path, still never alert()s. */
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.cssText = "position:fixed;top:-9999px;opacity:0";
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand("copy");
          ta.remove();
        } catch {}
      }
      copy.textContent = ok ? "Copied" : "Copy failed";
      clearTimeout(copy._sfShareBack);
      copy._sfShareBack = setTimeout(() => { copy.textContent = "Copy result"; }, 2500);
    });
    const wa = document.createElement("a");
    wa.className = "btn b-ghost b-sm";
    wa.href = "https://wa.me/";
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.textContent = "Share on WhatsApp";
    wa.addEventListener("click", () => {
      /* Setting the href in the handler is enough: the default action reads
         it AFTER the handler, so the link the browser opens carries the
         CURRENT summary ; the URL-encoded receipt, exactly the wa.me form. */
      wa.href = "https://wa.me/?text=" + encodeURIComponent(shareText(r));
    });
    bar.appendChild(copy);
    bar.appendChild(wa);
    r.insertAdjacentElement("afterend", bar);
    /* E12 M1 ; no figure means no copy/share. The bar follows the receipt
       through every error/blank/reset path; hide it rather than offering a
       payload that says "no figures yet". */
    const syncShare = () => {
      const fig = $(".receipt-fig", r);
      const txt = fig ? (fig.textContent || "").trim() : "";
      const hasFigure = /\d/.test(txt);
      bar.hidden = !hasFigure;
      bar.style.display = hasFigure ? "" : "none";
      copy.disabled = !hasFigure;
      wa.setAttribute("aria-disabled", hasFigure ? "false" : "true");
    };
    syncShare();
    new MutationObserver(syncShare).observe(r, { childList: true, subtree: true, characterData: true });
  });
}

function boot() {
  document.addEventListener("input", (e) => {
    const i = e.target;
    if (!i || !i.closest) return;
    const f = i.closest(".field");
    /* During a reset these input events are OURS, not the visitor's: the badge
       stripping and the dead-seed marking below are for a human typing, and
       would otherwise undo the SAMPLE state reset() has just re-armed. */
    if (!resetting && !historyRepaint && f && f.hasAttribute("data-sd")) { mark(f, "", "", ""); if (i.id) dead.add(i.id); }
    /* A tool-written value is flagged derived and never persisted; a keystroke
       in that same field is the visitor taking it over, and clears the flag. */
    if (i.id) { if (writing) DERIVED.add(i.id); else DERIVED.delete(i.id); }
    save();
    paint();
  });
  const b = $("[data-sf-clear]");
  if (b) b.addEventListener("click", clearExamples);
  const r = $("[data-sf-reset]");
  if (r) r.addEventListener("click", reset);
  /* Clear my saved numbers ; the shared-computer control. Bound here, like
     every other control: the module owns the markup-free button, the shell
     ships the one button, and no calculator page knows either exists. */
  const s = $("[data-sf-clear-saved]");
  if (s) s.addEventListener("click", () => {
    clearSaved();
    /* A silent button reads as a dead one ; and this is the one control on the
       page that is aimed at someone who is already slightly worried. So it says
       what it did, in its own label, and says it to assistive tech as well: the
       label swap is the confirmation, and aria-live (set on the shell's button)
       makes it announced rather than merely seen. Restored after 2.5s so the
       control never permanently misreports itself as "cleared". */
    const was = s.textContent;
    s.textContent = "Saved numbers cleared";
    clearTimeout(s._sfBack);
    s._sfBack = setTimeout(() => { s.textContent = was; }, 2500);
  });
  /* P2-8/D5 ; the persistence opt-in: bind BEFORE any page's register()
     (this module evaluates before the page scripts import it), so the toggle
     already carries its stored consent state when restore() first reads it. */
  bindRemember();
  syncPlanLink();
  /* F5/P2-10 ; the share bar, once per receipt, after every listener above:
     the receipts are in the initial HTML, so module-eval time is soon enough. */
  initShare();
}

/* v0.7.199 My plan entry. The four tools /my-plan/ reads carry a
   "See my plan →" link in the remember row, shown only when THIS tool has a
   record the plan page can read: consent on, record unexpired, at least one
   stored field. Other tools never render the link.
   NOTE: these are the tool NAMES smart-fields writes into the key
   (gwill-sf-<cfg.tool>), not the page slugs. */
const PLAN_TOOLS = ["50-30-20", "emergency-fund", "savings-goal", "compound-interest"];
function syncPlanLink() {
  const a = $("[data-sf-plan-link]");
  if (!a) return;
  let show = false;
  try {
    if (PLAN_TOOLS.indexOf(TOOL) !== -1 && localStorage.getItem(CONSENT) === "1") {
      const rec = JSON.parse(localStorage.getItem(KEY(TOOL)) || "null");
      show = !!(rec && typeof rec.t === "number" && Date.now() - rec.t <= EXPIRES
        && rec.v && typeof rec.v === "object" && Object.keys(rec.v).length > 0);
    }
  } catch {}
  a.hidden = !show;
}

/* A27 ; a back-forward page can be restored with the browser's form values and
   the old figure still on screen. Repaint once from the restored fields so the
   receipt always belongs to what the visitor can see. Initial navigations are
   left alone; reload/back-forward (and bfcache) are the interruption cases. */
function repaintAfterHistory() {
  const nav = performance.getEntriesByType("navigation")[0];
  const type = nav && nav.type;
  const first = $$("input,select,textarea", scope()).find((n) => n.id && !/^(hidden|submit|button|reset|image)$/.test(n.type));
  if (!first) return;
  historyRepaint = true;
  window.__sfHistoryRepaint = true;
  try { first.dispatchEvent(new Event(first.tagName === "SELECT" ? "change" : "input", { bubbles: true })); }
  finally { historyRepaint = false; window.__sfHistoryRepaint = false; }
}
window.addEventListener("load", () => { storageReady = true; });
/* A39 ; browser form restoration can strip the Sample badges before this
   pageshow handler runs. Re-arm only untouched seed values: a restored
   pension (data-r) and a shortcut stay theirs. */
function groupDisplayValues() {
  /* A27-L1 ; a true back-forward return restores the visitor's raw keystrokes
     (`6000000`) while the server-rendered fields use group separators. The
     maths is fine, but the field reads like a different number. Group only a
     plain digit string; already-grouped values, decimals and empty fields are
     left alone, and this runs before the history repaint so the page's own pm()
     parser sees the same value it already accepted. */
  $$('.field[data-cur] input[inputmode="decimal"]', scope()).forEach((n) => {
    const m = String(n.value).match(/^(\s*)(\d+)(\.\d*)?(\s*)$/);
    if (!m) return;
    const digits = m[2].replace(/^0+(?=\d)/, '');
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    let frac = m[3] || '';
    /* A27 regression ; pmHonest() rejects a grouped number with a bare dot
       ("6,000,000.") although it accepts the ungrouped "6000000.". Finish the
       half-typed decimal as ".0" before grouping, so the value survives. */
    if (frac === '.') frac = '.0';
    n.value = m[1] + grouped + frac + m[4];
  });
}
function clearStaleSeedBadges() {
  /* A27 ; bfcache restores the visitor's field values but can also restore the
     old SAMPLE marker. A touched-looking value (not the server default) must
     not keep calling itself our example. Run this BEFORE the history repaint
     so the page's own trust/pill sync sees the corrected provenance. */
  (CFG.seeds || []).forEach((id) => {
    const f = wrap(id), i = el(id);
    if (!f || !i || !f.hasAttribute("data-sd")) return;
    if (String(i.value) !== String(defaultOf(i))) mark(f, "", "", "");
  });
}
function rearmSeedBadges() {
  (CFG.seeds || []).forEach((id) => {
    const f = wrap(id), i = el(id);
    if (!f || !i || f.hasAttribute("data-sd") || f.hasAttribute("data-r") || f.hasAttribute("data-shortcut")) return;
    if (String(i.value) === String(defaultOf(i))) mark(f, "data-sd", "Sample", "Example, ours, not yours. Tap to replace it.");
  });
  paint();
  syncClear();
}

window.addEventListener("pageshow", (e) => {
  const nav = performance.getEntriesByType("navigation")[0];
  if (!e.persisted && nav && nav.type !== "back_forward" && nav.type !== "reload") return;
  setTimeout(() => {
    if (!e.persisted && nav && nav.type === "reload") {
      const t = el("sf-remember");
      try { if (t) t.checked = localStorage.getItem(CONSENT) === "1"; } catch {}
      normalizeToDefaults();
      if (rememberOn()) restore();
    }
    clearStaleSeedBadges();
    groupDisplayValues();
    repaintAfterHistory();
    rearmSeedBadges();
    syncPlanLink();
    storageReady = true;
  }, 0);
});

const smartFields = { register: register, markEmpty: markEmpty, markShortcut: markShortcut };
if (typeof window !== "undefined") window.smartFields = smartFields;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();

export default smartFields;
export { register, markEmpty, writeInto };