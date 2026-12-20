// v0.7.201 glossary auto-links: link the FIRST mention of each glossary term
// inside article prose only (the markdown pipeline feeds articles; the
// /glossary/ page itself is an Astro page and never passes through here).
//
// Rules (researcher + designer):
//   · word boundaries everywhere; acronyms are case-sensitive (APR, MPR, P2P,
//     NFEM, NAFEM, NTA 2025, SWIFT) so "swift" the adjective and "apr" inside
//     an ordinary word never fire;
//   · one link per glossary entry per article — an alias hit ("black market")
//     consumes the same entry, so "parallel market" later stays plain;
//   · skip headings, existing links, code, captions and buttons;
//   · destination is {base}glossary/#{id}; the class is .gls-link so the
//     article stylesheet can keep it quiet (no colour/weight change).
const SKIP = new Set([
  "h1", "h2", "h3", "h4", "h5", "h6", "a", "code", "pre", "script", "style",
  "figcaption", "button", "svg", "kbd",
]);

export default function rehypeGlossaryLinks(opts) {
  const base = opts && opts.base ? opts.base : "/";
  const rules = ((opts && opts.rules) || []).map((r) => ({ ...r, re: new RegExp(r.pattern, r.flags) }));
  if (!rules.length) return () => {};

  return (tree) => {
    const used = new Set();

    const linkify = (text) => {
      let pos = 0;
      let changed = false;
      const out = [];
      while (pos < text.length) {
        let best = null;
        for (const r of rules) {
          if (used.has(r.id)) continue;
          r.re.lastIndex = pos;
          const m = r.re.exec(text);
          if (!m) continue;
          if (!best || m.index < best.m.index || (m.index === best.m.index && m[0].length > best.m[0].length)) {
            best = { r, m };
          }
        }
        if (!best) break;
        const { r, m } = best;
        if (m.index > pos) out.push({ type: "text", value: text.slice(pos, m.index) });
        out.push({
          type: "element",
          tagName: "a",
          properties: { className: ["gls-link"], href: `${base}glossary/#${r.id}` },
          children: [{ type: "text", value: m[0] }],
        });
        used.add(r.id);
        changed = true;
        pos = m.index + m[0].length;
      }
      if (!changed) return null;
      if (pos < text.length) out.push({ type: "text", value: text.slice(pos) });
      return out;
    };

    const walk = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child.type === "element") {
          if (SKIP.has(child.tagName)) continue;
          walk(child);
        } else if (child.type === "text") {
          const rep = linkify(child.value);
          if (rep) {
            node.children.splice(i, 1, ...rep);
            i += rep.length - 1;
          }
        }
      }
    };

    walk(tree);
  };
}
