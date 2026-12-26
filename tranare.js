// Spelare och tränare: profiler, tränarfigur, Vem är du?, Skapa tränare och föräldrarsidan.
// Laddas före app.js. Varje spelare sparar sina saker under egna nycklar.
(() => {
  const LIST_KEY = 'svantedex-profiles';
  const ACTIVE_KEY = 'svantedex-active';
  // Kontrollsumma (SHA-256) av föräldrarnas lösenord. Själva lösenordet finns inte i koden.
  const PARENT_HASH = '6d9b6590bd702fbb0f81e874be0a7e5ebdfae326d3e88e7711bd200dd9543a74';
  const MAX = 6;

  // ---------- Säkerhetskopior ----------
  // Tillfällig ångerkopia utanför svantedex-* så att den aldrig följer med en export.
  const IMPORT_KEY = 'SvanteDex:import-v1';
  const saveKey = (key) => key.startsWith('svantedex-');
  const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const rawMap = (v) => object(v) && Object.entries(v).every(([k, s]) => saveKey(k) && typeof s === 'string');
  const snapshot = () => {
    const values = {};
    for (const k of Object.keys(localStorage).filter(saveKey)) {
      const value = localStorage.getItem(k);
      if (value === null) throw Error('Sparningen ändrades');
      values[k] = value;
    }
    return values;
  };
  const matches = (expected) => {
    const actual = snapshot();
    return Object.keys(actual).length === Object.keys(expected).length &&
      Object.keys(expected).every((key) => actual[key] === expected[key]);
  };

  // Återställ råtexten, även okända fält och äldre format. Frigör plats före större skrivningar.
  // Om även detta avbryts ligger originalet kvar till nästa start.
  const recoverImport = () => {
    const raw = localStorage.getItem(IMPORT_KEY);
    if (raw === null) return;
    const { before, added } = JSON.parse(raw);
    if (!rawMap(before) || !Array.isArray(added) || !added.every((k) => typeof k === 'string' && saveKey(k) && !(k in before))) {
      throw Error('Kan inte läsa ångerkopian');
    }
    for (const k of added) localStorage.removeItem(k);
    const current = snapshot();
    const diff = (k) => before[k].length - (current[k]?.length || 0);
    for (const k of Object.keys(before).sort((a, b) => diff(a) - diff(b))) {
      if (current[k] !== before[k]) localStorage.setItem(k, before[k]);
    }
    if (!matches(before)) throw Error('Kunde inte återställa allt');
    localStorage.removeItem(IMPORT_KEY);
  };

  // Kör innan profiler, plånböcker och äventyr läses. Starta aldrig spelet på en halv import.
  const pauseForRecovery = () => {
    document.body.innerHTML = `<main class="wrap"><section class="panel">
      <h1>Spelet vilar</h1><p>Det gick inte att läsa allt som är sparat. Be en vuxen om hjälp.</p>
      <p>Kontrollera att det finns plats på iPaden. Rensa inte Safari.</p>
      <button type="button" class="btn yellow" id="retryLoad">Försök igen</button></section></main>`;
    document.getElementById('retryLoad').onclick = () => location.reload();
  };
  try { recoverImport(); } catch { pauseForRecovery(); return; }

  const validAdventure = (s, morning) => {
    const ints = (a) => Array.isArray(a) && a.every(Number.isSafeInteger);
    const validStop = (p) => object(p) && Number.isInteger(p.pos) && p.pos >= 0 && ints(p.beaten) && ints(p.opened);
    const validMon = (m) => object(m) && Number.isSafeInteger(m.uid) && Number.isInteger(m.id) &&
      m.id > 0 && m.id <= POKEMON.length && Number.isInteger(m.lvl) && m.lvl > 0 && Number.isFinite(m.hp) && Number.isFinite(m.xp);
    if (!object(s) || !Number.isSafeInteger(s.uid) || !Array.isArray(s.team) || !Array.isArray(s.box) ||
        !s.team.every(validMon) || !s.box.every(validMon) || !ints(s.caught) || !Array.isArray(s.badges) ||
        !Number.isFinite(s.balls) || !Number.isFinite(s.potions)) return false;
    if (s.v === 1 && !morning) return validStop(s);
    return s.v === 2 && typeof s.area === 'string' && s.area.length > 0 && object(s.areas) &&
      Object.values(s.areas).every(validStop) && (s.extra === undefined || object(s.extra));
  };

  const validWallet = (w) => object(w) && Number.isFinite(w.coins) && Array.isArray(w.owned) &&
    w.owned.every((id) => typeof id === 'string');

  // Kontrollera kända format utan att bygga om innehållet. Tidiga kopior har inget Morgonland.
  const checkBackup = (file) => {
    if (file?.app !== 'svantedex' || file.v !== 1 || !rawMap(file.data)) throw Error();
    const profiles = JSON.parse(file.data[LIST_KEY]);
    const list = profiles?.list;
    if (!Array.isArray(list) || !list.length || !Number.isSafeInteger(profiles.seq) ||
        !list.every((p) => object(p) && typeof p.id === 'string' && /^[1-9][0-9]*$/.test(p.id) &&
          Number(p.id) <= profiles.seq && typeof p.name === 'string' && p.name.trim() && object(p.look)) ||
        new Set(list.map((p) => p.id)).size !== list.length) throw Error();
    for (const [k, raw] of Object.entries(file.data)) {
      if (k === LIST_KEY) continue;
      if (k === 'svantedex-sound') {
        if (raw !== 'on' && raw !== 'off') throw Error();
        continue;
      }
      const entry = /^svantedex-p([0-9]+)-(.+)$/.exec(k);
      if (entry && !list.some((p) => p.id === entry[1])) throw Error();
      const kind = entry ? entry[2] : k.slice('svantedex-'.length);
      const v = JSON.parse(raw);
      if (['adventure', 'morgon', 'vader'].includes(kind)) {
        if (!validAdventure(v, kind !== 'adventure')) throw Error();
      } else if (kind === 'wallet') {
        if (!validWallet(v)) throw Error();
      } else if (['seen', 'fav', 'stories'].includes(kind)) {
        if (!Array.isArray(v)) throw Error();
      } else if (v === null || (['skill', 'house', 'stuga', 'album', 'memory', 'chapters', 'matte', 'syskon', 'jul', 'tradgard', 'uppdrag', 'garderob', 'foto'].includes(kind) && !object(v))) throw Error();
    }
    return list.map((p) => p.name).join(', ');
  };

  const importBackup = (next, before) => {
    if (localStorage.getItem(IMPORT_KEY) !== null || !matches(before)) throw Error('Sparningen ändrades');
    const added = Object.keys(next).filter((k) => !(k in before));
    const journal = JSON.stringify({ before, added });
    // Prova att både original och inkommande data ryms innan någon spelnyckel ändras.
    // Släpp sedan det reserverade utrymmet men behåll originalen tills allt är verifierat.
    localStorage.setItem(IMPORT_KEY, JSON.stringify({ before, added, next }));
    localStorage.setItem(IMPORT_KEY, journal);
    if (localStorage.getItem(IMPORT_KEY) !== journal) throw Error('Ångerkopian saknas');
    for (const [key, value] of Object.entries(next)) {
      if (before[key] !== value) localStorage.setItem(key, value);
    }
    for (const key of Object.keys(before)) {
      if (!(key in next)) localStorage.removeItem(key);
    }
    if (!matches(next)) throw Error('Kopian stämmer inte');
    localStorage.removeItem(IMPORT_KEY);
  };

  // ---------- Skydd för skadade sparningar (v110) ----------
  // canSave: en nyckel får skrivas om den saknas eller går att läsa och har samma form (lista eller objekt).
  // En skadad nyckel lämnas alltid orörd, så att en vuxen kan läsa in en kopia. Använd PR.saveJSON i stället för localStorage.setItem.
  const canSave = (k, list = false) => {
    try {
      const raw = localStorage.getItem(k);
      if (raw === null) return true;
      const v = JSON.parse(raw);
      return v !== null && typeof v === 'object' && Array.isArray(v) === list;
    } catch (e) { return false; }
  };
  let warnedSave = false;
  const saveJSON = (k, v) => {
    let ok = canSave(k, Array.isArray(v));
    if (ok) try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { ok = false; }
    if (!ok && !warnedSave) { warnedSave = true; if (window.SD && window.SD.toast) window.SD.toast('Något gick inte att spara. Be en vuxen om hjälp.'); }
    return ok;
  };

  // Tränarnas id:n som har något sparat, även om listan med tränare saknas.
  const savedIds = () => [...new Set(Object.keys(localStorage).map((k) => (k.match(/^svantedex-p(\d+)-/) || [])[1]).filter(Boolean))].sort((a, b) => a - b);
  // Listan räknas som skadad om den inte går att läsa, eller om den saknas fast det finns sparade tränare.
  const load = () => {
    const none = { seq: 0, list: [] };
    try {
      const raw = localStorage.getItem(LIST_KEY);
      if (raw === null) return savedIds().length ? { ...none, broken: true } : none;
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.list) && d.list.every((p) => p && p.id)) return d;
    } catch (e) {}
    return { ...none, broken: true };
  };
  const store = (d) => { if (d.broken) return; try { localStorage.setItem(LIST_KEY, JSON.stringify(d)); } catch (e) {} };
  let data = load();
  // Be webbläsaren att inte rensa sparningarna när iPaden får ont om plats.
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}

  // ---------- Senaste säkerhetskopian ----------
  // Datumet ligger utanför svantedex-*, eftersom det hör till iPaden och inte ska följa med i kopian.
  const COPY_KEY = 'SvanteDex:kopia', COPY_DAYS = 14;
  const copyAge = () => { try { const t = Date.parse(localStorage.getItem(COPY_KEY)); return Number.isNaN(t) ? null : Math.max(0, Math.floor((Date.now() - t) / 864e5)); } catch (e) { return null; } };
  const copyDue = () => data.list.length > 0 && (copyAge() === null || copyAge() >= COPY_DAYS);
  const copyText = () => { const a = copyAge(); return a === null ? 'Ingen kopia har sparats från den här iPaden än.' : a === 0 ? 'Senaste kopian sparades i dag.' : a === 1 ? 'Senaste kopian sparades i går.' : `Senaste kopian sparades för ${a} dagar sedan.`; };
  const copyDone = () => { if (!data.broken) try { localStorage.setItem(COPY_KEY, new Date().toISOString()); } catch (e) {} };

  // ---------- Börja om äventyret, med ångerkopia ----------
  // Bara från föräldrarsidan. Tar bort Kanto och skickar hem tränaren från Morgonlandet eller Väderlandet, vars sparningar finns kvar.
  // Ångerkopian SvanteDex:angra-<id> = { saved, adventure, morgon, vader } har råtexten från innan och ligger kvar tills man ångrar eller börjar om igen.
  const undoKey = (id) => `SvanteDex:angra-${id}`;
  const readUndo = (id) => { try { const u = JSON.parse(localStorage.getItem(undoKey(id))); return u && typeof u.adventure === 'string' ? u : null; } catch (e) { return null; } };
  const restartAdventure = (id) => {
    const ak = `svantedex-p${id}-adventure`, adventure = localStorage.getItem(ak);
    if (adventure === null) return false;
    const other = Object.fromEntries(['morgon', 'vader'].map((l) => [l, localStorage.getItem(`svantedex-p${id}-${l}`)]));
    const home = [];
    for (const [l, raw] of Object.entries(other)) if (raw !== null) { try { const m = JSON.parse(raw); if (m && m.here) home.push([`svantedex-p${id}-${l}`, JSON.stringify({ ...m, here: false })]); } catch (e) {} }
    try {
      localStorage.setItem(undoKey(id), JSON.stringify({ saved: new Date().toISOString(), adventure, ...other })); // först kopian, sedan ändringen
      for (const [k, raw] of home) localStorage.setItem(k, raw);
      localStorage.removeItem(ak);
      return true;
    } catch (e) { return false; }
  };
  const undoRestart = (id) => {
    const u = readUndo(id);
    if (!u) return false;
    try {
      localStorage.setItem(`svantedex-p${id}-adventure`, u.adventure);
      // De andra länderna har inte kunnat ändras sedan dess utan en ny mästartitel. Sätt bara tillbaka dem om de är orörda.
      for (const l of ['morgon', 'vader']) {
        const k = `svantedex-p${id}-${l}`, now = localStorage.getItem(k);
        if (typeof u[l] === 'string' && now !== null) { try { const a = JSON.parse(u[l]), b = JSON.parse(now); if (JSON.stringify({ ...a, here: false }) === JSON.stringify(b)) localStorage.setItem(k, u[l]); } catch (e) {} }
      }
      localStorage.removeItem(undoKey(id));
      return true;
    } catch (e) { return false; }
  };
  const sess = { get: () => { try { return sessionStorage.getItem(ACTIVE_KEY); } catch (e) { return null; } },
    set: (v) => { try { v === null ? sessionStorage.removeItem(ACTIVE_KEY) : sessionStorage.setItem(ACTIVE_KEY, v); } catch (e) {} } };

  const activeId = () => {
    const id = sess.get();
    if (id === 'valj') return null; // spelaren tryckte på sin figur för att byta
    if (id && data.list.some((p) => p.id === id)) return id;
    if (data.list.length === 1) { sess.set(data.list[0].id); return data.list[0].id; }
    return null;
  };
  const current = () => data.list.find((p) => p.id === activeId()) || null;
  const key = (name) => `svantedex-p${activeId()}-${name}`;
  const keyFor = (id, name) => `svantedex-p${id}-${name}`;
  const readJSON = (k, fb) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? fb; } catch (e) { return fb; } };
  // Hur många Pokémon tränaren kan se i SvanteDex. Kanto (1–151) för alla. De nya (akt 2) syns först när man är Mästare.
  const KANTO = 151;
  const isChampion = (id) => { const adv = readJSON(keyFor(id, 'adventure'), null); return !!(adv && adv.extra && adv.extra.master && adv.extra.master.champ > 0); };
  // Akt 3 (252 och uppåt) syns först när AKT3 är true och tränaren har klarat akt 2 (beats.slut i Morgonlandet).
  const MORGON_MAX = 251, AKT3 = true;
  const vaderOpen = (id = activeId()) => { if (!AKT3 || !id || !isChampion(id)) return false; const m = readJSON(keyFor(id, 'morgon'), null); return !!(m && m.extra && m.extra.beats && m.extra.beats.slut); };
  const dexMax = (id = activeId()) => !id || !isChampion(id) ? KANTO : vaderOpen(id) ? Math.max(...POKEMON.map((p) => p.id)) : MORGON_MAX;
  const dexList = (id) => { const m = dexMax(id); return POKEMON.filter((p) => p.id <= m); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (t) => { if (window.SD) window.SD.speak(t); };
  const genitive = (n) => /[sxz]$/i.test(n) ? n : n + 's';

  // ---------- Utseende ----------
  const SKIN = ['#FBE0CC', '#F6D2B8', '#E3B08B', '#B97C55', '#7A4A2C'];
  const HAIR = ['#2B2B2B', '#6B4423', '#A86B3C', '#E0A43A', '#F3D27C', '#C8553D'];
  const STYLES = [['kort', 'Kort'], ['langt', 'Långt'], ['tofs', 'Tofs'], ['lugg', 'Page'], ['knut', 'Knut'], ['tvatofsar', 'Två tofsar']];
  const HEADS = [['keps', '#E8483B', 'Röd keps'], ['keps', '#3D8BEA', 'Blå keps'], ['mossa', '#5FAE48', 'Grön mössa'], [null, null, 'Inget']];
  const SHIRT = ['#3D8BEA', '#E8483B', '#5FAE48', '#FFC93C'];
  const PANTS = ['#1D2342', '#3D5A8A', '#6B4423'];
  const LEVELS = {
    latt: ['Lätt', 'Jag har precis börjat läsa', 'En kort mening och stor text.'],
    mellan: ['Mellan', 'Jag läser korta meningar', 'En eller två meningar.'],
    svar: ['Svår', 'Jag läser bra', 'Längre texter och fler svar att välja på.']
  };
  const randomLook = () => {
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const h = pick(HEADS);
    return { skin: pick(SKIN), hairStyle: pick(STYLES)[0], hair: pick(HAIR), head: h[0], headColor: h[1], shirt: pick(SHIRT), pants: pick(PANTS), extra: null };
  };

  // Eget märke på tröjan (look.print): 12 × 12 rutor som en text med 144 tecken. '.' är tomt, annars en plats i PIX.
  // Ändra aldrig ordningen i PIX: barnens märken sparas som platser i listan.
  const PIX = ['#1D2342', '#FFFFFF', '#E8483B', '#F28C28', '#FFC93C', '#5FAE48', '#2EC4B6', '#3D8BEA', '#7B4FD6', '#F08CB8', '#8E5A2B', '#A9B0C3'], PSIZE = 12;
  const okPrint = (s) => typeof s === 'string' && /^[0-9ab.]{144}$/.test(s) && /[0-9ab]/.test(s);
  const printSvg = (s, x = 46, y = 86, c = 2.35) => {
    if (!okPrint(s)) return '';
    let out = '';
    for (let r = 0; r < PSIZE; r++) for (let i = 0; i < PSIZE;) { // rutor i rad med samma färg blir en rektangel
      const ch = s[r * PSIZE + i]; let n = 1;
      while (i + n < PSIZE && s[r * PSIZE + i + n] === ch) n++;
      if (ch !== '.') out += `<rect x="${(x + i * c).toFixed(2)}" y="${(y + r * c).toFixed(2)}" width="${(n * c + 0.1).toFixed(2)}" height="${c + 0.1}" fill="${PIX[parseInt(ch, 12)]}"/>`;
      i += n;
    }
    return out;
  };
  // Specialfärger från Färgverkstaden. I utseendet står de som 'farg:guld'. Varje figur får egna id:n till sina toningar.
  const toning = (...s) => (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${s.map((c, i) => `<stop offset="${i / (s.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const PAINT = {
    guld: toning('#FFF1A8', '#E9B93A', '#B07F12', '#FFE27A'), silver: toning('#FFFFFF', '#B9C1D0', '#7F8AA0', '#E9EDF5'),
    regnbage: toning('#E8483B', '#F28C28', '#F7D02C', '#5FAE48', '#3D8BEA', '#8E5EA8'), lava: toning('#FFC93C', '#F2602B', '#8E1B12'), hav: toning('#BFF3EE', '#2EC4B6', '#1F5FA8'),
    enhorning: toning('#FFC2DE', '#D9B8FF', '#A9E3FF'),
    natt: (id) => `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#241E4E"/><circle cx="4" cy="5" r="1.300" fill="#FFE27A"/><circle cx="12" cy="11" r="1" fill="#fff"/><circle cx="11" cy="3" r=".7" fill="#fff"/></pattern>`,
    prickar: (id) => `<pattern id="${id}" width="11" height="11" patternUnits="userSpaceOnUse"><rect width="11" height="11" fill="#fff"/><circle cx="5.500" cy="5.500" r="3" fill="#E8483B"/></pattern>`
  };
  let paintId = 0;
  // Fler plagg (klader.js). Vid dåligt nät kan en gammal index.html utan filen möta nya tranare.js. Då ritas figuren utan de nya plaggen den gången, men spelet startar.
  const inget = () => '';
  const KL = window.Klader || { ITEMS: [], HATTAR: [], HUVOR: [], FRAM: [], HEAD: {}, HAIR: {}, EYES: {}, SMINK: {}, SMYCKE: {}, SKOR: {}, HAND: {}, BACK: {}, legs: () => null, skirt: inget, top: () => undefined, bib: inget, behind: inget };

  // Tränarfiguren, ritad i SVG (egen design).
  // look: skin, hairStyle, hair, head (keps|mossa|solhatt|hjalm|krona|tomte|harband|null), headColor, headEmblem (blad|stjarna|null),
  //       shirt, shirtPattern (rand|stjarna|null), pants, pantsStyle (shorts|null), face (glasogon|null), back (färg|null)
  //       tall (true: lång och smal, för vuxna figurer i spelet). hairStyle 'rakt' är långt rakt hår ner till rumpan.
  //       shirtStyle (klanning|prinsess|drakt|null), eyes, smink, smycke, feetColor, hand, handColor: se klader.js.
  //       mustache (färg: mustasch). hairStyle 'snagg' är kort hår, nästan inget.
  const avatar = (look, w = 120) => {
    const L = Object.assign({ skin: SKIN[1], hairStyle: 'kort', hair: HAIR[1], head: 'keps', headColor: '#E8483B', shirt: SHIRT[0], pants: PANTS[0] }, look || {});
    let defs = '';
    for (const k of ['headColor', 'hair', 'shirt', 'pants', 'neck', 'back', 'feetColor', 'handColor']) if (typeof L[k] === 'string' && L[k].startsWith('farg:')) {
      const make = PAINT[L[k].slice(5)], id = `fg${++paintId}`;
      if (make) { defs += make(id); L[k] = `url(#${id})`; } else L[k] = '#A9B0C3';
    }
    const print = printSvg(L.print);
    // Hår: hairBack ritas bakom ansiktet, hairFront framför. Mössor och kepsar ritas sist, ovanpå.
    const hat = ['keps', 'mossa', 'hjalm', 'solhatt', 'tomte', 'banan', 'drake', ...KL.HATTAR].includes(L.head);
    const tie = '#E8483B';
    const fringe = `<path d="M32 50c0-18 12-28 28-28s28 10 28 28c-6-8-16-12-28-12s-22 4-28 12z" fill="${L.hair}"/>`;
    let hairBack = '', hairFront = fringe;
    switch (L.hairStyle) {
      case 'langt':
        hairBack = `<path d="M60 22c-20 0-32 14-32 34v42c0 5 4 8 9 8h9V64h28v42h9c5 0 9-3 9-8V56c0-20-12-34-32-34z" fill="${L.hair}"/>`;
        break;
      case 'rakt': case 'superlangt':
        hairBack = `<path d="M60 22c-20 0-32 14-32 34v68c0 3 2 5 5 5h12V64h30v65h12c3 0 5-2 5-5V56c0-20-12-34-32-34z" fill="${L.hair}"/><path d="M36 70v54M84 70v54" stroke="#fff" stroke-width="1.5" opacity=".25"/>`;
        break;
      case 'flator':
        hairBack = `<path d="M33 50q-5 22 1 40M87 50q5 22-1 40" fill="none" stroke="${L.hair}" stroke-width="9" stroke-linecap="round"/><circle cx="34" cy="92" r="4" fill="${tie}"/><circle cx="86" cy="92" r="4" fill="${tie}"/>`;
        break;
      case 'tofs':
        hairBack = `<path d="M80 34c18-4 28 12 23 34-2 10-8 17-14 20 3-12 1-24-9-34z" fill="${L.hair}"/>`;
        hairFront += `<circle cx="85" cy="37" r="4.5" fill="${tie}"/>`;
        break;
      case 'lugg':
        hairBack = `<path d="M30 54c0-20 12-32 30-32s30 12 30 32v24c0 4-3 6-7 6H37c-4 0-7-2-7-6z" fill="${L.hair}"/>`;
        hairFront = `<path d="M33 48c0-16 11-26 27-26s27 10 27 26z" fill="${L.hair}"/>`;
        break;
      case 'pott': // pottfrisyr (Sam): rund hjälm av hår med rak lugg
        hairBack = `<path d="M28 60c0-24 13-38 32-38s32 14 32 38v3H28z" fill="${L.hair}"/>`;
        hairFront = `<path d="M31 52c0-18 12-30 29-30s29 12 29 30z" fill="${L.hair}"/>`;
        break;
      case 'knut':
        if (!hat) hairBack = `<circle cx="60" cy="21" r="11" fill="${L.hair}"/><rect x="51" y="28" width="18" height="5" rx="2.5" fill="${tie}"/>`;
        break;
      case 'tvatofsar':
        hairFront += `<path d="M35 40c-14-2-21 12-17 28 5-6 10-10 17-12z" fill="${L.hair}"/><path d="M85 40c14-2 21 12 17 28-5-6-10-10-17-12z" fill="${L.hair}"/><circle cx="34" cy="43" r="4" fill="${tie}"/><circle cx="86" cy="43" r="4" fill="${tie}"/>`;
        break;
      case 'snagg':
        hairFront = `<path d="M35 46c2-11 12-18 25-18s23 7 25 18c-7-6-15-9-25-9s-18 3-25 9z" fill="${L.hair}" opacity=".6"/>`;
        break;
      case 'spretigt':
        hairFront = `<path d="M31 50l1-15 7 6 3-15 8 9 4-13 6 11 6-11 4 13 8-9 3 15 7-6 1 15c-6-8-16-12-28-12s-22 4-29 12z" fill="${L.hair}"/>`;
        break;
      case 'lockigt':
        hairFront = hat
          ? `<g fill="${L.hair}"><circle cx="35" cy="48" r="9"/><circle cx="85" cy="48" r="9"/><circle cx="34" cy="60" r="7"/><circle cx="86" cy="60" r="7"/></g>`
          : `<g fill="${L.hair}"><circle cx="37" cy="46" r="9"/><circle cx="46" cy="35" r="10"/><circle cx="60" cy="30" r="11"/><circle cx="74" cy="35" r="10"/><circle cx="83" cy="46" r="9"/></g>`;
        break;
      case 'langlockigt':
        hairBack = `<g fill="${L.hair}"><circle cx="34" cy="50" r="10"/><circle cx="86" cy="50" r="10"/><circle cx="32" cy="66" r="10"/><circle cx="88" cy="66" r="10"/><circle cx="34" cy="82" r="10"/><circle cx="86" cy="82" r="10"/><circle cx="38" cy="96" r="9"/><circle cx="82" cy="96" r="9"/></g>`;
        hairFront = hat
          ? `<g fill="${L.hair}"><circle cx="35" cy="48" r="9"/><circle cx="85" cy="48" r="9"/></g>`
          : `<g fill="${L.hair}"><circle cx="37" cy="46" r="9"/><circle cx="46" cy="35" r="10"/><circle cx="60" cy="30" r="11"/><circle cx="74" cy="35" r="10"/><circle cx="83" cy="46" r="9"/></g>`;
        break;
    }
    const emblem = L.headEmblem === 'blad' ? `<path d="M55 36c0-7 4-11 11-12-1 7-4 11-11 12z" fill="#B9E79A"/>`
      : L.headEmblem === 'stjarna' ? `<path d="M60 25l2.2 4.6 5 .7-3.6 3.5.9 5L60 36.4 55.5 38.8l.9-5-3.6-3.5 5-.7z" fill="#FFE27A"/>`
      : L.headEmblem === 'glitter' ? '<path d="M50 30l1.5 3.5L55 35l-3.5 1.5L50 40l-1.5-3.5L45 35l3.5-1.5zM68 26l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="#fff"/><circle cx="62" cy="36" r="1.6" fill="#fff"/>'
      : L.headEmblem === 'krona' ? '<path d="M52 36l1.5-8 4 4 2.5-6 2.5 6 4-4 1.5 8z" fill="#FFE27A" stroke="#C9A227" stroke-width="1"/>'
      : '<circle cx="60" cy="32" r="5" fill="#fff"/>';
    if (KL.HAIR[L.hairStyle]) [hairBack, hairFront] = KL.HAIR[L.hairStyle](L.hair, fringe, hat);
    if (KL.HUVOR.includes(L.head)) { hairBack = ''; hairFront = fringe; }
    let head = '';
    if (KL.HEAD[L.head]) head = KL.HEAD[L.head](L.headColor || '#E8483B', L.headEmblem);
    else if (L.head === 'keps') head = `<path d="M32 44c0-16 12-24 28-24s28 8 28 24z" fill="${L.headColor}"/><path d="M60 40h42c0 6-6 8-14 8H60z" fill="${L.headColor}"/>${emblem}`;
    else if (L.head === 'mossa') head = `<path d="M32 46c0-18 12-28 28-28s28 10 28 28z" fill="${L.headColor}"/><rect x="30" y="40" width="60" height="9" rx="4" fill="#fff" opacity=".85"/><circle cx="60" cy="16" r="7" fill="#fff"/>`;
    else if (L.head === 'nonla') head = `<path d="M12 46L60 6l48 40z" fill="${L.headColor}" stroke="#B08A3E" stroke-width="2" stroke-linejoin="round"/><path d="M28 33h64M42 21h36" stroke="#B08A3E" stroke-width="2"/>`;
    else if (L.head === 'solhatt') head = `<ellipse cx="60" cy="40" rx="44" ry="9" fill="${L.headColor}"/><path d="M38 40c0-14 9-22 22-22s22 8 22 22z" fill="${L.headColor}"/><rect x="38" y="34" width="44" height="5" fill="#E8483B"/>`;
    else if (L.head === 'hjalm') head = `<path d="M30 46c0-18 13-28 30-28s30 10 30 28z" fill="${L.headColor}"/><rect x="28" y="42" width="64" height="7" rx="3" fill="${L.headColor}"/><circle cx="60" cy="30" r="7" fill="#FFF3A0" stroke="#1D2342" stroke-width="2"/>`;
    else if (L.head === 'tomte') head = `<path d="M31 45C31 27 43 17 59 17C72 17 86 24 95 38L89 42C86 37 83 34 80 33C84 37 87 41 88 45Z" fill="${L.headColor}"/><rect x="29" y="40" width="62" height="9" rx="4.5" fill="#fff"/><circle cx="93" cy="41" r="6" fill="#fff"/>`;
    else if (L.head === 'drake') head = `<path d="M40 26l-8-14 14 9zM80 26l8-14-14 9z" fill="#FFF3C4" stroke="#C9A227" stroke-width="1.5"/><path d="M28 60C27 34 42 20 60 20s33 14 32 40c-5-15-16-23-32-23S33 45 28 60z" fill="${L.headColor}"/><path d="M48 21l4-7 4 6 4-7 4 7 4-6 4 7" fill="${L.headColor}" stroke="#fff" stroke-width="1.2" opacity=".9"/><circle cx="44" cy="34" r="2.2" fill="#fff" opacity=".7"/><circle cx="76" cy="34" r="2.2" fill="#fff" opacity=".7"/>`;
    else if (L.head === 'banan') head = `<path d="M28 42C30 22 48 12 68 14c13 1 24 9 28 21-6-5-14-8-24-8-18 0-32 6-44 15z" fill="${L.headColor}" stroke="#C9A227" stroke-width="2"/><path d="M40 30c10-6 22-9 36-8" stroke="#C9A227" stroke-width="1.5" fill="none" opacity=".7"/><path d="M96 35l5-7" stroke="#6B4423" stroke-width="4" stroke-linecap="round"/><path d="M28 42l-4 3" stroke="#6B4423" stroke-width="4" stroke-linecap="round"/>`;
    else if (L.head === 'krans') {
      const leaf = '<path d="M0 0Q-10 0-10-10Q0-10 0 0" fill="#92D95A" stroke="#286B49"/>';
      head = '<path d="M28 42Q60 28 92 42" fill="none" stroke="#28774B" stroke-width="6"/>';
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          head += `<g transform="translate(${60 + side * (6 + i * 7)} ${35 + i * i * .7}) scale(${-side} 1)">${leaf}<g transform="rotate(-70)">${leaf}</g></g>`;
        }
      }
      head += '<g transform="translate(60 35)">' + [0,72,144,216,288].map(a =>
        `<ellipse transform="rotate(${a})" cy="-6" rx="4" ry="6" fill="#FFF2F8" stroke="#DD79A8"/>`).join('') +
        '<circle r="4" fill="#FFD456" stroke="#A76B21"/></g>';
    }
    else if (L.head === 'krona') head = `<path d="M36 42L40 18l10 12 10-16 10 16 10-12 4 24z" fill="${L.headColor}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="34" r="4" fill="#E8679E"/><circle cx="46" cy="36" r="3" fill="#3D8BEA"/><circle cx="74" cy="36" r="3" fill="#5FAE48"/>`;
    else if (L.head === 'harband') head = `<path d="M35 42Q60 18 85 42" fill="none" stroke="${L.headColor}" stroke-width="7" stroke-linecap="round"/><circle cx="81" cy="33" r="5" fill="${L.headColor}"/><circle cx="88" cy="30" r="4" fill="${L.headColor}"/>`;
    const topp = KL.top(L);
    const pattern = topp !== undefined ? topp : L.shirtPattern === 'rand' ? '<rect x="35" y="88" width="50" height="5" fill="#fff" opacity=".75"/><rect x="35" y="100" width="50" height="5" fill="#fff" opacity=".75"/><rect x="36" y="112" width="48" height="5" fill="#fff" opacity=".75"/>'
      : L.shirtPattern === 'randbla' ? '<rect x="35" y="88" width="50" height="5" fill="#1D3E7A"/><rect x="35" y="100" width="50" height="5" fill="#1D3E7A"/><rect x="36" y="112" width="48" height="5" fill="#1D3E7A"/>'
      : L.shirtPattern === 'zigzag' ? '<path d="M36 96l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6" fill="none" stroke="#F2E2C4" stroke-width="3.5"/><path d="M36 108l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6" fill="none" stroke="#F2E2C4" stroke-width="3.5"/>'
      : L.shirtPattern === 'flammor' ? '<path d="M36 122c2-10 6-14 8-20 2 6 4 9 6 4 2 6 5 10 6 2 3 7 5 12 6 4 3 6 5 10 6 4 3 5 4 10 6 6v6H36z" fill="#FFC93C"/>'
      : L.shirtPattern === 'blixt' ? '<path d="M63 84l-10 16h8l-4 16 12-19h-8l4-13z" fill="#1D2342"/>'
      : L.shirtPattern === 'regnbage' ? '<rect x="35" y="86" width="50" height="6" fill="#E8483B"/><rect x="35" y="92" width="50" height="6" fill="#FF8C42"/><rect x="35" y="98" width="50" height="6" fill="#F7D02C"/><rect x="35" y="104" width="50" height="6" fill="#5FAE48"/><rect x="35" y="110" width="50" height="6" fill="#3D8BEA"/><rect x="36" y="116" width="48" height="5" fill="#7B4FD6"/>'
      : L.shirtPattern === 'labbrock' ? '<path d="M52 79l8 14 8-14" fill="none" stroke="#B9C1D9" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 93v30" stroke="#B9C1D9" stroke-width="2"/><circle cx="64" cy="102" r="1.8" fill="#B9C1D9"/><circle cx="64" cy="112" r="1.8" fill="#B9C1D9"/><rect x="68" y="96" width="12" height="10" rx="2" fill="none" stroke="#B9C1D9" stroke-width="2"/><rect x="71" y="90" width="3" height="10" rx="1" fill="#3D8BEA"/>'
      : L.shirtPattern === 'stjarna' ? '<path d="M60 86l4 8.2 9 1.3-6.5 6.3 1.5 9L60 106.6l-8 4.2 1.5-9-6.5-6.3 9-1.3z" fill="#FFC93C"/>'
      : print ? '' : '<circle cx="60" cy="98" r="7" fill="#fff" opacity=".9"/>';
    const legs = KL.legs(L) || (L.pantsStyle === 'shorts'
      ? `<rect x="44" y="128" width="11" height="20" rx="5" fill="${L.skin}"/><rect x="65" y="128" width="11" height="20" rx="5" fill="${L.skin}"/><rect x="42" y="116" width="15" height="17" rx="6" fill="${L.pants}"/><rect x="63" y="116" width="15" height="17" rx="6" fill="${L.pants}"/>`
      : `<rect x="42" y="116" width="15" height="32" rx="6" fill="${L.pants}"/><rect x="63" y="116" width="15" height="32" rx="6" fill="${L.pants}"/>`);
    let pack = '', straps = '';
    if (L.back && KL.BACK[L.backType]) pack = KL.BACK[L.backType](L.back);
    else if (L.back && L.backType === 'cape') pack = `<path d="M38 80h44l14 62c-12 6-60 6-72 0z" fill="${L.back}"/>`;
    else if (L.back && L.backType === 'lyscape') pack = `<path d="M36 78h48l16 66c-13 7-67 7-80 0z" fill="#FFF3A0" opacity=".45"/><path d="M38 80h44l14 62c-12 6-60 6-72 0z" fill="${L.back}" stroke="#FFF3A0" stroke-width="2.5"/><circle cx="30" cy="120" r="2" fill="#FFF3A0"/><circle cx="92" cy="104" r="2" fill="#FFF3A0"/>`;
    else if (L.back && L.backType === 'regnbage') pack = ['#E8483B', '#F28C28', '#F2C318', '#5FAE48', '#3D8BEA', '#8E5EA8'].map((c, i) => `<path d="M${38 + i * 44 / 6} 80h${44 / 6 + 0.4}l${(i - 2) * 4.67} ${i === 0 || i === 5 ? 62 : 65}h-12.4z" fill="${c}"/>`).join('');
    else if (L.back && L.backType === 'vingar') pack = `<path d="M38 84C18 66 4 80 8 112c8-10 18-14 30-16z" fill="${L.back}" stroke="#C9D6F0" stroke-width="2"/><path d="M82 84c20-18 34-4 30 28-8-10-18-14-30-16z" fill="${L.back}" stroke="#C9D6F0" stroke-width="2"/><path d="M14 98c6-6 14-8 22-8M106 98c-6-6-14-8-22-8" fill="none" stroke="#C9D6F0" stroke-width="2"/>`;
    else if (L.back && L.backType === 'surf') pack = `<g transform="rotate(14 96 92)"><rect x="86" y="36" width="22" height="112" rx="11" fill="${L.back}"/><rect x="95" y="40" width="4" height="104" fill="#fff" opacity=".7"/></g>`;
    else if (L.back) { pack = `<rect x="78" y="80" width="22" height="38" rx="8" fill="${L.back}"/><rect x="82" y="96" width="14" height="10" rx="3" fill="#000" opacity=".12"/>`; straps = '<path d="M44 80v40M76 80v40" stroke="#6B4423" stroke-width="3.5" opacity=".7"/>'; }
    const stache = L.mustache ? `<path d="M47 65c4-5 9-5 13-1 4-4 9-4 13 1-4 3-9 3-13 0-4 3-9 3-13 0z" fill="${L.mustache}"/>` : '';
    const glasses = L.face === 'glasogon' ? '<circle cx="50" cy="56" r="7" fill="none" stroke="#1D2342" stroke-width="2.5"/><circle cx="70" cy="56" r="7" fill="none" stroke="#1D2342" stroke-width="2.5"/><path d="M57 56h6" stroke="#1D2342" stroke-width="2.5"/>'
      : L.face === 'dykmask' ? '<rect x="37" y="47" width="46" height="18" rx="8" fill="#9FE0F5" stroke="#1D2342" stroke-width="3"/><path d="M60 48v16" stroke="#1D2342" stroke-width="2"/><path d="M37 53h-7M83 53h7" stroke="#1D2342" stroke-width="3"/><path d="M84 46v-14" stroke="#F2C318" stroke-width="5" stroke-linecap="round"/>'
      : L.face === 'solglas' ? '<rect x="41" y="50" width="16" height="11" rx="5" fill="#1D2342"/><rect x="63" y="50" width="16" height="11" rx="5" fill="#1D2342"/><path d="M57 54h6" stroke="#1D2342" stroke-width="2.5"/><path d="M44 53h5" stroke="#fff" stroke-width="1.5" opacity=".6"/>' : '';
    const scarf = L.neck ? `<rect x="42" y="73" width="36" height="10" rx="5" fill="${L.neck}"/><rect x="66" y="78" width="9" height="20" rx="3" fill="${L.neck}"/>` : '';
    const shoes = KL.SKOR[L.feet] ? KL.SKOR[L.feet](L.feetColor || '#E8483B') : L.feet === 'skridskor' ? '<ellipse cx="49" cy="146" rx="11" ry="5" fill="#FFFFFF" stroke="#1D2342" stroke-width="2"/><ellipse cx="71" cy="146" rx="11" ry="5" fill="#FFFFFF" stroke="#1D2342" stroke-width="2"/><path d="M37 153h24M59 153h24" stroke="#9A9AB8" stroke-width="3" stroke-linecap="round"/>'
      : L.feet === 'stovlar' ? '<path d="M40 130h17v20H36q0-8 4-9zM63 130h17v11q4 1 4 9H63z" fill="#FFC93C" stroke="#B8861B" stroke-width="1.5" stroke-linejoin="round"/>'
      : L.feet === 'simfotter' ? '<ellipse cx="47" cy="150" rx="15" ry="5" fill="#2EC4B6"/><ellipse cx="73" cy="150" rx="15" ry="5" fill="#2EC4B6"/>' : '<ellipse cx="49" cy="149" rx="11" ry="5" fill="#2B2B2B"/><ellipse cx="71" cy="149" rx="11" ry="5" fill="#2B2B2B"/>';
    const hand = KL.HAND[L.hand] ? `${KL.HAND[L.hand](L.handColor || '#E8483B')}<circle cx="89" cy="118" r="5.5" fill="${L.skin}"/>` : '';
    return `<svg aria-hidden="true" width="${w}" height="${Math.round(w * 160 / 120)}" viewBox="0 0 120 160" class="avatar">${L.tall ? '<g transform="translate(60 158) scale(.86 1.1) translate(-60 -158)">' : ''}
      ${defs ? `<defs>${defs}</defs>` : ''}<ellipse cx="60" cy="154" rx="34" ry="5" fill="#000" opacity=".1"/>
      ${KL.behind(L)}${pack}
      ${legs}
      ${shoes}
      ${KL.skirt(L)}
      <rect x="24" y="82" width="14" height="34" rx="7" fill="${L.shirt}"/><rect x="82" y="82" width="14" height="34" rx="7" fill="${L.shirt}"/>
      <circle cx="31" cy="118" r="7" fill="${L.skin}"/><circle cx="89" cy="118" r="7" fill="${L.skin}"/>
      <rect x="34" y="78" width="52" height="46" rx="16" fill="${L.shirt}"/>
      ${pattern}${KL.bib(L)}${print}${straps}
      <rect x="54" y="70" width="12" height="12" rx="4" fill="${L.skin}"/>
      ${scarf}
      ${KL.FRAM.includes(L.hand) ? '' : hand}
      ${/hangen/.test(L.smycke) ? '' : KL.SMYCKE[L.smycke] || ''}
      ${hairBack}
      ${KL.FRAM.includes(L.hand) ? hand : ''}
      <circle cx="60" cy="54" r="27" fill="${L.skin}"/>
      ${hairFront}
      ${/hangen/.test(L.smycke) ? KL.SMYCKE[L.smycke] || '' : ''}
      ${KL.EYES[L.eyes] || '<circle cx="50" cy="56" r="3.5" fill="#1D2342"/><circle cx="70" cy="56" r="3.5" fill="#1D2342"/>'}
      <circle cx="44" cy="64" r="4" fill="#F49A9A" opacity=".6"/><circle cx="76" cy="64" r="4" fill="#F49A9A" opacity=".6"/>
      <path d="M52 66c4 4 12 4 16 0" fill="none" stroke="#1D2342" stroke-width="2.5" stroke-linecap="round"/>
      ${KL.SMINK[L.smink] || ''}
      ${stache}
      ${glasses}
      ${head}
    ${L.tall ? '</g>' : ''}</svg>`;
  };


  // ---------- Svårighet som anpassar sig (svantedex-p<id>-skill) ----------
  // read: 0 Mycket lätt, 1 Lätt, 2 Mellan, 3 Svår, 4 Extra svår. math: 0–5.
  // Efter tio svar: minst 8 rätt på första försöket ger ett steg upp, högst 4 ger ett steg ner. Allt sker tyst.
  const READ_NAMES = ['Mycket lätt', 'Lätt', 'Mellan', 'Svår', 'Extra svår'];
  const MATH_NAMES = ['Räkna till 10', 'Plus och minus till 10', 'Plus och minus till 20, lite gånger', 'Till 100 och tabeller 2–5', 'Alla tabeller och delning', 'Större tal och två steg'];
  const SKILL_MAX = { read: 4, math: 5 };
  const skillStartFor = (p, kind) => { const l = (p && p.level) || 'mellan'; return kind === 'math' ? { latt: 2, mellan: 3, svar: 4 }[l] ?? 2 : { latt: 1, mellan: 2, svar: 3 }[l] ?? 2; };
  const skillKey = (id) => `svantedex-p${id}-skill`;
  const readSkill = (id) => {
    const p = data.list.find((x) => String(x.id) === String(id));
    const s = readJSON(skillKey(id), null) || {};
    for (const kind of ['read', 'math']) {
      if (typeof s[kind] !== 'number') s[kind] = skillStartFor(p, kind);
      s[kind] = Math.max(0, Math.min(SKILL_MAX[kind], s[kind]));
    }
    s.hist = s.hist && typeof s.hist === 'object' ? s.hist : {};
    s.lock = s.lock && typeof s.lock === 'object' ? s.lock : {};
    return s;
  };
  const saveSkill = (id, s) => { saveJSON(skillKey(id), s); };
  const step = (kind) => { const id = activeId(); if (!id) return kind === 'math' ? 2 : 2; const s = readSkill(id); return typeof s.lock[kind] === 'number' ? s.lock[kind] : s[kind]; };
  const textLevel = () => ['latt', 'latt', 'mellan', 'svar', 'svar'][step('read')];
  const skillResult = (kind, ok) => {
    const id = activeId(); if (!id) return;
    const s = readSkill(id);
    if (typeof s.lock[kind] === 'number') return;
    const h = (s.hist[kind] = (s.hist[kind] || []).concat([ok ? 1 : 0]).slice(-10));
    const right = h.reduce((a, b) => a + b, 0);
    if (h.length >= 10 && right >= 8 && s[kind] < SKILL_MAX[kind]) { s[kind]++; s.hist[kind] = []; }
    else if (h.length >= 10 && right <= 4 && s[kind] > 0) { s[kind]--; s.hist[kind] = []; }
    saveSkill(id, s);
  };

  // ---------- Kläder ----------
  // slot: head | shirt | pants | face | back | lyx. set: vad som ändras på figuren.
  const SLOT_KEYS = { head: ['head', 'headColor', 'headEmblem'], hair: ['hairStyle'], hairColor: ['hair'], shirt: ['shirt', 'shirtPattern', 'shirtStyle'], pants: ['pants', 'pantsStyle'], face: ['face'], back: ['back', 'backType'], neck: ['neck'], feet: ['feet', 'feetColor'], eyes: ['eyes'], smink: ['smink'], smycke: ['smycke'], hand: ['hand', 'handColor'] };
  const TOGGLE = ['face', 'back', 'neck', 'feet', 'eyes', 'smink', 'smycke', 'hand'];
  const ITEMS = [
    // Gratis från början
    { id: 'h-rodkeps', name: 'Röd keps', slot: 'head', price: 0, set: { head: 'keps', headColor: '#E8483B' } },
    { id: 'h-blakeps', name: 'Blå keps', slot: 'head', price: 0, set: { head: 'keps', headColor: '#3D8BEA' } },
    { id: 'h-gronmossa', name: 'Grön mössa', slot: 'head', price: 0, set: { head: 'mossa', headColor: '#5FAE48' } },
    { id: 'h-inget', name: 'Inget på huvudet', slot: 'head', price: 0, set: { head: null } },
    { id: 's-bla', name: 'Blå tröja', slot: 'shirt', price: 0, set: { shirt: '#3D8BEA' } },
    { id: 's-rod', name: 'Röd tröja', slot: 'shirt', price: 0, set: { shirt: '#E8483B' } },
    { id: 's-gron', name: 'Grön tröja', slot: 'shirt', price: 0, set: { shirt: '#5FAE48' } },
    { id: 's-gul', name: 'Gul tröja', slot: 'shirt', price: 0, set: { shirt: '#FFC93C' } },
    { id: 'p-mork', name: 'Mörkblå byxor', slot: 'pants', price: 0, set: { pants: '#1D2342' } },
    { id: 'p-jeans', name: 'Jeans', slot: 'pants', price: 0, set: { pants: '#3D5A8A' } },
    { id: 'p-brun', name: 'Bruna byxor', slot: 'pants', price: 0, set: { pants: '#6B4423' } },
    // Lövbyn
    { id: 'h-lilakeps', name: 'Lila keps', slot: 'head', price: 20, village: 'skog', set: { head: 'keps', headColor: '#7B4FD6' } },
    { id: 'h-svartkeps', name: 'Svart keps', slot: 'head', price: 30, village: 'skog', set: { head: 'keps', headColor: '#2B2B2B', headEmblem: 'stjarna' } },
    { id: 'h-gulmossa', name: 'Gul mössa', slot: 'head', price: 25, village: 'skog', set: { head: 'mossa', headColor: '#FFC93C' } },
    { id: 'h-rosamossa', name: 'Rosa mössa', slot: 'head', price: 25, village: 'skog', set: { head: 'mossa', headColor: '#E8679E' } },
    { id: 'h-harbandrod', name: 'Rött hårband', slot: 'head', price: 30, village: 'skog', set: { head: 'harband', headColor: '#E8483B' } },
    { id: 'h-harbandbla', name: 'Blått hårband', slot: 'head', price: 30, village: 'skog', set: { head: 'harband', headColor: '#3D8BEA' } },
    { id: 'h-lovkeps', name: 'Lövkeps', slot: 'head', price: 60, village: 'skog', set: { head: 'keps', headColor: '#2F6E22', headEmblem: 'blad' } },
    { id: 's-lila', name: 'Lila tröja', slot: 'shirt', price: 20, village: 'skog', set: { shirt: '#7B4FD6' } },
    { id: 's-rosa', name: 'Rosa tröja', slot: 'shirt', price: 20, village: 'skog', set: { shirt: '#E8679E' } },
    { id: 's-orange', name: 'Orange tröja', slot: 'shirt', price: 20, village: 'skog', set: { shirt: '#F08A3C' } },
    { id: 's-vit', name: 'Vit tröja', slot: 'shirt', price: 25, village: 'skog', set: { shirt: '#F2F2F2' } },
    { id: 's-rand', name: 'Randig tröja', slot: 'shirt', price: 40, village: 'skog', set: { shirt: '#3D8BEA', shirtPattern: 'rand' } },
    { id: 's-stjarna', name: 'Stjärntröja', slot: 'shirt', price: 50, village: 'skog', set: { shirt: '#1D2342', shirtPattern: 'stjarna' } },
    { id: 'p-gra', name: 'Grå byxor', slot: 'pants', price: 15, village: 'skog', set: { pants: '#8A90A8' } },
    { id: 'p-rod', name: 'Röda byxor', slot: 'pants', price: 20, village: 'skog', set: { pants: '#C0392B' } },
    { id: 'p-shorts', name: 'Gröna shorts', slot: 'pants', price: 30, village: 'skog', set: { pants: '#5FAE48', pantsStyle: 'shorts' } },
    { id: 'p-jeansshorts', name: 'Jeansshorts', slot: 'pants', price: 30, village: 'skog', set: { pants: '#3D5A8A', pantsStyle: 'shorts' } },
    { id: 'f-glasogon', name: 'Glasögon', slot: 'face', price: 40, village: 'skog', set: { face: 'glasogon' } },
    { id: 'b-ryggsack', name: 'Ryggsäck', slot: 'back', price: 40, village: 'skog', set: { back: '#F2A541', backType: null } },
    { id: 'x-foljeslagare', name: 'Följeslagare', slot: 'lyx', price: 500, village: 'skog', lyx: true, text: 'En av dina Pokémon följer med dig överallt.' },
    // Gratis frisyrer (de man kan välja när man skapar sin tränare)
    { id: 'hs-kort', name: 'Kort hår', slot: 'hair', price: 0, set: { hairStyle: 'kort' } },
    { id: 'hs-langt', name: 'Långt hår', slot: 'hair', price: 0, set: { hairStyle: 'langt' } },
    { id: 'hs-tofs', name: 'Tofs', slot: 'hair', price: 0, set: { hairStyle: 'tofs' } },
    { id: 'hs-lugg', name: 'Page med lugg', slot: 'hair', price: 0, set: { hairStyle: 'lugg' } },
    { id: 'hs-knut', name: 'Knut', slot: 'hair', price: 0, set: { hairStyle: 'knut' } },
    { id: 'hs-tvatofsar', name: 'Två tofsar', slot: 'hair', price: 0, set: { hairStyle: 'tvatofsar' } },
    // Gratis hårfärger
    { id: 'hc-svart', name: 'Svart hår', slot: 'hairColor', price: 0, set: { hair: '#2B2B2B' } },
    { id: 'hc-brun', name: 'Brunt hår', slot: 'hairColor', price: 0, set: { hair: '#6B4423' } },
    { id: 'hc-ljusbrun', name: 'Ljusbrunt hår', slot: 'hairColor', price: 0, set: { hair: '#A86B3C' } },
    { id: 'hc-blond', name: 'Blont hår', slot: 'hairColor', price: 0, set: { hair: '#E0A43A' } },
    { id: 'hc-ljusblond', name: 'Ljusblont hår', slot: 'hairColor', price: 0, set: { hair: '#F3D27C' } },
    { id: 'hc-rod', name: 'Rött hår', slot: 'hairColor', price: 0, set: { hair: '#C8553D' } },
    // Lövbyn: hår
    { id: 'hs-spretigt', name: 'Spretigt hår', slot: 'hair', price: 30, village: 'skog', set: { hairStyle: 'spretigt' } },
    { id: 'hc-rosa', name: 'Rosa hår', slot: 'hairColor', price: 40, village: 'skog', set: { hair: '#F48FB1' } },
    // Strandbyn
    { id: 'h-solhatt', name: 'Solhatt', slot: 'head', price: 40, village: 'strand', set: { head: 'solhatt', headColor: '#F6E7B8' } },
    { id: 'h-harbandturkos', name: 'Turkost hårband', slot: 'head', price: 30, village: 'strand', set: { head: 'harband', headColor: '#2EC4B6' } },
    { id: 'h-harbandgul', name: 'Gult hårband', slot: 'head', price: 30, village: 'strand', set: { head: 'harband', headColor: '#FFC93C' } },
    { id: 'hs-lockigt', name: 'Lockigt hår', slot: 'hair', price: 50, village: 'strand', set: { hairStyle: 'lockigt' } },
    { id: 'hs-langlockigt', name: 'Långt lockigt hår', slot: 'hair', price: 60, village: 'strand', set: { hairStyle: 'langlockigt' } },
    { id: 'hc-bla', name: 'Blått hår', slot: 'hairColor', price: 40, village: 'strand', set: { hair: '#4FA3F7' } },
    { id: 'f-solglas', name: 'Solglasögon', slot: 'face', price: 45, village: 'strand', set: { face: 'solglas' } },
    { id: 's-sjoman', name: 'Sjömanströja', slot: 'shirt', price: 40, village: 'strand', set: { shirt: '#FFFFFF', shirtPattern: 'randbla' } },
    { id: 's-turkos', name: 'Turkos tröja', slot: 'shirt', price: 25, village: 'strand', set: { shirt: '#2EC4B6' } },
    { id: 'p-badshorts', name: 'Badshorts', slot: 'pants', price: 30, village: 'strand', set: { pants: '#2EC4B6', pantsStyle: 'shorts' } },
    { id: 'ft-simfotter', name: 'Simfötter', slot: 'feet', price: 80, village: 'strand', set: { feet: 'simfotter' } },
    { id: 'x-surf', name: 'Surfbräda', slot: 'back', price: 800, village: 'strand', lyx: true, set: { back: '#FF8C42', backType: 'surf' } },
    // Grottbyn
    { id: 'h-hjalm', name: 'Hjälm med lampa', slot: 'head', price: 60, village: 'grotta', set: { head: 'hjalm', headColor: '#F2C318' } },
    { id: 'h-lilamossa', name: 'Lila mössa', slot: 'head', price: 25, village: 'grotta', set: { head: 'mossa', headColor: '#7B4FD6' } },
    { id: 'hs-flator', name: 'Flätor', slot: 'hair', price: 50, village: 'grotta', set: { hairStyle: 'flator' } },
    { id: 'hc-lila', name: 'Lila hår', slot: 'hairColor', price: 40, village: 'grotta', set: { hair: '#9B7FE6' } },
    { id: 'n-halsdukrod', name: 'Röd halsduk', slot: 'neck', price: 35, village: 'grotta', set: { neck: '#E8483B' } },
    { id: 'n-halsdukbla', name: 'Blå halsduk', slot: 'neck', price: 35, village: 'grotta', set: { neck: '#3D8BEA' } },
    { id: 's-mysig', name: 'Mysig tröja', slot: 'shirt', price: 35, village: 'grotta', set: { shirt: '#8E6C4A', shirtPattern: 'zigzag' } },
    { id: 's-kristall', name: 'Kristalltröja', slot: 'shirt', price: 60, village: 'grotta', set: { shirt: '#9B7FE6', shirtPattern: 'stjarna' } },
    { id: 'p-arbete', name: 'Arbetsbyxor', slot: 'pants', price: 25, village: 'grotta', set: { pants: '#6B5A30' } },
    { id: 'x-kristallkrona', name: 'Kristallkrona', slot: 'head', price: 900, village: 'grotta', lyx: true, set: { head: 'krona', headColor: '#9FE3F5' } },
    // Eldbyn
    { id: 'h-eldkeps', name: 'Eldkeps', slot: 'head', price: 50, village: 'vulkan', set: { head: 'keps', headColor: '#E8613B', headEmblem: 'stjarna' } },
    { id: 'h-rodmossa', name: 'Röd mössa', slot: 'head', price: 25, village: 'vulkan', set: { head: 'mossa', headColor: '#C0392B' } },
    { id: 'hc-silver', name: 'Silverhår', slot: 'hairColor', price: 40, village: 'vulkan', set: { hair: '#D5D8E0' } },
    { id: 's-eld', name: 'Eldtröja', slot: 'shirt', price: 60, village: 'vulkan', set: { shirt: '#E8483B', shirtPattern: 'flammor' } },
    { id: 's-svart', name: 'Svart tröja', slot: 'shirt', price: 25, village: 'vulkan', set: { shirt: '#2B2B2B' } },
    { id: 'p-svart', name: 'Svarta byxor', slot: 'pants', price: 20, village: 'vulkan', set: { pants: '#2B2B2B' } },
    { id: 'b-caperod', name: 'Röd cape', slot: 'back', price: 120, village: 'vulkan', set: { back: '#C0392B', backType: 'cape' } },
    { id: 'b-capelila', name: 'Lila cape', slot: 'back', price: 120, village: 'vulkan', set: { back: '#7B4FD6', backType: 'cape' } },
    { id: 'x-guldkeps', name: 'Guldkeps', slot: 'head', price: 1000, village: 'vulkan', lyx: true, set: { head: 'keps', headColor: '#E5B53A', headEmblem: 'glitter' } },
    // Belöningar som inte går att köpa
    { id: 'r-mastarkeps', name: 'Mästarkeps', slot: 'head', price: 0, reward: 'Vinn alla fyra märken', set: { head: 'keps', headColor: '#7B4FD6', headEmblem: 'krona' } },
    { id: 'r-pikachu', name: 'Pikachu-gul tröja', slot: 'shirt', price: 0, reward: 'Fånga 50 olika Pokémon', set: { shirt: '#F7D02C', shirtPattern: 'blixt' } },
    { id: 'r-skuggcape', name: 'Skuggcape', slot: 'back', price: 0, reward: 'Hitta hemligheten i Grottan', set: { back: '#3B2A5C', backType: 'cape' } },
    // Snöbyn
    { id: 'h-vintermossa', name: 'Isblå mössa', slot: 'head', price: 30, village: 'sno', set: { head: 'mossa', headColor: '#5BA8D9' } },
    { id: 'h-snomossa', name: 'Vit mössa', slot: 'head', price: 30, village: 'sno', set: { head: 'mossa', headColor: '#FFFFFF' } },
    { id: 's-vinterjacka', name: 'Vinterjacka', slot: 'shirt', price: 50, village: 'sno', set: { shirt: '#3D8BEA', shirtPattern: 'zigzag' } },
    { id: 's-snotroja', name: 'Snöflingetröja', slot: 'shirt', price: 45, village: 'sno', set: { shirt: '#FFFFFF', shirtPattern: 'stjarna' } },
    { id: 'n-halsduklila', name: 'Lila halsduk', slot: 'neck', price: 35, village: 'sno', set: { neck: '#7B4FD6' } },
    { id: 'hc-isbla', name: 'Isblått hår', slot: 'hairColor', price: 40, village: 'sno', set: { hair: '#BFE3F5' } },
    { id: 'x-snokrona', name: 'Snöflingekrona', slot: 'head', price: 1200, village: 'sno', lyx: true, set: { head: 'krona', headColor: '#BFE3F5' } },
    // Molnbyn
    { id: 'h-molnkeps', name: 'Molnkeps', slot: 'head', price: 40, village: 'himmel', set: { head: 'keps', headColor: '#FFFFFF', headEmblem: 'stjarna' } },
    { id: 'h-himmelband', name: 'Himmelsblått hårband', slot: 'head', price: 30, village: 'himmel', set: { head: 'harband', headColor: '#7F9BE0' } },
    { id: 's-himmel', name: 'Himmelströja', slot: 'shirt', price: 45, village: 'himmel', set: { shirt: '#7F9BE0', shirtPattern: 'stjarna' } },
    { id: 'p-vita', name: 'Vita byxor', slot: 'pants', price: 30, village: 'himmel', set: { pants: '#FFFFFF' } },
    { id: 'hc-guld', name: 'Guldhår', slot: 'hairColor', price: 50, village: 'himmel', set: { hair: '#E5B53A' } },
    { id: 'x-anglavingar', name: 'Änglavingar', slot: 'back', price: 1400, village: 'himmel', lyx: true, set: { back: '#FFFFFF', backType: 'vingar' } },
    // Spökbyn
    { id: 'h-spokmossa', name: 'Spökmössa', slot: 'head', price: 35, village: 'spok', set: { head: 'mossa', headColor: '#3B2A5C' } },
    { id: 'h-lilakrona', name: 'Lila hårband', slot: 'head', price: 30, village: 'spok', set: { head: 'harband', headColor: '#9B7FE6' } },
    { id: 's-spoktroja', name: 'Spöktröja', slot: 'shirt', price: 45, village: 'spok', set: { shirt: '#3B2A5C', shirtPattern: 'stjarna' } },
    { id: 'n-halsdukgron', name: 'Grön halsduk', slot: 'neck', price: 35, village: 'spok', set: { neck: '#5FAE48' } },
    { id: 'hc-vitt', name: 'Spökvitt hår', slot: 'hairColor', price: 50, village: 'spok', set: { hair: '#F4F2FA' } },
    { id: 'x-lyscape', name: 'Lysande spökcape', slot: 'back', price: 1600, village: 'spok', lyx: true, set: { back: '#C9B6FF', backType: 'lyscape' } },
    { id: 'r-sjumarken', name: 'Stjärnmästarkeps', slot: 'head', price: 0, reward: 'Vinn alla sju märken', set: { head: 'keps', headColor: '#1D2342', headEmblem: 'krona' } },
    { id: 'r-celebikrans', name: 'Celebi-kransen', slot: 'head', price: 0, reward: 'Fånga alla 251 Pokémon', set: { head: 'krans' } },
    { id: 'r-mewkrona', name: 'Mew-kronan', slot: 'head', price: 0, reward: 'Fånga alla 151 Pokémon', set: { head: 'krona', headColor: '#F4A6C8' } },
    { id: 'r-fiskehatt', name: 'Fiskehatt', slot: 'head', price: 0, reward: 'Fiska upp tio Pokémon', set: { head: 'solhatt', headColor: '#3D8BEA' } },
    // Mitt hus: möbler (slot 'hem'), tapeter (slot 'tapet') och golv (slot 'golv')
    { id: 'm-sang', name: 'Säng', slot: 'hem', price: 0, set: {} },
    { id: 'm-matta', name: 'Rosa matta', slot: 'hem', price: 0, set: {} },
    { id: 'm-stol', name: 'Trästol', slot: 'hem', price: 20, village: 'skog', set: {} },
    { id: 'm-bord', name: 'Träbord', slot: 'hem', price: 30, village: 'skog', set: {} },
    { id: 'm-blomma', name: 'Blomkruka', slot: 'hem', price: 15, village: 'skog', set: {} },
    { id: 'm-bokhylla', name: 'Bokhylla', slot: 'hem', price: 40, village: 'skog', set: {} },
    { id: 't-gron', name: 'Grön tapet', slot: 'tapet', price: 25, village: 'skog', set: { wall: '#CDEBB8' } },
    { id: 'g-tra', name: 'Trägolv', slot: 'golv', price: 25, village: 'skog', set: { floor: '#A86B3C' } },
    { id: 'm-bollsang', name: 'Pokéboll-säng', slot: 'hem', price: 600, village: 'skog', set: {} },
    { id: 'm-akvarium', name: 'Akvarium', slot: 'hem', price: 60, village: 'strand', set: {} },
    { id: 'm-snacka', name: 'Snäcka', slot: 'hem', price: 15, village: 'strand', set: {} },
    { id: 'm-parasoll', name: 'Parasoll', slot: 'hem', price: 35, village: 'strand', set: {} },
    { id: 't-bla', name: 'Havsblå tapet', slot: 'tapet', price: 25, village: 'strand', set: { wall: '#BFE3F5' } },
    { id: 'g-sand', name: 'Sandgolv', slot: 'golv', price: 25, village: 'strand', set: { floor: '#F3DFA2' } },
    { id: 'm-karpakvarium', name: 'Magikarp-akvarium', slot: 'hem', price: 900, village: 'strand', set: {} },
    { id: 'm-kristall', name: 'Kristallampa', slot: 'hem', price: 50, village: 'grotta', set: {} },
    { id: 'm-stenmatta', name: 'Stenmatta', slot: 'hem', price: 30, village: 'grotta', set: {} },
    { id: 'g-sten', name: 'Stengolv', slot: 'golv', price: 25, village: 'grotta', set: { floor: '#8A8496' } },
    { id: 'm-spis', name: 'Öppen spis', slot: 'hem', price: 70, village: 'vulkan', set: {} },
    { id: 'm-lampa', name: 'Golvlampa', slot: 'hem', price: 30, village: 'vulkan', set: {} },
    { id: 't-rod', name: 'Röd tapet', slot: 'tapet', price: 25, village: 'vulkan', set: { wall: '#F7C6B4' } },
    { id: 'm-snogubbe', name: 'Snögubbe', slot: 'hem', price: 40, village: 'sno', set: {} },
    { id: 'm-fall', name: 'Mjuk fäll', slot: 'hem', price: 30, village: 'sno', set: {} },
    { id: 'm-molnsang', name: 'Molnsäng', slot: 'hem', price: 80, village: 'himmel', set: {} },
    { id: 'm-stjarnlampa', name: 'Stjärnlampa', slot: 'hem', price: 40, village: 'himmel', set: {} },
    { id: 't-himmel', name: 'Himmelstapet', slot: 'tapet', price: 30, village: 'himmel', set: { wall: '#DCE7FF' } },
    { id: 'm-spoklykta', name: 'Spöklykta', slot: 'hem', price: 40, village: 'spok', set: {} },
    { id: 'm-klocka', name: 'Gammal klocka', slot: 'hem', price: 45, village: 'spok', set: {} },
    { id: 't-lila', name: 'Lila tapet', slot: 'tapet', price: 30, village: 'spok', set: { wall: '#D9CCF2' } },
    // Mitt hus: julpynt (gratis), leksaker och trädgård
    { id: 'm-julgran', name: 'Julgran', slot: 'hem', price: 0, season: 'jul', set: {} },
    { id: 'm-julstjarna', name: 'Julstjärna', slot: 'hem', price: 0, season: 'jul', set: {} },
    { id: 'u-trad', name: 'Äppelträd', slot: 'hem', price: 0, set: {} },
    { id: 'm-kudde', name: 'Pokéboll-kudde', slot: 'hem', price: 25, village: 'skog', set: {} },
    { id: 'u-buske', name: 'Blommande buske', slot: 'hem', price: 20, village: 'skog', set: {} },
    { id: 'u-blommor', name: 'Blomrabatt', slot: 'hem', price: 15, village: 'skog', set: {} },
    { id: 'u-staket', name: 'Staket', slot: 'hem', price: 25, village: 'skog', set: {} },
    { id: 'u-bank', name: 'Parkbänk', slot: 'hem', price: 35, village: 'skog', set: {} },
    { id: 'm-boll', name: 'Badboll', slot: 'hem', price: 15, village: 'strand', set: {} },
    { id: 'u-damm', name: 'Damm', slot: 'hem', price: 50, village: 'strand', set: {} },
    { id: 'm-tv', name: 'TV', slot: 'hem', price: 80, village: 'himmel', set: {} },
    { id: 'm-piano', name: 'Piano', slot: 'hem', price: 120, village: 'spok', set: {} },
    // Fler kläder
    { id: 'n-halsdukgul', name: 'Gul halsduk', slot: 'neck', price: 30, village: 'skog', set: { neck: '#F7D02C' } },
    { id: 's-randrod', name: 'Randig röd tröja', slot: 'shirt', price: 35, village: 'skog', set: { shirt: '#E8483B', shirtPattern: 'rand' } },
    { id: 'p-korall', name: 'Korallshorts', slot: 'pants', price: 30, village: 'strand', set: { pants: '#FF8C42', pantsStyle: 'shorts' } },
    { id: 'h-solhattrosa', name: 'Rosa solhatt', slot: 'head', price: 40, village: 'strand', set: { head: 'solhatt', headColor: '#F4A6C8' } },
    { id: 'h-hjalmbla', name: 'Blå hjälm med lampa', slot: 'head', price: 50, village: 'grotta', set: { head: 'hjalm', headColor: '#3D8BEA' } },
    { id: 'p-eldbyxor', name: 'Eldröda byxor', slot: 'pants', price: 30, village: 'vulkan', set: { pants: '#C0392B' } },
    { id: 'p-skidbyxor', name: 'Skidbyxor', slot: 'pants', price: 35, village: 'sno', set: { pants: '#5BA8D9' } },
    { id: 's-regnbage', name: 'Regnbågströja', slot: 'shirt', price: 60, village: 'himmel', set: { shirt: '#FFFFFF', shirtPattern: 'regnbage' } },
    { id: 'n-halsdukspok', name: 'Spökhalsduk', slot: 'neck', price: 35, village: 'spok', set: { neck: '#3B2A5C' } },
    // Fler möbler
    { id: 'm-soffa', name: 'Soffa', slot: 'hem', price: 60, village: 'skog', set: {} },
    { id: 'u-gunga', name: 'Gunga', slot: 'hem', price: 45, village: 'skog', set: {} },
    { id: 'm-badkar', name: 'Badkar', slot: 'hem', price: 70, village: 'strand', set: {} },
    { id: 'u-sandlada', name: 'Sandlåda', slot: 'hem', price: 30, village: 'strand', set: {} },
    { id: 'm-skrivbord', name: 'Skrivbord', slot: 'hem', price: 45, village: 'grotta', set: {} },
    { id: 'm-trumma', name: 'Trumma', slot: 'hem', price: 40, village: 'vulkan', set: {} },
    { id: 'm-skidor', name: 'Skidor', slot: 'hem', price: 35, village: 'sno', set: {} },
    { id: 'm-regnbage', name: 'Regnbåge på väggen', slot: 'hem', price: 50, village: 'himmel', set: {} },
    { id: 'm-spegel', name: 'Spegel', slot: 'hem', price: 50, village: 'spok', set: {} },
    // Kök, Pokémon-saker och roliga möbler
    { id: 'm-kylskap', name: 'Kylskåp', slot: 'hem', price: 40, village: 'skog', set: {} },
    { id: 'm-matbord', name: 'Matbord med ljus', slot: 'hem', price: 45, village: 'skog', set: {} },
    { id: 'm-fruktskal', name: 'Fruktskål', slot: 'hem', price: 15, village: 'strand', set: {} },
    { id: 'm-koksspis', name: 'Köksspis', slot: 'hem', price: 50, village: 'vulkan', set: {} },
    { id: 'm-pokematta', name: 'Pokéboll-matta', slot: 'hem', price: 30, village: 'skog', set: {} },
    { id: 'm-bollampa', name: 'Pokéboll-lampa', slot: 'hem', price: 60, village: 'grotta', set: {} },
    { id: 'm-markeshylla', name: 'Märkeshylla', slot: 'hem', price: 70, village: 'himmel', set: {} },
    { id: 'm-trampolin', name: 'Studsmatta', slot: 'hem', price: 90, village: 'strand', set: {} },
    { id: 'm-rutschkana', name: 'Rutschkana', slot: 'hem', price: 80, village: 'skog', set: {} },
    { id: 'm-discokula', name: 'Discokula', slot: 'hem', price: 100, village: 'spok', set: {} },
    { id: 'm-godisautomat', name: 'Godisautomat', slot: 'hem', price: 70, village: 'vulkan', set: {} },
    { id: 'm-raket', name: 'Raket', slot: 'hem', price: 150, village: 'himmel', set: {} },
    { id: 'u-fontan', name: 'Fontän', slot: 'hem', price: 90, village: 'sno', set: {} },
    { id: 'u-pool', name: 'Pool', slot: 'hem', price: 120, village: 'strand', set: {} },
    { id: 'u-slott', name: 'Lekslott', slot: 'hem', price: 200, village: 'grotta', set: {} },
    { id: 'r-glodhatt', name: 'Glödhatt', slot: 'head', price: 0, reward: 'Lös Hannes pussel i Vulkanen', set: { head: 'solhatt', headColor: '#E8613B' } },
    { id: 'r-tomteluva', name: 'Tomteluva', slot: 'head', price: 0, reward: 'Julklapp från Morfar Tomte på julafton', set: { head: 'tomte', headColor: '#D62B2B' } },
    { id: 'r-tradgardshatt', name: 'Trädgårdshatt', slot: 'head', price: 0, reward: 'Skörda något i Lillemors trädgård', set: { head: 'solhatt', headColor: '#9BC53D' } },
    { id: 'g-tulpaner', name: 'Tulpaner i vas', slot: 'hem', price: 0, reward: 'Odla tulpaner hos Lillemor', set: {} },
    { id: 'g-solros', name: 'Solrosor', slot: 'hem', price: 0, reward: 'Odla solrosor hos Lillemor', set: {} },
    { id: 'g-pumpa', name: 'Stor pumpa', slot: 'hem', price: 0, reward: 'Odla en pumpa hos Lillemor', set: {} },
    { id: 'r-labbrock', name: 'Carls labbrock', slot: 'shirt', price: 0, reward: 'Ge Professor Carl en banan', set: { shirt: '#FFFFFF', shirtPattern: 'labbrock' } },
    { id: 'r-bananhatt', name: 'Bananhatt', slot: 'head', price: 0, reward: 'Ge Professor Carl en banan', set: { head: 'banan', headColor: '#F7D33C' } },
    { id: 'r-drakhuva', name: 'Drakhuva', slot: 'head', price: 0, reward: 'Vinn Drakmärket', set: { head: 'drake', headColor: '#5BB8A0' } },
    { id: 'r-drakvingar', name: 'Drakvingar', slot: 'back', price: 0, reward: 'Låt tre legendariska fåglar följa med dig', set: { back: '#5BB8A0', backType: 'vingar' } },
    { id: 'r-mastarmantel', name: 'Mästarmantel', slot: 'back', price: 0, reward: 'Bli Mästare på Mästarön', set: { back: '#C9A227', backType: 'cape' } },
    { id: 'm-mastarpokal', name: 'Mästarpokal', slot: 'hem', price: 0, reward: 'Bli Mästare på Mästarön', set: {} },
    // Akt 2: Lotte Mart och marknaden i Lyktstaden (village 'lykt' syns inte i byarna i Kanto)
    { id: 'h-nonla', name: 'Konisk stråhatt', slot: 'head', price: 60, village: 'lykt', set: { head: 'nonla', headColor: '#E9C46A' } },
    { id: 's-siden-rod', name: 'Röd sidenskjorta', slot: 'shirt', price: 50, village: 'lykt', set: { shirt: '#C0392B', shirtPattern: null } },
    { id: 's-siden-gul', name: 'Gul sidenskjorta', slot: 'shirt', price: 50, village: 'lykt', set: { shirt: '#F2C318', shirtPattern: null } },
    // Stugan. Köpet och mynten sparas tillsammans i plånboken.
    { id: 's-veranda', name: 'Veranda', slot: 'stuga', price: 80 },
    { id: 's-loft', name: 'Loft', slot: 'stuga', price: 120 },
    { id: 's-tank', name: 'Hamnens akvarium', slot: 'stuga', price: 65 },
    { id: 's-odla', name: 'Trädgård', slot: 'stuga', price: 50 },
    { id: 's-matta', name: 'Rismatta', slot: 'stuga', price: 20 },
    { id: 's-vila', name: 'Hängmatta', slot: 'stuga', price: 35 },
    { id: 's-tag', name: 'Tågbana', slot: 'stuga', price: 55 },
    { id: 's-kikare', name: 'Stjärnkikare', slot: 'stuga', price: 75 },
    { id: 'm-lykta', name: 'Röd lykta', slot: 'hem', price: 40, village: 'lykt', set: {} },
    { id: 'm-lyktslinga', name: 'Lyktslinga', slot: 'hem', price: 60, village: 'lykt', set: {} },
    // Akt 2: souvenirbutiken på Virvelöarna. Dykmasken behövs för att dyka.
    { id: 'f-dykmask', name: 'Dykmask', slot: 'face', price: 80, village: 'virvel', set: { face: 'dykmask' } },
    { id: 'n-snacka', name: 'Snäckhalsband', slot: 'neck', price: 45, village: 'virvel', set: { neck: '#F4C2C2' } },
    // Akt 2: Topis bastubod i Isgrottan. Skridskorna behövs för isglidet.
    { id: 'ft-skridskor', name: 'Skridskor', slot: 'feet', price: 70, village: 'is', set: { feet: 'skridskor' } },
    // Akt 3: Rolles regnbod i Pölbyn (aventyr-polbyn.js)
    { id: 'h-sydvast', name: 'Gul sydväst', slot: 'head', price: 40, village: 'pol', set: { head: 'solhatt', headColor: '#FFC93C' } },
    { id: 's-regnrock', name: 'Gul regnrock', slot: 'shirt', price: 50, village: 'pol', set: { shirt: '#FFC93C' } },
    { id: 'ft-stovlar', name: 'Gula stövlar', slot: 'feet', price: 45, village: 'pol', set: { feet: 'stovlar' } },
    { id: 'h-molnmossa', name: 'Molnmössa', slot: 'head', price: 60, village: 'pol', set: { head: 'mossa', headColor: '#C5D6E2' } },
    { id: 'h-vitmossa', name: 'Vit mössa', slot: 'head', price: 35, village: 'is', set: { head: 'mossa', headColor: '#F4F2FA' } },
    { id: 'n-bastuhandduk', name: 'Bastuhandduk', slot: 'neck', price: 30, village: 'is', set: { neck: '#FFFFFF' } },
    // Akt 2: Verkstaden på Stålberget och Lotte Marts tredje våning. Ficklampan är utrustning (slot 'gear', syns inte på figuren).
    { id: 'u-ficklampa', name: 'Ficklampa', slot: 'gear', price: 60, village: 'stal', set: {} },
    { id: 'b-ryggsack', name: 'Ryggsäck', slot: 'back', price: 50, village: 'stal', set: { back: '#E8483B', backType: 'pack' } },
    // Akt 2: belöning när morgonen är räddad (ges av aventyr-nattborgen.js)
    // Specialfärger i Färgverkstaden (slot 'farg'). Säljs bara där. Id:t efter f- är namnet i PAINT.
    { id: 'f-prickar', name: 'Prickigt', slot: 'farg', price: 40 },
    { id: 'f-hav', name: 'Djupt hav', slot: 'farg', price: 60 },
    { id: 'f-lava', name: 'Lava', slot: 'farg', price: 60 },
    { id: 'f-silver', name: 'Silver', slot: 'farg', price: 80 },
    { id: 'f-enhorning', name: 'Enhörning', slot: 'farg', price: 100 },
    { id: 'f-natt', name: 'Natthimmel', slot: 'farg', price: 120 },
    { id: 'f-regnbage', name: 'Regnbåge', slot: 'farg', price: 150 },
    { id: 'f-guld', name: 'Äkta guld', slot: 'farg', price: 200 },
    { id: 'r-regnbagsmantel', name: 'Regnbågens mantel', slot: 'back', price: 0, sen: true, reward: 'Rädda vädret i Väderlandet', set: { back: '#E8483B', backType: 'regnbage' } },
    { id: 'r-morgonmantel', name: 'Morgonsolens mantel', slot: 'back', price: 0, reward: 'Rädda morgonen i Morgonlandet', set: { back: '#F5B67A', backType: 'cape' } },
    // Kopplingar mellan akt 2 och akt 1
    { id: 'm-rismatta', name: 'Rismatta', slot: 'hem', price: 35, village: 'lykt', set: {} },
    { id: 'g-drakfrukt', name: 'Drakfruktskaktus', slot: 'hem', price: 0, reward: 'Odla en drakfrukt hos Lillemor', set: {} },
    { id: 'm-nattlykta', name: 'Nattväktarens lykta', slot: 'hem', price: 0, reward: 'Läs sagan om nattväktaren', set: {} },
    { id: 'u-cykel', name: 'Cykel', slot: 'gear', price: 150, village: 'lykt', set: {} },
    { id: 'm-ledarpokal', name: 'Ledarpokalen', slot: 'hem', price: 0, reward: 'Vinn mot alla åtta ledare i Morgonlandet igen', set: {} },
    // Väderboden (akt 3). mark = området vars märke behövs. sen: true döljer en belöning tills Väderlandet är öppet.
    { id: 'm-regnmoln', name: 'Eget regnmoln', slot: 'hem', price: 50, village: 'vader', mark: 'pol', set: {} },
    { id: 'm-svampbord', name: 'Svampbord', slot: 'hem', price: 45, village: 'vader', mark: 'svamp', set: {} },
    { id: 'm-snackfatolj', name: 'Snäckfåtölj', slot: 'hem', price: 70, village: 'vader', mark: 'torr', set: {} },
    { id: 'm-blixtlampa', name: 'Blixtlampa', slot: 'hem', price: 60, village: 'vader', mark: 'ask', set: {} },
    { id: 'm-lavalampa', name: 'Lavalampa', slot: 'hem', price: 60, village: 'vader', mark: 'snovul', set: {} },
    { id: 'm-kaktus', name: 'Blommande kaktus', slot: 'hem', price: 35, village: 'vader', mark: 'blom', set: {} },
    { id: 'm-korallvarium', name: 'Korallakvarium', slot: 'hem', price: 95, village: 'vader', mark: 'korall', set: {} },
    { id: 'm-flojel', name: 'Väderflöjel', slot: 'hem', price: 50, village: 'vader', mark: 'moln', set: {} },
    { id: 'm-brevtavla', name: 'Brevet i ram', slot: 'hem', price: 0, reward: 'Läs ut boken om Väderlandet', sen: true, set: {} },
    { id: 'm-dexpokal', name: 'Den stora bokpokalen', slot: 'hem', price: 0, reward: 'Fånga alla 386 Pokémon', sen: true, set: {} },
    ...KL.ITEMS
  ];
  const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const FREE = ITEMS.filter((i) => i.price === 0 && !i.reward).map((i) => i.id);
  // ---------- Garderoben (garderob.js) ----------
  // svantedex-p<id>-garderob = { farg: { <sak-id>: { <färgfält>: färg } }, tryck: [{ id, px }], outfits: [{ id, name, look, items }] }, standard {}.
  const garderob = (id = activeId()) => {
    const g = readJSON(`svantedex-p${id}-garderob`, {}), o = g && typeof g === 'object' && !Array.isArray(g) ? g : {}, obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
    return { ...o, farg: obj(o.farg) ? o.farg : {}, tryck: Array.isArray(o.tryck) ? o.tryck.filter((t) => obj(t) && okPrint(t.px)) : [], outfits: Array.isArray(o.outfits) ? o.outfits.filter((f) => obj(f) && obj(f.look) && typeof f.look.shirt === 'string' && typeof f.name === 'string') : [] };
  };
  const COLOR_KEY = { head: 'headColor', shirt: 'shirt', pants: 'pants', neck: 'neck', back: 'back', feet: 'feetColor', hand: 'handColor' };
  const okColor = (c) => typeof c === 'string' && (/^#[0-9a-f]{6}$/i.test(c) || (c.startsWith('farg:') && !!PAINT[c.slice(5)]));
  // Saken med den färg barnet har gett den. Använd den med wear och isOn när det gäller tränarens egna kläder.
  const dyed = (it, g = garderob()) => {
    const k = COLOR_KEY[it.slot], c = k && g.farg[it.id] && g.farg[it.id][k];
    return it.set && okColor(c) && it.set[k] ? { ...it, set: { ...it.set, [k]: c } } : it;
  };
  const isOn = (look, it) => {
    if (!it.set) return false;
    const keys = SLOT_KEYS[it.slot] || Object.keys(it.set);
    return keys.length > 0 && keys.every((k) => (look[k] ?? null) === (it.set[k] ?? null));
  };
  const wear = (look, it) => {
    const L = { ...look };
    if (!it.set) return L;
    const keys = SLOT_KEYS[it.slot] || [];
    if (TOGGLE.includes(it.slot) && isOn(look, it)) { keys.forEach((k) => { L[k] = null; }); return L; }
    keys.forEach((k) => { L[k] = it.set[k] ?? null; });
    return L;
  };

  // ---------- Mynt ----------
  const DAILY_MINI = 50;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  // Bara en lyckad läsning får ligga till grund för en skrivning. Spara aldrig en tom
  // reservplånbok över originalet och ändra inte en plånbok som en annan flik har uppdaterat.
  const walletSource = new WeakMap();
  const walletWarning = (text) => {
    if (window.SD) window.SD.toast(text);
  };
  const wallet = () => {
    const empty = { coins: 0, owned: [], day: today(), dayMini: 0 };
    try {
      const k = key('wallet'), raw = localStorage.getItem(k);
      const w = raw === null ? empty : JSON.parse(raw);
      if (!validWallet(w)) throw Error();
      if (w.day !== today() || !Number.isFinite(w.dayMini)) { w.day = today(); w.dayMini = 0; }
      walletSource.set(w, { k, raw });
      return w;
    } catch {
      walletWarning('Plånboken går inte att läsa. Be en vuxen om hjälp.');
      return empty;
    }
  };
  const saveWallet = (w) => {
    const source = walletSource.get(w);
    if (!source || !validWallet(w) || source.k !== key('wallet')) return false;
    try {
      if (localStorage.getItem(source.k) !== source.raw) {
        walletWarning('Plånboken har ändrats. Försök igen.');
        return false;
      }
      const raw = JSON.stringify(w);
      localStorage.setItem(source.k, raw);
      source.raw = raw;
      return true;
    } catch {
      walletWarning('Det gick inte att spara i plånboken. Be en vuxen om hjälp.');
      return false;
    }
  };
  // kind: 'mini' (minispel, tak per dag) eller 'adv' (äventyret, inget tak). Returnerar hur många mynt man fick.
  const earn = (n, kind = 'adv') => {
    if (!activeId()) return 0;
    const w = wallet();
    let got = n;
    if (kind === 'mini') { got = Math.max(0, Math.min(n, DAILY_MINI - w.dayMini)); w.dayMini += got; }
    w.coins += got;
    return saveWallet(w) ? got : 0;
  };
  const spend = (n) => { const w = wallet(); if (w.coins < n) return false; w.coins -= n; return saveWallet(w); };
  // Rismattan såldes med eget id i Stugan i v86–87. Behåll båda köpen.
  const owns = (id) => {
    if (FREE.includes(id)) return true;
    const { owned } = wallet();
    if (id === 'm-rismatta' || id === 's-matta') return owned.includes('m-rismatta') || owned.includes('s-matta');
    return owned.includes(id);
  };
  const buy = (id) => {
    const it = ITEM[id], w = wallet();
    if (!it || owns(id) || w.coins < it.price) return false;
    w.coins -= it.price; w.owned.push(id); return saveWallet(w);
  };
  // Köp till ett annat pris (Loppis i Morgonlandet)
  const buyAt = (id, price) => {
    const it = ITEM[id], w = wallet();
    if (!it || owns(id) || w.coins < price) return false;
    w.coins -= price; w.owned.push(id); return saveWallet(w);
  };
  // Specialsaker: ges automatiskt när man klarar målet. Returnerar namnen på nya saker.
  const checkRewards = () => {
    if (!activeId()) return [];
    const adv = readJSON(key('adventure'), {}) || {};
    const w = wallet(), got = [];
    const give = (id) => { if (!w.owned.includes(id)) { w.owned.push(id); got.push(ITEM[id].name); } };
    if ((adv.badges || []).length >= 4) give('r-mastarkeps');
    if ((adv.caught || []).length >= 50) give('r-pikachu');
    if (adv.deep && adv.deep.done) give('r-skuggcape');
    if ((adv.badges || []).length >= 7) give('r-sjumarken');
    if (adv.extra && adv.extra.all151) give('r-mewkrona');
    if (adv.extra && adv.extra.quest && adv.extra.quest.fabbe && adv.extra.quest.fabbe.hat) give('r-fiskehatt');
    if (adv.extra && adv.extra.trail && adv.extra.trail['vulkan-glod']) give('r-glodhatt');
    if ((adv.badges || []).includes('drak')) give('r-drakhuva');
    const pk = (adv.extra && adv.extra.peaks) || {};
    if (pk.is && pk.ask && pk.eld) give('r-drakvingar');
    if (adv.extra && adv.extra.master && adv.extra.master.champ > 0) { give('r-mastarmantel'); give('m-mastarpokal'); }
    const va = readJSON(key('vader'), null), vb = va && Array.isArray(va.badges) ? va.badges.length : 0;
    for (const it of KL.ITEMS) if (it.vader && vb >= it.vader) give(it.id);
    if (got.length && !saveWallet(w)) return [];
    return got;
  };
  const setLook = (look) => { const p = current(); if (!p) return; p.look = look; store(data); };

  // Bara huvudet, för små platser som sidhuvudet.
  const face = (look, s = 44) => `<span class="face" style="width:${s}px;height:${s}px">${avatar(look, s * 1.25)}</span>`;

  const switchTo = (id) => { sess.set(id); location.hash = ''; location.reload(); };
  const chooseAgain = () => { sess.set('valj'); location.hash = ''; location.reload(); };

  // ---------- Vem är du? ----------
  const summary = (p) => {
    const adv = readJSON(keyFor(p.id, 'adventure'), null);
    const seen = readJSON(keyFor(p.id, 'seen'), []);
    const badges = adv && adv.badges ? adv.badges.length : 0;
    const champ = adv && adv.extra && adv.extra.master && adv.extra.master.champ > 0, max = dexMax(p.id);
    return `${LEVELS[p.level][0]} · Sett ${seen.filter((x) => x <= max).length} av ${dexList(p.id).length} · ${badges} märken${champ ? ' · Mästare' : ''}`;
  };
  const renderPicker = (root) => {
    root.innerHTML = `
      <div class="quiz">
        <h1>Vem är du? <button type="button" class="btn round" id="sayWho" aria-label="Läs högt">${speakerIcon}</button></h1>
        <div class="who-grid">
          ${data.list.map((p) => `
            <button type="button" class="who-card" data-id="${p.id}">
              <span class="who-fig">${avatar(p.look, 150)}</span>
              <span class="display">${esc(p.name)}</span>
              <span class="who-sub">${summary(p)}</span>
            </button>`).join('')}
          ${data.list.length < MAX ? `<button type="button" class="who-card new" id="newT"><span class="plus">+</span><span class="display">Ny tränare</span></button>` : ''}
        </div>
        <button type="button" class="btn small-link" id="parents">Föräldrar${copyDue() ? ' · dags att spara en kopia' : ''}</button>
      </div>`;
    root.querySelector('#sayWho').addEventListener('click', () => say('Vem är du? Tryck på din tränare.'));
    root.querySelectorAll('.who-card[data-id]').forEach((b) => b.addEventListener('click', () => switchTo(b.dataset.id)));
    const n = root.querySelector('#newT');
    if (n) n.addEventListener('click', () => renderCreate(root));
    root.querySelector('#parents').addEventListener('click', () => renderParentGate(root));
  };

  // ---------- Skapa tränare ----------
  const speakerIcon = '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
  const renderCreate = (root) => {
    const look = randomLook();
    look.head = 'keps'; look.headColor = '#E8483B';
    let name = '';
    let step = 1, level = null;
    const swatch = (group, c, on) => `<button type="button" class="sw${on ? ' on' : ''}" data-g="${group}" data-v="${c}" style="background:${c}" aria-label="Färg"></button>`;
    const optBtn = (group, v, label, inner, on) => `<button type="button" class="lookopt${on ? ' on' : ''}" data-g="${group}" data-v="${v}">${inner}<span>${label}</span></button>`;
    const draw = () => {
      if (step === 1) {
        root.innerHTML = `
          <div class="bar">
            ${data.list.length ? `<button type="button" class="btn" id="back">Avbryt</button>` : '<span></span>'}
            <button type="button" class="btn" id="sayC">${speakerIcon}Läs högt</button>
          </div>
          <h1 class="create-h">Skapa din tränare</h1>
          <div class="create">
            <div class="create-fig"><div id="fig">${avatar(look, 250)}</div><span class="display" id="figName">${esc(name) || '&nbsp;'}</span></div>
            <div class="create-opts">
              <label class="name-field"><span>Vad heter du?</span>
                <input id="nm" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Skriv ditt namn" value="${esc(name)}"></label>
              <div class="orow"><span>Hud</span><div>${SKIN.map((c) => swatch('skin', c, look.skin === c)).join('')}</div></div>
              <div class="orow"><span>Hår</span><div>${STYLES.map(([v, l]) => optBtn('hairStyle', v, l, avatar({ ...look, hairStyle: v, head: null }, 46), look.hairStyle === v)).join('')}</div></div>
              <div class="orow"><span>Hårfärg</span><div>${HAIR.map((c) => swatch('hair', c, look.hair === c)).join('')}</div></div>
              <div class="orow"><span>Huvud</span><div>${HEADS.map(([h, c, l], i) => optBtn('head', String(i), l, avatar({ ...look, head: h, headColor: c }, 46), look.head === h && (h === null || look.headColor === c))).join('')}</div></div>
              <div class="orow"><span>Tröja</span><div>${SHIRT.map((c) => swatch('shirt', c, look.shirt === c)).join('')}</div></div>
              <div class="orow"><span>Byxor</span><div>${PANTS.map((c) => swatch('pants', c, look.pants === c)).join('')}</div></div>
              <p class="hint">Fler kläder och frisyrer kan du köpa i byarna. Hår och hårfärg kan du byta i garderoben.</p>
              <div class="create-btns"><button type="button" class="btn" id="rnd">Slumpa</button><button type="button" class="btn yellow big" id="next">Nästa</button></div>
            </div>
          </div>`;
        const nm = root.querySelector('#nm');
        nm.addEventListener('input', () => { name = nm.value; root.querySelector('#figName').innerHTML = esc(name.trim()) || '&nbsp;'; });
        root.querySelector('#sayC').addEventListener('click', () => say('Skapa din tränare. Skriv ditt namn och välj hur du vill se ut.'));
        if (root.querySelector('#back')) root.querySelector('#back').addEventListener('click', () => renderPicker(root));
        root.querySelector('#rnd').addEventListener('click', () => { Object.assign(look, randomLook()); draw(); });
        root.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => {
          const g = b.dataset.g, v = b.dataset.v;
          if (g === 'head') { const [h, c] = HEADS[+v]; look.head = h; look.headColor = c; } else look[g] = v;
          draw();
        }));
        root.querySelector('#next').addEventListener('click', () => {
          name = name.trim();
          if (!name) { nm.focus(); nm.classList.add('need'); say('Skriv ditt namn först.'); return; }
          step = 2; draw();
        });
      } else {
        root.innerHTML = `
          <div class="bar"><button type="button" class="btn" id="back">Tillbaka</button>
            <button type="button" class="btn" id="sayL">${speakerIcon}Läs högt</button></div>
          <div class="quiz">
            <div class="lvl-fig">${avatar(look, 110)}</div>
            <h1>Hur bra läser du, ${esc(name)}?</h1>
            <p class="lead">Välj en gång. Det går inte att ändra sedan.</p>
            <div class="levels">
              ${Object.entries(LEVELS).map(([k, [l, who, what]]) => `
                <button type="button" class="level${level === k ? ' on' : ''}" data-l="${k}">
                  <span class="display">${l}</span><span>${who}</span><span class="lvl-what">${what}</span></button>`).join('')}
            </div>
            <button type="button" class="btn yellow big" id="done" ${level ? '' : 'disabled'}>Klar!</button>
          </div>`;
        root.querySelector('#back').addEventListener('click', () => { step = 1; draw(); });
        root.querySelector('#sayL').addEventListener('click', () => say(`Hur bra läser du, ${name}? Lätt: jag har precis börjat läsa. Mellan: jag läser korta meningar. Svår: jag läser bra.`));
        root.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { level = b.dataset.l; say(LEVELS[level][0]); draw(); }));
        root.querySelector('#done').addEventListener('click', () => {
          if (!level) return;
          const taken = savedIds(); // ge aldrig en ny tränare någon annans sparningar
          do { data.seq = (+data.seq || 0) + 1; } while (taken.includes(String(data.seq)) || data.list.some((p) => p.id === String(data.seq)));
          const id = String(data.seq);
          const first = data.list.length === 0;
          data.list.push({ id, name, look: { ...look }, level, created: Date.now() });
          store(data);
          // Den första tränaren tar över det som sparats innan det fanns spelare.
          if (first) for (const n of ['fav', 'seen', 'memory']) {
            const old = localStorage.getItem(`svantedex-${n}`);
            if (old !== null) { try { localStorage.setItem(keyFor(id, n), old); } catch (e) {} }
          }
          switchTo(id);
        });
      }
    };
    draw();
  };

  // ---------- Föräldrarsidan ----------
  const sha256 = async (text) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  };
  const renderParentGate = (root) => {
    root.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">Tillbaka</button></div>
      <div class="quiz">
        <h1>För föräldrar</h1>
        <form class="pw" id="pwf">
          <label><span>Lösenord</span><input id="pw" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
          <button type="submit" class="btn yellow">Öppna</button>
        </form>
        <p class="feedback" id="pwmsg" aria-live="polite"></p>
      </div>`;
    root.querySelector('#back').addEventListener('click', () => (data.broken ? renderBroken : renderPicker)(root));
    root.querySelector('#pwf').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = root.querySelector('#pw').value;
      let ok = false;
      try { ok = (await sha256('svantedex:' + pw)) === PARENT_HASH; } catch (err) { ok = false; }
      if (ok) (data.broken ? renderRepair : renderParent)(root);
      else { root.querySelector('#pwmsg').textContent = 'Fel lösenord.'; root.querySelector('#pw').value = ''; }
    });
    root.querySelector('#pw').focus();
  };
  const bindBackup = (root) => {
    const msg = root.querySelector('#bmsg');
    root.querySelector('#exp').addEventListener('click', async () => {
      let all;
      try { all = snapshot(); } catch { msg.textContent = 'Kunde inte läsa alla sparningar. Försök igen.'; return; }
      const d = new Date();
      const fname = `svantedex-kopia-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
      const blob = new Blob([JSON.stringify({ app: 'svantedex', v: 1, saved: d.toISOString(), data: all })], { type: 'application/json' });
      const file = new File([blob], fname, { type: 'application/json' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'SvanteDex kopia' }); copyDone(); msg.textContent = 'Kopian är klar.'; return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      copyDone();
      msg.textContent = `Kopian sparades som ${fname}.`;
    });
    let selection = 0;
    root.querySelector('#imp').addEventListener('change', async (e) => {
      const id = ++selection, f = e.target.files[0];
      e.target.value = '';
      msg.textContent = '';
      if (!f) return;
      let file, names, before;
      try {
        file = JSON.parse(await f.text());
        names = checkBackup(file);
      } catch {
        if (id === selection) msg.textContent = 'Kopian är tom, skadad eller från en annan version. Inget har ändrats.';
        return;
      }
      if (id !== selection || !msg.isConnected) return;
      try { before = snapshot(); } catch { msg.textContent = 'Kunde inte läsa det som finns på iPaden. Inget har ändrats.'; return; }
      const missing = Object.keys(before).filter((k) => !(k in file.data)).length;
      msg.innerHTML = `I kopian finns ${esc(names)}. Den ersätter allt i SvanteDex på den här iPaden.
        ${missing ? 'Kopian saknar delar som finns här nu. De försvinner vid bytet.' : ''}
        Stäng spelet i andra flikar först.
        <button type="button" class="btn danger" id="impYes">Ja, läs in kopian</button>
        <button type="button" class="btn" id="impNo">Avbryt</button>`;
      root.querySelector('#impNo').onclick = () => { msg.textContent = 'Inget har ändrats.'; };
      root.querySelector('#impYes').onclick = () => {
        try { importBackup(file.data, before); } catch {
          try { recoverImport(); } catch { location.reload(); return; }
          msg.textContent = 'Kopian kunde inte läsas in. Dina gamla sparningar är kvar. Kontrollera ledigt utrymme och försök igen.';
          return;
        }
        sess.set(null); location.hash = ''; location.reload();
      };
    });
  };

  const renderParent = (root) => {
    root.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">Klar</button></div>
      <div class="adv-head"><h1>För föräldrar</h1><span>${data.list.length} tränare</span></div>
      <div class="parent-list">
        ${data.list.length ? data.list.map((p) => `
          <div class="panel parent-row" data-id="${p.id}">
            <span class="face-wrap">${face(p.look, 56)}</span>
            <input type="text" value="${esc(p.name)}" maxlength="14" aria-label="Namn">
            <button type="button" class="btn" data-save>Spara namn</button>
            <label class="parent-lvl">Läsning <select data-lock="read">${(() => { const s = readSkill(p.id); return `<option value="auto">Automatisk (nu: ${READ_NAMES[s.read]})</option>${READ_NAMES.map((n, i) => `<option value="${i}"${s.lock.read === i ? ' selected' : ''}>${n}</option>`).join('')}`; })()}</select></label>
            <label class="parent-lvl">Matte <select data-lock="math">${(() => { const s = readSkill(p.id); return `<option value="auto">Automatisk (nu: ${MATH_NAMES[s.math]})</option>${MATH_NAMES.map((n, i) => `<option value="${i}"${s.lock.math === i ? ' selected' : ''}>${n}</option>`).join('')}`; })()}</select></label>
            ${localStorage.getItem(keyFor(p.id, 'adventure')) !== null ? '<button type="button" class="btn" data-restart>Börja om äventyret</button>' : ''}
            ${readUndo(p.id) ? `<button type="button" class="btn yellow" data-undo>Ångra börja om (${esc(String(readUndo(p.id).saved).slice(0, 10))})</button>` : ''}
            <button type="button" class="btn danger" data-del>Ta bort</button>
            <p class="feedback parent-msg" aria-live="polite"></p>
          </div>`).join('') : '<p class="hint">Det finns inga tränare än.</p>'}
      </div>
      <h2 class="shop-h2">Säkerhetskopia</h2>
      <p class="copy-age${copyDue() ? ' due' : ''}">${copyText()}</p>
      <p class="hint">Sparar alla tränare, äventyr, mynt och kläder i en fil. Spara den i appen Filer, så kan du läsa in den igen om iPaden byts eller nollställs.</p>
      <div class="parent-backup">
        <button type="button" class="btn yellow" id="exp">Spara kopia</button>
        <label class="btn" for="imp">Läs in kopia</label>
        <input type="file" id="imp" accept="application/json,.json" class="sr">
      </div>
      <p class="feedback" id="bmsg" aria-live="polite"></p>`;
    root.querySelector('#back').addEventListener('click', () => renderPicker(root));
    bindBackup(root);
    root.querySelectorAll('.parent-row').forEach((row) => {
      const id = row.dataset.id, p = data.list.find((x) => x.id === id);
      row.querySelector('[data-save]').addEventListener('click', () => {
        const v = row.querySelector('input').value.trim();
        if (!v) return;
        p.name = v; store(data);
        row.querySelector('[data-save]').textContent = 'Sparat!';
        setTimeout(() => { row.querySelector('[data-save]').textContent = 'Spara namn'; }, 1500);
      });
      row.querySelectorAll('[data-lock]').forEach((sel) => sel.addEventListener('change', () => {
        const s = readSkill(id), kind = sel.dataset.lock;
        if (sel.value === 'auto') delete s.lock[kind]; else { s.lock[kind] = +sel.value; s[kind] = +sel.value; s.hist[kind] = []; }
        saveSkill(id, s);
      }));
      const note = row.querySelector('.parent-msg');
      const rb = row.querySelector('[data-restart]');
      if (rb) rb.addEventListener('click', () => {
        if (rb.dataset.sure !== '1') {
          rb.dataset.sure = '1'; rb.classList.add('danger'); rb.textContent = `Ja, börja om för ${p.name}`;
          note.textContent = `Allt i Kanto försvinner: fångade Pokémon, lag, märken, pusslet och mästartiteln. Morgonlandet sparas, men öppnas först när ${p.name} är Mästare igen. Mynt, kläder och huset finns kvar. Du kan ångra här efteråt.`;
          return;
        }
        if (restartAdventure(id)) renderParent(root);
        else note.textContent = 'Det gick inte. Inget har ändrats. Kontrollera ledigt utrymme på iPaden.';
      });
      const ub = row.querySelector('[data-undo]');
      if (ub) ub.addEventListener('click', () => {
        if (ub.dataset.sure !== '1') { ub.dataset.sure = '1'; ub.textContent = 'Ja, hämta tillbaka det gamla'; note.textContent = `Det gamla äventyret kommer tillbaka. Det ${p.name} har gjort i Kanto sedan dess försvinner.`; return; }
        if (undoRestart(id)) renderParent(root);
        else note.textContent = 'Det gick inte att ångra. Försök igen.';
      });
      row.querySelector('[data-del]').addEventListener('click', (e) => {
        const b = e.currentTarget;
        if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `Ja, ta bort ${p.name} och allt ${p.name} har samlat`; return; }
        Object.keys(localStorage).filter((k) => k.startsWith(`svantedex-p${id}-`) || k === undoKey(id)).forEach((k) => localStorage.removeItem(k));
        data.list = data.list.filter((x) => x.id !== id); store(data);
        if (sess.get() === id) sess.set('valj');
        renderParent(root);
      });
    });
  };

  // ---------- Tränarlistan går inte att läsa ----------
  // Skriver aldrig över den skadade listan utan en vuxen. Råtexten sparas i SvanteDex:trasig-lista när listan byggs upp på nytt.
  const renderBroken = (root) => {
    const text = 'Listan med tränare går inte att läsa. Allt ni har samlat finns kvar. Be en vuxen om hjälp.';
    root.innerHTML = `<div class="quiz"><h1>Spelet vilar</h1><p class="lead">${text}</p>
      <button type="button" class="btn" id="sayB">${speakerIcon}Läs högt</button>
      <button type="button" class="btn yellow" id="parents">Föräldrar</button></div>`;
    root.querySelector('#sayB').addEventListener('click', () => say(text));
    root.querySelector('#parents').addEventListener('click', () => renderParentGate(root));
  };
  const renderRepair = (root) => {
    const ids = savedIds();
    root.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">Tillbaka</button></div>
      <div class="adv-head"><h1>Laga listan med tränare</h1></div>
      <p class="hint">Listan med namn och figurer är skadad. Själva spelen är sparade var för sig och är inte rörda.</p>
      <h2 class="shop-h2">Läs in en säkerhetskopia</h2>
      <p class="hint">Bäst om du har en ny kopia. Den ersätter allt på iPaden.</p>
      <div class="parent-backup"><button type="button" class="btn" id="exp">Spara det som finns nu</button><label class="btn yellow" for="imp">Läs in kopia</label><input type="file" id="imp" accept="application/json,.json" class="sr"></div>
      <p class="feedback" id="bmsg" aria-live="polite"></p>
      <h2 class="shop-h2">Eller bygg upp listan igen</h2>
      <p class="hint">${ids.length ? `Hittade ${ids.length} sparade tränare. De får namnen ${ids.map((i) => `Tränare ${i}`).join(', ')} och en ny figur. Byt namn här på föräldrarsidan efteråt.` : 'Hittade inga sparade tränare. Listan blir tom.'}</p>
      <button type="button" class="btn" id="rebuild">Bygg upp listan</button>`;
    root.querySelector('#back').addEventListener('click', () => renderBroken(root));
    bindBackup(root);
    root.querySelector('#rebuild').addEventListener('click', () => {
      const raw = localStorage.getItem(LIST_KEY);
      try { if (raw !== null) localStorage.setItem('SvanteDex:trasig-lista', raw); } catch (e) { root.querySelector('#bmsg').textContent = 'Det finns inte plats att spara. Inget har ändrats.'; return; }
      data = { seq: Math.max(0, ...ids.map(Number)), list: ids.map((id) => ({ id, name: `Tränare ${id}`, look: randomLook(), level: 'mellan', created: Date.now() })) };
      store(data);
      renderParent(root);
    });
  };

  window.Profiles = {
    canSave, saveJSON,
    validAdventure, activeId, current, key, KANTO, MORGON_MAX, vaderOpen, dexMax, dexList, avatar, face, genitive, chooseAgain, LEVELS, step, textLevel, skillResult, readSkill,
    ITEMS, ITEM, SLOT_KEYS, COLOR_KEY, PIX, PSIZE, okPrint, printSvg, okColor, garderob, dyed, isOn, wear, wallet, saveWallet, earn, spend, owns, buy, buyAt, setLook, checkRewards, TOGGLE, DAILY_MINI,
    renderStart: (root) => { if (data.broken) renderBroken(root); else if (data.list.length) renderPicker(root); else renderCreate(root); }
  };
})();
