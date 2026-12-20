/**
 * GWill Finance ; /search/ results page controller
 *
 * Drives the rebuilt search page (search.astro): same smart engine as the
 * spotlight (scripts/search-core.js), the theme's card anatomy via the
 * ArticleCard HTML emitted at build time is NOT available to runtime-built
 * rows ; so rows are built here with the theme's own class vocabulary
 * (article.ac > .ac-img/.ac-emoji + .ac-body > a.badge + h2.ac-t > a +
 * .ac-ex > p + .ac-ft), matching template-parts/content.php. The badge/art/
 * emoji map comes from the shared JSON index (badge/art/emoji per item).
 *
 * WP contracts ported: header count line "{n} results for <strong>{q}</strong>",
 * breadcrumb "Search: {q}", URL state ?q=, category pill filter
 * (Everything + 6 categories + Calculators), the .es no-results block.
 *
 * @package GWill_Finance
 */

import { toks, smartMatch, highlight, escHtml } from './search-core.js';

(function () {
  'use strict';

  var rawPool = [];

  function adoptRaw(raw) {
    if (raw && raw.articles && raw.tools) rawPool = raw.articles.concat(raw.tools);
    else if (raw && typeof raw.length === 'number') rawPool = raw;
  }

  // E40 leg 5: the shared corpus is no longer inlined on every page. Keep the
  // legacy per-page #search-index fallback when a page still ships one, else
  // fetch the shared JSON asset before the first render. An empty/failed fetch
  // degrades to an empty pool (the page's own no-results block shows).
  function loadIndex() {
    try {
      var el = document.getElementById('search-index');
      if (el) adoptRaw(JSON.parse(el.textContent || '[]'));
    } catch (e) {}
    if (rawPool.length) return Promise.resolve();
    return fetch(homeHref + 'search-index.json')
      .then(function (r) { if (!r.ok) throw new Error('search index ' + r.status); return r.json(); })
      .then(function (rows) { adoptRaw(rows); })
      .catch(function () { rawPool = []; });
  }

  var input = document.getElementById('search-input');
  var form = document.querySelector('.search-form');
  var grid = document.getElementById('search-results-grid');
  // WP contract: the count line lives in the .phd HEADER (p after h1) ; 
  // "{n} results for <strong>{q}</strong>". One element, one line.
  var countEl = document.getElementById('search-count-p');
  var empty = document.getElementById('search-empty');
  if (!input || !grid || !countEl || !empty) return;

  var pills = Array.prototype.slice.call(document.querySelectorAll('[data-scat]'));
  var cat = '';

  // Runtime base, read from the rendered breadcrumb link (the is:inline
  // template-literal trap never applies to a bundled module ;  but the base
  // must still be read from the DOM so sub-path deploys stay correct).
  var homeHref = '/';
  try {
    var crumbLink = document.querySelector('.bc a');
    if (crumbLink) homeHref = crumbLink.getAttribute('href') || '/';
  } catch (e) {}

  function href(it) {
    if (it.url) return it.url;
    return it.kind === 'tool' ? homeHref + 'money-tools/' + it.slug + '/' : homeHref + 'articles/' + it.slug + '/';
  }

  var CAT_DEFAULT = { badge: 'bsl', art: '', emoji: '' };

  // theme's card anatomy: template-parts/content.php with card-media.php's
  // emoji branch ;  class vocabulary + badge/art map verbatim. The badge/art/
  // emoji map is baked into the index at build time (search.astro, the
  // theme's gwill_finance_cat_style map via CATEGORIES).
  function card(it, qtoks) {
    var cm = Object.assign({}, CAT_DEFAULT, it);
    var badgeCls = cm.badge || 'bsl';
    var title = highlight(it.title, qtoks);
    var excerpt = highlight(it.desc || '', qtoks);
    var meta = it.kind === 'tool'
      ? 'Calculator'
      : (it.kind === 'amount'
        ? 'Conversion'
        : (cm.categoryName + ' · ' + escHtml(it.date || '') + ' · ' + (it.readMins || 1) + ' min read'));
    // Only article rows carry an emoji/art pair. Tool AND amount rows have
    // emoji:"" art:"", so the theme's 196px tile rendered as an empty black
    // block on all 25 money-tools cards (measured rgb(13,11,8), 196px tall on
    // a 390px phone); drop the tile for every non-article kind and let the
    // text card carry the result (amount card 393px → 198px, two hits above
    // the fold).
    var tile = it.kind === 'article'
      ? '<div class="ac-img ' + cm.art + '"><span class="ac-emoji">' + cm.emoji + '</span></div>'
      : '';
    // Badge is a link only on article cards (→ category archive). On tool and
    // amount cards the title link sits 2px below, so a second 85×24 link to
    // /money-tools/ was two tap targets for one thumb; plain text instead.
    var badge = it.kind === 'article'
      ? '<a class="badge ' + badgeCls + '" href="' + homeHref + 'category/' + it.category + '/">' + escHtml(cm.categoryName) + '</a>'
      : '<span class="badge ' + badgeCls + '">' + escHtml(cm.categoryName) + '</span>';
    return '<article class="ac">'
      + tile
      + '<div class="ac-body">'
      + badge
      + '<h2 class="ac-t"><a href="' + href(it) + '">' + title + '</a></h2>'
      + (excerpt ? '<div class="ac-ex"><p>' + excerpt + '</p></div>' : '')
      + '<div class="ac-ft"><span class="a-dt">' + meta + '</span><a class="a-rd" href="' + href(it) + '">Read →</a></div>'
      + '</div>'
      + '</article>';
  }

  function run() {
    var q = (input.value || '').trim();
    // smartMatch's category hit reads p.cat (the theme's index field). Map
    // the corpus's field names so both the Layout corpus (excerpt/cat/mins/
    // url) and the legacy shape (desc/categoryName/readMins/slug) score and
    // render identically, and the pill filter still sees the slug.
    var pool = rawPool.map(function (p) {
      return Object.assign({}, p, {
        cat: p.cat || p.categoryName || '',
        desc: (p.desc != null ? p.desc : p.excerpt) || '',
        categoryName: p.categoryName || p.cat || '',
        readMins: p.readMins || p.mins || 1,
      });
    });
    // Empty query means "show all" (the theme's "Showing all N entries"):
    // smartMatch returns [] for an empty string, so pass the whole pool
    // through as zero-score matches instead ;  before this, /search/ with no
    // ?q= printed "Showing all 0 entries" and rendered nothing.
    var matches = q ? smartMatch(q, pool, 50) : pool.map(function (p) { return { p: p, s: 0 }; });
    // Category pill filter applies AFTER scoring (the theme filters the pool
    // by cat; scoring orders within it).
    if (cat) matches = matches.filter(function (m) { return m.p.category === cat; });
    var qtoks = toks(q);

    if (!q) {
      // Empty query: show everything (the theme's "Showing all N entries").
      var allHtml = '';
      for (var i = 0; i < matches.length; i++) allHtml += card(matches[i].p, []);
      grid.innerHTML = allHtml;
      countEl.textContent = 'Showing all ' + matches.length + ' entries';
      empty.hidden = matches.length !== 0;
      syncUrl('');
      return;
    }

    var html = '';
    for (var j = 0; j < matches.length; j++) html += card(matches[j].p, qtoks);
    grid.innerHTML = html;
    countEl.innerHTML = matches.length + ' ' + (matches.length === 1 ? 'result' : 'results') + ' for <strong>' + escHtml(q) + '</strong>';
    empty.hidden = matches.length !== 0;
    syncUrl(q);
  }

  function syncUrl(q) {
    try {
      var u = new URL(window.location.href);
      // The form submits ?s= (WP's dialect); the page state stays ?q= ; 
      // accept both on load, write q on change.
      if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
      window.history.replaceState(null, '', u.toString());
    } catch (e) {}
  }

  // Accept ?q= (the page's dialect), ?s= (WP's) and a raw querystring
  // fragment on load. NOTE: the static Pages build bakes value="" into the
  // input (no server) ;  so the ?q= load MUST seed the input here, then run().
  (function initial() {
    try {
      var u = new URL(window.location.href);
      var qq = u.searchParams.get('q');
      var sq = u.searchParams.get('s');
      var raw = (!qq && !sq && u.search.length > 1) ? u.search.slice(1) : '';
      var seed = qq || sq || raw;
      if (seed) {
        seed = seed.slice(0, 80);
        input.value = seed;
        try { u.searchParams.delete('s'); u.searchParams.set('q', seed); window.history.replaceState(null, '', u.toString()); } catch (e2) {}
      }
    } catch (e) {}
  })();

  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      pills.forEach(function (x) { x.classList.toggle('on', x === p); x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
      cat = p.getAttribute('data-scat') || '';
      run();
    });
  });

  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
  input.addEventListener('input', run);

  // Branded clear control (the native type=search cancel glyph is suppressed
  // in CSS ;  a UA drawing is untied to the design). Visible only while the
  // field holds text, click empties it, re-runs live results, keeps focus for
  // the next query. (/search/ keeps this control; the spotlight overlay now
  // has a single ✕ and selects its retained text instead — v0.7.194.)
  var clearBtn = document.getElementById('search-clear');
  function syncClear() { if (clearBtn) clearBtn.hidden = input.value.length === 0; }
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      input.value = '';
      syncClear();
      input.focus();
      run();
    });
    input.addEventListener('input', syncClear);
    syncClear();
  }
  loadIndex().then(function () { run(); });
})();
