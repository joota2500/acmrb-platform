/* Service worker da ACMRB.
 * Guarda só arquivos estáticos e a página /offline.html.
 * Nunca guarda /api, chamadas ao Supabase, login, painel admin
 * nem páginas da conta (ninguém logado fica em cache).
 */
const CACHE = "acmrb-estaticos-v1";
const OFFLINE = "/offline.html";

const PREFIXOS_PRIVADOS = [
  "/api",
  "/admin",
  "/acesso-interno-deus",
  "/login",
  "/minha-conta",
  "/minhas-coletas",
  "/mensagens",
  "/redefinir-senha",
  "/acesso-bloqueado",
];

function privado(url) {
  const u = new URL(url);
  if (u.origin !== self.location.origin) return true;
  const p = u.pathname;
  return PREFIXOS_PRIVADOS.some((pref) => p === pref || p.startsWith(pref + "/"));
}

function estatico(url) {
  const u = new URL(url);
  if (u.origin !== self.location.origin) return false;
  const p = u.pathname;
  if (p === "/sw.js") return false;
  return (
    p.startsWith("/_next/static/") ||
    p.startsWith("/icons/") ||
    p.startsWith("/images/") ||
    p === "/manifest.webmanifest" ||
    p === OFFLINE ||
    /\.(?:png|jpg|jpeg|gif|svg|webp|avif|ico|woff2?)$/i.test(p)
  );
}

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([OFFLINE, "/icons/icon-192.png", "/icons/icon-512.png"])),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET") return;
  // Nunca guarda manifesto (público ou do painel)
  if (pedido.destination === "manifest") return;
  if (new URL(pedido.url).pathname === "/manifest-painel.webmanifest") return;
  if (privado(pedido.url)) return;

  if (pedido.mode === "navigate") {
    evento.respondWith(
      fetch(pedido).catch(async () => {
        const fallback = await caches.match(OFFLINE);
        return fallback || new Response("Você está sem internet.", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }),
    );
    return;
  }

  if (!estatico(pedido.url)) return;

  evento.respondWith(
    caches.match(pedido).then((emCache) => {
      const daRede = fetch(pedido)
        .then((resposta) => {
          if (resposta && resposta.ok) {
            const copia = resposta.clone();
            caches.open(CACHE).then((cache) => cache.put(pedido, copia));
          }
          return resposta;
        })
        .catch(() => emCache);
      return emCache || daRede;
    }),
  );
});
