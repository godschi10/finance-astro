// v0.7.203 rate alerts (site leg): push subscribe/unsubscribe against the
// gwill-finance-alerts worker (devops's worker brief, site-leg/alerts-client.js
// reference). Base-prefixed SW path; UI memory in localStorage["gwill-alert-usd-ngn"]
// (separate from gwill-sf-* / consent; nothing in the URL).
export const ALERTS_API = "https://gwill-finance-alerts.gwill.workers.dev";
// Public VAPID key (safe to ship in page JS). Matching private key lives only in the worker secret.
export const VAPID_PUBLIC_KEY = "BGJzk4kdw9NHiJYhnEz3cx9d5w8fAr8_F4GepuMA3ll3chzijNlux1Vygrqw315ldls8_RzXNGmBmWEMirPyxxY";
const STORE_KEY = "gwill-alert-usd-ngn"; // UI memory only; the worker holds the real row
const base = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : import.meta.env.BASE_URL + "/";
const SW_URL = base + "sw.js";
const SW_SCOPE = base;

function b64uToBytes(s) {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b = atob((s + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}

// Returns "" when push can work here, else a reason code the UI turns into honest copy.
export function pushGate(ua = navigator.userAgent, standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported-browser";
  if (/FBAN|FBAV|Instagram|Telegram|WhatsApp|Line\//i.test(ua)) return "in-app-browser";
  const iOS = /iPhone|iPad|iPod/.test(ua);
  if (iOS && !standalone) return "ios-needs-home-screen"; // iOS 16.4+ only, installed only
  return "";
}

export function savedAlert() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch { return null; }
}

export async function enableAlert({ direction, target }) {
  const gate = pushGate();
  if (gate) return { ok: false, reason: gate };
  const perm = await Notification.requestPermission(); // must be called from a user gesture
  if (perm !== "granted") return { ok: false, reason: "denied" };
  const reg = await navigator.serviceWorker.register(SW_URL, { scope: SW_SCOPE });
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: b64uToBytes(VAPID_PUBLIC_KEY),
    });
  }
  const res = await fetch(ALERTS_API + "/subscribe", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      subscription: sub.toJSON(),
      alert: { pair: "USD/NGN", direction, target: Number(target) },
      platform: /Android/i.test(navigator.userAgent) ? "android" : /iPhone|iPad/.test(navigator.userAgent) ? "ios-pwa" : "desktop",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, reason: data.error || "subscribe-failed", status: res.status };
  localStorage.setItem(STORE_KEY, JSON.stringify({ endpoint: sub.endpoint, direction, target: Number(target), createdAt: Date.now() }));
  return { ok: true, currentlyMet: data.currentlyMet, rate: data.rate };
}

export async function disableAlert() {
  const reg = await navigator.serviceWorker.getRegistration(SW_SCOPE);
  const sub = reg ? await reg.pushManager.getSubscription() : null;
  if (sub) {
    try {
      await fetch(ALERTS_API + "/unsubscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      });
    } catch { /* local cleanup still proceeds */ }
    try { await sub.unsubscribe(); } catch { /* ignore */ }
  }
  try { localStorage.removeItem(STORE_KEY); } catch { /* ignore */ }
  return { ok: true };
}
