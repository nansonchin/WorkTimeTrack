const CACHE = "worktrack-v1";

self.addEventListener("install", (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE)
            const html = (await (fetch("/", { cache: "no-store" }))).text()
            const assets = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
            await cache.addAll(["/", ...assets]);
        })(),
    )
    self.skipWaiting();
})

self.addEventListener("activate", (event) => {
    event.waitUntil(self.clients.claim())
})

self.addEventListener("fetch", (event) => {
    const { request } = event;

    const url = new URL(request.url);
    if (request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api")) return;

    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE);
            const key = request.mode === "navigate" ? "/" : request
            try {
                const response = await fetch(request);
                if (response.ok) await cache.put(key, response.clone());
                return response;
            } catch {
                return (await cache.match(key))
            }
        })
    )
})

self.addEventListener("push", (event) => {
    const { title = "WorkTrack", body = "" } = event.data?.json() ?? {}
    event.waitUntil(self.registration.showNotification(title, { body, icon: "/icon-192.png" }));
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow("/"));
});
