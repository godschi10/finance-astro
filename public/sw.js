/* GWill Finance rate alerts — service worker (push only; NO offline HTML cache).
   Scope: /finance-astro/ . Copied to the site's public/sw.js by the v0.7.201 site leg.
   Deliberately does NOT intercept fetch: cached HTML would go stale between deploys. */
const ICON = "/finance-astro/icons/icon-192.png";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: "USD/NGN rate alert", body: event.data ? event.data.text() : "" }; }
  const title = data.title || "USD/NGN rate alert";
  const options = {
    body: data.body || "",
    icon: data.icon || ICON,
    badge: ICON,
    tag: data.tag || "rate-alert-usd-ngn",
    renotify: true,
    data: { url: data.url || "/finance-astro/money-tools/currency-converter/?from=USD&to=NGN", cid: data.cid || 0 },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/finance-astro/";
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if (c.url.includes("/finance-astro/") && "focus" in c) {
        await c.focus();
        if ("navigate" in c) { try { await c.navigate(url); } catch { /* cross-doc navigate may fail; focus is enough */ } }
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
