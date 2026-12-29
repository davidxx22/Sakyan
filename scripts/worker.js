/* RELEASE, ROUTES and PRECACHE are generated from the static export. */
const prefix = "sakyan-release:";
const cacheName = prefix + RELEASE;
const pages = new Set(ROUTES);
const assets = new Set(PRECACHE);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" })));
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "sakyan:activate-update") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const versions = await caches.keys();
    await Promise.all(versions.filter((key) => key.startsWith(prefix) && key !== cacheName).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function navigation(request, path) {
  const cache = await caches.open(cacheName);
  const route = path.endsWith("/") ? path : path + "/";
  // One cached document per screen. Search parameters are read in the client.
  if (pages.has(route)) {
    const document = await cache.match(route);
    if (document) return document;
  }
  try {
    return await fetch(request);
  } catch {
    return await cache.match("/offline.html") ?? Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(navigation(request, url.pathname));
  } else if (assets.has(url.pathname)) {
    event.respondWith((async () => {
      const cached = await (await caches.open(cacheName)).match(url.pathname);
      return cached ?? fetch(request);
    })());
  }
});
