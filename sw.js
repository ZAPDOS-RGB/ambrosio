// Ambrosio: funciona offline e recebe arquivos do "Compartilhar" do celular.
const SHELL = "ambrosio-v11";
const FILES = ["./", "./index.html", "./app.js", "./config.js", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SHELL && k !== "ambrosio-share").map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.method === "POST" && url.pathname.endsWith("/compartilhar")) {
    e.respondWith((async () => {
      const form = await e.request.formData();
      const files = form.getAll("files").filter((f) => f && typeof f !== "string");
      const text = [form.get("title"), form.get("text"), form.get("url")].filter(Boolean).join("\n");
      const c = await caches.open("ambrosio-share");
      for (const k of await c.keys()) await c.delete(k);
      await c.put("meta", new Response(JSON.stringify({ text, files: files.map((f) => ({ name: f.name, type: f.type })) })));
      for (let i = 0; i < files.length; i++) await c.put("file-" + i, new Response(files[i]));
      return Response.redirect(new URL("./?compartilhado=1#assistente", self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok && FILES.some((f) => new URL(f, self.registration.scope).pathname === url.pathname)) {
          const copy = r.clone();
          caches.open(SHELL).then((c) => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("./index.html")))
  );
});
