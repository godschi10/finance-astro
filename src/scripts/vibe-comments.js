/**
 * Vibe Comments - Frontend JavaScript
 *
 * PORT OF THE WORDPRESS PLUGIN'S OWN CLIENT SCRIPT.
 * Source: vibe-comments/public/js/vibe-comments.js (WP plugin, v3.20.x).
 * Everything below is byte-verbatim to that original EXCEPT the transport
 * seam, which now talks to the self-hosted comments API:
 *   - request URLs use config.apiBase (the API base) + REST paths,
 *     in place of the legacy AJAX URL and its action parameter;
 *   - the old legacy action / security-token fields are removed from every request;
 *   - the numeric legacy post id is replaced by the post SLUG STRING
 *     (config.postSlug, written into the hidden `comment_post_ID` input);
 *   - the DOMContentLoaded bootstrap calls only the v1 init list.
 * Non-v1 sections (mentions, reply push, edit window, sort, search, pin,
 * notify, Q&A, Google auth, security-token/session refresh, live polling, bulk
 * reaction sync) are retained and defined but unreachable - their markup
 * never renders and they are never invoked.
 *
 * Original header follows.
 * Vibe Comments - Frontend JavaScript
 * Zero dependencies. Handles likes, threaded replies, form submission, Google OAuth.
 * Includes live polling and AJAX pagination to bypass aggressive page caching.
 */
(function() {
    'use strict';

    const config = window.vibeComments || {};

    // ── PORT SEAM: comments API base ───────────────────────────────────
    // The legacy AJAX URL no longer exists; config.apiBase is the
    // comments API base, e.g. 'https://comments.gwillchijioke.qzz.io/api/c'.
    // Any trailing slash is trimmed so every path join is a single slash.
    function apiUrl(path) {
        return (config.apiBase || '').replace(/\/+$/, '') + path;
    }

    // ── v3.19.4 Cross-Browser Audit #8 ─────────────────────────────────
    // NodeList.prototype.forEach ponyfill. The whole file is a deliberate
    // ES5.5 deliverable (zero arrows, zero async/await, zero template
    // literals) EXCEPT these direct .forEach() calls on querySelectorAll()
    // results - NodeList iteration shipped Safari 10 / Chrome 51 / FF 50,
    // so Safari <=9.x and legacy Android WebViews died at 24 call sites.
    // One prototype patch fixes every site; modern engines never hit it.
    if (window.NodeList && window.NodeList.prototype && !NodeList.prototype.forEach) {
        NodeList.prototype.forEach = Array.prototype.forEach;
    }

    function str(key, fallback) {
        var i18n = config && config.i18n ? config.i18n : {};
        return (typeof i18n[key] === 'string' && i18n[key] !== '') ? i18n[key] : (fallback || '');
    }

    // MD-5: a 401 guest_required / guest_invalid is a diagnostic; the UI shows
    // a plain-language line instead of the raw server message.
    var GUEST_FRIENDLY = "Couldn't verify this browser — reload the page and try again.";
    function friendlyGuestError(data) {
        if (data && (data.error === 'guest_required' || data.error === 'guest_invalid')) return GUEST_FRIENDLY;
        return '';
    }

    // Server 400 messages → plain sentences (same mapping as the tech client).
    function humanMessage(msg) {
        var k = String(msg || '').trim().toLowerCase();
        if (!k) return '';
        if (k === 'parent not found') return 'That comment is no longer there.';
        if (k === 'unknown post') return "Comments aren't open on this page.";
        if (k === 'valid email required') return 'Enter a valid email address.';
        if (k === 'content required') return 'Write a comment first.';
        if (k === 'that name is reserved') return 'That name is reserved.';
        if (k === 'author required') return 'Add your name.';
        if (k.indexOf('too long (max ') === 0) return 'That comment is too long — 2,000 characters max.';
        return '';
    }



    /**
     * The four supported reactions, in display order.
     * These must match the PHP whitelist (Vibe_Comments_Database::REACTION_TYPES).
     */
    const REACTION_DEFS = [
        { type: 'like', label: str('reactLike', 'Like')  },
        { type: 'heart', label: str('reactLove', 'Love')  },
        { type: 'fire', label: str('reactFire', 'Fire')  },
        { type: 'laugh', label: str('reactHaha', 'Haha')  },
    ];

    // ── v3.20.16 (King): EMOJI-FIRST with SVG fallback. Device emoji are the default
    // (familiar, colorful); the SVG set stays as fallback for engines that cannot
    // render emoji glyphs (old Android WebViews, some kiosk browsers). Mode:
    //   auto (default) - canvas-detect: render 👍 offscreen, non-blank pixels = emoji OK
    //   emoji          - always device emoji (forced)
    //   svg            - always the brand SVG set (forced)
    var ICON_MODE = (function() {
        var wanted = (config && config.iconMode) ? String(config.iconMode) : 'auto';
        if (wanted === 'emoji' || wanted === 'svg') return wanted;
        try {
            var c = document.createElement('canvas');
            c.width = 16; c.height = 16;
            var ctx = c.getContext('2d');
            ctx.textBaseline = 'top';
            ctx.font = '16px sans-serif';
            ctx.fillText('\uD83D\uDC4D', 0, 0);
            var d = ctx.getImageData(0, 0, 16, 16).data;
            for (var i = 3; i < d.length; i += 4) { if (d[i] > 0) return 'emoji'; }
            return 'svg';
        } catch (e) { return 'svg'; }
    })();
    var REACTION_EMOJI = { like: '\uD83D\uDC4D', heart: '\u2764\uFE0F', fire: '\uD83D\uDD25', laugh: '\uD83D\uDE06' };
    function rxIcon(type) {
        if (ICON_MODE === 'emoji' && REACTION_EMOJI[type]) {
            return '<span class="vibe-rx-emoji" style="font-size:15px;line-height:1">' + REACTION_EMOJI[type] + '</span>';
        }
        return rxSvg(type);
    }

    function bellIcon(label) {
        // v3.20.28 (King LAW: "vibe comments design should not stick to one
        // brand - the plugin is NEUTRAL, each theme overrides"): the bell's
        // state ink must come from the theme's --vibe-primary token (fallback
        // neutral blue), NOT the tech theme's hardcoded green. Same glyph
        // logic: On = filled + ringing arcs + 'On'; Off = outline + strike +
        // 'Off'.
        var on = (label === str('bellOn', 'On'));
        var ink = 'var(--vibe-primary, #3b82f6)';
        var dim = 'var(--vibe-text-muted, #8b96a5)';
        var use = on ? ink : dim;
        var glyph = on
            ? '<path d="M15 8a5 5 0 0 0-10 0c0 6-2 7-2 7h14s-2-1-2-7" fill="currentColor" stroke="none"/><path d="M11.7 18a2 2 0 0 1-3.4 0" stroke="currentColor" fill="none"/><path d="M15 2.8c1 .5 1.8 1.2 2.4 2M5 2.8c-1 .5-1.8 1.2-2.4 2" stroke="currentColor" fill="none"/>'
            : '<path d="M15 8a5 5 0 0 0-10 0c0 6-2 7-2 7h14s-2-1-2-7" fill="none" stroke="currentColor"/><path d="M11.7 18a2 2 0 0 1-3.4 0" stroke="currentColor" fill="none"/><path d="M3.5 3.5l13 13" stroke="currentColor"/>';
        return '<svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" fill="none" stroke-width="1.8" stroke-linecap="round" width="14" height="14" style="color:' + use + ';vertical-align:-2px;margin-right:5px">' + glyph + '</svg>'
             + '<span style="color:' + use + ';font-weight:600;font-size:12px">' + label + '</span>';
    }

// ── v3.20.11 (King): SVG icon set - emoji glyphs ignore CSS color and
    // cannot follow the brand. All reaction/bell icons are inline SVGs
    // (stroke = currentColor) so pills, bubbles and the picker paint brand.
    const REACTION_SVG = {
            // v3.20.22 (King: picker consistency - "laugh pop-up is colored, make
            // the other 3 colored too"): every glyph is SELF-COLORED - its own
            // face disc in the brand disc color + white features. On the summary
            // discs the face circle merges invisibly (same color); in the picker
            // all four show as colored faces on any surface. Explicit fills can't
            // be flattened by the skin's white-glyph rule.
            // v3.20.23 (King: "the SVG is bleeding out of the circle - make the
            // 3 circles same size as the laughing SVG radius or larger"):
            // like/heart/fire use the laugh's geometry EXACTLY - face disc
            // at the 1.3x scale (r8.4 -> effective 10.9), white glyph scaled
            // 0.75 about center so its widest point sits INSIDE the face.
            // v3.20.27 (King: "center the SVG inside the circle"): TRUE path
            // bbox walked from the served 'd' (x7.10..25.00 cx16.05 / y3.20..25.50
            // cy14.35) -> exact centering transform translate(9.57 10.59). Glyph
            // mass now dead-on (12,12) with ~2.4 units clearance all round.
            like: '<g transform="translate(12 12) scale(1.3) translate(-12 -12)"><circle cx="12" cy="12" r="8.4" fill="#2f7de1" stroke="none"/><g transform="translate(9.57 11.29) scale(0.6) translate(-12 -12)"><path fill="#ffffff" stroke="none" d="M8.1 10h3v9h-3a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zm4.7 9V9.6l3.2-6.4a1.6 1.6 0 0 1 3 .9v3.6h3.9a2.1 2.1 0 0 1 2.1 2.4l-1 5.6a2.1 2.1 0 0 1-2.1 1.7H12.8z"/></g></g>',
            heart: '<g transform="translate(12 12) scale(1.3) translate(-12 -12)"><circle cx="12" cy="12" r="8.4" fill="#e5484d" stroke="none"/><g transform="translate(12 12) scale(0.75) translate(-12 -12)"><path fill="#ffffff" stroke="none" d="M12 19.8C7.2 16.3 4 13.3 4 10.1 4 7.7 5.9 5.9 8.2 5.9c1.5 0 2.9.8 3.8 2.1.9-1.3 2.3-2.1 3.8-2.1 2.3 0 4.2 1.8 4.2 4.2 0 3.2-3.2 6.2-8 9.7z"/></g></g>',
            fire: '<g transform="translate(12 12) scale(1.3) translate(-12 -12)"><circle cx="12" cy="12" r="8.4" fill="#f2711c" stroke="none"/><g transform="translate(12 12) scale(0.75) translate(-12 -12)"><path fill="#ffffff" stroke="none" d="M13.1 4.2c.3-.35.9-.3 1 .15.7 2.6 3.2 4.2 3.2 8.1 0 3.8-2.6 6.8-5.8 6.8s-5.3-2.6-5.3-5.6c0-2.6 1.6-4.2 2.7-5.5.4-.5 1.2-.35 1.4.25.25.9.2 2 .8 2.7.3.35.8.15.9-.25.25-1.4-.35-3.4.8-5.7.35-.7.95-1.4 1.3-1.85z"/></g></g>',
        // laugh v3 (King: "invisible during pop up, just two tears visible" +
        // "eyes, mouth, inner should be BIGGER, same shape"): the glyph is now
        // SELF-CONTAINED - its own yellow face circle (#f6c445) + ink features
        // + brand-blue tears, scaled 1.3x about center so eyes/mouth/tears
        // carry the same visual weight as the filled like/heart/fire glyphs.
        // Explicit path colors everywhere (multi-color can't ride currentColor
        // or the skin's white-glyph rule flattens it); on the yellow summary
        // disc the face circle is invisible (same color) = FB merged look; in
        // the picker the full yellow emoji face shows on any surface.
        laugh: '<g transform="translate(12 12) scale(1.3) translate(-12 -12)"><circle cx="12" cy="12" r="8.4" fill="#f6c445" stroke="none"/><g fill="none" stroke="#131720" stroke-width="1.5" stroke-linecap="round"><path d="M7.5 10.9c.55-1.15 1.9-1.15 2.45 0M14.05 10.9c.55-1.15 1.9-1.15 2.45 0"/></g><path fill="#131720" stroke="none" d="M7.9 13.1c.5 2.6 1.9 4 4.1 4s3.6-1.4 4.1-4H7.9z"/><g fill="#7cc0ff" stroke="none"><path d="M5.7 9.6c-.85 1.5-1.25 2.5-1.25 3.25a1.25 1.25 0 0 0 2.5 0c0-.75-.4-1.75-1.25-3.25z"/><path d="M18.3 9.6c.85 1.5 1.25 2.5 1.25 3.25a1.25 1.25 0 0 1-2.5 0c0-.75.4-1.75 1.25-3.25z"/></g></g>',
        neutral: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5h7"/><path d="M9 9.6h.01M15 9.6h.01"/>'
    };
    function rxSvg(type) {
        return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" width="18" height="18" style="vertical-align:-4px">' + (REACTION_SVG[type] || '') + '</svg>';
    }

    /**
     * Build the reaction component HTML for a comment.
     *
     * Structure:
     *   .vibe-reactions
     *     .vibe-reaction-summary   ← always visible: shows top emoji + total count
     *     .vibe-reaction-picker    ← hidden; expands when summary is tapped
     *
     * After choosing a reaction the picker closes and the summary updates.
     * No absolute positioning - fully inline, no overflow concerns.
     */
    function getSortedReactions(reactions) {
        return REACTION_DEFS
            .map(function(def) {
                return { def: def, count: parseInt((reactions || {})[def.type] || 0, 10) };
            })
            .filter(function(r) { return r.count > 0; })
            .sort(function(a, b) { return b.count - a.count; });
    }

    // Summary is ALWAYS: stacked emoji bubbles + one aggregate total.
    // Per-type counts only appear inside the picker - never in this button.
    function buildSummaryInner(sorted, userReaction) {
        if (sorted.length === 0) {
            return '<span class="vibe-rx-icon">' + rxSvg('neutral') + '</span>' +
                   '<span class="vibe-rx-label">React</span>';
        }
        var total   = sorted.reduce(function(t, r) { return t + r.count; }, 0);
        // v3.20.20 (King: FB Lite stacked reactions): each bubble carries a
        // .vibe-rx-t-<type> class so the theme skin paints Facebook's disc
        // colors (blue/red/gold/yellow). The glyph is ALWAYS the SVG set -
        // device emoji are intrinsically colored and CSS cannot make them
        // white-on-disc; the picker keeps emoji-first via rxIcon().
        var bubbles = sorted.slice(0, 3).map(function(r) {
            return '<span class="vibe-rx-bubble vibe-rx-t-' + r.def.type + (userReaction === r.def.type ? ' vibe-rx-mine' : '') + '">' + rxSvg(r.def.type) + '</span>';
        }).join('');
        return '<span class="vibe-rx-stack">' + bubbles + '</span>' +
               '<span class="vibe-rx-total">' + total + '</span>';
    }

    /**
     * Build the reaction component HTML - returns TWO separate strings.
     *
     *   summaryHtml → .vibe-reactions wrapper + compact summary button
     *                 goes INSIDE the footer flex row
     *   pickerHtml  → .vibe-reaction-picker with 4 emoji option buttons
     *                 goes OUTSIDE the footer, between content and footer
     *
     * Keeping picker outside the footer eliminates the layout-blowout bug
     * where the picker was a flex sibling of Reply and Pin on mobile.
     */
    function buildReactionBar(cid, reactions, userReaction) {
        var sorted = getSortedReactions(reactions);
        var total  = sorted.reduce(function(t, r) { return t + r.count; }, 0);

        var summaryHtml =
            '<div class="vibe-reactions"' +
            ' data-comment-id="' + cid + '"' +
            ' data-total-reactions="' + total + '">' +
                '<button type="button"' +
                ' class="vibe-reaction-summary' + (userReaction ? ' vibe-has-reaction' : '') + '"' +
                ' data-comment-id="' + cid + '"' +
                ' aria-label="React to this comment"' +
                ' aria-expanded="false">' +
                buildSummaryInner(sorted, userReaction) +
                '</button>' +
            '</div>';

        var pickerBtns = REACTION_DEFS.map(function(def) {
            var count    = parseInt((reactions || {})[def.type] || 0, 10);
            var isActive = userReaction === def.type;
            return '<button type="button"' +
                   ' class="vibe-reaction-option' + (isActive ? ' vibe-active-reaction' : '') + '"' +
                   ' data-comment-id="' + cid + '"' +
                   ' data-type="' + def.type + '"' +
                   ' title="' + escapeHtml(def.label) + '"' +
                   ' aria-label="' + escapeHtml(def.label) + ' - ' + count + '">' +
                   '<span class="vibe-rx-picker-emoji">' + rxSvg(def.type) + '</span>' +
                   '<span class="vibe-rx-picker-n">' + (count || '') + '</span>' +
                   '</button>';
        }).join('');

        var pickerHtml =
            '<div class="vibe-reaction-picker"' +
            ' data-comment-id="' + cid + '" hidden>' +
            pickerBtns +
            '</div>';

        return { summaryHtml: summaryHtml, pickerHtml: pickerHtml };
    }
    let originalFormParent = null;
    let lastCheckTime = Math.floor(Date.now() / 1000);
    let lastPollTime  = 0;
    let pollInterval  = null;
    let knownCommentIds = new Set();
    let currentPage = 1;
    let hasMorePages = false; // Set by initComments() after first fetch
    let isLoadingMore = false;
    // Tracks the active sort mode so loadMoreComments() knows whether newly
    // fetched comments need to be re-sorted into the current view or can be
    // appended as-is. See initSortToggle() (sets this on every click) and
    // loadMoreComments() (reads it after appending a new page).
    let currentSortMode = 'newest'; // matches load_comments()'s server-side default order
    // v3.20.19 (King: "empty search results with load more button also brought
    // a result in empty search"): true while the list shows SEARCH results or a
    // local filter - loadMoreComments() appends UNFILTERED thread pages, which
    // polluted the results view. Guarded everywhere, and the load-more wrap is
    // hidden for the whole search session.
    let searchFilterActive = false;

    // PORT SEAM (lazy-load, King 2026-09-26): this module can be injected
    // AFTER DOMContentLoaded by the component's stub (Load Comments is
    // lazy), so the boot body is a named function dispatched on either
    // path. See the readyState dispatch at the bottom of the file.
    function boot() {
        // Display OAuth redirect-back errors (L4 fix - oauth_error() redirects
        // here with ?vibe_auth_error=message instead of calling wp_die()).
        var urlParams = new URLSearchParams(window.location.search);
        var authError = urlParams.get('vibe_auth_error');
        if (authError) {
            showError(decodeURIComponent(authError));
            // Remove the query param from the URL without a page reload.
            var cleanUrl = window.location.pathname +
                window.location.search.replace(/([?&])vibe_auth_error=[^&]*/g, '').replace(/^&/, '?');
            history.replaceState(null, '', cleanUrl || window.location.pathname);
        }
        // Count is rendered statically by PHP from the vibe_comment_count_{id}
        // option (may be stale by up to one comment if a new one landed since
        // the page was last cached). fetchCommentCount() below patches the
        // heading to the live value, decoupled from the page cache entirely -
        // see get_comment_count() in class-ajax-handler.php (v3.3.3) for why
        // this replaced a full-page purge on every comment.
        fetchCommentCount();
        initCommentsTrigger();
        // PORT SEAM (v1 bootstrap): only the v1 inits run. The held features
        // (mentions, reply push, edit window, sort, search, pin, notify, Q&A,
        // Google auth, security-token/session refresh, live polling, reaction sync)
        // stay defined below but are never invoked.
        initReactions();
        initReplies();
        initViewReplies();
        initRelativeTime();

        // Retry button inside error list items.
        document.addEventListener('click', function(e) {
            if (e.target.classList.contains('vibe-retry-btn')) location.reload();
        });
        initForm();
        initGuestToggle();
        // initLivePolling() intentionally NOT here - it starts inside
        // initCommentsTrigger's onLoaded callback so polling only fires
        // after the user explicitly loads comments. See B1 fix.
        initLoadMore();
        restoreGuestIdentity();
        initGuestAutoSave();
        initCharCounter();

        // King's order 2026-09-26 (reduce DB hits): the comment count fetch
        // no longer fires on every page view. The build bakes the count into
        // the heading; the live patch now waits until the comments section is
        // near the viewport (200px rootMargin) - readers who never scroll
        // down cost the database nothing. No-IO browsers fall back to the
        // eager fetch (old behaviour) rather than a stale count.
        var countSection = document.getElementById('vibe-comments');
        if (countSection && 'IntersectionObserver' in window) {
            var countIO = new IntersectionObserver(function(entries) {
                if (entries[0] && entries[0].isIntersecting) {
                    countIO.disconnect();
                    fetchCommentCount();
                }
            }, { rootMargin: '200px 0px' });
            countIO.observe(countSection);
        } else {
            fetchCommentCount();
        }

        // PORT SEAM (lazy-load): if the stub injected this module BECAUSE the
        // reader already clicked Load Comments, replay that intent now that
        // the trigger listener is bound - one press, one load.
        if (window.__vibeLoadRequested) {
            window.__vibeLoadRequested = false;
            var loadBtn = document.getElementById('vibe-load-comments-btn');
            if (loadBtn && !loadBtn.disabled) loadBtn.click();
        }
    }

    // Dispatch: DOM already interactive/complete (lazy injection after
    // DOMContentLoaded) runs boot() immediately; otherwise wait for the
    // event exactly as the plugin did.
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

    /* ══════════════════════════════════════════════════════════════════════
     * REPLY PUSH OPT-IN (v3.7.0) - "Notify me about replies"
     * ══════════════════════════════════════════════════════════════════════
     *
     * Flow (the dead-bell law enforced: requestPermission() ALWAYS before
     * pushManager.subscribe() - subscribing without asking NEVER shows the
     * OS prompt and silently fails with NotAllowedError):
     *   1. User ticks the checkbox → permission prompt (user gesture).
     *   2. Granted → subscribe with the theme's VAPID key (the SAME
     *      subscription the site bell uses - one per origin + sw.js; the
     *      routing happens server-side, see class-reply-push.php).
     *   3. The subscription object is held in memory and attached to the
     *      submit payload as vibe_reply_push{endpoint,p256dh,auth}.
     *   4. Server stores it on the comment; a reply's approval pushes.
     *
     * Un-tick → drop the in-memory subscription (server meta is only ever
     * written on submit, so an un-tick before posting stores nothing - the
     * honest opt-out; after posting, the site bell's own unsubscribe
     * governs the browser side and 410-prune cleans the comment meta).
     *
     * The feature only arms when config.replyPush is truthy (theme rail
     * present). On denial the checkbox un-checks itself with an inline
     * note - never a dead-looking UI.
     */
    var replyPushSub = null;

    function urlBase64ToUint8Array(b64) {
        var padding = '='.repeat((4 - (b64.length % 4)) % 4);
        var base64 = (b64 + padding).replace(/-/g, '+').replace(/_/g, '/');
        var raw = window.atob(base64);
        var output = new Uint8Array(raw.length);
        for (var i = 0; i < raw.length; i++) {
            output[i] = raw.charCodeAt(i);
        }
        return output;
    }

    function initReplyPush() {
        var box = document.getElementById('vibe-reply-push-checkbox');
        var note = document.getElementById('vibe-reply-push-note');
        if (!box || !config.replyPush || !config.replyPush.publicKey) {
            return; // feature unarmed - markup is already absent server-side
        }

        box.addEventListener('change', function() {
            if (!box.checked) {
                replyPushSub = null;
                if (note) note.hidden = true;
                return;
            }
            // Only browsers that can push at all.
            if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
                box.checked = false;
                if (note) {
                    note.textContent = str('noPushSupport', 'This browser does not support notifications.');
                    note.hidden = false;
                }
                return;
            }
            Notification.requestPermission().then(function(permission) {
                if (permission !== 'granted') {
                    box.checked = false;
                    if (note) {
                        note.textContent = permission === 'denied'
                            ? str('pushBlocked', 'Notifications are blocked for this site in your browser settings.')
                            : 'Notifications stayed off: turn them on in your browser settings to retry.';
                        note.hidden = false;
                    }
                    return;
                }
                navigator.serviceWorker.ready.then(function(reg) {
                    // Reuse the existing subscription when the browser already
                    // has one for this origin - subscribing again on an active
                    // subscription is a no-op that can race the bell.
                    return reg.pushManager.getSubscription().then(function(existing) {
                        if (existing) return existing;
                        return reg.pushManager.subscribe({
                            userVisibleOnly: true,
                            applicationServerKey: urlBase64ToUint8Array(config.replyPush.publicKey)
                        });
                    });
                }).then(function(sub) {
                    replyPushSub = sub;
                    if (note) {
                        note.textContent = str('pushWillNotify', 'We\'ll notify you on this device when someone replies.');
                        note.hidden = false;
                    }
                }).catch(function() {
                    box.checked = false;
                    replyPushSub = null;
                    if (note) {
                        note.textContent = str('pushEnableFail', 'Couldn\'t turn on notifications on this device.');
                        note.hidden = false;
                    }
                });
            });
        });
    }

    /* ══════════════════════════════════════════════════════════════════════
     * MENTIONS (v3.8.0) - @Name pills + autocomplete dropdown.
     *
     * Pills are render-time only: comment_content keeps plain "@Name" in
     * the DB, so feeds/admin/no-JS renderers show natural plaintext. The
     * pillify pass runs between renderMarkdown() and linkify() and never
     * touches tag segments (split-on-tags) - hrefs/attributes are safe.
     *
     * The author set merges the server seed (config.mentions.authors, with
     * comment ids) with a live DOM scan of .vibe-comment-author cites, so
     * the dropdown is current even mid-poll, before any server round-trip.
     * ════════════════════════════════════════════════════════════════════ */
    var mentionDrop = null;   // live dropdown element (or null)
    var mentionIdx  = 0;      // highlighted row while open
    var mentionRows = [];     // current candidate rows

    /**
     * Merged, deduped, longest-name-first author list for pill rendering
     * and the dropdown. Server seed first (fresh page), then a DOM scan
     * (picks up authors added since page load / mid-poll).
     */
    function mentionAuthors() {
        var seen = {};
        var list = [];
        function add(name) {
            name = (name || '').trim();
            if (!name) return;
            var k = name.toLowerCase();
            if (seen[k]) return;
            seen[k] = true;
            list.push(name);
        }
        if (config.mentions && config.mentions.authors) {
            config.mentions.authors.forEach(function(a) { add(a.name); });
        }
        // Live DOM scan - rendered cites are the freshest source.
        var cites = document.querySelectorAll('.vibe-comment-author');
        for (var i = 0; i < cites.length; i++) add(cites[i].textContent);
        // Longest first so "Ada Lovelace" wins over "Ada".
        list.sort(function(a, b) { return b.length - a.length; });
        return list;
    }

    function mentionIsWordChar(c) {
        if (!c) return false;
        return /[A-Za-z0-9_]/.test(c) || c.charCodeAt(0) > 127;
    }

    function mentionPillHtml(name) {
        return '<span class="vibe-mention" data-name="' + escapeHtml(name) + '">@'
            + escapeHtml(name) + '</span>';
    }

    /**
     * Pillify one text segment (between tags). Per-@ position, try tokens
     * longest-first; both boundary guards must hold (mirrors the PHP
     * parser exactly - server and client see the same mentions).
     */
    function mentionTransformSegment(text, tokens) {
        if (text.indexOf('@') === -1) return text;
        var out = '';
        var pos = 0;
        while (pos < text.length) {
            var at = text.indexOf('@', pos);
            if (at === -1) { out += text.slice(pos); break; }
            var hit = null;
            for (var t = 0; t < tokens.length; t++) {
                var tok = tokens[t];
                if (text.substr(at, tok.token.length) !== tok.token) continue;
                var after = at + tok.token.length;
                var beforeOk = at === 0 || !mentionIsWordChar(text.charAt(at - 1));
                var afterOk  = after >= text.length || !mentionIsWordChar(text.charAt(after));
                if (beforeOk && afterOk) { hit = tok; break; }
            }
            if (hit) {
                out += text.slice(pos, at) + mentionPillHtml(hit.name);
                pos = at + hit.token.length;
            } else {
                out += text.slice(pos, at + 1);
                pos = at + 1;
            }
        }
        return out;
    }

    /**
     * Pillify @mentions in already-escaped comment HTML. Splits on tags
     * so nothing inside attributes/URLs is ever rewritten; skips <code>
     * spans (a mention inside backticks is code, not a social pill).
     */
    function pillifyMentions(html) {
        var names = mentionAuthors();
        if (!names.length || html.indexOf('@') === -1) return html;
        // Pre-build token variants: the raw name and its escapeHtml() form
        // (the segment text is post-escape, so "&" in a name is "&amp;").
        var tokens = [];
        names.forEach(function(name) {
            var esc = escapeHtml(name);
            if (esc !== name) {
                tokens.push({ token: '@' + esc, name: name });
            }
            tokens.push({ token: '@' + name, name: name });
        });
        tokens.sort(function(a, b) { return b.token.length - a.token.length; });

        var parts = html.split(/(<[^>]*>)/);
        var inCode = false;
        for (var i = 0; i < parts.length; i++) {
            if (i % 2 === 1) {
                // Tag segment - track code-span state only.
                if (/^<code[\s>]/i.test(parts[i])) inCode = true;
                else if (/^<\/code/i.test(parts[i])) inCode = false;
            } else if (!inCode) {
                parts[i] = mentionTransformSegment(parts[i], tokens);
            }
        }
        return parts.join('');
    }

    /* ── Autocomplete dropdown ─────────────────────────────────────────── */

    function mentionCloseDrop() {
        if (mentionDrop) {
            mentionDrop.remove();
            mentionDrop = null;
            mentionRows = [];
        }
    }

    /**
     * The @-fragment the caret sits in, or null. Fragment may contain
     * spaces (multi-word names) but no newlines; the char before @ must
     * not be a word char (so emails never trigger the dropdown).
     */
    function mentionFragment(textarea) {
        var upto = textarea.value.slice(0, textarea.selectionStart);
        var m = upto.match(/@([^\n@]*)$/);
        if (!m) return null;
        var atPos = upto.length - m[0].length;
        if (atPos > 0 && mentionIsWordChar(textarea.value.charAt(atPos - 1))) return null;
        return m[1];
    }

    function mentionCandidates(frag) {
        var self = '';
        var authorInput = document.getElementById('vibe-author');
        if (authorInput) self = authorInput.value.trim().toLowerCase();
        var fl = frag.toLowerCase();
        var out = [];
        mentionAuthors().forEach(function(name) {
            if (out.length >= 8) return;
            if (self && name.toLowerCase() === self) return; // self-mention is a no-op
            if (name.toLowerCase().indexOf(fl) === 0) out.push(name);
        });
        return out;
    }

    function mentionOpenDrop(textarea, frag) {
        var candidates = mentionCandidates(frag);
        mentionCloseDrop();
        if (!candidates.length) return;

        mentionDrop = document.createElement('div');
        mentionDrop.className = 'vibe-mention-drop';
        mentionDrop.setAttribute('role', 'listbox');
        mentionDrop.id = 'vibe-mention-drop';

        candidates.forEach(function(name, i) {
            var row = document.createElement('button');
            row.type = 'button';
            row.className = 'vibe-mention-row' + (i === 0 ? ' vibe-mention-active' : '');
            row.setAttribute('role', 'option');
            row.textContent = '@' + name; // textContent - never innerHTML
            row.addEventListener('mousedown', function(e) {
                // mousedown (not click) fires before the textarea blurs.
                e.preventDefault();
                mentionInsert(textarea, name);
            });
            mentionDrop.appendChild(row);
        });

        mentionIdx = 0;
        mentionRows = Array.prototype.slice.call(mentionDrop.children);

        // v3.14.1 FIX (King-reported "never saw" the mention dropdown): the
        // old code did `rect.bottom + window.scrollY` on a position:fixed
        // element. getBoundingClientRect() is VIEWPORT space; position:fixed
        // anchors to the VIEWPORT. Adding scrollY pushed the dropdown that
        // many pixels below the caret - on a long page scrolled to the
        // comments it rendered thousands of pixels off-screen, invisible.
        // Correct math: anchor at the textarea's viewport rect, flip up when
        // the dropdown would clip the bottom edge, clamp to the sides.
        var rect = textarea.getBoundingClientRect();
        var vh = window.innerHeight || document.documentElement.clientHeight;
        // measure AFTER append (fixed elements size once in the DOM)
        document.body.appendChild(mentionDrop);
        var dh = mentionDrop.offsetHeight || 120;
        var top;
        if (rect.bottom + dh + 12 <= vh) {
            top = rect.bottom + 4;            // below the caret, fully visible
        } else if (rect.top - dh - 12 >= 0) {
            top = rect.top - dh - 4;          // flip above the caret
        } else {
            top = Math.max(8, vh - dh - 12);  // last resort: bottom of viewport
        }
        mentionDrop.style.top  = top + 'px';
        mentionDrop.style.left = Math.max(8, Math.min(rect.left, (window.innerWidth || document.documentElement.clientWidth) - mentionDrop.offsetWidth - 12)) + 'px';
    }

    function mentionInsert(textarea, name) {
        var upto = textarea.value.slice(0, textarea.selectionStart);
        var from = upto.lastIndexOf('@');
        // Guard: the char before @ must still pass the boundary check.
        if (from > 0 && mentionIsWordChar(textarea.value.charAt(from - 1))) return;
        var after = textarea.value.slice(textarea.selectionStart);
        textarea.value = textarea.value.slice(0, from) + '@' + name + ' ' + after;
        var caret = from + name.length + 2;
        textarea.setSelectionRange(caret, caret);
        textarea.focus();
        mentionCloseDrop();
        textarea.dispatchEvent(new Event('input', { bubbles: true })); // char counter etc.
    }

    function mentionHighlight() {
        mentionRows.forEach(function(r, i) {
            r.classList.toggle('vibe-mention-active', i === mentionIdx);
        });
        var active = mentionRows[mentionIdx];
        if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
    }

    // v3.19.3 a11y (WCAG 2.3.3): JS-driven smooth scrolling must respect
    // prefers-reduced-motion the same way the CSS guard governs animations.
    var motionOK = null;
    function scrollBehavior() {
        if (motionOK === null) {
            motionOK = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
        }
        return motionOK ? 'smooth' : 'auto';
    }

    function initMentions() {
        var textarea = document.getElementById('vibe-comment-content');
        if (!textarea) return;

        textarea.addEventListener('input', function() {
            var frag = mentionFragment(textarea);
            if (frag === null) { mentionCloseDrop(); return; }
            mentionOpenDrop(textarea, frag);
        });

        textarea.addEventListener('keydown', function(e) {
            if (!mentionDrop) return;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                mentionIdx = (mentionIdx + (e.key === 'ArrowDown' ? 1 : -1) + mentionRows.length) % mentionRows.length;
                mentionHighlight();
            } else if (e.key === 'Enter' || e.key === 'Tab') {
                e.preventDefault();
                if (mentionRows[mentionIdx]) mentionInsert(textarea, mentionRows[mentionIdx].textContent.slice(1));
            } else if (e.key === 'Escape') {
                mentionCloseDrop();
            }
        });

        document.addEventListener('click', function(e) {
            if (mentionDrop && !mentionDrop.contains(e.target)) mentionCloseDrop();
        });

        // v3.19.3 a11y (WCAG 2.1.2): Escape closes any open reaction picker
        // and returns focus to its trigger - mirrors the mention dropdown's
        // Escape handling.
        document.addEventListener('keydown', function(e) {
            if (e.key !== 'Escape') return;
            var openPicker = document.querySelector('.vibe-reaction-picker:not([hidden])');
            if (!openPicker) return;
            openPicker.hidden = true;
            var art = openPicker.closest('article.vibe-comment-body');
            var trig = art && art.querySelector('.vibe-reaction-summary');
            if (trig) { trig.setAttribute('aria-expanded', 'false'); trig.focus(); }
        });
    }

    /**
     * Single source of truth for "N Comments" heading text - localized via
     * config.oneCommentText / config.manyCommentsTemplate (populated from
     * PHP's __() in vibe-comments.php), matching templates/comments.php's
     * own 3-way branch exactly (0/1/many) so server and client never disagree.
     *
     * count === 0 returns '' (empty) rather than a "No comments yet" string -
     * setting an empty heading auto-hides it via the
     * `.vibe-comments-title:empty { display:none }` CSS rule, AND avoids
     * duplicating the empty-state block's own "Be the first to share your
     * thoughts" messaging that already appears directly below the heading
     * once Load Comments is clicked on a 0-comment post.
     *
     * Before this existed, FOUR separate call sites (fetchCommentCount,
     * initComments, incrementCommentHeading, plus the PHP template) each
     * reimplemented this pluralization independently - two of them
     * (initComments, incrementCommentHeading) hardcoded English text that
     * silently overwrote whatever this function or PHP had already
     * correctly localized, the moment a user clicked Load Comments or
     * posted a new comment. Consolidated to this one function so there is
     * exactly one place this logic can drift out of sync with the server.
     *
     * @param  {number} count
     * @return {string}
     */
    function commentCountText(count) {
        if (count === 0) return '';
        if (count === 1) return config.oneCommentText || '1 Comment';
        var tpl = config.manyCommentsTemplate || '%s Comments';
        return tpl.replace('%s', count.toLocaleString());
    }

    /**
     * Decoupled comment-count refresh (v3.3.3).
     *
     * Fires on every page load, independent of the "Load Comments" click.
     * Fetches the live count from get_comment_count() - a tiny, cache-backed
     * read (see its PHP docblock for the full scalability design) - and
     * patches the heading text if it differs from what PHP baked into the
     * cached page.
     *
     * Setting .textContent on the heading also auto-reveals it via the
     * `.vibe-comments-title:empty { display:none }` CSS rule - no separate
     * visibility toggle needed for the very-first-comment case (0 → 1).
     */
    function fetchCommentCount() {
        var heading = document.getElementById('vibe-comments-title');
        if (!heading || !config.postSlug) return;

        var url = apiUrl('/count?post=' + encodeURIComponent(config.postSlug));

        fetchWithTimeout(url, {}, 8000)
        .then(function(res) { return res.json(); })
        .then(function(result) {
            if (!result.success || typeof result.data.count !== 'number') return;
            var text = commentCountText(result.data.count);
            if (heading.textContent !== text) {
                heading.textContent = text;
            }
        })
        .catch(function(err) {
            // Failure here is genuinely low-stakes for a normal visitor - the
            // PHP-rendered count stays visible, just possibly stale by one
            // comment, so this stays silent by default. Gated behind
            // config.debug so a developer who deliberately turned on
            // VIBE_COMMENTS_DEBUG_TOOLS can actually see it happened, rather
            // than this being unconditionally and permanently invisible.
            if (config.debug) { console.warn('Vibe Comments: fetchCommentCount failed', err); }
        });
    }

    /**
     * Render basic Markdown to safe HTML.
     * Supports: **bold**, *italic*, `code`, > blockquote, bare URLs.
     * HTML-escapes input first so no XSS is possible from comment content.
     */
    function renderMarkdown(text) {
        if (!text) return '';

        // 1. Escape HTML to prevent XSS (> becomes &gt; etc.)
        text = escapeHtml(text);

        // 2. Block-level: blockquotes - lines starting with &gt;
        var lines   = text.split('\n');
        var out     = [];
        var inBQ    = false;
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (/^&gt;\s?/.test(line)) {
                if (!inBQ) { out.push('<blockquote>'); inBQ = true; }
                out.push(line.replace(/^&gt;\s?/, '') + '\n');
            } else {
                if (inBQ) { out.push('</blockquote>'); inBQ = false; }
                out.push(line + '\n');
            }
        }
        if (inBQ) out.push('</blockquote>');
        text = out.join('');

        // 3. Inline: code first (prevents bold/italic inside code spans)
        text = text.replace(/`([^`\n]+)`/g, '<code>$1</code>');
        text = text.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
        text = text.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

        // 4. Paragraph breaks - outside blockquote tags
        text = text.replace(/\n\n/g, '</p><p>');
        text = text.replace(/\n/g, '<br>');

        // 5. Wrap and fix blockquote nesting inside <p>
        text = '<p>' + text + '</p>';
        text = text.replace(/<p>(<blockquote>)/g, '$1');
        text = text.replace(/(<\/blockquote>)<\/p>/g, '$1');
        text = text.replace(/<p>\s*<\/p>/g, '');

        return text;
    }

    /** Convert bare https?:// URLs in processed HTML to clickable links. XSS-safe.
     *
     * Runs AFTER escapeHtml(), so & in URLs becomes &amp;. Removing & from the
     * exclusion set lets the regex capture full query strings - the browser correctly
     * decodes &amp; in href attributes as &, producing the correct URL. Link text
     * will display &amp; literally, which is a minor cosmetic issue but the link works.
     */
    function linkify(html) {
        return html.replace(
            /(https?:\/\/[^\s<>"]+)/gi,
            '<a href="$1" target="_blank" rel="noopener noreferrer ugc">$1</a>'
        );
    }

    /**
     * fetch() wrapper with AbortController timeout.
     * Prevents zombie requests hanging indefinitely on slow/dead servers.
     */
    function fetchWithTimeout(url, options, ms) {
        // v3.19.4 Cross-Browser Audit #8: AbortController shipped Safari
        // 11.1 / Chrome 66 - on older engines the constructor threw and
        // killed all 14 call sites at construction. Degrade to a plain
        // fetch (no timeout) there; modern engines are unchanged. Same
        // feature-detect discipline the push checkbox already uses for
        // 'PushManager' in window.
        if (typeof AbortController === 'undefined') {
            return fetch(url, withGuestHeader(options || {})).then(captureGuestHeader);
        }
        var ctrl = new AbortController();
        var tid  = setTimeout(function() { ctrl.abort(); }, ms || 15000);
        var opts = withGuestHeader(Object.assign({}, options || {}, { signal: ctrl.signal }));
        return fetch(url, opts).then(captureGuestHeader).finally(function() { clearTimeout(tid); });
    }

    /* ── v0.7.56 · the Worker-minted guest identity (X-Vibe-Guest) ────────────
       The Worker binds an identity on FIRST USE (a write) and returns it in
       the X-Vibe-Guest response header; on reads it validates but never
       mints. The client's side of that contract is store-and-echo:

         captureGuestHeader(res) - after every response, if the Worker sent
           X-Vibe-Guest, keep it in sessionStorage (vibe_guest_identity).
           Session-scoped like vibe_guest_email (2026-10-03 audit pattern):
           it dies with the tab, never persisted forever.
         withGuestHeader(opts)   - before every request, echo the stored
           identity as the X-Vibe-Guest request header when one is held.
           Writes MUST carry it (identity continuity across IP/UA churn);
           reads MAY carry it - the Worker validates and never mints on
           reads, so echoing on reads is inert.

       No API semantics change: an absent header means the Worker simply
       mints on the next write, exactly as today. NOTE (deploy pairing): for
       a cross-origin Worker the header must also appear in the response's
       Access-Control-Expose-Headers, or browsers hide it from
       response.headers.get() - server-side concern, outside this file. */
    var GUEST_HEADER_KEY = 'vibe_guest_identity';

    function captureGuestHeader(res) {
        try {
            if (res && res.headers && typeof res.headers.get === 'function') {
                var minted = res.headers.get('X-Vibe-Guest');
                if (minted) sessionStorage.setItem(GUEST_HEADER_KEY, minted);
            }
        } catch (e) { /* storage unavailable (private browsing) - echo degrades to off */ }
        return res;
    }

    function withGuestHeader(opts) {
        try {
            var held = sessionStorage.getItem(GUEST_HEADER_KEY);
            if (held) {
                var headers = Object.assign({}, opts.headers || {});
                if (!headers['X-Vibe-Guest']) headers['X-Vibe-Guest'] = held;
                return Object.assign({}, opts, { headers: headers });
            }
        } catch (e) { /* storage unavailable */ }
        return opts;
    }

    /**
     * LIVE POLLING: Check for new comments and updated likes
     */
    function initLivePolling() {
        if (!config.postSlug) return;

        pollInterval = setInterval(function() {
            checkNewComments();
            syncReactions();
            lastPollTime = Date.now();
        }, 30000);

        // Throttle visibility-triggered polls - don't fire if polled within last 30s.
        document.addEventListener('visibilitychange', function() {
            if (!document.hidden && (Date.now() - lastPollTime) >= 30000) {
                checkNewComments();
                syncReactions();
                lastPollTime = Date.now();
            }
        });
    }

    function checkNewComments() {
        // Collect all visible comment IDs so the server returns fresh
        // reaction counts for them in the same request - no separate
        // syncReactions() call needed on each poll interval.
        var bars = document.querySelectorAll('.vibe-reactions[data-comment-id]');
        // PORT SEAM: reuses the v1 load endpoint (there is no separate poll route).
        var url  = apiUrl('/comments?post=' + encodeURIComponent(config.postSlug))
                 + '&since=' + lastCheckTime + '&per_page=20&order=desc&_=' + Date.now();
        if (!config.isLoggedIn) { url += '&vibe_guest_id=' + encodeURIComponent(getGuestId()); }
        bars.forEach(function(bar) {
            var id = parseInt(bar.dataset.commentId, 10);
            if (id) url += '&comment_ids[]=' + id;
        });

        fetchWithTimeout(url, {}, 10000)
        .then(function(res) { return res.json(); })
        .then(function(result) {
            if (!result.success || !result.data) return;
            var data = result.data;

            // Process new comments (existing behaviour).
            if (data.comments && data.comments.length > 0) {
                var incoming = [];
                data.comments.forEach(function(comment) {
                    if (!knownCommentIds.has(comment.id)) {
                        incoming.push(comment);
                        knownCommentIds.add(comment.id);
                    }
                });
                if (incoming.length > 0) showNewCommentsBanner(incoming);
            }

            // Refresh reaction counts for all visible comments.
            // getUserReactionFromDOM() preserves whatever the user has selected -
            // the poll never overwrites their active state or closes an open picker.
            if (data.reaction_counts) {
                Object.keys(data.reaction_counts).forEach(function(id) {
                    updateReactionDisplay(
                        id,
                        data.reaction_counts[id],
                        getUserReactionFromDOM(id),
                        false  // never close picker on polling update
                    );
                });
            }

            lastCheckTime = data.timestamp || Math.floor(Date.now() / 1000);
        })
        .catch(function(err) {
            console.error('Live poll failed:', err);
        });
    }

    function showNewCommentsBanner(comments) {
        var existing = document.getElementById('vibe-new-banner');
        if (existing) {
            // Accumulate - update the count and append to pending buffer
            var pending = existing._pendingComments || [];
            existing._pendingComments = pending.concat(comments);
            var total = existing._pendingComments.length;
            var label = existing.querySelector('.vibe-banner-label');
            if (label) label.textContent = '\u2191 ' + total + ' new comment' + (total !== 1 ? 's' : '') + ' - click to load';
            return;
        }

        var list = document.querySelector('.vibe-comment-list');
        if (!list) return;

        var banner = document.createElement('div');
        banner.id = 'vibe-new-banner';
        banner.className = 'vibe-new-banner';
        // A2 fix: without these, a screen reader user gets no notification at
        // all that new comments arrived - the banner is purely a visual DOM
        // insertion with nothing announcing it. role="status" + aria-live
        // means assistive tech announces the label text the moment it's set,
        // matching how sighted users notice the banner appearing.
        banner.setAttribute('role', 'status');
        banner.setAttribute('aria-live', 'polite');
        banner._pendingComments = comments;

        var label = document.createElement('span');
        label.className = 'vibe-banner-label';
        var n = comments.length;
        label.textContent = '\u2191 ' + n + ' new comment' + (n !== 1 ? 's' : '') + ' - click to load';
        banner.appendChild(label);

        banner.addEventListener('click', function() {
            var pending = banner._pendingComments || [];
            pending.forEach(function(c) {
                appendComment(c, c.parent, false);
            });
            banner.remove();
            hoistPinnedComments();
        });

        list.parentNode.insertBefore(banner, list);
    }

    /**
     * After rendering the initial comment list, sync reaction state from the server.
     * One POST fetches all counts + the current user's reactions in two DB queries.
     */
    function syncReactions() {
        var bars = document.querySelectorAll('.vibe-reactions[data-comment-id]');
        var commentIds = [];
        bars.forEach(function(bar) {
            var id = parseInt(bar.dataset.commentId, 10);
            if (id) commentIds.push(id);
        });
        if (commentIds.length === 0) return;

        // PORT SEAM: the WP bulk reaction-sync action has no v1 Worker
        // route. Guests get user_reaction embedded in the load response, and
        // config.isLoggedIn is always false on the static site, so this path
        // is retained but never reached (syncReactions() is not in the v1
        // bootstrap either).
        var params = new URLSearchParams();
        // Send vibe_guest_id so guest reaction state is correct even when a
        // non-logged-in user somehow triggers this path. Ignored server-side
        // for logged-in users (user_id > 0 takes precedence).
        var gid = getGuestId();
        if (gid) params.append('vibe_guest_id', gid);
        commentIds.forEach(function(id) { params.append('comment_ids[]', id); });

        fetchWithTimeout(apiUrl('/comments/reactions'), {
            method:  'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body:    params,
        }, 10000)
        .then(function(res) { return res.json(); })
        .then(function(result) {
            if (result.success && result.data && result.data.likes) {
                Object.keys(result.data.likes).forEach(function(id) {
                    var d = result.data.likes[id];
                    updateReactionDisplay(id, d.reactions, d.user_reaction);
                });
            }
        })
        .catch(function(err) { console.error('Reaction sync failed:', err); });
    }

    /**
     * Read the user's currently active reaction for a comment from the DOM.
     * Used by the polling cycle to preserve user state when refreshing counts.
     */
    function getUserReactionFromDOM(commentId) {
        var article = document.getElementById('div-comment-' + commentId);
        if (!article) return null;
        var active = article.querySelector('.vibe-reaction-option.vibe-active-reaction');
        return active ? (active.dataset.type || null) : null;
    }

    function updateReactionDisplay(commentId, reactions, userReaction, closePicker) {
        // closePicker defaults to true. Pass false from polling updates so
        // an open picker isn't slammed shut mid-user-interaction.
        if (closePicker === undefined) closePicker = true;
        var article = document.getElementById('div-comment-' + commentId);
        if (!article) return;

        var bar     = article.querySelector('.vibe-reactions');
        var summary = article.querySelector('.vibe-reaction-summary');
        var picker  = article.querySelector('.vibe-reaction-picker');

        var sorted = getSortedReactions(reactions);
        var total  = sorted.reduce(function(t, r) { return t + r.count; }, 0);

        if (bar) bar.dataset.totalReactions = total;

        // ── Summary - always stacked bubbles + total, never scatters ─────
        // Rebuilding innerHTML is atomic; avoids any flash of stale state.
        if (summary) {
            var wasReacted = summary.classList.contains('vibe-has-reaction');
            summary.innerHTML = buildSummaryInner(sorted, userReaction);
            summary.classList.toggle('vibe-has-reaction', !!userReaction);
            summary.setAttribute('aria-expanded', 'false');

            if (userReaction && !wasReacted) {
                summary.classList.add('vibe-reaction-pulse');
                setTimeout(function() { summary.classList.remove('vibe-reaction-pulse'); }, 450);
            }
        }

        // ── Picker - sync each option's count + active state, then close ─
        // The per-type counts live HERE, below each emoji, not in the summary.
        if (picker) {
            REACTION_DEFS.forEach(function(def) {
                var opt = picker.querySelector('.vibe-reaction-option[data-type="' + def.type + '"]');
                if (!opt) return;
                var count = parseInt((reactions || {})[def.type] || 0, 10);
                opt.classList.toggle('vibe-active-reaction', userReaction === def.type);
                opt.setAttribute('aria-label', escapeHtml(def.label) + ' - ' + count);
                var nEl = opt.querySelector('.vibe-rx-picker-n');
                if (nEl) nEl.textContent = count || '';
            });
            if (closePicker) picker.hidden = true;
            // v3.19.3 a11y: aria-expanded must mirror the picker's REAL state -
            // previously reset to "false" unconditionally, reporting collapsed
            // while the picker stayed open on the success path.
            if (summary) summary.setAttribute('aria-expanded', String(!picker.hidden));
        }
    }

    /**
     * AJAX LOAD MORE: Pagination without page reload
     */
    function initLoadMore() {
        const btn = document.getElementById('vibe-load-more');
        if (!btn) return;

        btn.addEventListener('click', function() {
            if (isLoadingMore || !hasMorePages) return;
            loadMoreComments();
        });
    }

    function loadMoreComments() {
        // v3.20.19: never append unfiltered pages while search results are shown.
        if (searchFilterActive) return;
        isLoadingMore = true;
        var btn = document.getElementById('vibe-load-more');
        if (btn) { btn.disabled = true; btn.textContent = str('loadingDots', 'Loading...'); }

        var nextPage = currentPage + 1;

        var url = apiUrl('/comments?post=' + encodeURIComponent(config.postSlug))
                + '&page=' + nextPage + '&per_page=10&_=' + Date.now();
        if (!config.isLoggedIn) { url += '&vibe_guest_id=' + encodeURIComponent(getGuestId()); }

        fetchWithTimeout(url, {}, 15000)
        .then(function(res) { return res.json(); })
        .then(function(result) {
            if (result.success && result.data && result.data.comments) {
                currentPage = nextPage;
                var comments = result.data.comments;
                var firstNewLi = null;
                comments.forEach(function(comment) {
                    if (!knownCommentIds.has(comment.id)) {
                        var li = appendCommentWithChildren(comment);
                        if (li && !firstNewLi) firstNewLi = li;
                    }
                });

                if (currentSortMode !== 'newest') {
                    // Fix: without this, a newly-fetched page (always arrives in
                    // the server's default newest-first order - load_comments()
                    // has no sort param) would land at the bottom of an
                    // already-resorted list, breaking whatever order the user
                    // had chosen. Re-sorting the WHOLE list (existing + newly
                    // appended) fixes this. Skips the scroll-to-newest behavior
                    // below since "first new comment" isn't a coherent concept
                    // once everything gets redistributed into oldest/liked
                    // order - the new items could end up scattered anywhere.
                    applySort(currentSortMode);
                } else if (firstNewLi) {
                    // B1 fix: scroll ONCE to the first new comment after the whole
                    // batch has rendered. The previous version called scrollIntoView()
                    // inside the loop - once per comment - so a 10-comment batch fired
                    // 10 competing smooth-scroll animations that visibly jittered the
                    // page instead of landing cleanly on the new content.
                    firstNewLi.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' });
                }

                hasMorePages = !!result.data.has_more;
                if (!hasMorePages && btn) { btn.style.display = 'none'; }
            }
        })
        .catch(function(err) {
            console.error('Load more failed:', err);
        })
        .finally(function() {
            isLoadingMore = false;
            if (btn) { btn.disabled = false; btn.textContent = str('loadMore', 'Load More Comments'); }
        });
    }

    function appendCommentWithChildren(comment, parentList) {
        const list = parentList || document.querySelector('.vibe-comment-list');
        if (!list) return null;

        // Use buildCommentTree so all depths are rendered correctly (the manual
        // version only handled 2 levels and silently dropped depth-3 children).
        const li = buildCommentTree(comment);
        if (!li) return null;

        list.appendChild(li);

        // Track all IDs in the appended subtree via querySelectorAll - handles
        // any depth without explicit per-level loops.
        li.querySelectorAll('.vibe-comment-body').forEach(function(el) {
            var id = parseInt(el.id.replace('div-comment-', ''), 10);
            if (id) knownCommentIds.add(id);
        });

        // Scrolling intentionally removed from here - caller decides when/whether
        // to scroll (e.g. once after a whole batch, not once per item). See B1 fix.
        return li;
    }

    function createCommentElement(comment) {
        const li  = document.createElement('li');
        const cid = parseInt(comment.id, 10); // defensive int coercion - server guarantees intval()

        li.id = 'comment-' + cid;
        li.className = 'comment' + (comment.is_pinned ? ' vibe-comment-pinned' : '');
        // v3.15.0 Q&A - carries the accepted state for the CSS left-border
        // (the green accent rail on the accepted answer's article).
        if (comment.is_qa) li.setAttribute('data-accepted', comment.is_accepted ? '1' : '0');

        const rxBar     = buildReactionBar(cid, comment.reactions, comment.user_reaction || null);
        const replyHtml = '<button type="button" class="comment-reply-link vibe-reply-trigger" data-comment-id="' + cid + '">'+str('reply', 'Reply')+'</button>';

        // v3.4.0: top-level comments arrive with children always empty and a
        // reply_count instead - replies are fetched on demand when this is
        // clicked (see initViewReplies()). A comment already carrying actual
        // children (only true for content returned BY vibe_load_replies
        // itself, which fully expands its subtree in one response) never
        // shows this button - there's nothing left to fetch for it.
        const hasReplyCount = typeof comment.reply_count === 'number' && comment.reply_count > 0;
        const alreadyExpanded = comment.children && comment.children.length > 0;
        const viewRepliesHtml = (hasReplyCount && !alreadyExpanded)
            ? '<button type="button" class="vibe-view-replies-btn" data-comment-id="' + cid + '" data-post-id="' + (config.postSlug || '') + '" data-state="collapsed">'
                + str(comment.reply_count === 1 ? 'viewReplyCount' : 'viewReplyCounts', 'View %s').replace('%s', comment.reply_count)
              + '</button>'
            : '';

        const pinHtml = config.isAdmin
            ? '<button type="button" class="vibe-pin-btn" data-comment-id="' + cid + '" data-pinned="' + (comment.is_pinned ? '1' : '0') + '">' + (comment.is_pinned ? str('unpin', 'Unpin') : str('pin', 'Pin')) + '</button>'
            : '';

        // v3.15.0 Q&A - Accept button, rendered only for the post author /
        // moderators (config.qa.canAccept, fresh per page load, never cached).
        // On the accepted answer it reads "Unaccept" (toggle semantics, same
        // single endpoint); top-level answers only - a REPLY is never an
        // answer (comment.parent === 0 is the answer contract).
        const qaOn      = !!(config.qa && config.qa.mode);
        const canAccept = qaOn && !!(config.qa && config.qa.canAccept);
        const acceptHtml = (canAccept && comment.parent === 0)
            ? '<button type="button" class="vibe-accept-btn" data-comment-id="' + cid + '" data-accepted="' + (comment.is_accepted ? '1' : '0') + '">' + (comment.is_accepted ? str('unaccept', 'Unaccept') : str('accept', '✓ Accept')) + '</button>'
            : '';

        const authorBadge = comment.is_author ? ' <span class="vibe-author-badge">' + str('author', 'Author') + '</span>'            : '';
        const pinnedBadge = comment.is_pinned ? '<span class="vibe-pinned-badge">' + str('pinnedBadge', '\uD83D\uDCCC Pinned') + '</span>' : '';
        // v3.15.0 Q&A - the green accepted-answer checkmark. Renders on the
        // comment that IS the accepted answer (is_accepted is a universal
        // truth from the payload; hoisting already puts it first).
        const acceptedBadge = comment.is_accepted ? '<span class="vibe-accepted-badge">&#10003; Accepted</span>' : '';
        const dateIso     = comment.date_gmt  ? comment.date_gmt.replace(' ', 'T') + 'Z'                   : '';
        // v3.13.0 - "· edited" rides the meta line (subtle, universal truth);
        // the Edit button rides the footer and is only rendered while the
        // requester's 5-minute window is open (can_edit is re-derived
        // server-side on every load/reply-fetch; the button self-removes).
        const editedBadge = comment.is_edited ? ' <span class="vibe-edited-badge">(edited)</span>' : '';
        // Deadline = original submission + 5 min (the server re-validates on
        // every attempt; this only lets the UI retire the button itself).
        const editDeadline = comment.date_gmt
            ? (Date.parse(comment.date_gmt.replace(' ', 'T') + 'Z') + 300000)
            : 0;
        const editBtnHtml  = comment.can_edit
            ? '<button type="button" class="vibe-edit-btn" data-comment-id="' + cid + '" data-deadline="' + editDeadline + '">' + str('edit', 'Edit') + '</button>'
            : '';
        // v3.18.0 consent law - the Notify toggle: the comment's author can
        // flip reply-email consent anytime, no window. Strangers never see it.
        const notifyBtnHtml = comment.owns
            ? '<button type="button" class="vibe-notify-btn" data-comment-id="' + cid + '" data-on="' + (comment.notify_on ? '1' : '0') + '" title="' + str('notifyTitle', 'Reply alerts for this thread: click to switch on or off') + '">'
                + bellIcon(comment.notify_on ? str('bellOn', 'On') : str('bellOff', 'Off'))
              + '</button>'
            : '';

        li.innerHTML =
            '<article class="vibe-comment-body" id="div-comment-' + cid + '">' +
                '<header class="vibe-comment-header">' +
                    '<div class="vibe-comment-avatar">' +
                        '<img src="' + escapeHtml(comment.avatar) + '" alt="" width="48" height="48" style="border-radius:50%">' +
                    '</div>' +
                    '<div class="vibe-comment-meta">' +
                        pinnedBadge +
                        // v3.15.0 Q&A - accepted badge leads the meta line on
                        // the accepted answer (green check, before the author
                        // so the eye lands on the verdict first).
                        acceptedBadge +
                        '<cite class="vibe-comment-author">' + escapeHtml(comment.author) + authorBadge + '</cite>' +
                        '<time class="vibe-comment-time" datetime="' + escapeHtml(dateIso) + '" title="' + escapeHtml(comment.date || '') + '">' + escapeHtml(comment.date) + '</time>' +
                        editedBadge +
                    '</div>' +
                '</header>' +
                '<div class="vibe-comment-content" data-raw="' + escapeHtml(comment.content) + '">' + pillifyMentions(linkify(renderMarkdown(comment.content))) + '</div>' +
                // Picker lives here - outside the footer flex row - so it can never
                // push Reply or Pin off screen on mobile when it opens.
                rxBar.pickerHtml +
                '<footer class="vibe-comment-footer">' +
                    rxBar.summaryHtml +
                    replyHtml +
                    viewRepliesHtml +
                    pinHtml +
                    acceptHtml +
                    editBtnHtml +
                    notifyBtnHtml +
                '</footer>' +
            '</article>';

        // Collapse long comments
        if (comment.content && comment.content.length > 300) {
            const contentEl = li.querySelector('.vibe-comment-content');
            if (contentEl) {
                contentEl.classList.add('vibe-content-collapsed');
                const toggle = document.createElement('button');
                toggle.type = 'button';
                toggle.className = 'vibe-read-more';
                toggle.textContent = str('readMore', 'Read more');
                toggle.addEventListener('click', function() {
                    const collapsed = contentEl.classList.toggle('vibe-content-collapsed');
                    toggle.textContent = collapsed ? str('readMore', 'Read more') : str('showLess', 'Show less');
                });
                contentEl.insertAdjacentElement('afterend', toggle);
            }
        }

        return li;
    }

    function initReactions() {
        document.addEventListener('click', function(e) {

            // ── Summary button: toggle picker ────────────────────────────
            var summary = e.target.closest('.vibe-reaction-summary');
            if (summary) {
                e.preventDefault();
                var article = summary.closest('article.vibe-comment-body');
                var picker  = article && article.querySelector('.vibe-reaction-picker');
                if (!picker) return;

                var willOpen = picker.hidden;

                // Close every other open picker before potentially opening this one.
                document.querySelectorAll('.vibe-reaction-picker:not([hidden])').forEach(function(p) {
                    p.hidden = true;
                    var a  = p.closest('article.vibe-comment-body');
                    var sm = a && a.querySelector('.vibe-reaction-summary');
                    if (sm) sm.setAttribute('aria-expanded', 'false');
                });

                if (willOpen) {
                    picker.hidden = false;
                    summary.setAttribute('aria-expanded', 'true');
                    // v3.19.3 a11y: focus enters the picker so keyboard users
                    // reach the emoji options (they sit BEFORE the footer in
                    // DOM order - forward Tab would never arrive).
                    var firstOpt = picker.querySelector('.vibe-reaction-option');
                    if (firstOpt) firstOpt.focus();
                }
                return;
            }

            // ── Reaction option: send reaction + close picker ────────────
            var option = e.target.closest('.vibe-reaction-option');
            if (option) {
                e.preventDefault();
                var commentId    = option.dataset.commentId;
                var reactionType = option.dataset.type;
                if (!commentId || !reactionType || option.disabled) return;

                option.disabled = true;

                // MD-5: the reaction POST carries the held X-Vibe-Guest (via
                // fetchWithTimeout). If the server answers 401 guest_required /
                // guest_invalid it echoes a fresh token, which captureGuestHeader
                // has already adopted by the time res arrives — retry ONCE with
                // it so the click lands under one stable guest identity.
                function postReaction() {
                    return fetchWithTimeout(apiUrl('/comments/' + parseInt(commentId, 10) + '/reactions'), {
                        method:  'POST',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body:    new URLSearchParams(Object.assign({
                            comment_id:    parseInt(commentId, 10),
                            reaction_type: reactionType,
                        }, config.isLoggedIn ? {} : { vibe_guest_id: getGuestId() })),
                    }, 10000);
                }

                postReaction()
                .then(function(res) {
                    var fresh = res && res.status === 401 && res.headers && res.headers.get('X-Vibe-Guest');
                    if (fresh) return postReaction();
                    return res;
                })
                .then(function(res) { return res.json().catch(function() { return {}; }); })
                .then(function(result) {
                    if (result.success && result.data) {
                        updateReactionDisplay(commentId, result.data.reactions, result.data.user_reaction, true);
                        var backArticle = option.closest('article.vibe-comment-body');
                        var backSummary = backArticle && backArticle.querySelector('.vibe-reaction-summary');
                        if (backSummary) backSummary.focus();
                    } else {
                        var d = result.data || {};
                        var msg = friendlyGuestError(d) || humanMessage(d.message) || d.message || d.error || str('reactFailed', 'Failed to react.');
                        showError(msg);
                        var a = option.closest('article.vibe-comment-body');
                        var p = a && a.querySelector('.vibe-reaction-picker');
                        if (p) p.hidden = true;
                        var sm2 = a && a.querySelector('.vibe-reaction-summary');
                        if (sm2) { sm2.setAttribute('aria-expanded', 'false'); sm2.focus(); }
                    }
                })
                .catch(function(err) {
                    console.error('Reaction failed:', err);
                    var a = option.closest('article.vibe-comment-body');
                    var p = a && a.querySelector('.vibe-reaction-picker');
                    if (p) p.hidden = true;
                    var sm3 = a && a.querySelector('.vibe-reaction-summary');
                    if (sm3) { sm3.setAttribute('aria-expanded', 'false'); sm3.focus(); }
                })
                .finally(function() { option.disabled = false; });
                return;
            }

            // ── Tap anywhere outside a picker or summary: close all ───────
            // Checking two targets (not just one .vibe-reactions container) because
            // the picker now lives outside .vibe-reactions - they are siblings.
            if (!e.target.closest('.vibe-reaction-picker') &&
                !e.target.closest('.vibe-reaction-summary')) {
                document.querySelectorAll('.vibe-reaction-picker:not([hidden])').forEach(function(p) {
                    p.hidden = true;
                    var a  = p.closest('article.vibe-comment-body');
                    var sm = a && a.querySelector('.vibe-reaction-summary');
                    if (sm) sm.setAttribute('aria-expanded', 'false');
                });
            }
        });
    }

    /**
     * Inline reply handling
     */
    function initReplies() {
        document.addEventListener('click', function(e) {
            const link = e.target.closest('.vibe-reply-trigger');
            if (!link) return;
            e.preventDefault();

            const commentId = link.dataset.commentId;
            if (!commentId) return;

            moveFormToComment(commentId);
        });
    }

    /**
     * v3.13.0 - 5-minute edit window.
     *
     * Edit button → inline editor (textarea + Save/Cancel) swaps in for the
     * content div; Save posts the edit payload (vibe_guest_id for guests,
     * mirroring submit); the server alone decides authorization
     * (ownership + window + length) - the client's can_edit only gates the
     * affordance. On success the content re-renders through the SAME
     * markdown/pillify/linkify pipeline as createCommentElement, the
     * "(edited)" badge appears, and every other comment's expired Edit
     * button is swept. A timer self-removes the button at window expiry.
     */
    function initEditWindow() {
        document.addEventListener('click', function(e) {
            var btn = e.target.closest('.vibe-edit-btn');
            if (!btn) return;
            e.preventDefault();

            var li = btn.closest('li.comment');
            if (!li) return;
            if (li.querySelector('.vibe-edit-box')) return; // already open

            var article   = li.querySelector('article.vibe-comment-body');
            var contentEl = li.querySelector('.vibe-comment-content');
            if (!article || !contentEl) return;

            // Raw source: the server stores the raw text; the DOM shows the
            // rendered markdown. Send back what the server gave us - rebuild
            // from the data attr stamped at render time (below).
            var raw = contentEl.getAttribute('data-raw') || contentEl.textContent || '';
            var maxLength = 2000;

            var box = document.createElement('div');
            box.className = 'vibe-edit-box';
            box.innerHTML =
                '<textarea class="vibe-edit-textarea" aria-label="' + str('editComment', 'Edit your comment') + '" rows="3" maxlength="' + maxLength + '">' + escapeHtml(raw) + '</textarea>' +
                '<div class="vibe-edit-actions">' +
                    '<button type="button" class="vibe-edit-save">' + str('save', 'Save') + '</button>' +
                    '<button type="button" class="vibe-edit-cancel">' + str('cancel', 'Cancel') + '</button>' +
                    '<span class="vibe-edit-note">' + str('editWindow', '5-minute window') + '</span>' +
                '</div>';

            contentEl.style.display = 'none';
            contentEl.insertAdjacentElement('afterend', box);

            var ta = box.querySelector('.vibe-edit-textarea');
            ta.focus();
            ta.setSelectionRange(ta.value.length, ta.value.length);

            // Esc cancels; Enter (no shift) saves - matches comment-entry feel.
            ta.addEventListener('keydown', function(ev) {
                if (ev.key === 'Escape') {
                    ev.preventDefault();
                    closeEdit(li, contentEl, box);
                } else if (ev.key === 'Enter' && !ev.shiftKey) {
                    ev.preventDefault();
                    saveEdit();
                }
            });

            box.querySelector('.vibe-edit-cancel').addEventListener('click', function() {
                closeEdit(li, contentEl, box);
            });
            box.querySelector('.vibe-edit-save').addEventListener('click', saveEdit);

            function saveEdit() {
                var val = ta.value.trim();
                if (!val) {
                    ta.classList.add('vibe-edit-error');
                    ta.focus();
                    // v3.19.3 a11y (WCAG 1.4.1 + 4.1.3): the red border was the
                    // ONLY failure signal - color alone, and silent to screen
                    // readers. The note adds a text cue and announces it.
                    var note = box.querySelector('.vibe-edit-note');
                    if (note) {
                        note.textContent = '\u26a0 ' + str('editEmpty', 'Write something first.');
                        note.setAttribute('role', 'alert');
                        note.setAttribute('aria-live', 'polite');
                    }
                    return;
                }

                var saveBtn = box.querySelector('.vibe-edit-save');
                saveBtn.disabled = true;
                saveBtn.textContent = str('saving', 'Saving...');

                var params = new URLSearchParams({
                    comment_id: btn.dataset.commentId,
                    content: val
                });
                if (!config.isLoggedIn) {
                    var gid = getGuestId();
                    if (gid) params.append('vibe_guest_id', gid);
                }

                // PORT SEAM: no v1 Worker route for the edit window (P2-held).
                fetchWithTimeout(apiUrl('/comments/' + parseInt(btn.dataset.commentId, 10)), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: params
                }, 15000)
                .then(function(res) { return res.json(); })
                .then(function(result) {
                    if (result.success && result.data && result.data.edited) {
                        // Re-render through the full pipeline so markdown,
                        // mentions and links all behave like a fresh comment.
                        contentEl.innerHTML = pillifyMentions(linkify(renderMarkdown(result.data.content)));
                        contentEl.setAttribute('data-raw', result.data.content);
                        contentEl.style.display = '';
                        box.remove();

                        // The "(edited)" badge - idempotent.
                        var meta = li.querySelector('.vibe-comment-meta');
                        if (meta && !meta.querySelector('.vibe-edited-badge')) {
                            var span = document.createElement('span');
                            span.className = 'vibe-edited-badge';
                            span.textContent = str('edited', '(edited)');
                            meta.appendChild(span);
                        }

                        sweepExpiredEditButtons();
                    } else {
                        var msg = friendlyGuestError(result.data) || humanMessage(result.data && result.data.message) || (result.data && result.data.message) || str('editFailedShort', 'Edit failed.');
                        showError(msg);
                        saveBtn.disabled = false;
                        saveBtn.textContent = str('save', 'Save');
                        // Window may have just closed server-side - sweep.
                        sweepExpiredEditButtons();
                    }
                })
                .catch(function(err) {
                    console.error('Edit failed:', err);
                    showError(str('editFailed', 'Your comment didn\'t post. Check your connection and try again.'));
                    saveBtn.disabled = false;
                    saveBtn.textContent = str('save', 'Save');
                });
            }
        });

        // Sweep at boot: any button whose window already closed (e.g. tab was
        // left open past the 5 minutes) disappears without a server round-trip.
        scheduleEditSweep();
    }

    function closeEdit(li, contentEl, box) {
        contentEl.style.display = '';
        if (box && box.parentElement) box.remove();
    }

    /**
     * Every Edit button carries its window-deadline; this removes all whose
     * deadline has passed. Cheap (no queries), runs on boot + after each
     * successful save, and is scheduled again at the next deadline.
     */
    function sweepExpiredEditButtons() {
        var next = Infinity;
        var now = Date.now();
        document.querySelectorAll('.vibe-edit-btn').forEach(function(b) {
            var dl = parseInt(b.getAttribute('data-deadline') || '0', 10);
            if (dl && now >= dl) {
                b.remove();
            } else if (dl) {
                next = Math.min(next, dl - now);
            }
        });
        if (next < Infinity) {
            setTimeout(sweepExpiredEditButtons, Math.max(1000, next + 50));
        }
    }

    function scheduleEditSweep() {
        // Initial sweep after the DOM settles; further sweeps self-schedule.
        setTimeout(sweepExpiredEditButtons, 1200);
    }

    function moveFormToComment(commentId) {
        const form = document.getElementById('vibe-comment-form');
        const parentInput = document.getElementById('vibe-comment-parent');
        const cancelBtn = document.getElementById('vibe-cancel-reply');
        const targetComment = document.getElementById('comment-' + commentId);
        const guestFields = document.getElementById('vibe-guest-fields');
        const guestToggle = document.getElementById('vibe-guest-toggle');
        const wrapper = document.getElementById('vibe-form-wrapper');

        if (!form || !parentInput || !cancelBtn || !targetComment || !wrapper) return;

        if (!originalFormParent) {
            originalFormParent = wrapper.parentElement;
        }

        parentInput.value = commentId;
        cancelBtn.style.display = 'inline-flex';

        if (!config.isLoggedIn && guestFields) {
            // Guest form is exposed by default (King's order 2026-09-26) ; 
            // moving the form to a reply must never collapse it.
            guestFields.style.display = 'grid';
        }

        let replyContainer = targetComment.querySelector('.vibe-reply-container');
        if (!replyContainer) {
            replyContainer = document.createElement('div');
            replyContainer.className = 'vibe-reply-container';
            const body = targetComment.querySelector('.vibe-comment-body');
            if (body) body.appendChild(replyContainer);
        }

        replyContainer.appendChild(wrapper);

        const textarea = document.getElementById('vibe-comment-content');
        if (textarea) {
            textarea.focus();
            setTimeout(function() {
                textarea.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
            }, 100);
        }
    }

    function resetFormPosition() {
        const form = document.getElementById('vibe-comment-form');
        const parentInput = document.getElementById('vibe-comment-parent');
        const cancelBtn = document.getElementById('vibe-cancel-reply');
        const guestFields = document.getElementById('vibe-guest-fields');
        const guestToggle = document.getElementById('vibe-guest-toggle');
        const wrapper = document.getElementById('vibe-form-wrapper');

        if (!form || !wrapper) return;

        parentInput.value = '0';
        cancelBtn.style.display = 'none';

        if (guestFields && !config.isLoggedIn) {
            // Exposed by default ;  cancelling a reply keeps the form open.
            guestFields.style.display = 'grid';
        }

        if (originalFormParent) {
            originalFormParent.appendChild(wrapper);
        } else {
            const section = document.getElementById('vibe-comments');
            if (section) section.appendChild(wrapper);
        }
    }

    document.addEventListener('click', function(e) {
        if (e.target.closest('#vibe-cancel-reply')) {
            resetFormPosition();
        }
    });

    /**
     * Draft auto-save
     * Persists textarea content to localStorage keyed by post ID.
     * Restores on page load; clears on successful submit or manual discard.
     * Returns the storage key so the submit handler can clear it on success.
     */
    function initDraftSave() {
        const form     = document.getElementById('vibe-comment-form');
        const textarea = form && form.querySelector('textarea[name="comment"]');
        if (!form || !textarea || !config.postSlug) return null;

        const DRAFT_KEY = 'vibe_draft_' + config.postSlug;
        // 2026-09-01 mega-audit: 7 days → 24 hours. Drafts are unfinished
        // thoughts - on a shared computer the 7-day window meant the next
        // user's page-load resurrected the previous user's half-written
        // comment into the textarea. 24h preserves the "recover what I was
        // writing today" value while bounding the shared-device exposure.
        const MAX_AGE   = 24 * 60 * 60 * 1000; // 24 hours in ms

        // Restore on page load
        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            if (raw) {
                const draft = JSON.parse(raw);
                const age   = Date.now() - (draft.ts || 0);
                if (draft.content && draft.content.trim() && age < MAX_AGE) {
                    textarea.value = draft.content;
                    textarea.dispatchEvent(new Event('input')); // sync char counter
                    showDraftBadge(form, DRAFT_KEY);
                } else {
                    localStorage.removeItem(DRAFT_KEY);
                }
            }
        } catch (e) {}

        // Debounced save on input
        let saveTimer; // reassigned on every keystroke for debounce
        textarea.addEventListener('input', function () {
            clearTimeout(saveTimer);
            saveTimer = setTimeout(function () {
                try {
                    if (textarea.value.trim()) {
                        localStorage.setItem(DRAFT_KEY, JSON.stringify({
                            content: textarea.value,
                            ts:      Date.now(),
                        }));
                    } else {
                        localStorage.removeItem(DRAFT_KEY);
                        const badge = form.querySelector('.vibe-draft-badge');
                        if (badge) badge.remove();
                    }
                } catch (e) {}
            }, 800);
        });

        return DRAFT_KEY;
    }

    function showDraftBadge(form, draftKey) {
        var existing = form.querySelector('.vibe-draft-badge');
        if (existing) existing.remove();

        var badge = document.createElement('div');
        badge.className = 'vibe-draft-badge';

        var label = document.createTextNode(str('draftRestored', 'Draft restored.'));
        var btn   = document.createElement('button');
        btn.type        = 'button';
        btn.className   = 'vibe-draft-clear';
        btn.textContent = str('discard', 'Discard');

        btn.addEventListener('click', function () {
            try { localStorage.removeItem(draftKey); } catch (e) {}
            var t = form.querySelector('textarea[name="comment"]');
            if (t) {
                t.value = '';
                t.dispatchEvent(new Event('input'));
            }
            badge.remove();
        });

        badge.appendChild(label);
        badge.appendChild(btn);

        // Insert after .vibe-char-counter if present, else after textarea
        var anchor = form.querySelector('.vibe-char-counter') || form.querySelector('textarea[name="comment"]');
        if (anchor) anchor.insertAdjacentElement('afterend', badge);
    }

    function initForm() {
        const form = document.getElementById('vibe-comment-form');
        if (!form) return;

        const draftKey = initDraftSave();

        const textarea = form.querySelector('textarea[name="comment"]');
        if (textarea) {
            textarea.addEventListener('keydown', function(e) {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                }
            });
        }

        form.addEventListener('submit', function(e) {
            e.preventDefault();

            const submitBtn = document.getElementById('vibe-submit-btn');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.classList.add('vibe-loading');
            }

            const formData = new FormData(form);
            const data = {
                // PORT SEAM: post_id is the SLUG STRING now - no parseInt().
                post_id: formData.get('comment_post_ID') || '',
                content: (formData.get('comment') || '').trim(),
                parent: parseInt(formData.get('comment_parent') || 0, 10),
                author: (formData.get('author') || '').trim(),
                email: (formData.get('email') || '').trim(),
                // PORT SEAM: the honeypot must ride the Worker submit body -
                // there is no PHP $_POST side-channel reading it off the form.
                vibe_hp: formData.get('vibe_hp') || '',
            };

            if (!data.content) {
                showError(str('errWriteComment', 'Please write a comment.'));
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.classList.remove('vibe-loading');
                }
                return;
            }

            if (!config.isLoggedIn) {
                if (!data.author || !data.email) {
                    showError(str('errNameEmail', 'Please enter your name and email to comment.'));
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.classList.remove('vibe-loading');
                    }
                    return;
                }
                if (!isValidEmail(data.email)) {
                    showError(str('errValidEmail', 'Please enter a valid email address.'));
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.classList.remove('vibe-loading');
                    }
                    return;
                }
            }

            // Reply push opt-in (v3.7.0): attach the browser subscription
            // when the user ticked the checkbox AND the subscribe succeeded.
            // PHP's bracket notation (vibe_reply_push[endpoint]) is REQUIRED -
            // URLSearchParams stringifies a nested object to "[object Object]";
            // bracket keys rebuild the array server-side. The server
            // re-validates everything; absence = plain comment.
            if (replyPushSub) {
                try {
                    var rpk = replyPushSub.toJSON().keys || {};
                    data['vibe_reply_push[endpoint]'] = replyPushSub.endpoint;
                    data['vibe_reply_push[p256dh]']   = rpk.p256dh;
                    data['vibe_reply_push[auth]']    = rpk.auth;
                } catch (e) {
                    // Malformed subscription object - post the comment plain.
                }
            }

            // Reply EMAIL opt-in (v3.9.0): send the consent flag when the
            // user ticked "Email me about replies". The server stores it on
            // the comment; the notification address is the comment's own
            // author email - nothing else is ever transmitted.
            var emailBox = document.getElementById('vibe-reply-email-checkbox');
            if (emailBox && emailBox.checked) {
                data['vibe_reply_email'] = '1';
            }

            fetchWithTimeout(apiUrl('/comments'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams(Object.assign(
                    data,
                    config.isLoggedIn ? {} : { vibe_guest_id: getGuestId() }
                )),
            }, 15000)
            .then(function(res) {
                // P3 (2026-12-27): HTTP 429 is the rate-limit signal. The
                // self-hosted API sends the locked copy in data.message; an
                // edge 429 may carry no JSON, so fall back to the same copy.
                if (res.status === 429) {
                    return res.json().catch(function() { return null; }).then(function(j) {
                        var m = (j && ((j.data && j.data.message) || j.message)) || '';
                        throw new Error(m || str('rateLimited', 'You\'re commenting too fast — try again in a minute.'));
                    });
                }
                const contentType = res.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    return res.text().then(function(text) {
                        console.error('Server returned non-JSON:', text.substring(0, 500));
                        // Detect WordPress fatal error HTML
                        if (text.indexOf('critical error') !== -1 || text.indexOf('wp-die-message') !== -1) {
                            throw new Error(str('serverFatal', 'Something broke on our side. Please try again in a moment.'));
                        }
                        throw new Error(str('invalidResponse', 'Something came back wrong. Please try again in a moment.'));
                    });
                }
                return res.json();
            })
            .then(function(result) {
                if (result.success && result.data) {
                    // 2026-09-27 audit (MAJOR-2): a comment awaiting moderation is
                    // NOT rendered into the thread. The old code appended it as a
                    // live node (ghost) ;  it vanished on refresh and its Reply
                    // button 400'd ("parent not found") because the Worker only
                    // nests replies under APPROVED parents. WP's guest path shows
                    // the acknowledgement only; the comment appears once approved.
                    var isPending = !!result.data.awaiting_moderation;
                    if (result.data.comment && !isPending) {
                        var newLi = appendComment(result.data.comment, data.parent);
                        knownCommentIds.add(result.data.comment.id);
                        // Keep heading count in sync.
                        incrementCommentHeading();
                        // A3 fix: move focus to the just-posted comment. Without
                        // this, a keyboard/screen-reader user has no confirmation
                        // their comment actually landed, or where - focus was
                        // simply left on the now-cleared, now-empty textarea.
                        // tabindex="-1" makes the <li> programmatically focusable
                        // without adding a permanent Tab stop; removed again on
                        // blur so it doesn't linger in the tab order afterward.
                        if (newLi) {
                            newLi.setAttribute('tabindex', '-1');
                            newLi.focus({ preventScroll: true }); // appendComment already scrolled
                            newLi.addEventListener('blur', function() {
                                newLi.removeAttribute('tabindex');
                            }, { once: true });
                        }
                    }
                    // Clear saved draft - comment is now posted.
                    try { if (draftKey) localStorage.removeItem(draftKey); } catch (e) {}
                    var draftBadge = form.querySelector('.vibe-draft-badge');
                    if (draftBadge) draftBadge.remove();

                    form.reset();
                    resetFormPosition();
                    saveGuestIdentity();

                    var name = data.author || (config.isLoggedIn ? '' : '');
                    if (result.data.awaiting_moderation) {
                        showSuccess(name
                            ? str('thanksPending', 'Thanks %s — your comment will appear once approved.').replace('%s', escapeHtml(name))
                            : str('thanksNoName', 'Thanks — your comment will appear once approved.'));
                    } else {
                        showSuccess(name
                            ? str('thanksLive', 'Thanks %s! Your comment is now live.').replace('%s', escapeHtml(name))
                            : str('liveNoName', 'Your comment is live!'));
                    }
                } else {
                    var d = result.data || {};
                    var msg = friendlyGuestError(d) || humanMessage(d.message) || d.message || result.message || '';
                    // MINOR-1 fix (2026-09-27 audit): the Worker signals errors as
                    // data.error ("rate limited", "too long", "valid email required"…)
                    // with an optional retry hint. Without this read every failure
                    // collapsed to the generic "Failed to post comment.".
                    if (!msg && d.error) {
                        msg = d.error === 'rate limited'
                            ? (d.retry ? 'Posting too fast: try again in ' + Math.ceil(d.retry) + 's.'
                                       : 'Posting too fast. Wait a moment and try again.')
                            : d.error;
                    }
                    if (!msg) msg = str('postFailed', 'Failed to post comment.');
                    showError(msg);
                }
            })
            .catch(function(err) {
                console.error('Comment submission failed:', err);
                showError(err.message || str('serverError', 'Couldn\'t reach the server for that. Try again in a moment.'));
            })
            .finally(function() {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.classList.remove('vibe-loading');
                }
            });
        });
    }

    /**
     * Insert a comment into the DOM. Two call sites: the submit-success
     * handler (a real new comment/reply just posted by this user) and the
     * "click banner to load" path for comments that arrived via live polling.
     *
     * v3.4.0 changes, both required by the newest-first default order:
     *
     *   Top-level (parentId === 0): PREPENDED, not appended. The default
     *   load order is now DESC (newest first) - appending to the bottom
     *   would place a brand-new comment visually among the OLDEST comments
     *   on the page, which is backwards.
     *
     *   Reply (parentId > 0): if the parent thread's replies are still
     *   collapsed (no <ul class="children"> rendered yet, or it exists but
     *   is hidden), this reply would silently vanish into a location the
     *   user can't see - including their own just-submitted reply, which is
     *   the one thing they most want to see confirmed. Handles all three
     *   parent states: no button, collapsed, or already expanded.
     */
    function appendComment(comment, parentId, scroll) {
        if (scroll === undefined) { scroll = true; }

        if (parentId === 0) {
            const list = document.querySelector('.vibe-comment-list');
            if (!list) return null;
            const li = createCommentElement(comment);
            list.prepend(li);
            // A brand-new top-level comment always sits above any pinned
            // comments visually if we don't re-hoist - pinned must stay on top.
            hoistPinnedComments();
            if (scroll) li.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
            return li;
        }

        const parentLi = document.getElementById('comment-' + parentId);
        if (!parentLi) return null; // parent not currently rendered (e.g. on another page) - nothing to attach to

        const li = createCommentElement(comment);
        let childUl = parentLi.querySelector(':scope > ul.children');

        if (!childUl) {
            // Thread was fully collapsed (no ul.children built yet). Create it
            // and put the new reply there directly - this is the case that
            // matters most: the user just clicked Reply and submitted, they
            // must see their own reply land, not have it disappear behind a
            // button that still says the stale pre-submission count.
            childUl = document.createElement('ul');
            childUl.className = 'children';
            parentLi.appendChild(childUl);
        } else if (childUl.style.display === 'none') {
            // Thread exists but is currently hidden - reveal it so the new
            // reply the user just posted is immediately visible.
            childUl.style.display = '';
        }

        childUl.appendChild(li);

        // Update or remove the View/Hide Replies button to match new reality.
        const viewBtn = parentLi.querySelector(':scope > article .vibe-view-replies-btn');
        if (viewBtn) {
            viewBtn.textContent = str('hideReplies', 'Hide replies');
        }

        if (scroll) li.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
        return li;
    }

    function escapeHtml(text) {
        // Regex-based equivalent of the previous DOM-element approach (set
        // textContent, read innerHTML back) - same four characters escaped,
        // in the same order (& first is mandatory, or you'd double-escape
        // the & this function just inserted for < > "). Avoids creating a
        // new <div> on every single call; this runs once per rendered field
        // (author, content, date, etc.) per comment, on every render.
        // Coerces non-string input the same way `div.textContent = text`
        // implicitly did, so null/undefined/numbers behave identically to before.
        text = (text === null || text === undefined) ? '' : String(text);
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function showError(message) {
        document.querySelectorAll('.vibe-message').forEach(function(el) { el.remove(); });

        const div = document.createElement('div');
        div.className = 'vibe-message vibe-message-error';
        div.setAttribute('role', 'alert'); // v3.19.3 a11y: WCAG 4.1.3 - the plugin's most important announcement was silent
        div.textContent = message; // textContent safely escapes HTML

        const form = document.getElementById('vibe-comment-form');
        if (form) form.insertBefore(div, form.firstChild);

        setTimeout(function() { div.remove(); }, 5000);
    }

    function showSuccess(message) {
        document.querySelectorAll('.vibe-message').forEach(function(el) { el.remove(); });

        const div = document.createElement('div');
        div.className = 'vibe-message vibe-message-success';
        div.setAttribute('role', 'status'); // v3.19.3 a11y: success announced politely
        div.textContent = message;

        const form = document.getElementById('vibe-comment-form');
        if (form) form.insertBefore(div, form.firstChild);

        setTimeout(function() { div.remove(); }, 5000);
    }

    /**
     * Comments load on demand - show trigger button, fetch on click.
     */
    function initCommentsTrigger() {
        var triggerWrap = document.getElementById('vibe-comments-trigger');
        var btn         = document.getElementById('vibe-load-comments-btn');
        var container   = document.getElementById('vibe-comments-container');

        if (!btn || !container) return;

        // B4 fix: { once: true } auto-detaches the listener after first firing -
        // cleaner than a manual `loaded` boolean flag that left a dead listener
        // checking a flag on every subsequent click forever.
        btn.addEventListener('click', function() {
            btn.disabled    = true;
            btn.textContent = str('loading', 'Loading\u2026');

            initComments(function onLoaded() {
                if (triggerWrap) triggerWrap.style.display = 'none';
                // PORT SEAM (lazy skeleton): the stub revealed the skeleton on
                // click; now that comments are in, retire it for good.
                var skel = document.getElementById('vibe-comments-skeleton');
                if (skel) skel.hidden = true;
                container.style.display = 'block';
                // B1 fix: only start polling after comments are actually loaded.
                // Previously initLivePolling() ran on DOMContentLoaded, firing an
                // HTTP request every 30 seconds from every visitor regardless of
                // whether they had clicked Load Comments. On a 50k/month post that
                // is 50k+ wasted AJAX requests from readers who never engaged.
                initLivePolling();
            });
        }, { once: true });
    }

    /**
     * Lazy load: fetch page 1 from the comments API and render into the empty list.
     * Accepts an optional callback fired after render completes.
     */
    function initComments(onComplete) {
        var list     = document.getElementById('vibe-comment-list');
        var titleEl  = document.getElementById('vibe-comments-title');
        var moreWrap = document.getElementById('vibe-load-more-wrap');

        if (!list || !config.postSlug) return;

        var url = apiUrl('/comments?post=' + encodeURIComponent(config.postSlug))
                + '&page=1&per_page=10&_=' + Date.now();
        if (!config.isLoggedIn) { url += '&vibe_guest_id=' + encodeURIComponent(getGuestId()); }

        fetchWithTimeout(url, {}, 15000)
        .then(function(res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
        })
        .then(function(result) {
            list.innerHTML = '';

            if (!result.success || !result.data) {
                // BUG FIX: this branch handles a "soft" failure - the server
                // responded fine (HTTP 200, valid JSON), it just reported
                // success:false. That's a RESOLVED promise, not a rejected
                // one, so .catch() below never runs for this case - meaning
                // onComplete() must be called HERE too, or the trigger
                // button (which set itself to "Loading…" before this fetch
                // even started) never gets reset and the container holding
                // this very error message never gets revealed. The visitor
                // was left staring at a permanently stuck "Loading…" button
                // with a perfectly good error message sitting hidden right
                // behind it, for ANY reason this could return success:false
                // - not just the specific post-visibility cause that first
                // exposed this.
                list.innerHTML = '<li class="vibe-error">' + str('couldNotLoad', 'Could not load comments.') + ' <button type="button" class="vibe-retry-btn">' + str('tryAgain', 'Try again') + '</button></li>';
                if (typeof onComplete === 'function') onComplete();
                return;
            }

            var data     = result.data;
            var comments = data.comments || [];
            var total    = parseInt(data.total_count || data.total, 10) || 0;
            var hasMore  = !!data.has_more;

            // Overwrite heading with the live accurate count from the server response.
            // PHP already rendered the wp_options count, but this corrects any edge
            // case where the option was slightly behind (e.g. plugin just installed).
            // Uses the same shared commentCountText() as fetchCommentCount() and
            // incrementCommentHeading() - previously this block hardcoded English
            // text directly, silently overwriting whatever fetchCommentCount() had
            // already correctly localized the moment a user clicked Load Comments.
            if (titleEl) {
                titleEl.textContent = commentCountText(total);
                // Visibility is handled entirely by the .vibe-comments-title:empty
                // CSS rule (no text content = hidden) - nothing in this codebase
                // sets display:none as an inline style on this element, so the
                // display-restoration check that used to live here was dead code.
            }

            if (comments.length === 0) {
                list.innerHTML =
                    '<li class="vibe-empty-state">' +
                        '<p class="vibe-empty-title">' + str('noCommentsYet', 'No comments yet') + '</p>' +
                        '<p class="vibe-empty-sub">' + str('beFirst', 'Be the first to share your thoughts \u2728') + '</p>' +
                    '</li>';
            } else {
                var fragment = document.createDocumentFragment();
                comments.forEach(function(comment) {
                    var li = buildCommentTree(comment);
                    if (li) fragment.appendChild(li);
                });
                list.appendChild(fragment);

                list.querySelectorAll('.vibe-comment-body').forEach(function(el) {
                    var id = parseInt(el.id.replace('div-comment-', ''), 10);
                    if (id) knownCommentIds.add(id);
                });

                // PORT SEAM (v1 bootstrap law): the sort/search toolbar is held
                // for P2 ;  initSortToggle() and initSearch() are deliberately NOT
                // invoked, so revealing the toolbar here would put an inert sort
                // button on screen. WP ships this markup hidden (comments.php:
                // style="display:none") and reveals it only from the sort code,
                // which v1 does not run: the toolbar therefore STAYS hidden.
                hoistPinnedComments(); // pinned comments to top - survives page refresh
            }

            hasMorePages = hasMore;
            if (moreWrap) {
                moreWrap.style.display = hasMore ? 'block' : 'none';
            }

            // Sync user-specific reaction state (which reactions the current user made).
            // Guest users' reactions are already embedded in comment.user_reaction from
            // the server response and don't need a separate sync call - their guest token
            // rotates daily so yesterday's reactions aren't tracked anyway.
            // Skipping this for guests saves one HTTP request for the majority of visitors.
            if (config.isLoggedIn) {
                syncReactions();
            }

            if (typeof onComplete === 'function') onComplete();
        })
        .catch(function(err) {
            console.error('Failed to load comments:', err);
            if (list) {
                list.innerHTML = '<li class="vibe-error">' + str('couldNotLoad', 'Could not load comments.') + ' <button type="button" class="vibe-retry-btn">' + str('tryAgain', 'Try again') + '</button></li>';
            }
            if (typeof onComplete === 'function') onComplete();
        });
    }

    /**
     * Build a comment <li> with nested children. No scroll - for initial render.
     */
    function buildCommentTree(comment) {
        var li = createCommentElement(comment);
        if (!li) return null;

        if (comment.children && comment.children.length > 0) {
            var childUl = document.createElement('ul');
            childUl.className = 'children';
            comment.children.forEach(function(child) {
                var childLi = buildCommentTree(child);
                if (childLi) childUl.appendChild(childLi);
            });
            li.appendChild(childUl);
        }
        return li;
    }

    /**
     * On-demand reply loading (v3.4.0) - "View N replies" / "Hide replies" toggle.
     *
     * First click fetches the full nested subtree for that comment in one
     * request (see load_replies() in class-ajax-handler.php) and renders it
     * via the same buildCommentTree() the file already uses elsewhere -
     * replies arrive in the identical nested-children JSON shape
     * format_comment_tree() always produces, so no new rendering logic is
     * needed for the reply markup itself.
     *
     * Subsequent clicks toggle visibility only (existence of the already-built
     * <ul class="children"> is the state signal - no separate flag to drift
     * out of sync with reality). No re-fetch for the rest of the page view.
     */
    function initViewReplies() {
        document.addEventListener('click', function(e) {
            var btn = e.target.closest('.vibe-view-replies-btn');
            if (!btn) return;

            var li = btn.closest('li.comment');
            if (!li) return;

            var existingUl = li.querySelector(':scope > ul.children');

            if (existingUl) {
                var willShow = existingUl.style.display === 'none';
                existingUl.style.display = willShow ? '' : 'none';
                btn.textContent = willShow ? str('hideReplies', 'Hide replies') : (btn.dataset.collapsedLabel || str('viewReplies', 'View replies'));
                return;
            }

            var commentId = btn.dataset.commentId;
            var postId    = btn.dataset.postId || config.postSlug;
            btn.dataset.collapsedLabel = btn.textContent; // remember "View N replies" for later
            btn.disabled    = true;
            btn.textContent = str('loading', 'Loading\u2026');

            var url = apiUrl('/comments/' + parseInt(commentId, 10) + '/replies?post=' + encodeURIComponent(postId));
            if (!config.isLoggedIn) { url += '&vibe_guest_id=' + encodeURIComponent(getGuestId()); }

            fetchWithTimeout(url, {}, 10000)
            .then(function(res) { return res.json(); })
            .then(function(result) {
                btn.disabled = false;
                if (!result.success || !result.data || !Array.isArray(result.data.replies) || result.data.replies.length === 0) {
                    btn.textContent = btn.dataset.collapsedLabel || str('viewReplies', 'View replies');
                    return;
                }

                var childUl = document.createElement('ul');
                childUl.className = 'children';
                result.data.replies.forEach(function(reply) {
                    var replyLi = buildCommentTree(reply);
                    if (replyLi) childUl.appendChild(replyLi);
                });
                li.appendChild(childUl);

                btn.textContent = str('hideReplies', 'Hide replies');
            })
            .catch(function(err) {
                console.error('Failed to load replies:', err);
                btn.disabled    = false;
                btn.textContent = btn.dataset.collapsedLabel || str('viewReplies', 'View replies');
            });
        });
    }

    /**
     * PORT SEAM (dropped feature): WP security tokens are meaningless off WordPress
     * and the Worker API has no CSRF-token rail (Turnstile rides the submit
     * call instead). The function is retained for parity, is not part of the
     * v1 bootstrap, and deliberately performs no request.
     */
    function refreshNonce() {
        return;
    }

    /**
     * PORT SEAM (dropped feature): this reconciliation existed because a WP
     * page cache could bake anonymous isLoggedIn/isAdmin/qa flags into the
     * HTML. The static site has no sessions - config is the truth - so the
     * Worker API has no session route. The function is retained for parity,
     * is not part of the v1 bootstrap, and performs no request.
     */
    function refreshSessionState() {
        return;
    }


    function initGoogleAuth() {
        const btn = document.getElementById('vibe-google-login');
        if (!btn) return;

        // Bail early if Google login is disabled in plugin settings.
        // The button is also conditionally rendered server-side, but this
        // guards against stale cached pages serving the button when it's off.
        if (!config.googleEnabled) {
            btn.style.display = 'none';
            return;
        }

        btn.addEventListener('click', function() {
            btn.disabled    = true;
            var originalText = btn.textContent;
            btn.textContent = str('connecting', 'Connecting\u2026');

            // PORT SEAM: no v1 Worker route for Google auth - retained,
            // unreachable (the button never renders; googleEnabled is false).
            fetchWithTimeout(apiUrl('/auth/google'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    return_url: window.location.href, // reliable regardless of Referrer-Policy
                }),
            }, 10000)
            .then(function(res) { return res.json(); })
            .then(function(result) {
                if (result.success && result.data && result.data.auth_url) {
                    window.location.href = result.data.auth_url;
                    // No need to re-enable btn - we're navigating away.
                } else {
                    showError(str('googleNotConfig', 'Google authentication is not configured.'));
                    btn.disabled    = false;
                    btn.textContent = originalText;
                }
            })
            .catch(function(err) {
                console.error('Google auth failed:', err);
                showError(str('googleLoginFailed', 'Failed to initiate Google login.'));
                btn.disabled    = false;
                btn.textContent = originalText;
            });
        });
    }

    /**
     * Guest identity persistence: name + id via localStorage, email via
     * sessionStorage (2026-10-03 security audit ; email is PII).
     * ─────────────────────────────────────────────
     * Three independent pieces of guest state are stored:
     *
     *   vibe_guest_name   - display name, pre-filled in the comment form.
     *   vibe_guest_email  - email, pre-filled in the comment form. PII:
     *                       session-scoped (sessionStorage) since the
     *                       2026-10-03 security audit ; it dies with the
     *                       tab, never remembered forever; any legacy
     *                       localStorage copy is wiped on first read.
     *   vibe_gid          - stable random UUID used as the reaction identity
     *                       (H1 fix). Sent to the server as vibe_guest_id and
     *                       hashed with AUTH_KEY to produce the guest_token
     *                       stored in the DB. Eliminates the NAT-collision
     *                       problem where all users behind the same IP shared
     *                       an identity and could toggle off each other's reactions.
     */

    /**
     * Get (or generate) a stable random UUID for this browser.
     *
     * Prefers crypto.randomUUID() (Chrome 92+, Firefox 95+, Safari 15.4+).
     * Falls back to a manual crypto.getRandomValues() construction for older
     * browsers, and to Math.random() as a last resort (extremely old browsers
     * only - entropy is lower but still functionally unique).
     *
     * Returns an empty string if localStorage is unavailable (private browsing,
     * storage-full errors). The server falls back to IP-based guest token in
     * that case, preserving the pre-H1 behavior.
     *
     * @return {string}  UUID v4 string (36 chars) or '' on failure.
     */
    function getGuestId() {
        var STORAGE_KEY = 'vibe_gid';
        try {
            var existing = localStorage.getItem(STORAGE_KEY);
            if (existing && existing.length >= 32) return existing;

            var uuid;
            if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
                // Preferred: cryptographically secure, built-in UUID v4.
                uuid = crypto.randomUUID();
            } else if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
                // Fallback: build UUID v4 manually from 16 random bytes.
                var bytes = new Uint8Array(16);
                crypto.getRandomValues(bytes);
                // Set version (4) and variant (RFC 4122) bits.
                bytes[6] = (bytes[6] & 0x0f) | 0x40;
                bytes[8] = (bytes[8] & 0x3f) | 0x80;
                var hex = Array.from(bytes).map(function(b) {
                    return ('0' + b.toString(16)).slice(-2);
                }).join('');
                uuid = hex.slice(0,8) + '-' + hex.slice(8,12) + '-' + hex.slice(12,16) + '-' +
                       hex.slice(16,20) + '-' + hex.slice(20);
            } else {
                // Last resort: Math.random() (low entropy, but practically unique
                // enough for this purpose on very old browsers).
                uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                    var r = (Math.random() * 16) | 0;
                    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
                });
            }
            localStorage.setItem(STORAGE_KEY, uuid);
            return uuid;
        } catch (e) {
            // localStorage unavailable (private browsing, quota exceeded, etc.).
            // Return '' - server will fall back to IP-based guest token.
            return '';
        }
    }

    function saveGuestIdentity() {
        var author = document.getElementById('vibe-author');
        var email  = document.getElementById('vibe-email');
        try {
            if (author && author.value.trim()) {
                localStorage.setItem('vibe_guest_name', author.value.trim());
            }
            if (email && email.value.trim()) {
                /* 2026-10-03 security audit: email is PII ; session-scoped
                   storage only, dies with the tab (name stays remembered).
                   Also wipe any legacy localStorage copy from the old
                   forever-persistence scheme. */
                sessionStorage.setItem('vibe_guest_email', email.value.trim());
                localStorage.removeItem('vibe_guest_email');
            }
        } catch (e) { /* localStorage unavailable (private browsing, storage full) */ }
    }

    function restoreGuestIdentity() {
        var author = document.getElementById('vibe-author');
        var email  = document.getElementById('vibe-email');
        var name   = '';
        try {
            name           = localStorage.getItem('vibe_guest_name')  || '';
            /* 2026-10-03 security audit: email is PII ; read from the
               session-scoped store; wipe any legacy localStorage copy so the
               pre-audit forever-email dies on this visit. */
            localStorage.removeItem('vibe_guest_email');
            var savedEmail = sessionStorage.getItem('vibe_guest_email')  || '';
            if (author && !author.value && name)       author.value = name;
            if (email  && !email.value  && savedEmail) email.value  = savedEmail;
        } catch (e) { return; }

        // Only show the recall notice if we actually pre-filled the name.
        if (!name || !author || author.value !== name) return;
        // Don't add if it already exists (form may be moved around by initReplyHandling).
        if (document.getElementById('vibe-guest-recall')) return;

        var fields = document.getElementById('vibe-guest-fields');
        if (!fields) return;

        var notice = document.createElement('p');
        notice.id        = 'vibe-guest-recall';
        notice.className = 'vibe-guest-recall';
        notice.innerHTML = str('commentingAs', 'Commenting as') + ' <strong>' + escapeHtml(name) + '</strong>. <button type="button" class="vibe-recall-clear">' + str('notYou', 'Not you?') + '</button>';

        notice.querySelector('.vibe-recall-clear').addEventListener('click', function() {
            try {
                localStorage.removeItem('vibe_guest_name');
                localStorage.removeItem('vibe_guest_email'); // legacy (pre-2026-10-03)
                sessionStorage.removeItem('vibe_guest_email');
                /* v0.7.56: "Not you?" ends this browser's claim to the
                   Worker-minted identity too - the next write mints a fresh
                   one instead of the new speaker inheriting the old guest's. */
                sessionStorage.removeItem(GUEST_HEADER_KEY);
            } catch (e) {}
            if (author) author.value = '';
            if (email)  email.value  = '';
            notice.remove();
        });

        // Insert immediately before the guest fields grid.
        fields.insertAdjacentElement('beforebegin', notice);
    }

    function initGuestAutoSave() {
        var author = document.getElementById('vibe-author');
        var email  = document.getElementById('vibe-email');
        if (author) { author.addEventListener('blur', saveGuestIdentity); }
        if (email)  { email.addEventListener('blur', saveGuestIdentity); }
    }

    function initGuestToggle() {
        // King's order 2026-09-26: guest is the ONLY auth path, so the guest
        // fields render EXPOSED (the component no longer ships the
        // #vibe-guest-toggle button or a display:none wrapper). This function
        // is retained for the seam map but has nothing to toggle; it must
        // never HIDE the fields on any path.
        const fields = document.getElementById('vibe-guest-fields');
        if (!fields) return;
        if (fields.style.display === 'none') fields.style.display = 'grid';
    }

    /**
     * Character counter - warns at 90% and blocks at maxCommentLength.
     * maxlength attribute is also set so the browser enforces it natively.
     */
    function initCharCounter() {
        var textarea = document.getElementById('vibe-comment-content');
        var countEl  = document.getElementById('vibe-char-count');
        var maxEl    = document.getElementById('vibe-char-max');
        var maxChars = parseInt(config.maxCommentLength || 2000, 10);

        if (!textarea || !countEl) return;

        if (maxEl) maxEl.textContent = maxChars.toLocaleString();
        textarea.setAttribute('maxlength', maxChars);

        var counter = countEl.closest ? countEl.closest('.vibe-char-counter') : null;

        function refreshCounter() {
            var len = textarea.value.length;
            countEl.textContent = len.toLocaleString();
            if (counter) {
                counter.classList.toggle('vibe-char-warn', len >= maxChars * 0.9 && len < maxChars);
                counter.classList.toggle('vibe-char-over', len >= maxChars);
            }
        }

        textarea.addEventListener('input', refreshCounter);
        // MINOR-2 fix (2026-09-27 audit): form.reset() empties the textarea but
        // fires no `input` event, so after a successful post the counter kept the
        // pre-submit count. The form's own reset event is the one signal that
        // covers it (draft-restore also dispatches `input` already).
        var form = textarea.closest('form');
        if (form) form.addEventListener('reset', function() { setTimeout(refreshCounter, 0); });
    }

    /**
     * Sort toggle - reverses top-level comment order in the DOM.
     * Zero server calls. Nested replies stay under their parent.
     */
    /**
     * Apply a sort mode to the current top-level comment list. Always reads
     * live DOM state (list.children / the datetime attribute each comment
     * already carries) rather than a point-in-time snapshot - this is what
     * makes it safe to call again after loadMoreComments() appends a new
     * page: there's no stale captured array that doesn't know about the
     * newly added elements, unlike the original implementation, which
     * snapshotted "load order" once and reversed that fixed array for
     * "oldest" mode - a snapshot that couldn't account for comments
     * appended later via Load More.
     */
    function applySort(modeId) {
        const list = document.getElementById('vibe-comment-list');
        if (!list) return;

        if (modeId === 'oldest') {
            // Reuses the same chronological sort already proven correct for
            // the unpin-snaps-back-into-place behavior below.
            restoreChronologicalOrder(list);
        } else if (modeId === 'top') {
            // v3.11.0 "Top" - total reactions (all 4 types) descending,
            // newest-first tiebreaker. Scoped to direct children ONLY -
            // list.children never reaches into nested reply threads (the
            // subtree-flattening trap the newest branch's note documents).
            // Zero-reaction comments are not penalized by age beyond the
            // tiebreaker - they simply rank after reacted ones.
            const rxOf = function(el) {
                var wrap = el.querySelector('.vibe-reactions');
                return wrap && wrap.dataset ? parseInt(wrap.dataset.totalReactions || '0', 10) || 0 : 0;
            };
            const tsOf = function(el) {
                var t = el.querySelector('time.vibe-comment-time[datetime]');
                return t ? t.getAttribute('datetime') : '';
            };
            Array.from(list.children)
                .sort(function(a, b) {
                    const d = rxOf(b) - rxOf(a);
                    if (d !== 0) return d;
                    const aT = tsOf(a), bT = tsOf(b);
                    if (aT > bT) return -1;
                    if (aT < bT) return  1;
                    const aId = parseInt((a.id || '').replace('comment-', ''), 10) || 0;
                    const bId = parseInt((b.id || '').replace('comment-', ''), 10) || 0;
                    return bId - aId;
                })
                .forEach(function(el) { list.appendChild(el); });
        } else {
            // newest - same datetime comparison as restoreChronologicalOrder(),
            // just descending instead of ascending. :scope > li.comment scopes
            // this to direct (top-level) children only - see the fix note on
            // restoreChronologicalOrder() for why this matters: the original
            // version of this branch was written by mirroring that function's
            // (then-buggy) list.querySelectorAll('li.comment') pattern, which
            // matches the ENTIRE subtree including nested replies, and moves
            // every one of them out of its parent thread into the top-level
            // list the moment "newest" mode ran with any thread expanded.
            Array.from(list.querySelectorAll(':scope > li.comment'))
                .sort(function(a, b) {
                    const aEl = a.querySelector('time.vibe-comment-time[datetime]');
                    const bEl = b.querySelector('time.vibe-comment-time[datetime]');
                    const aDate = aEl ? aEl.getAttribute('datetime') : '';
                    const bDate = bEl ? bEl.getAttribute('datetime') : '';
                    if (aDate > bDate) return -1;
                    if (aDate < bDate) return  1;
                    const aId = parseInt((a.id || '').replace('comment-', ''), 10) || 0;
                    const bId = parseInt((b.id || '').replace('comment-', ''), 10) || 0;
                    return bId - aId;
                })
                .forEach(function(el) { list.appendChild(el); });
        }
        // Pinned comments must always stay at the top regardless of sort mode.
        hoistPinnedComments();
    }

    function initSortToggle() {
        const btn = document.getElementById('vibe-sort-toggle');
        const list = document.getElementById('vibe-comment-list');
        if (!btn || !list) return;

        // v3.4.0: load_comments() default order flipped to DESC (newest first,
        // see class-ajax-handler.php). "Newest" is therefore mode index 0.
        // v3.11.0: mode 3 is "Top" - total reactions (like+heart+fire+laugh,
        // the same number the reaction engine keeps on data-total-reactions),
        // newest-first as the tiebreaker. Supersedes the v3.4 "liked ♥" mode:
        // likes are included in the total, so nothing ranked before is lost.
        const modes = [
            { id: 'newest', label: '\u2193', title: str('sortNewest', 'Newest first') },
            { id: 'oldest', label: '\u2191', title: str('sortOldest', 'Oldest first') },
            { id: 'top',   label: '\u2b50', title: str('sortTop', 'Most reacted') },
        ];
        let idx = 0;  // current mode index - reassigned on each click

        btn.addEventListener('click', function() {
            idx = (idx + 1) % modes.length;
            const mode  = modes[idx];
            const label = btn.querySelector('.vibe-sort-label');
            if (label) label.textContent = mode.label;
            btn.title = mode.title;
            // v3.19.3 a11y: the accessible NAME (not just the hover title) -
            // the arrow glyph alone is not a name; screen readers announce
            // the aria-label in full.
            btn.setAttribute('aria-label', mode.title);
            btn.setAttribute('data-mode', mode.id);
            applySort(mode.id);
            // Fix for Load More + Sort interaction: loadMoreComments() fetches
            // the next page in the SERVER's default order (always newest-first,
            // no sort param sent) and appends it - without tracking which sort
            // mode is currently active, a newly-appended page would land in
            // server order at the end of an already-resorted list, breaking
            // the visual sort the user just chose. See loadMoreComments().
            currentSortMode = mode.id;
        });
    }

    /** Search/filter visible comments by text. Zero server requests. */
    function initSearch() {
        const list    = document.getElementById('vibe-comment-list');
        const toolbar = document.getElementById('vibe-comments-toolbar');
        if (!list || !toolbar) return;

        const wrap   = document.createElement('div');
        wrap.className = 'vibe-search-wrap';

        const input  = document.createElement('input');
        input.type = 'text';
        input.className   = 'vibe-search-input';
        // v3.20.18 (King: mobile-only misalignment): `type="search"` makes iOS
        // Safari render a native inflated search field (~132px) that ignores the
        // height:44px override - the sort square stayed 44px, the input ballooned.
        // A plain text input obeys height on every engine; inputmode/enterkeyhint
        // keep the search keyboard affordance, spellcheck off avoids red squiggles
        // on a filter field.
        input.setAttribute('inputmode', 'search');
        input.setAttribute('enterkeyhint', 'search');
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('spellcheck', 'false');
        input.placeholder = str('searchComments', 'Search comments\u2026');
        input.setAttribute('aria-label', str('searchAria', 'Search comments'));

        const status = document.createElement('span');
        status.className = 'vibe-search-status';
        status.setAttribute('aria-live', 'polite');

        wrap.appendChild(input);
        wrap.appendChild(status);
        toolbar.appendChild(wrap); // sits beside the sort select on the same row

        // v3.15.0 - server-backed whole-thread search. The old client-side
        // filter could only match what was loaded (first 10 top-level
        // comments); this queries the ENTIRE thread server-side, including
        // replies inside collapsed threads. Falls back to the old local
        // filter if the endpoint errors, so search never silently dies.
        let searchTimer;
        let searchSeq = 0;          // guards against out-of-order responses
        let originalListHtml = null; // snapshot for restore on clear

        function restoreThread() {
            if (originalListHtml === null) return;
            list.innerHTML = originalListHtml;
            originalListHtml = null;
            // Re-bind per-element handlers the rebuild just destroyed.
            hoistPinnedComments();
            initViewReplies();
            // Accept buttons + badges survive via markup, but the pinned
            // hoist above already restored order.
        }

        function renderResults(results, total, truncated) {
            list.innerHTML = '';
            const fragment = document.createDocumentFragment();
            results.forEach(function(item) {
                const li = document.createElement('li');
                li.className = 'comment vibe-search-result';
                li.id = 'comment-' + item.id;

                const email = item.avatar || '';
                const dateIso = item.date_gmt ? item.date_gmt.replace(' ', 'T') + 'Z' : '';
                const replyChip = item.reply_to_author
                    ? '<span class="vibe-reply-context">in reply to ' + escapeHtml(item.reply_to_author) + '</span>'
                    : '';

                li.innerHTML =
                    '<article class="vibe-comment-body" id="div-comment-' + item.id + '">' +
                        '<header class="vibe-comment-header">' +
                            '<div class="vibe-comment-avatar">' +
                                '<img src="' + escapeHtml(email) + '" alt="" width="48" height="48" style="border-radius:50%">' +
                            '</div>' +
                            '<div class="vibe-comment-meta">' +
                                replyChip +
                                '<cite class="vibe-comment-author">' + escapeHtml(item.author) + '</cite>' +
                                '<time class="vibe-comment-time" datetime="' + escapeHtml(dateIso) + '">' + escapeHtml(item.date_gmt || '') + '</time>' +
                            '</div>' +
                        '</header>' +
                        '<div class="vibe-comment-content">' + pillifyMentions(linkify(renderMarkdown(item.content))) + '</div>' +
                    '</article>';

                fragment.appendChild(li);
            });
            if (results.length === 0) {
                list.innerHTML =
                    '<li class="vibe-empty-state">' +
                        '<p class="vibe-empty-title">' + str('noCommentsFound', 'No comments found') + '</p>' +
                        '<p class="vibe-empty-sub">' + str('tryDifferent', 'Try a different search term \uD83D\uDD0E') + '</p>' +
                    '</li>';
            } else {
                list.appendChild(fragment);
            }
            status.textContent = str('found', '%s found').replace('%s', total) + (truncated ? str('showingFirst50', ' (showing first 50)') : '');
        }

        function runServerSearch(q) {
            const seq = ++searchSeq;
            // PORT SEAM: no v1 Worker search route - the client's localFilter()
            // fallback below is what runs. Retained, not in the v1 bootstrap.
            const url = apiUrl('/comments?post=' + encodeURIComponent(config.postSlug))
                      + '&q=' + encodeURIComponent(q) + '&_=' + Date.now();
            fetchWithTimeout(url, {}, 10000)
            .then(function(r) { return r.json(); })
            .then(function(res) {
                if (seq !== searchSeq) return; // a newer keystroke won the race
                if (!res.success || !res.data) throw new Error('bad response');
                if (originalListHtml === null) originalListHtml = list.innerHTML;
                renderResults(res.data.results, res.data.total, res.data.truncated);
            })
            .catch(function() {
                if (seq !== searchSeq) return;
                // Fallback: the old local filter over loaded comments.
                // Silently degrades when the endpoint is unreachable.
                if (originalListHtml === null) originalListHtml = list.innerHTML;
                localFilter(q);
            });
        }

        function localFilter(q) {
            let count = 0;
            list.querySelectorAll('li.comment').forEach(function(li) {
                const content  = li.querySelector('.vibe-comment-content');
                const author   = li.querySelector('.vibe-comment-author');
                const haystack = (content ? content.textContent : '') + ' ' + (author ? author.textContent : '');
                const match    = haystack.toLowerCase().includes(q);
                li.style.display = match ? '' : 'none';
                if (match) count++;
            });
            status.textContent = q ? count + ' found (loaded comments only)' : '';
        }

        input.addEventListener('input', function() {
            clearTimeout(searchTimer);
            const q = input.value.trim().toLowerCase();
            if (!q) {
                // cleared - restore the real thread
                searchSeq++;
                restoreThread();
                status.textContent = '';
                // v3.20.19: thread restored - let Load More work again.
                searchFilterActive = false;
                var mw0 = document.getElementById('vibe-load-more-wrap');
                if (mw0 && hasMorePages) mw0.style.display = '';
                return;
            }
            if (q.length < 2) {
                status.textContent = str('typeAtLeast2', 'Type at least 2 characters\u2026');
                return;
            }
            // v3.20.19: a search is running - hide Load More; it appends
            // UNFILTERED pages into the results view otherwise.
            searchFilterActive = true;
            var mw1 = document.getElementById('vibe-load-more-wrap');
            if (mw1) mw1.style.display = 'none';
            searchTimer = setTimeout(function() { runServerSearch(q); }, 300);
        });
    }

    /**
     * Move pinned comments to the top of the list.
     * Called after initial load and after banner flush so position
     * survives page refresh - the is_pinned field comes from the server.
     */
    function hoistPinnedComments() {
        var list = document.getElementById('vibe-comment-list');
        if (!list) return;
        // querySelectorAll returns in DOM order; prepend reverses naturally
        var pinned = Array.from(list.querySelectorAll('li.comment.vibe-comment-pinned'));
        pinned.reverse().forEach(function(el) {
            list.prepend(el);
        });
    }

    /**
     * Re-sort all top-level comment <li> elements into chronological order
     * using the ISO datetime value stored on each comment's <time> element.
     * Falls back to numeric comment ID when datetimes are equal or absent.
     * Called immediately after unpinning so the comment snaps back to its
     * rightful position without requiring a page refresh.
     */
    function restoreChronologicalOrder(list) {
        // :scope > li.comment restricts this to DIRECT children only - the
        // top-level comments. Was previously list.querySelectorAll('li.comment'),
        // which searches the ENTIRE subtree and matches every nested reply
        // inside any expanded thread's <ul class="children"> too. Since
        // list.appendChild() on an element that already exists elsewhere in
        // the DOM MOVES it rather than cloning it, every single reply in every
        // expanded thread was being ripped out of its parent and flattened
        // into the top-level list on every call - completely destroying the
        // nesting structure. This function is shared by "oldest" sort mode,
        // the "newest" sort branch in applySort() (which mirrored this exact
        // pattern, propagating the same bug there), and the pin/unpin
        // snap-back-to-chronological-position behavior - all three were
        // affected by this single root cause.
        var items = Array.from(list.querySelectorAll(':scope > li.comment'));
        items.sort(function(a, b) {
            var aEl = a.querySelector('time.vibe-comment-time[datetime]');
            var bEl = b.querySelector('time.vibe-comment-time[datetime]');
            var aDate = aEl ? aEl.getAttribute('datetime') : '';
            var bDate = bEl ? bEl.getAttribute('datetime') : '';
            if (aDate < bDate) return -1;
            if (aDate > bDate) return  1;
            // Equal datetimes: fall back to comment ID (ascending = chronological)
            var aId = parseInt((a.id || '').replace('comment-', ''), 10) || 0;
            var bId = parseInt((b.id || '').replace('comment-', ''), 10) || 0;
            return aId - bId;
        });
        items.forEach(function(item) { list.appendChild(item); });
    }

    /** Admin-only: pin/unpin a comment to the top of the list. */
    function initPinComment() {
        if (!config.isAdmin) return;
        document.addEventListener('click', function(e) {
            var btn = e.target.closest('.vibe-pin-btn');
            if (!btn) return;
            var id     = btn.dataset.commentId;
            var pinned = btn.dataset.pinned === '1';
            btn.disabled = true;
            // PORT SEAM: no v1 Worker route for pin/unpin - retained,
            // unreachable (config.isAdmin is false on the static site).
            fetchWithTimeout(apiUrl('/comments/' + parseInt(id, 10) + '/pin'), {
                method:  'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body:    new URLSearchParams({
                    comment_id: id,
                    pin:        pinned ? '0' : '1',
                }),
            }, 8000)
            .then(function(r) { return r.json(); })
            .then(function(res) {
                btn.disabled = false;
                if (!res.success) return;
                var nowPinned = res.data.pinned;
                btn.dataset.pinned = nowPinned ? '1' : '0';
                btn.textContent    = nowPinned ? str('unpin', 'Unpin') : str('pin', 'Pin');

                var li = btn.closest('li.comment');
                if (!li) return;
                li.classList.toggle('vibe-comment-pinned', nowPinned);

                var meta  = li.querySelector('.vibe-comment-meta');
                var badge = li.querySelector('.vibe-pinned-badge');
                if (nowPinned && !badge && meta) {
                    var b = document.createElement('span');
                    b.className   = 'vibe-pinned-badge';
                    b.textContent = str('pinned', '\uD83D\uDCCC Pinned');
                    meta.prepend(b);
                } else if (!nowPinned && badge) {
                    badge.remove();
                }

                var cmtList = document.getElementById('vibe-comment-list');
                if (!cmtList) return;

                if (nowPinned) {
                    // Pin: move to top immediately.
                    cmtList.prepend(li);
                } else {
                    // Unpin: restore full chronological order, then re-hoist
                    // any comments that are still pinned. The unpinned comment
                    // snaps back to its date-based position with no page refresh.
                    restoreChronologicalOrder(cmtList);
                    hoistPinnedComments();
                }
            })
            .catch(function(err) {
                console.error('Pin toggle failed:', err);
                btn.disabled = false;
            });
        });
    }

    /**
     * v3.18.0 consent law - the Notify toggle on one's own comment.
     * Click flips reply-email consent for that thread server-side (the same
     * ownership rail the other held features use) and updates the pill.
     *
     * PORT SEAM: no v1 Worker route - retained, unreachable (its markup never
     * renders and it is not in the v1 bootstrap).
     */
    function initNotifyToggle() {
        document.addEventListener('click', function(e) {
            var btn = e.target.closest('.vibe-notify-btn');
            if (!btn) return;

            e.preventDefault();
            if (btn.disabled) return;
            btn.disabled = true;

            var next = btn.dataset.on === '1' ? '0' : '1';
            // v0.7.56: routed through the transport seam so the notify toggle
            // (a write) echoes the Worker-minted X-Vibe-Guest identity like
            // every other write. Previously a bare fetch() bypassed it.
            fetchWithTimeout(apiUrl('/comments/' + parseInt(btn.dataset.commentId, 10) + '/notify'), {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    comment_id:    btn.dataset.commentId,
                    notify:        next,
                    vibe_guest_id: getGuestId()
                })
            }, 15000)
            .then(function(r) { return r.json(); })
            .then(function(res) {
                btn.disabled = false;
                if (!res || !res.success) return;
                btn.dataset.on = res.data.notify ? '1' : '0';
                btn.innerHTML = bellIcon(res.data.notify ? str('bellOn', 'On') : str('bellOff', 'Off'));
            })
            .catch(function(err) {
                console.error('Notify toggle failed:', err);
                btn.disabled = false;
            });
        });
    }

    /**
     * v3.15.0 Q&A mode - Accept / Unaccept answer.
     *
     * Author or moderator only (the button only renders for them). Click
     * posts the accept toggle; the client then reflects it instantly: badge
     * swap on the affected answer,
     * "Accept" → "Unaccept" label flip, hoist of the accepted <li> to the
     * top of the list (mirroring pin's prepend pattern), and demotion of
     * any previously-accepted answer back to ordinary standing.
     */
    function initQAAccept() {
        document.addEventListener('click', function(e) {
            var btn = e.target.closest('.vibe-accept-btn');
            if (!btn) return;

            e.preventDefault();
            if (btn.disabled) return;
            btn.disabled = true;

            var commentId = btn.dataset.commentId;
            var li        = btn.closest('li.comment');
            if (!commentId || !li) { btn.disabled = false; return; }

            // PORT SEAM: no v1 Worker route for Q&A accept - retained,
            // unreachable (config.qa is false on the static site).
            // v0.7.56: through the transport seam like every other write.
            fetchWithTimeout(apiUrl('/comments/' + parseInt(commentId, 10) + '/accept'), {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    comment_id: commentId,
                    post_id:    config.postSlug || ''
                })
            }, 15000)
            .then(function(r) { return r.json(); })
            .then(function(res) {
                btn.disabled = false;
                if (!res || !res.success) return;

                var acceptedId = parseInt(res.data.acceptedId, 10) || 0;

                // 1. Every answer's button + badge reflects the new truth.
                var list = document.getElementById('vibe-comment-list');
                if (list) {
                    list.querySelectorAll('.vibe-accept-btn').forEach(function(b) {
                        var isAcc = parseInt(b.dataset.commentId, 10) === acceptedId;
                        b.dataset.accepted = isAcc ? '1' : '0';
                        b.textContent = isAcc ? str('unaccept', 'Unaccept') : str('accept', '✓ Accept');
                    });
                    // The li-level data-accepted mirrors the button's - it
                    // drives the green left-border rail via CSS.
                    list.querySelectorAll('li.comment[data-accepted]').forEach(function(row) {
                        var isAcc = parseInt(row.id.replace('comment-', ''), 10) === acceptedId;
                        row.setAttribute('data-accepted', isAcc ? '1' : '0');
                    });
                    // Demote any stale accepted badge, then badge the winner.
                    list.querySelectorAll('.vibe-accepted-badge').forEach(function(el) { el.remove(); });
                    if (acceptedId) {
                        var win = list.querySelector('#comment-' + acceptedId + ' .vibe-comment-meta');
                        if (win) {
                            var badge = document.createElement('span');
                            badge.className   = 'vibe-accepted-badge';
                            badge.textContent = str('accepted', '\u2713 Accepted');
                            win.prepend(badge);
                        }
                        // Hoist the accepted answer to position 1.
                        var winLi = list.querySelector('#comment-' + acceptedId);
                        if (winLi) list.prepend(winLi);
                    }
                }

                // 2. Keep the config's acceptedId current for any later
                // re-render paths that consult it.
                if (config.qa) config.qa.acceptedId = acceptedId;
            })
            .catch(function(err) {
                console.error('Accept toggle failed:', err);
                btn.disabled = false;
            });
        });
    }
    function initRelativeTime() {
        setInterval(function() {
            // v3.19.5 perf audit #9: skip the DOM sweep while the tab is
            // backgrounded (timers throttle to ~1/min anyway, but the
            // querySelectorAll().forEach over every timestamp still ran on
            // each fire and again on focus-return catch-up). The 30s poll
            // already has this discipline via visibilitychange.
            if (document.hidden) return;
            document.querySelectorAll('time.vibe-comment-time[datetime]').forEach(function(el) {
                var dt = el.getAttribute('datetime');
                if (dt) el.textContent = timeAgo(new Date(dt));
            });
        }, 60000);
    }

    function timeAgo(date) {
        var diff = Math.floor((Date.now() - date.getTime()) / 1000);
        if (diff <    60) return 'just now';
        if (diff <  3600) return Math.floor(diff / 60)   + ' min ago';
        if (diff < 86400) return Math.floor(diff / 3600) + ' hr ago';
        var days = Math.floor(diff / 86400);
        if (days  <   7)  return days  + ' day'  + (days  > 1 ? 's' : '') + ' ago';
        var weeks = Math.floor(days / 7);
        if (weeks <   5)  return weeks + ' week' + (weeks > 1 ? 's' : '') + ' ago';
        var months = Math.floor(days / 30);
        if (months < 12)  return months + ' month' + (months > 1 ? 's' : '') + ' ago';
        return Math.floor(days / 365) + ' yr ago';
    }

    /** Bump the "N Comments" heading by 1 after a successful submission. */
    function incrementCommentHeading() {
        var titleEl = document.getElementById('vibe-comments-title');
        if (!titleEl) return;

        // Parse current count. If heading was empty (0 comments, CSS hidden),
        // parseInt returns NaN - treat as 0 so first post yields "1 Comment".
        var current = parseInt(titleEl.textContent, 10);
        if (isNaN(current)) current = 0;

        var next = current + 1;
        // Shared with fetchCommentCount() and initComments() - see
        // commentCountText()'s docblock for why this was consolidated.
        titleEl.textContent = commentCountText(next);
        // Heading may have been empty/hidden via CSS :empty - text content
        // now makes it non-empty so the :empty rule no longer applies.
    }

})();
