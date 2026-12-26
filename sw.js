// SvanteDex – sparar appen och bilderna så att den fungerar utan internet.
const APP = 'svantedex-app-v128';
const IMG = 'svantedex-img-v1';
const FONT = 'svantedex-font-v1';
const SHELL = ['./', 'index.html', 'style.css', 'klader.js', 'tranare.js', 'app.js', 'data.js', 'fragor.js', 'regler.js', 'aventyr.js', 'aventyr-sidostigar.js', 'aventyr-fiske.js', 'aventyr-carl.js', 'aventyr-strid.js', 'aventyr-pussel.js', 'aventyr-drak.js', 'aventyr-mastar.js', 'aventyr-morgon.js', 'aventyr-ruinerna.js', 'aventyr-lyktstaden.js', 'aventyr-klocktornet.js', 'aventyr-virvel.js', 'aventyr-isgrottan.js', 'aventyr-stalberget.js', 'aventyr-nattborgen.js', 'aventyr-efter.js', 'aventyr-fortsatt.js', 'aventyr-huvudvag.js', 'aventyr-stuga.js', 'aventyr-vader.js', 'aventyr-polbyn.js', 'aventyr-svampskogen.js', 'aventyr-torrhavet.js', 'aventyr-askstaden.js', 'aventyr-par.js', 'aventyr-snovulkanen.js', 'aventyr-blomoknen.js', 'aventyr-korallstaden.js', 'aventyr-molntoppen.js', 'aventyr-himmelstornet.js', 'aventyr-karta.js', 'aventyr.css', 'garderob.js', 'foto.js', 'byn.js', 'berattelser.js', 'hus.js', 'sfx.js', 'matte.js', 'syskon.js', 'jul.js', 'tradgard.js', 'album.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![APP, IMG, FONT].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Appens egna filer: hämta nytt från nätet (så att uppdateringar kommer fram),
// men använd sparad kopia om nätet saknas eller är långsamt.
const appFile = async (req) => {
  const cache = await caches.open(APP);
  const net = fetch(req, { cache: 'no-cache' }).then((res) => {
    if (res.ok) cache.put(req.mode === 'navigate' ? './' : req, res.clone());
    return res;
  });
  net.catch(() => {});
  const saved = () => cache.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true });
  try {
    return await Promise.race([
      net,
      new Promise((_, no) => setTimeout(() => no(new Error('långsamt')), 4000))
    ]);
  } catch (err) {
    const hit = await saved();
    if (hit) return hit;
    return net;
  }
};

// Bilder: använd sparad bild direkt, annars hämta och spara.
const image = async (req) => {
  const cache = await caches.open(IMG);
  const again = req.url.includes('?ny='), key = req.url.split('?')[0]; // nytt försök från app.js: hoppa över den sparade
  const hit = !again && await cache.match(key);
  if (hit) return hit;
  const res = await fetch(key, { mode: 'cors', cache: again ? 'reload' : 'default' });
  if (res.ok) cache.put(key, res.clone());
  return res;
};

// Typsnitt: sparad kopia direkt, uppdatera i bakgrunden.
const font = async (req) => {
  const cache = await caches.open(FONT);
  const hit = await cache.match(req.url);
  const net = fetch(req, { cache: 'no-cache' }).then((res) => { if (res.ok || res.type === 'opaque') cache.put(req.url, res.clone()); return res; }).catch(() => hit);
  return hit || net;
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) e.respondWith(appFile(req));
  else if (url.hostname === 'raw.githubusercontent.com' && (url.pathname.includes('/official-artwork/') || url.pathname.includes('/other/home/') || url.pathname.includes('/sprites/pokemon/201'))) e.respondWith(image(req));
  else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') e.respondWith(font(req));
});
