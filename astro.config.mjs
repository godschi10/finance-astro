import { defineConfig } from "astro/config";
import rehypeSlug from "rehype-slug";
import rehypeWpTable from "./scripts/rehype-wp-table.mjs";
import rehypeGlossaryLinks from "./scripts/rehype-glossary-links.mjs";
import { visibleGlossary } from "./src/data/glossary.ts";
// Astro 7 made Sätteri the default Markdown pipeline and dropped the
// remark/rehype one. The guide: "The deprecated `markdown.remarkPlugins`,
// `markdown.rehypePlugins`, and `markdown.remarkRehype` options still work,
// but now also require `@astrojs/markdown-remark` to be installed." We are not
// optional here, rehype-slug IS the WordPress-parity mechanism for heading ids
// (see the note below), so the unified() pipeline is pinned explicitly rather
// than left to a default that no longer runs these plugins.
import { unified } from "@astrojs/markdown-remark";
// Deploy coordinates are single-sourced in src/data/site.ts (pure data, zero
// imports, no cycle): ORIGIN/BASE carry the SITE_ORIGIN / SITE_BASE env
// overrides with today's values as defaults, so a default build is identical.
import { ORIGIN, BASE } from "./src/data/site.ts";

// v0.7.201 glossary auto-links (scripts/rehype-glossary-links.mjs): one rule
// per glossary term plus its aliases. Acronyms are case-sensitive so "swift"
// the adjective / "apr" inside a word never fire; ordinary terms are
// case-insensitive and plural-tolerant; "black market" also matches hyphenated.
const RE_ESC = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const GLOSSARY_ACRONYMS = new Set(["APR", "MPR", "P2P", "NFEM", "NAFEM", "NTA 2025", "SWIFT"]);
const GLOSSARY_RULES = [];
{
  const seen = new Set();
  const add = (id, pattern, flags) => {
    const k = flags + "|" + pattern;
    if (seen.has(k)) return;
    seen.add(k);
    GLOSSARY_RULES.push({ id, pattern, flags });
  };
  for (const t of visibleGlossary()) {
    const core = RE_ESC(t.term);
    if (GLOSSARY_ACRONYMS.has(t.term)) add(t.id, `\\b${core}\\b`, "g");
    else add(t.id, `\\b${core}s?\\b`, "gi");
    for (const a of t.aliases || []) add(t.id, `\\b${RE_ESC(a).replace(/s$/, "")}s?\\b`, "gi");
    if (t.id === "parallel-market") add(t.id, "\\bblack[-\\s]market\\b", "gi");
  }
}

// The two markdown rehype steps the article gate pins (heading ids + WP table
// wrapper) stay first and unchanged; the glossary linker runs after them.
const MD_REHYPE_BASE = [rehypeSlug, rehypeWpTable];

export default defineConfig({
  output: "static",
  site: ORIGIN,
  base: BASE,
  // trailingSlash intentionally UNSET: the effective behavior is the Astro 5
  // default ("ignore"), and every emitted link/canonical/sitemap-loc already
  // carries its own trailing slash. Trialed "always" 2026-10-04: it changed
  // exactly one served byte, money-tools/index.astro:57 emits raw BASE_URL,
  // so its breadcrumb Home item flips "/finance-astro" to "/finance-astro/".
  // That template line belongs to the sibling consumer leg; until it owns the
  // slash, the setting stays unset to preserve byte-identical output.
  compressHTML: true,
  // E40 leg 6 (A24-C1): emit CSS as external, cacheable assets instead of
  // inlining the full ~123 KB cascade into all 84 pages. 'auto' keeps only
  // tiny sheets inline; the site's combined sheet is far past that threshold
  // so every route gets one external <link rel=stylesheet>. Cascade order is
  // unchanged (a single sheet per route), so visual parity holds.
  build: { inlineStylesheets: 'auto' },
  // WordPress injects heading ids server-side on the_content at priority 9
  // (inc/table-of-contents.php), and the article page's TOC anchors depend on
  // them. rehype-slug does the same job at build time, so the ids are in the
  // served HTML instead of being patched in by client JS.
  markdown: { processor: unified(), rehypePlugins: [...MD_REHYPE_BASE, [rehypeGlossaryLinks, { base: `${BASE.replace(/\/$/, "")}/`, rules: GLOSSARY_RULES }]] },
});
