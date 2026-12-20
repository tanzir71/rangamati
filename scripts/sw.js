self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION)
      for (let i = 0; i < FILES.length; i += 12)
        await cache.addAll(
          FILES.slice(i, i + 12).map(
            (f) => new Request(new URL(f, self.registration.scope), { cache: 'reload' }),
          ),
        )
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('rangamati-') && k !== VERSION) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      const c = await caches.open(VERSION)
      if (req.mode === 'navigate') {
        try {
          const res = await fetch(req)
          if (res.ok) return res
        } catch {}
        return c.match(new URL('index.html', self.registration.scope), { ignoreVary: true })
      }
      return (await c.match(req, { ignoreSearch: true, ignoreVary: true })) || fetch(req)
    })(),
  )
})
