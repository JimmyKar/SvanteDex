// Bilder som inte kommer fram (v113): försök igen efter 1,5 och 5 sekunder och visa sedan en annan bild på samma Pokémon.
// Lyssnar på hela sidan, så att det gäller alla skärmar. ?ny= får sw.js att hämta bilden på nytt i stället för att läsa en sparad.
(() => {
  const BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/';
  const idOf = (im) => (String(im.src).match(/\/other\/(?:official-artwork|home)\/(\d+)\.png/) || [])[1];
  const retry = (im) => {
    const id = idOf(im);
    if (!id) return;
    if (im.dataset.nyId !== id) { im.dataset.nyId = id; im.dataset.ny = '0'; }
    const n = +im.dataset.ny + 1;
    if (n > 3) return;
    im.dataset.ny = n;
    setTimeout(() => {
      if (idOf(im) !== id || !im.isConnected) return; // rutan visar något annat nu
      im.loading = 'eager'; // en dold bild med lazy hämtas aldrig
      im.src = n < 3 ? `${BASE}official-artwork/${id}.png?ny=${n}` : `${BASE}home/${id}.png`;
    }, [0, 1500, 5000, 0][n]);
  };
  document.addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement) retry(e.target); }, true);
  document.addEventListener('load', (e) => {
    if (e.target instanceof HTMLImageElement && e.target.dataset.ny) e.target.parentElement.classList.remove('broken');
  }, true);
  window.addEventListener('online', () => document.querySelectorAll('img[data-ny]').forEach((im) => {
    if (!im.naturalWidth) { im.dataset.ny = '0'; retry(im); }
  }));
})();

// Vänta om en avbruten import inte gick att återställa.
if (window.Profiles) {
  // ---------- Spelare ----------
  const PR = window.Profiles;
  const ME = PR.current();
  const K = (n) => PR.key(n);
  const LEVEL = ME ? ME.level : 'mellan';
  // De Pokémon som syns i SvanteDex och spelen (Kanto, och de nya när man är Mästare)
  // Hur många Pokémon som syns. Uppdateras vid varje sidbyte, så att den som just blev Mästare ser de nya direkt.
  let DEX = PR.dexList(), DEXMAX = PR.dexMax(), DEXN = DEX.length;
  // Startsidans kort byggs en gång, så när antalet ändras laddas sidan om (allt är redan sparat). Returnerar true då.
  const refreshDex = () => {
    if (PR.dexMax() === DEXMAX) return false;
    DEX = PR.dexList(); DEXMAX = PR.dexMax(); DEXN = DEX.length;
    if (window.SD) { window.SD.DEX = DEX; window.SD.DEXMAX = DEXMAX; }
    location.reload(); return true;
  };

  // ---------- Grunddata ----------
  const TYPES = {
    normal:   ['Normal',    '#A8A77A'],
    fire:     ['Eld',       '#EE8130'],
    water:    ['Vatten',    '#6390F0'],
    electric: ['Elektrisk', '#F2C318'],
    grass:    ['Gräs',      '#7AC74C'],
    ice:      ['Is',        '#7ACFCB'],
    fighting: ['Kamp',      '#C22E28'],
    poison:   ['Gift',      '#A33EA1'],
    ground:   ['Mark',      '#E2BF65'],
    flying:   ['Flygande',  '#A98FF3'],
    psychic:  ['Psykisk',   '#F95587'],
    bug:      ['Insekt',    '#A6B91A'],
    rock:     ['Sten',      '#B6A136'],
    ghost:    ['Spöke',     '#735797'],
    dragon:   ['Drake',     '#6F35FC'],
    steel:    ['Stål',      '#9A9AB8'],
    fairy:    ['Fe',        '#D685AD'],
    dark:     ['Mörker',    '#705746']
  };
  const TYPE_ORDER = ['grass', 'fire', 'water', 'electric', 'psychic', 'normal', 'flying', 'bug', 'poison', 'ground', 'rock', 'fighting', 'ice', 'ghost', 'dragon', 'fairy', 'steel', 'dark'];
  const BY_ID = new Map(POKEMON.map((p) => [p.id, p]));
  // Typer som finns bland de Pokémon som syns (Mörker kommer först i akt 2)
  const DEX_TYPES = TYPE_ORDER.filter((t) => PR.dexList().some((p) => p.types.includes(t)));
  // Familjen för den som är Mästare (v109): de nya Pokémon (152–251) räknas med, till exempel Onix → Steelix.
  // data.js har bara Kanto-familjen på 1–151. Läs alltid familjen med fam(p).
  // Familjer som får en ny bebis i akt 3 (Azurill och Wynaut) visas först när de Pokémon syns.
  const FAM3 = new Map(POKEMON.filter((p) => p.id > 251).flatMap((p) => p.evo.flat().filter((id) => id <= 251).map((id) => [id, p])));
  const FAM2 = new Map(POKEMON.filter((p) => p.id > 151 && p.id <= 251).flatMap((p) => p.evo.flat().filter((id) => id <= 151).map((id) => [id, p])));
  const fam = (p) => { const m = PR.dexMax(), q = (m > 251 && FAM3.get(p.id)) || (m > 151 && FAM2.get(p.id)); return q ? { evo: q.evo, more: q.more } : { evo: p.evo, more: p.more }; };
  const img = (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
  const num = (id) => '#' + String(id).padStart(3, '0');
  const tint = (t, pct = 22) => {
    const h = TYPES[t][1], f = pct / 100;
    const c = [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f + 255 * (1 - f)));
    return `rgb(${c.join(',')})`;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, el = document) => el.querySelector(s);

  // ---------- Ikoner ----------
  const I = {
    plus: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 4v6M4 7h6M14 7h6M4 17h6M14 15l6 6M20 15l-6 6"/></svg>',
    gift: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M2 9h20M12 9v12"/><path d="M12 9c-2-5-7-5-6-2 1 2 4 2 6 2zM12 9c2-5 7-5 6-2-1 2-4 2-6 2z"/></svg>',
    sticker: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6z"/><path d="M20 12h-6a2 2 0 0 0-2 2v6"/><circle cx="9" cy="9" r="1.5"/></svg>',
    mail: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    house: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>',
    book: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/></svg>',
    back: '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    next: '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    arrow: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
    heart: (on, size = 26) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${on ? '#E8483B' : 'none'}" stroke="#E8483B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
    cards: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="3" y="5" width="10" height="14" rx="2"/><path d="M16 6.5l3.6 1a2 2 0 0 1 1.4 2.4l-2.4 8.7a2 2 0 0 1-2.4 1.4L14 19.4"/></svg>',
    bars: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 20v-5M12 20V10M19 20V4"/></svg>',
    play: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="6"/><path d="M7 10v4M5 12h4"/><circle cx="15.5" cy="11" r=".8" fill="currentColor"/><circle cx="17.5" cy="13.5" r=".8" fill="currentColor"/></svg>',
    abc: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l3.5-10L10 17M4.2 13.5h4.6"/><path d="M13 7v10h3.2a2.6 2.6 0 0 0 0-5.2H13M13 11.8h2.6a2.4 2.4 0 0 0 0-4.8H13"/></svg>',
    bulb: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    thumb: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v11H3V10z"/><path d="M7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7"/></svg>',
    map: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
    shop: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v10h16V10"/><path d="M2 10l2-6h16l2 6c0 1.7-1.3 3-3 3s-3-1.3-3-3c0 1.7-1.3 3-3 3s-3-1.3-3-3c0 1.7-1.3 3-3 3s-3-1.3-3-3z"/><path d="M10 20v-5h4v5"/></svg>',
    q: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><circle cx="12" cy="17" r=".6"/></svg>',
    search: '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4A5170" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    x: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    speaker: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>',
    stop: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    star: (on) => `<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="${on ? '#FFC93C' : 'none'}" stroke="#D9A41E" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>`
  };

  // ---------- Favoriter ----------
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem(K('fav')) || '[]')); } catch (e) {}
  const saveFavs = () => { PR.saveJSON(K('fav'), [...favs]); };

  // ---------- Sedda Pokémon (samla) ----------
  let seen = new Set();
  try { seen = new Set(JSON.parse(localStorage.getItem(K('seen')) || '[]')); } catch (e) {}
  const saveSeen = () => { PR.saveJSON(K('seen'), [...seen]); };
  // Fångade Pokémon (v107): läses från äventyrets alla länder. Bara läsning, sparar aldrig.
  // En nyckel som saknas eller inte går att läsa ger bara inga markeringar.
  const readCaught = () => {
    const s = new Set();
    for (const k of ['adventure', 'morgon', 'vader']) {
      try { const o = JSON.parse(localStorage.getItem(K(k)) || 'null'); if (o && Array.isArray(o.caught)) o.caught.forEach((id) => { if (Number.isInteger(id)) s.add(id); }); } catch (e) {}
    }
    return s;
  };
  let caught = readCaught();
  const BALL = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M2 12a10 10 0 0 1 20 0z" fill="#E3350D"/><path d="M2 12a10 10 0 0 0 20 0z" fill="#fff"/><circle cx="12" cy="12" r="10" fill="none" stroke="#1D2342" stroke-width="2"/><path d="M2 12h20" stroke="#1D2342" stroke-width="2"/><circle cx="12" cy="12" r="3.4" fill="#fff" stroke="#1D2342" stroke-width="2"/></svg>';
  const MILESTONES = { 10: 'Du har sett 10 Pokémon!', 25: 'Wow, 25 Pokémon!', 50: 'Halvvägs till 100! 50 Pokémon!', 75: '75 Pokémon! Snyggt!', 100: '100 Pokémon! Du är en riktig expert!', 125: '125 Pokémon! Nästan alla!', 151: 'ALLA 151! Du är en Pokémon-mästare!' };

  // ---------- Mynt ----------
  const coinIcon = (s = 24) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#F6C443" stroke="#B8861B" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#B8861B" stroke-width="1.5"/></svg>`;
  let capTold = false;
  const earn = (n, kind = 'mini') => {
    const got = PR.earn(n, kind);
    if (got > 0) {
      const el = document.createElement('div');
      el.className = 'coinpop'; el.innerHTML = `${coinIcon(28)}<span>+${got} mynt</span>`;
      document.body.appendChild(el); setTimeout(() => el.remove(), 1600);
    } else if (kind === 'mini' && !capTold && PR.wallet().dayMini >= PR.DAILY_MINI) {
      capTold = true;
      toast(`Du har fått ${PR.DAILY_MINI} mynt från minispelen idag. Fler mynt finns i äventyret!`);
    }
    return got;
  };

  // ---------- Toast ----------
  let toastTimer;
  const toast = (msg) => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  };

  // ---------- Läs högt ----------
  let voice = null;
  const canSpeak = 'speechSynthesis' in window;
  const pickVoice = () => {
    const vs = speechSynthesis.getVoices().filter((v) => /^sv/i.test(v.lang));
    voice = vs.find((v) => /alva|klara|oskar/i.test(v.name)) || vs[0] || null;
  };
  if (canSpeak) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  let speakToken = 0;
  const stopSpeaking = () => { speakToken++; if (canSpeak) speechSynthesis.cancel(); };
  const speak = (text, { onWord, onEnd, rate = 0.85 } = {}) => {
    if (!canSpeak) { toast('Den här enheten kan inte läsa högt'); onEnd && onEnd(); return; }
    const wasBusy = speechSynthesis.speaking || speechSynthesis.pending;
    stopSpeaking();
    const my = speakToken;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'sv-SE'; if (voice) u.voice = voice; u.rate = rate;
    if (onWord) u.onboundary = (e) => { if (my === speakToken && (!e.name || e.name === 'word')) onWord(e.charIndex); };
    u.onend = u.onerror = () => { if (my === speakToken) onEnd && onEnd(); };
    if (wasBusy) setTimeout(() => { if (my === speakToken) speechSynthesis.speak(u); }, 120);
    else speechSynthesis.speak(u);
  };

  // ---------- Hjälpare för storlekar ----------
  const fmt = (n) => n.toLocaleString('sv-SE', { maximumFractionDigits: 1 });
  const heightText = (cm) => cm < 100 ? `${cm} cm` : `${fmt(cm / 100)} m`;
  // Jämförelserna ska stämma för både en sexåring och en nioåring (ungefär 110–145 cm och 18–40 kg).
  const heightCmp = (cm) =>
    cm <= 25 ? 'Ungefär som en banan' :
    cm <= 45 ? 'Ungefär som en katt' :
    cm <= 80 ? 'Når dig upp till magen' :
    cm <= 105 ? 'Ungefär som ett litet barn' :
    cm <= 145 ? 'Ungefär som ett skolbarn' :
    cm <= 200 ? 'Lika lång som en vuxen' :
    cm <= 450 ? 'Längre än en vuxen' : 'Längre än en giraff';
  const weightCmp = (kg) =>
    kg < 1 ? 'Lättare än ett mjölkpaket' :
    kg < 5 ? 'Ungefär som en katt' :
    kg < 15 ? 'Ungefär som en liten hund' :
    kg < 40 ? 'Ungefär som ett barn' :
    kg < 60 ? 'Som en stor hund' :
    kg < 120 ? 'Ungefär som en vuxen' :
    kg < 300 ? 'Ungefär som en björn' : 'Nästan som en häst';
  const starsFor = (v) => v < 45 ? 1 : v < 65 ? 2 : v < 85 ? 3 : v < 105 ? 4 : 5;

  const badges = (p) => p.types.map((t) =>
    `<span class="badge" style="background:${tint(t, 26)}"><span class="dot" style="background:${TYPES[t][1]}"></span>${TYPES[t][0]}</span>`).join('');

  // ---------- Startsidan ----------
  const home = $('#home');
  const view = $('#view');
  const state = { q: '', type: 'all', favOnly: false };
  let homeScroll = 0;

  const buildHome = () => {
    const chips = [['all', 'Alla', '#1D2342'], ['unseen', 'Inte sett än', '#FFC93C'], ['caught', 'Fångade', '#E3350D'], ['uncaught', 'Inte fångat än', '#9AA0B8'], ...DEX_TYPES.map((t) => [t, TYPES[t][0], TYPES[t][1]])]
      .map(([k, label, c]) => `<button type="button" class="chip${k === 'all' ? ' on' : ''}" data-type="${k}" aria-pressed="${k === 'all'}"><span class="dot" style="background:${c}"></span>${label}</button>`).join('');
    const cards = DEX.map((p) => `
      <a class="card" href="#p-${p.id}" data-id="${p.id}" aria-label="${esc(p.name)}">
        <div class="pic" style="background:${tint(p.types[0])}"><img src="${img(p.id)}" alt="" loading="lazy" decoding="async"></div>
        <span class="fav-mark" ${favs.has(p.id) ? '' : 'hidden'}>${I.heart(true, 20)}</span>
        <span class="seen-mark" ${seen.has(p.id) ? '' : 'hidden'} title="Sett">${I.star(true)}</span>
        <span class="caught-mark" ${caught.has(p.id) ? '' : 'hidden'} title="Fångad">${BALL}</span>
        <div class="name-row"><span class="display">${esc(p.name)}</span><span class="num">${num(p.id)}</span></div>
        <div class="badges">${badges(p)}</div>
      </a>`).join('');
    home.innerHTML = `
      <div class="top">
        <div class="brand"><img src="icon-180.png" alt=""><div><h1>SvanteDex</h1>
          <p class="progress-line"><span id="seenText"></span><span class="pbar" aria-hidden="true"><span id="seenBar"></span></span></p></div></div>
        <div class="actions">
          <button type="button" class="btn who-btn" id="whoBtn" aria-label="Byt spelare, nu ${esc(ME.name)}">${PR.face(ME.look, 40)}<span>${esc(ME.name)}</span></button>
          <a class="btn coin-btn" href="#byn" aria-label="Mynt, gå till byn">${coinIcon(26)}<span id="homeCoins">${PR.wallet().coins}</span></a>
          <a class="btn" href="#hus">${I.house}<span>Mitt hus</span></a>
          <a class="btn" href="#tillsammans" id="tillBtn" hidden>${I.mail}<span>Tillsammans</span><span class="sy-dot" hidden>0</span></a>
          <a class="btn jul-btn" href="#jul" id="julBtn" hidden>${I.gift}<span class="jul-label">Jul</span><span class="sy-dot" hidden>0</span></a>
          <button type="button" class="btn" id="favBtn" aria-pressed="false">${I.heart(false)}<span>Favoriter</span></button>
          <a class="btn yellow big" href="#spel" id="spelBtn">${I.play}Spel<span class="sy-dot" hidden>0</span></a>
        </div>
      </div>
      <label class="search">${I.search}<span class="sr">Sök Pokémon</span>
        <input id="q" type="search" placeholder="Skriv ett namn eller ett nummer…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button type="button" class="clear" id="clear" aria-label="Töm sökningen" hidden>${I.x}</button>
      </label>
      <div class="chips" role="group" aria-label="Välj typ">${chips}</div>
      <div class="grid" id="grid">${cards}</div>
      <p class="empty" id="empty" hidden>Hittade ingen Pokémon. Prova ett annat namn!</p>
      <section class="panel offline" id="offline">
        <div><h2>Utan internet</h2><p class="hint" id="offText">Spara alla bilder så att SvanteDex fungerar i bilen och på resan.</p></div>
        <button type="button" class="btn" id="offBtn">Spara alla bilder</button>
      </section>`;
    updateSeen();
    setupOffline();

    home.querySelectorAll('.pic img').forEach((im) => im.addEventListener('error', () => im.parentElement.classList.add('broken')));
    const q = $('#q', home);
    q.addEventListener('input', () => { state.q = q.value; $('#clear', home).hidden = !q.value; filter(); });
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') q.blur(); });
    $('#clear', home).addEventListener('click', () => { q.value = ''; state.q = ''; $('#clear', home).hidden = true; filter(); q.focus(); });
    home.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => {
      state.type = c.dataset.type;
      home.querySelectorAll('.chip').forEach((x) => { const on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      filter();
    }));
    $('#whoBtn', home).addEventListener('click', () => PR.chooseAgain());
    $('#favBtn', home).addEventListener('click', () => {
      state.favOnly = !state.favOnly;
      const b = $('#favBtn', home);
      b.classList.toggle('on', state.favOnly); b.setAttribute('aria-pressed', state.favOnly);
      b.innerHTML = `${I.heart(true)}<span>${state.favOnly ? 'Visa alla' : 'Favoriter'}</span>`;
      if (!state.favOnly) b.innerHTML = `${I.heart(false)}<span>Favoriter</span>`;
      filter();
    });
  };

  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9♀♂]/g, '');
  const filter = () => {
    const q = norm(state.q.trim());
    const n = parseInt(state.q.replace(/\D/g, ''), 10);
    let shown = 0;
    home.querySelectorAll('.card').forEach((card) => {
      const p = BY_ID.get(+card.dataset.id);
      let ok = true;
      if (q) ok = norm(p.name).includes(q) || (!isNaN(n) && String(p.id).startsWith(String(n)));
      if (ok && state.type === 'unseen') ok = !seen.has(p.id);
      else if (ok && state.type === 'caught') ok = caught.has(p.id);
      else if (ok && state.type === 'uncaught') ok = !caught.has(p.id);
      else if (ok && state.type !== 'all') ok = p.types.includes(state.type);
      if (ok && state.favOnly) ok = favs.has(p.id);
      card.hidden = !ok; if (ok) shown++;
    });
    const empty = $('#empty', home);
    empty.hidden = shown > 0;
    empty.textContent = state.favOnly && favs.size === 0
      ? 'Du har inga favoriter än. Tryck på hjärtat hos en Pokémon!'
      : state.type === 'unseen' && !state.q.trim() && !state.favOnly ? 'Du har sett alla! Grymt jobbat!'
      : state.type === 'caught' && !state.q.trim() && !state.favOnly ? 'Du har inte fångat någon här än. Fånga Pokémon i Äventyret!'
      : state.type === 'uncaught' && !state.q.trim() && !state.favOnly ? 'Du har fångat alla! Fantastiskt!'
      : state.q.trim() ? 'Hittade ingen Pokémon. Prova ett annat namn!'
      : 'Ingen Pokémon passar här. Prova en annan typ!';
  };

  const refreshFavMarks = () => home.querySelectorAll('.card').forEach((c) => { $('.fav-mark', c).hidden = !favs.has(+c.dataset.id); });

  function updateSeen() {
    const n = [...seen].filter((x) => x <= DEXMAX).length;
    const c = [...caught].filter((x) => x <= DEXMAX).length;
    $('#seenText', home).textContent = (n === 0 ? `${DEXN} Pokémon att upptäcka` : n >= DEXN ? `Du har sett alla ${DEXN}!` : `Du har sett ${n} av ${DEXN}`)
      + (c ? ` · fångat ${c}` : '');
    $('#seenBar', home).style.width = (Math.min(n, DEXN) / DEXN * 100) + '%';
  }
  const markSeen = (id) => {
    if (seen.has(id)) return;
    seen.add(id); saveSeen(); updateSeen();
    const card = home.querySelector(`.card[data-id="${id}"]`);
    if (card) $('.seen-mark', card).hidden = false;
    if (MILESTONES[seen.size]) setTimeout(() => toast(MILESTONES[seen.size]), 400);
  };

  // ---------- Utan internet ----------
  function setupOffline() {
    const btn = $('#offBtn', home), txt = $('#offText', home), box = $('#offline', home);
    if (!('serviceWorker' in navigator) || !('caches' in window)) { box.hidden = true; return; }
    const countSaved = async () => {
      try {
        const c = await caches.open('svantedex-img-v1');
        const keys = await c.keys();
        return new Set(keys.map((k) => +((k.url.match(/official-artwork\/(\d+)\.png$/) || [])[1])).filter((x) => x >= 1 && x <= DEXMAX));
      } catch (e) { return new Set(); }
    };
    const show = (have) => {
      if (have.size >= DEXN) { txt.textContent = `Alla ${DEXN} bilder är sparade. SvanteDex fungerar utan internet!`; btn.hidden = true; }
      else if (have.size > 0) txt.textContent = `${have.size} av ${DEXN} bilder är sparade. Spara resten så fungerar allt utan internet.`;
    };
    countSaved().then(show);
    btn.addEventListener('click', async () => {
      if (!navigator.onLine) { toast('Du behöver internet för att spara bilderna'); return; }
      btn.disabled = true;
      await navigator.serviceWorker.ready;
      const have = await countSaved();
      const todo = DEX.map((p) => p.id).filter((id) => !have.has(id));
      let done = have.size, failed = 0;
      const worker = async () => {
        while (todo.length) {
          const id = todo.shift();
          try { const r = await fetch(img(id), { mode: 'cors' }); if (!r.ok) failed++; } catch (e) { failed++; }
          done++;
          btn.textContent = `Sparar… ${Math.min(done, DEXN)} av ${DEXN}`;
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
      // Bokstäverna på Unown-väggen i Morgonlandet (sparas av sw.js)
      if (DEXMAX > 151) await Promise.all([...'abcdefghijklmnopqrstuvwxyz'].map((c) => fetch(`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/201${c === 'a' ? '' : '-' + c}.png`, { mode: 'cors' }).catch(() => {})));
      const now = await countSaved();
      btn.disabled = false; btn.textContent = 'Spara alla bilder';
      show(now);
      if (now.size < DEXN) toast(failed ? 'Några bilder gick inte att spara. Försök igen.' : 'Nästan klart, tryck igen.');
      else toast('Klart! Alla bilder är sparade.');
    });
  }

  // ---------- Pokémon-sidan ----------
  const wordsHtml = (text) => {
    let out = '', i = 0;
    for (const part of text.split(/(\s+)/)) {
      if (/^\s+$/.test(part) || !part) out += part;
      else out += `<button type="button" class="w" data-i="${i}" data-word="${esc(part.replace(/[.,!?:;]/g, ''))}">${esc(part)}</button>`;
      i += part.length;
    }
    return out;
  };

  const renderDetail = (id) => {
    const p = BY_ID.get(id);
    const prev = id <= 1 ? DEXMAX : id - 1, next = id >= DEXMAX ? 1 : id + 1;
    const stats = [
      ['Snabbhet', p.spe],
      ['Styrka', Math.max(p.atk, p.spa)],
      ['Tålighet', Math.round((p.hp + p.df + p.spd) / 3)]
    ];
    const F = fam(p);
    const evo = F.evo.length ? `
      <section class="panel evo-panel"><h2>Så utvecklas den</h2><div class="evo">
        ${F.evo.map((stage) => `<div class="stage">${stage.map((m) => {
          const e = BY_ID.get(m);
          return `<a href="#p-${m}" class="${m === id ? 'evo-me' : ''}" ${m === id ? 'aria-current="page"' : ''}><img src="${img(m)}" alt="" loading="lazy" style="background:${tint(e.types[0])}">${esc(e.name)}</a>`;
        }).join('')}</div>`).join(`<span class="arrow">${I.arrow}</span>`)}
      </div>${F.more ? '<p class="hint" style="margin-top:8px">Fler i familjen finns i senare Pokémon-spel.</p>' : ''}</section>` : `
      <section class="panel evo-panel"><h2>Så utvecklas den</h2><p class="hint" style="font-size:18px">${F.more ? `${esc(p.name)} har familj i senare Pokémon-spel. De finns inte i SvanteDex än.` : `${esc(p.name)} utvecklas inte. Den är alltid sig lik!`}</p></section>`;

    view.innerHTML = `
      <div class="bar">
        <a class="btn" href="${backTo}">${I.back}${backTo === '#' ? 'Tillbaka' : 'Tillbaka till spelet'}</a>
        <button type="button" class="btn round" id="fav" aria-pressed="${favs.has(id)}" aria-label="Favorit">${I.heart(favs.has(id), 30)}</button>
      </div>
      <div class="detail">
        <div class="pics">
          <div class="hero" id="hero" style="background:${tint(p.types[0], 34)}">
            <img src="${img(id)}" alt="Bild på ${esc(p.name)}">
            <a class="btn round nav prev" href="#p-${prev}" aria-label="Förra: ${esc(BY_ID.get(prev).name)}">${I.back}</a>
            <a class="btn round nav next" href="#p-${next}" aria-label="Nästa: ${esc(BY_ID.get(next).name)}">${I.next}</a>
          </div>
          ${evo}
        </div>
        <div class="col info">
          <div>
            <div class="title"><h1><button type="button" id="sayName" aria-label="Säg namnet ${esc(p.name)}">${esc(p.name)}</button></h1><span class="num">${num(id)}</span></div>
            <div class="badges big" style="margin-top:12px">${badges(p)}${p.leg ? '<span class="badge rare">Väldigt ovanlig</span>' : ''}</div>
          </div>
          <section class="panel reading">
            <div><button type="button" class="btn yellow" id="read">${I.speaker}<span>Läs högt</span></button></div>
            <p class="read-text" id="text">${wordsHtml(p.text)}</p>
            <p class="hint">Tryck på ett ord för att höra det.</p>
          </section>
          <div class="facts">
            <section class="panel fact"><div class="label">Lång</div><div class="big">${heightText(p.h)}</div><div class="cmp">${heightCmp(p.h)}</div></section>
            <section class="panel fact"><div class="label">Tung</div><div class="big">${fmt(p.w)} kg</div><div class="cmp">${weightCmp(p.w)}</div></section>
          </div>
          <section class="panel stats" aria-label="Styrkor">
            ${stats.map(([l, v]) => { const s = starsFor(v); return `<div class="stat"><span class="label">${l}</span><span class="stars" role="img" aria-label="${s} av 5 stjärnor">${[1, 2, 3, 4, 5].map((i) => I.star(i <= s)).join('')}</span></div>`; }).join('')}
          </section>
          ${window.Aventyr && window.Aventyr.whereIs ? (() => { const wh = window.Aventyr.whereIs(id); return `<section class="panel where-panel"><h2>Var finns den?</h2>${wh.length ? `<ul class="where-list">${wh.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="hint">Den här Pokémon finns inte i äventyret än.</p>'}</section>`; })() : ''}
        </div>
      </div>`;

    const heroImg = $('#hero img', view);
    heroImg.addEventListener('error', () => $('#hero', view).classList.add('broken'));
    [prev, next].forEach((n) => { const im = new Image(); im.src = img(n); });

    $('#fav', view).addEventListener('click', () => {
      favs.has(id) ? favs.delete(id) : favs.add(id);
      saveFavs(); refreshFavMarks();
      const on = favs.has(id);
      $('#fav', view).innerHTML = I.heart(on, 30); $('#fav', view).setAttribute('aria-pressed', on);
      toast(on ? `${p.name} är nu en favorit!` : `${p.name} är inte favorit längre`);
    });
    $('#sayName', view).addEventListener('click', () => speak(p.name));

    const words = [...view.querySelectorAll('.w')];
    const clearHl = () => words.forEach((w) => w.classList.remove('hl'));
    const readBtn = $('#read', view);
    let reading = false;
    const setReading = (on) => {
      reading = on;
      readBtn.innerHTML = on ? `${I.stop}<span>Stopp</span>` : `${I.speaker}<span>Läs högt</span>`;
      if (!on) clearHl();
    };
    readBtn.addEventListener('click', () => {
      if (reading) { stopSpeaking(); setReading(false); return; }
      setReading(true);
      speak(p.text, {
        onWord: (ci) => {
          clearHl();
          let cur = words[0];
          for (const w of words) if (+w.dataset.i <= ci) cur = w;
          cur && cur.classList.add('hl');
        },
        onEnd: () => setReading(false)
      });
    });
    words.forEach((w) => w.addEventListener('click', () => {
      setReading(false); clearHl(); w.classList.add('hl');
      speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') });
    }));

    // Svep åt sidan på bilden
    const hero = $('#hero', view);
    let sx = null, sy = null;
    hero.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) location.hash = 'p-' + (dx < 0 ? next : prev);
    });
    detailKeys = { prev, next };
    markSeen(id);
  };
  let detailKeys = null;
  addEventListener('keydown', (e) => {
    if (!detailKeys || view.hidden || e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowLeft') location.hash = 'p-' + detailKeys.prev;
    if (e.key === 'ArrowRight') location.hash = 'p-' + detailKeys.next;
  });

  // ---------- Gissa vem? ----------
  const quiz = { right: 0, streak: 0, current: null, nextId: null };
  const randId = (not = []) => { let id; do { id = 1 + Math.floor(Math.random() * DEXMAX); } while (not.includes(id)); return id; };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const preload = (id) => { const im = new Image(); im.src = img(id); };

  const randFrom = (pool, not = []) => {
    const left = pool.filter((x) => !not.includes(x));
    return left.length ? left[Math.floor(Math.random() * left.length)] : randId(not);
  };
  const POOLS = {
    alla: ['Alla', () => DEX.map((p) => p.id)],
    sett: ['Dem jag har sett', () => [...seen]],
    fav: ['Mina favoriter', () => [...favs]]
  };
  quiz.pool = 'alla';
  const renderQuiz = () => {
    if (POOLS[quiz.pool][1]().length < 3) quiz.pool = 'alla';
    const pool = POOLS[quiz.pool][1]();
    const id = quiz.nextId && pool.includes(quiz.nextId) ? quiz.nextId : randFrom(pool);
    quiz.current = id;
    quiz.nextId = randFrom(pool, [id]); preload(quiz.nextId);
    const p = BY_ID.get(id);
    const others = [];
    const nOthers = [1, 2, 2, 3, 3][PR.step('read')];
    while (others.length < nOthers) others.push(pool.length > nOthers ? randFrom(pool, [id, ...others]) : randId([id, ...others]));
    const opts = shuffle([id, ...others]);
    let solved = false, recd = false;

    view.innerHTML = `
      <div class="bar">
        <a class="btn" href="#spel">${I.back}Tillbaka</a>
        <div class="score" aria-live="polite">${I.star(true)}<span id="score">Rätt: ${quiz.right}</span></div>
      </div>
      <div class="quiz">
        <div class="chips pool" role="group" aria-label="Vilka Pokémon">
          ${Object.entries(POOLS).map(([k, [label, f]]) => {
            const n = f().length, ok = n >= 3;
            return `<button type="button" class="chip${k === quiz.pool ? ' on' : ''}" data-pool="${k}" aria-pressed="${k === quiz.pool}" ${ok ? '' : 'disabled'}>${label}${k === 'alla' ? '' : ` (${n})`}</button>`;
          }).join('')}
        </div>
        <h1>Vem är det? <button type="button" class="btn round" id="sayQ" aria-label="Läs frågan">${I.speaker}</button></h1>
        <div class="quiz-pic" id="qpic"><img src="${img(id)}" alt="En skugga av en Pokémon"></div>
        <div class="feedback" id="fb" aria-live="polite"></div>
        <div class="options">
          ${opts.map((o) => `<div class="opt"><button type="button" class="pick" data-id="${o}">${esc(BY_ID.get(o).name)}</button><button type="button" class="say" data-id="${o}" aria-label="Lyssna på namnet ${esc(BY_ID.get(o).name)}">${I.speaker}</button></div>`).join('')}
        </div>
        <div class="after" id="after" hidden>
          <a class="btn" href="#p-${id}">Läs om ${esc(p.name)}</a>
          <button type="button" class="btn yellow" id="again">Nästa ${I.next}</button>
        </div>
      </div>`;

    $('#sayQ', view).addEventListener('click', () => speak('Vem är det?'));
    view.querySelectorAll('.pool .chip').forEach((c) => c.addEventListener('click', () => {
      if (c.dataset.pool === quiz.pool) return;
      quiz.pool = c.dataset.pool; quiz.nextId = null; stopSpeaking(); renderQuiz();
    }));
    view.querySelectorAll('.say').forEach((b) => b.addEventListener('click', () => speak(BY_ID.get(+b.dataset.id).name)));
    view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => {
      if (solved || b.classList.contains('wrong')) return;
      const choice = +b.dataset.id;
      if (!recd) { recd = true; PR.skillResult('read', choice === id); }
      const fb = $('#fb', view);
      if (choice === id) {
        solved = true;
        b.classList.add('right');
        $('#qpic', view).classList.add('shown');
        quiz.right++; quiz.streak++; earn(1);
        $('#score', view).textContent = `Rätt: ${quiz.right}`;
        fb.className = 'feedback good';
        fb.textContent = quiz.streak >= 3 ? `Rätt! ${quiz.streak} i rad!` : `Rätt! Det är ${p.name}!`;
        speak(`Rätt! Det är ${p.name}!`);
        view.querySelectorAll('.pick').forEach((x) => { if (x !== b) x.disabled = true; });
        $('#after', view).hidden = false;
        $('#again', view).focus({ preventScroll: true });
      } else {
        quiz.streak = 0;
        b.classList.add('wrong');
        fb.className = 'feedback';
        fb.textContent = 'Nej, försök igen!';
        speak(`Nej, det är inte ${BY_ID.get(choice).name}. Försök igen!`);
      }
    }));
    $('#again', view).addEventListener('click', () => { stopSpeaking(); renderQuiz(); scrollTo(0, 0); });
  };


  // ---------- Memory ----------
  const LEVELS = { latt: ['Lätt', 6, 4], mellan: ['Mellan', 8, 4], svar: ['Svår', 10, 5] };
  let best = {};
  try { best = JSON.parse(localStorage.getItem(K('memory')) || '{}') || {}; } catch (e) {}
  const backSvg = '<svg aria-hidden="true" width="44%" viewBox="0 0 24 24" fill="#FFC93C" stroke="#FFC93C" stroke-width="1.5" stroke-linejoin="round"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';

  const renderMemoryStart = () => {
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Tillbaka</a></div>
      <div class="quiz">
        <h1>Memory <button type="button" class="btn round" id="sayM" aria-label="Läs instruktionen">${I.speaker}</button></h1>
        <p class="lead">Vänd två kort. Hitta två likadana Pokémon!</p>
        <div class="levels">
          ${Object.entries(LEVELS).map(([k, [label, pairs]]) => `
            <button type="button" class="level" data-level="${k}">
              <span class="display">${label}</span>
              <span>${pairs * 2} kort</span>
              ${best[k] ? `<span class="best">${I.star(true)} Bäst: ${best[k]} drag</span>` : ''}
            </button>`).join('')}
        </div>
      </div>`;
    $('#sayM', view).addEventListener('click', () => speak('Vänd två kort. Hitta två likadana Pokémon!'));
    view.querySelectorAll('.level').forEach((b) => b.addEventListener('click', () => { stopSpeaking(); renderMemory(b.dataset.level); }));
  };

  const renderMemory = (level) => {
    const [label, pairs, cols] = LEVELS[level];
    const ids = [];
    while (ids.length < pairs) ids.push(randId(ids));
    ids.forEach(preload);
    const deck = shuffle([...ids, ...ids]);
    const rows = Math.ceil(deck.length / cols);
    let open = [], matched = 0, moves = 0, busy = false;

    view.innerHTML = `
      <div class="bar">
        <button type="button" class="btn" data-levels="memory">${I.back}Nivåer</button>
        <div class="score" aria-live="polite"><span id="moves">Drag: 0</span></div>
      </div>
      <div class="mem-grid" style="--cols:${cols};--rows:${rows}">
        ${deck.map((id, i) => `
          <button type="button" class="mcard" data-i="${i}" data-id="${id}" aria-label="Kort ${i + 1}">
            <span class="inner">
              <span class="back">${backSvg}</span>
              <span class="front" style="background:${tint(BY_ID.get(id).types[0], 30)}"><img src="${img(id)}" alt=""><span class="mname">${esc(BY_ID.get(id).name)}</span></span>
            </span>
          </button>`).join('')}
      </div>
      <div class="quiz" id="won" hidden>
        <div class="feedback good" id="wonText"></div>
        <div class="after">
          <button type="button" class="btn" data-levels="memory">Byt nivå</button>
          <button type="button" class="btn yellow" id="replay">Spela igen ${I.next}</button>
        </div>
      </div>`;

    const cards = [...view.querySelectorAll('.mcard')];
    const label2 = (c, name) => c.setAttribute('aria-label', name ? `${name}${c.classList.contains('done') ? ', hittad' : ''}` : `Kort ${+c.dataset.i + 1}`);
    cards.forEach((c) => c.addEventListener('click', () => {
      const name = BY_ID.get(+c.dataset.id).name;
      if (c.classList.contains('done')) { speak(name); return; }
      if (busy || c.classList.contains('open')) return;
      c.classList.add('open'); label2(c, name);
      open.push(c);
      if (open.length < 2) return;
      moves++;
      $('#moves', view).textContent = `Drag: ${moves}`;
      const [a, b] = open; open = [];
      if (a.dataset.id === b.dataset.id) {
        a.classList.add('done'); b.classList.add('done'); label2(a, name); label2(b, name);
        matched++;
        if (matched === pairs) {
          earn({ latt: 3, mellan: 5, svar: 8 }[level]);
          const record = !best[level] || moves < best[level];
          if (record) { best[level] = moves; PR.saveJSON(K('memory'), best); }
          const msg = `Du hittade alla! ${moves} drag.` + (record ? ' Nytt rekord!' : '');
          $('#wonText', view).textContent = msg;
          $('#won', view).hidden = false;
          speak(`Bra jobbat! Du hittade alla på ${moves} drag!` + (record ? ' Nytt rekord!' : ''));
          setTimeout(() => $('#won', view).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }), 400);
        } else speak(`${name}!`);
      } else {
        busy = true;
        setTimeout(() => { a.classList.remove('open'); b.classList.remove('open'); label2(a); label2(b); busy = false; }, 1100);
      }
    }));
    $('#replay', view).addEventListener('click', () => { stopSpeaking(); renderMemory(level); scrollTo(0, 0); });
  };


  // ---------- Vem är störst? ----------
  const size = { right: 0, streak: 0 };
  const pickDuel = (q) => {
    const key = q === 'h' ? 'h' : 'w';
    for (;;) {
      const a = BY_ID.get(randId()), b = BY_ID.get(randId([a.id]));
      const hi = Math.max(a[key], b[key]), lo = Math.min(a[key], b[key]);
      if (hi / lo >= 1.4) return [a, b];
    }
  };
  const renderSize = () => {
    const q = Math.random() < 0.5 ? 'h' : 'w';
    const key = q;
    const word = q === 'h' ? 'längst' : 'tyngst';
    const question = q === 'h' ? 'Vem är längst?' : 'Vem är tyngst?';
    const pair = pickDuel(q);
    const winner = pair[0][key] > pair[1][key] ? pair[0] : pair[1];
    const max = Math.max(pair[0][key], pair[1][key]);
    let answered = false;

    view.innerHTML = `
      <div class="bar">
        <a class="btn" href="#spel">${I.back}Tillbaka</a>
        <div class="score" aria-live="polite">${I.star(true)}<span id="score">Rätt: ${size.right}</span></div>
      </div>
      <div class="quiz">
        <h1>${question} <button type="button" class="btn round" id="sayQ" aria-label="Läs frågan">${I.speaker}</button></h1>
        <div class="duel">
          ${pair.map((p, i) => `
            ${i === 1 ? '<div class="or">eller</div>' : ''}
            <button type="button" class="duel-card" data-id="${p.id}" style="--tint:${tint(p.types[0], 30)}">
              <span class="duel-pic"><img src="${img(p.id)}" alt=""></span>
              <span class="display duel-name">${esc(p.name)}</span>
              <span class="duel-result" hidden>
                <span class="duel-value">${q === 'h' ? heightText(p.h) : fmt(p.w) + ' kg'}</span>
                <span class="wbar"><span style="width:${Math.max(4, Math.round(p[key] / max * 100))}%"></span></span>
                <span class="cmp">${q === 'h' ? heightCmp(p.h) : weightCmp(p.w)}</span>
              </span>
            </button>`).join('')}
        </div>
        <div class="feedback" id="fb" aria-live="polite"></div>
        <div class="after" id="after" hidden>
          <button type="button" class="btn yellow" id="again">Nästa ${I.next}</button>
        </div>
      </div>`;

    $('#sayQ', view).addEventListener('click', () => speak(question));
    view.querySelectorAll('.duel-card').forEach((c) => c.addEventListener('click', () => {
      const p = BY_ID.get(+c.dataset.id);
      if (answered) { speak(p.name); return; }
      answered = true;
      const ok = p.id === winner.id;
      view.querySelectorAll('.duel-card').forEach((d) => {
        const dp = BY_ID.get(+d.dataset.id);
        d.classList.add(dp.id === winner.id ? 'win' : 'lose');
        $('.duel-result', d).hidden = false;
        if (q === 'h') $('.duel-pic img', d).style.height = Math.max(14, Math.round(dp.h / max * 100)) + '%';
      });
      c.classList.add('picked');
      const fb = $('#fb', view);
      if (ok) {
        size.right++; size.streak++; earn(1);
        $('#score', view).textContent = `Rätt: ${size.right}`;
        fb.className = 'feedback good';
        fb.textContent = size.streak >= 3 ? `Rätt! ${size.streak} i rad!` : `Rätt! ${winner.name} är ${word}!`;
        speak(`Rätt! ${winner.name} är ${word}!`);
      } else {
        size.streak = 0;
        fb.className = 'feedback';
        fb.textContent = `Nästan! ${winner.name} är ${word}.`;
        speak(`Nästan! ${winner.name} är ${word}.`);
      }
      $('#after', view).hidden = false;
    }));
    $('#again', view).addEventListener('click', () => { stopSpeaking(); renderSize(); scrollTo(0, 0); });
  };


  // ---------- Sant eller falskt? ----------
  // [id, påstående, sant?, förklaring]
  const TF_FACTS = [
    [25, 'Pikachu har röda kinder.', true, 'Ja! Pikachu samlar el i sina röda kinder.'],
    [143, 'Snorlax sover mycket.', true, 'Ja! Snorlax äter och sover jättemycket.'],
    [129, 'Magikarp är jättestark.', false, 'Nej! Magikarp kan bara plaska.'],
    [4, 'Charmander har en eld på svansen.', true, 'Ja! Elden på svansen visar hur den mår.'],
    [7, 'Squirtle har vingar.', false, 'Nej! Squirtle har ett skal på ryggen.'],
    [1, 'Bulbasaur har ett frö på ryggen.', true, 'Ja! Fröet växer när den får sol.'],
    [39, 'Jigglypuff sjunger så att man somnar.', true, 'Ja! Alla som lyssnar blir sömniga.'],
    [41, 'Zubat har stora ögon.', false, 'Nej! Zubat har inga ögon alls.'],
    [54, 'Psyduck har ofta ont i huvudet.', true, 'Ja! Stackars Psyduck.'],
    [68, 'Machamp har fyra armar.', true, 'Ja! Fyra starka armar.'],
    [85, 'Dodrio har två huvuden.', false, 'Nej! Dodrio har tre huvuden.'],
    [84, 'Doduo har två huvuden.', true, 'Ja! Doduo har två huvuden.'],
    [92, 'Gastly är gjord av sten.', false, 'Nej! Gastly är nästan bara gas.'],
    [95, 'Onix är en orm av sten.', true, 'Ja! Onix är lång och gjord av sten.'],
    [132, 'Ditto kan förvandla sig.', true, 'Ja! Ditto kan bli nästan vad som helst.'],
    [52, 'Meowth älskar mynt.', true, 'Ja! Meowth letar efter mynt på natten.'],
    [131, 'Lapras bär människor över havet.', true, 'Ja! Lapras är snäll och simmar långt.'],
    [130, 'Gyarados var en gång en Magikarp.', true, 'Ja! Magikarp blir Gyarados.'],
    [37, 'Vulpix har sex svansar.', true, 'Ja! Sex vackra svansar.'],
    [38, 'Ninetales har tre svansar.', false, 'Nej! Ninetales har nio svansar.'],
    [50, 'Diglett bor i träden.', false, 'Nej! Diglett bor under jorden.'],
    [151, 'Mew är jättevanlig.', false, 'Nej! Mew är jätteovanlig.'],
    [79, 'Slowpoke är väldigt snabb.', false, 'Nej! Slowpoke är väldigt långsam.'],
    [104, 'Cubone har en hjälm av ben.', true, 'Ja! Cubone bär en hjälm av ben.'],
    [83, "Farfetch'd bär på en purjolök.", true, 'Ja! Den använder löken som ett svärd.'],
    [115, 'Kangaskhan bär sin unge i en ficka.', true, 'Ja! Ungen sitter i fickan på magen.'],
    [102, 'Exeggcute är sex ägg.', true, 'Ja! Sex ägg som hör ihop.'],
    [108, 'Lickitung har en kort tunga.', false, 'Nej! Tungan är jättelång.'],
    [74, 'Geodude ser ut som en sten.', true, 'Ja! En sten med armar.'],
    [86, 'Seel bor i varma hav.', false, 'Nej! Seel bor i kalla hav.'],
    [63, 'Abra sover nästan hela dagen.', true, 'Ja! Abra sover jättemycket.'],
    [72, 'Tentacool är en manet.', true, 'Ja! En manet som flyter i havet.'],
    [77, 'Ponyta har en man av eld.', true, 'Ja! Manen brinner.'],
    [98, 'Krabby har stora klor.', true, 'Ja! Krabby är en krabba.'],
    [12, 'Butterfree är en larv.', false, 'Nej! Butterfree är en fjäril.'],
    [10, 'Caterpie är en fjäril.', false, 'Nej! Caterpie är en larv.'],
    [16, 'Pidgey är en fisk.', false, 'Nej! Pidgey är en fågel.'],
    [118, 'Goldeen är en fisk.', true, 'Ja! En vacker fisk med ett horn.'],
    [94, 'Gengar gömmer sig i skuggor.', true, 'Ja! Gengar älskar skuggor.'],
    [113, 'Chansey är elak.', false, 'Nej! Chansey är snäll och vill hjälpa.'],
    [27, 'Sandshrew bor i öknen.', true, 'Ja! Sandshrew trivs i sanden.'],
    [133, 'Eevee kan bara bli en sak.', false, 'Nej! Eevee kan utvecklas på många sätt.']
  ];
  const TYPE_NOUN = (t) => `en ${TYPES[t][0]}-Pokémon`;
  const makeStatement = () => {
    const kind = Math.random();
    if (kind < 0.45) {
      const [id, text, truth, why] = TF_FACTS[Math.floor(Math.random() * TF_FACTS.length)];
      return { id, text, truth, why };
    }
    const p = BY_ID.get(randId());
    if (kind < 0.65) {
      const truth = Math.random() < 0.5;
      const t = truth ? p.types[Math.floor(Math.random() * p.types.length)]
        : DEX_TYPES.filter((x) => !p.types.includes(x))[Math.floor(Math.random() * (DEX_TYPES.length - p.types.filter((x) => DEX_TYPES.includes(x)).length))];
      return { id: p.id, text: `${p.name} är ${TYPE_NOUN(t)}.`, truth,
        why: truth ? `Ja! ${p.name} är ${TYPE_NOUN(t)}.` : `Nej! ${p.name} är ${p.types.map(TYPE_NOUN).join(' och ')}.` };
    }
    if (kind < 0.8) {
      if (p.h > 155 || p.h < 100) {
        const truth = p.h > 155;
        return { id: p.id, text: `${p.name} är längre än du.`, truth,
          why: `${truth ? 'Ja' : 'Nej'}! ${p.name} är ${heightText(p.h)} lång.` };
      }
      if (p.w > 45 || p.w < 15) {
        const truth = p.w > 45;
        return { id: p.id, text: `${p.name} är tyngre än du.`, truth,
          why: `${truth ? 'Ja' : 'Nej'}! ${p.name} väger ${fmt(p.w)} kg.` };
      }
      return makeStatement();
    }
    // Utveckling
    const evo = fam(p).evo, flat = evo.flat();
    const stage = evo.findIndex((s) => s.includes(p.id));
    const later = stage >= 0 && evo[stage + 1] ? evo[stage + 1] : [];
    if (!later.length) return makeStatement();
    const truth = Math.random() < 0.5;
    const target = truth ? later[Math.floor(Math.random() * later.length)] : randId(flat);
    const tn = BY_ID.get(target).name;
    return { id: p.id, text: `${p.name} kan bli ${tn}.`, truth,
      why: truth ? `Ja! ${p.name} utvecklas till ${tn}.` : `Nej! ${p.name} blir ${later.map((x) => BY_ID.get(x).name).join(' eller ')}.` };
  };
  const tf = { right: 0, streak: 0, last: '' };
  // Steg 0: bara enkla faktameningar. Steg 3–4: ibland två påståenden i samma mening, båda måste stämma.
  const makeAdaptive = () => {
    const step = PR.step('read');
    if (step === 0) { const [id, text, truth, why] = TF_FACTS[Math.floor(Math.random() * TF_FACTS.length)]; return { id, text, truth, why }; }
    const a = makeStatement();
    if (step >= 3 && Math.random() < (step === 4 ? 0.6 : 0.35)) {
      let b2; do { b2 = makeStatement(); } while (b2.text === a.text);
      return { id: a.id, text: `${a.text.replace(/\.$/, '')}, och ${b2.text}`, truth: a.truth && b2.truth,
        why: !a.truth ? a.why : !b2.truth ? b2.why : `Ja! Båda delarna stämmer.` };
    }
    return a;
  };
  const renderTF = () => {
    let s;
    do { s = makeAdaptive(); } while (s.text === tf.last);
    tf.last = s.text;
    const p = BY_ID.get(s.id);
    let answered = false;

    view.innerHTML = `
      <div class="bar">
        <a class="btn" href="#spel">${I.back}Tillbaka</a>
        <div class="score" aria-live="polite">${I.star(true)}<span id="score">Rätt: ${tf.right}</span></div>
      </div>
      <div class="quiz">
        <h1>Sant eller falskt?</h1>
        <div class="tf-card">
          <div class="tf-pic" style="background:${tint(p.types[0], 30)}"><img src="${img(p.id)}" alt="Bild på ${esc(p.name)}"></div>
          <div class="tf-text">
            <p class="read-text" id="stmt">${wordsHtml(s.text)}</p>
            <button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button>
          </div>
        </div>
        <div class="tf-buttons">
          <button type="button" class="tf-btn yes" data-a="1">${I.thumb}<span>Sant</span></button>
          <button type="button" class="tf-btn no" data-a="0"><span class="flip">${I.thumb}</span><span>Falskt</span></button>
        </div>
        <div class="feedback" id="fb" aria-live="polite"></div>
        <div class="after" id="after" hidden>
          <a class="btn" href="#p-${p.id}">Läs om ${esc(p.name)}</a>
          <button type="button" class="btn yellow" id="again">Nästa ${I.next}</button>
        </div>
      </div>`;

    const words = [...view.querySelectorAll('.w')];
    const clearHl = () => words.forEach((w) => w.classList.remove('hl'));
    $('#read', view).addEventListener('click', () => speak(s.text, {
      onWord: (ci) => { clearHl(); let cur = words[0]; for (const w of words) if (+w.dataset.i <= ci) cur = w; cur && cur.classList.add('hl'); },
      onEnd: clearHl
    }));
    words.forEach((w) => w.addEventListener('click', () => { clearHl(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
    view.querySelectorAll('.tf-btn').forEach((b) => b.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const ok = (b.dataset.a === '1') === s.truth;
      PR.skillResult('read', ok);
      view.querySelectorAll('.tf-btn').forEach((x) => { x.disabled = x !== b; });
      b.classList.add(ok ? 'right' : 'wrong-ans');
      const fb = $('#fb', view);
      if (ok) {
        tf.right++; tf.streak++; earn(1);
        $('#score', view).textContent = `Rätt: ${tf.right}`;
        fb.className = 'feedback good';
        fb.textContent = (tf.streak >= 3 ? `${tf.streak} rätt i rad! ` : '') + s.why;
        speak('Rätt! ' + s.why);
      } else {
        tf.streak = 0;
        fb.className = 'feedback';
        fb.textContent = s.why;
        speak('Inte riktigt. ' + s.why);
      }
      $('#after', view).hidden = false;
    }));
    $('#again', view).addEventListener('click', () => { stopSpeaking(); renderTF(); scrollTo(0, 0); });
  };

  // ---------- Spelmeny ----------
  const GAMES = [
    ['aventyr', `${ME ? PR.genitive(ME.name) : 'Ditt'} äventyr`, 'Fånga Pokémon och kämpa!', 'map'],
    ['byn', 'Byn', 'Köp, färga och rita dina egna kläder.', 'shop'],
    ['hus', 'Mitt hus', 'Inred och ta hand om Pokémon.', 'house'],
    ['berattelser', 'Sagor', 'Läs sagor om Pokémon.', 'book'],
    ['album', 'Klistermärken', 'Samla märken i ditt album.', 'sticker'],
    ['matte', 'Sifferjakten', 'Butik, räkna och race med Pokémon.', 'plus'],
    ['gissa', 'Gissa vem?', 'Vem är skuggan?', 'q'],
    ['memory', 'Memory', 'Hitta två likadana.', 'cards'],
    ['storst', 'Vem är störst?', 'Längst eller tyngst?', 'bars'],
    ['sant', 'Sant eller falskt?', 'Läs och svara.', 'thumb'],
    ['bokstav', 'Bokstavsjakt', 'Bygg namnet med bokstäver.', 'abc']
  ];
  const renderGames = () => {
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#">${I.back}Tillbaka</a><div class="adv-foot-btns">${window.Sfx ? `<button type="button" class="btn" id="sfxBtn">${window.Sfx.on() ? 'Ljud: på' : 'Ljud: av'}</button>` : ''}<a class="adv-pill" href="#byn">${coinIcon(26)}<span>${PR.wallet().coins} mynt</span></a></div></div>
      <div class="quiz">
        <h1>Spel <button type="button" class="btn round" id="sayG" aria-label="Läs upp spelen">${I.speaker}</button></h1>
        <div class="games">
          ${GAMES.map(([k, name, desc, icon]) => `
            <a class="game${k === 'aventyr' ? ' featured' : ''}" href="#${k}"><span class="gicon">${I[icon]}</span><span class="display">${esc(name)}</span><span>${k === 'album' && window.Album ? `${window.Album.total()} av ${window.Album.count} märken` : desc}</span>${k === 'album' && window.Album && window.Album.unseen() ? `<span class="sy-dot">${window.Album.unseen()}</span>` : ''}</a>`).join('')}
        </div>
      </div>`;
    $('#sayG', view).addEventListener('click', () => speak(GAMES.map((g) => g[1]).join('. ')));
    if ($('#sfxBtn', view)) $('#sfxBtn', view).addEventListener('click', () => { window.Sfx.set(!window.Sfx.on()); if (window.Sfx.on()) window.Sfx.play('right'); renderGames(); });
  };

  // ---------- Bokstavsjakt ----------
  const SPELL_LEVELS = { latt: ['Lätt', 'Korta namn, med hjälpbokstäver'], mellan: ['Mellan', 'Lite längre namn'], svar: ['Svår', 'Alla namn och extra bokstäver'] };
  const spellNames = DEX.filter((p) => /^[A-Za-z]+$/.test(p.name));
  const spellPool = {
    latt: spellNames.filter((p) => p.name.length <= 5).map((p) => p.id),
    mellan: spellNames.filter((p) => p.name.length >= 5 && p.name.length <= 7).map((p) => p.id),
    svar: spellNames.map((p) => p.id)
  };
  const spell = { right: 0, last: null };
  const renderSpellStart = () => {
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Tillbaka</a></div>
      <div class="quiz">
        <h1>Bokstavsjakt <button type="button" class="btn round" id="sayS" aria-label="Läs instruktionen">${I.speaker}</button></h1>
        <p class="lead">Tryck på bokstäverna i rätt ordning så att namnet blir rätt!</p>
        <div class="levels">
          <button type="button" class="level" data-level="auto"><span class="display">Lagom för dig</span><span>Blir svårare när du blir bättre</span></button>
          ${Object.entries(SPELL_LEVELS).map(([k, [label, desc]]) => `
            <button type="button" class="level" data-level="${k}"><span class="display">${label}</span><span>${desc}</span></button>`).join('')}
        </div>
      </div>`;
    $('#sayS', view).addEventListener('click', () => speak('Tryck på bokstäverna i rätt ordning så att namnet blir rätt!'));
    view.querySelectorAll('.level').forEach((b) => b.addEventListener('click', () => { stopSpeaking(); renderSpell(b.dataset.level); }));
  };
  const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVY';
  const renderSpell = (chosen) => {
    const auto = chosen === 'auto', step = PR.step('read');
    const level = auto ? ['latt', 'latt', 'mellan', 'svar', 'svar'][step] : chosen;
    let miss = 0;
    const id = randFrom(spellPool[level], spell.last ? [spell.last] : []);
    spell.last = id;
    const p = BY_ID.get(id);
    const word = p.name.toUpperCase();
    const tiles = word.split('');
    if (level === 'svar') for (let k = 0; k < (auto && step === 4 ? 3 : 2); k++) tiles.push(LETTERS[Math.floor(Math.random() * LETTERS.length)]);
    shuffle(tiles);
    let pos = 0, done = false;

    view.innerHTML = `
      <div class="bar">
        <button type="button" class="btn" data-levels="bokstav">${I.back}Nivåer</button>
        <div class="score" aria-live="polite">${I.star(true)}<span id="score">Rätt: ${spell.right}</span></div>
      </div>
      <div class="quiz spell">
        <div class="spell-pic" style="background:${tint(p.types[0], 30)}"><img src="${img(id)}" alt="Bild på en Pokémon"></div>
        <div class="slots" aria-label="Namnet">
          ${word.split('').map((ch, k) => `<span class="slot" data-k="${k}">${level === 'latt' ? `<span class="ghost">${ch}</span>` : ''}</span>`).join('')}
        </div>
        <div class="feedback" id="fb" aria-live="polite"></div>
        <div class="tiles">
          ${tiles.map((ch, k) => `<button type="button" class="tile" data-ch="${ch}" data-k="${k}">${ch}</button>`).join('')}
        </div>
        <div class="after" id="tools">
          <button type="button" class="btn" id="sayName">${I.speaker}Hör namnet</button>
          <button type="button" class="btn" id="tip">${I.bulb}Tips</button>
        </div>
        <div class="after" id="after" hidden>
          <a class="btn" href="#p-${id}">Läs om ${esc(p.name)}</a>
          <button type="button" class="btn yellow" id="again">Nästa ${I.next}</button>
        </div>
      </div>`;

    const slots = [...view.querySelectorAll('.slot')];
    const fb = $('#fb', view);
    $('#sayName', view).addEventListener('click', () => speak(p.name));
    $('#tip', view).addEventListener('click', () => {
      if (done) return;
      const t = [...view.querySelectorAll('.tile:not(:disabled)')].find((x) => x.dataset.ch === word[pos]);
      if (t) { t.classList.remove('tipflash'); void t.offsetWidth; t.classList.add('tipflash'); setTimeout(() => t.classList.remove('tipflash'), 1600); }
      speak(word[pos].toLowerCase(), { rate: 0.8 });
    });
    view.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => {
      if (done || t.disabled) return;
      if (t.dataset.ch === word[pos]) {
        t.disabled = true;
        slots[pos].innerHTML = `<span>${t.dataset.ch}</span>`;
        slots[pos].classList.add('filled');
        pos++;
        if (pos === word.length) {
          done = true;
          spell.right++; earn(2);
          PR.skillResult('read', miss <= 1);
          $('#score', view).textContent = `Rätt: ${spell.right}`;
          fb.className = 'feedback good';
          fb.textContent = `Rätt! Det är ${p.name}!`;
          speak(`Bra! ${p.name}!`);
          view.querySelectorAll('.tile').forEach((x) => { x.disabled = true; });
          $('#tools', view).hidden = true;
          $('#after', view).hidden = false;
        } else {
          speak(t.dataset.ch.toLowerCase(), { rate: 0.9 });
        }
      } else {
        miss++;
        t.classList.remove('nope'); void t.offsetWidth; t.classList.add('nope');
        setTimeout(() => t.classList.remove('nope'), 600);
        fb.className = 'feedback';
        fb.textContent = 'Prova en annan bokstav!';
      }
    }));
    $('#again', view).addEventListener('click', () => { stopSpeaking(); renderSpell(chosen); scrollTo(0, 0); });
  };

  view.addEventListener('click', (e) => {
    const b = e.target.closest('[data-levels]');
    if (!b) return;
    stopSpeaking();
    (b.dataset.levels === 'memory' ? renderMemoryStart : renderSpellStart)();
    scrollTo(0, 0);
  });

  // Hjälpfunktioner som äventyret (aventyr.js) använder
  window.SD = { ME, LEVEL, PR, earn, coinIcon, POKEMON, DEX, DEXMAX, BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, wordsHtml, shuffle, randId, preload, markSeen, view, toast, heightText, heightCmp, fmt, $ };

  // ---------- Navigering ----------
  let onHome = true;
  let backTo = '#';
  let lastRoute = '';
  const show = (fn, title) => {
    if (onHome) homeScroll = scrollY;
    onHome = false; home.hidden = true; view.hidden = false;
    fn(); scrollTo(0, 0);
    document.title = title ? `${title} – SvanteDex` : 'SvanteDex';
  };
  const route = () => {
    if (refreshDex()) return;
    stopSpeaking();
    detailKeys = null;
    const h = location.hash.replace('#', '');
    const m = h.match(/^p-(\d{1,3})$/);
    if (m && BY_ID.has(+m[1]) && +m[1] <= DEXMAX) {
      if (['gissa', 'bokstav', 'sant', 'aventyr'].includes(lastRoute)) backTo = '#' + lastRoute;
      else if (!lastRoute.startsWith('p-')) backTo = '#';
      show(() => renderDetail(+m[1]), BY_ID.get(+m[1]).name);
    } else if (h === 'spel') show(renderGames, 'Spel');
    else if (h === 'storst') show(renderSize, 'Vem är störst?');
    else if (h === 'memory') show(renderMemoryStart, 'Memory');
    else if (h === 'bokstav') show(renderSpellStart, 'Bokstavsjakt');
    else if (h === 'sant') show(renderTF, 'Sant eller falskt?');
    else if (h === 'byn') show(() => window.Byn && window.Byn.render(lastRoute === 'aventyr' ? '#aventyr' : lastRoute === 'hus' ? '#hus' : lastRoute === '' ? '#' : '#spel'), 'Byn');
    else if (h === 'aventyr') show(() => window.Aventyr && window.Aventyr.render(), 'Äventyret');
    else if (h === 'gissa') show(renderQuiz, 'Gissa vem?');
    else if (h === 'matte') show(() => window.Matte && window.Matte.render(), 'Sifferjakten');
    else if (h === 'hus') show(() => window.Hus && window.Hus.render(), 'Mitt hus');
    else if (h === 'tillsammans') show(() => window.Syskon && window.Syskon.render(), 'Tillsammans');
    else if (h === 'tradgard') show(() => window.Tradgard && window.Tradgard.render(lastRoute), 'Lillemors trädgård');
    else if (h === 'album') show(() => window.Album && window.Album.render(), 'Klistermärken');
    else if (h === 'jul') show(() => window.Jul && window.Jul.render(), 'Julafton');
    else if (h === 'berattelser') show(() => window.Berattelser && window.Berattelser.render(), 'Sagor');
    else {
      view.hidden = true; view.innerHTML = ''; home.hidden = false;
      // Fångade kan ha ändrats i äventyret: uppdatera markeringarna och filtret.
      caught = readCaught();
      home.querySelectorAll('.card').forEach((c) => { const m = $('.caught-mark', c); if (m) m.hidden = !caught.has(+c.dataset.id); });
      updateSeen(); filter();
      const hc = $('#homeCoins', home); if (hc) hc.textContent = PR.wallet().coins;
      const wb = $('#whoBtn .face', home); if (wb) wb.outerHTML = PR.face(ME.look, 40);
      if (window.Jul) window.Jul.home($('#julBtn', home));
      if (window.Album) window.Album.home($('#spelBtn', home));
      if (window.Syskon) { const b = $('#tillBtn', home), n = window.Syskon.waiting(), d = b && $('.sy-dot', b); if (d) { d.textContent = n; d.hidden = n === 0; } }
      if (!onHome) requestAnimationFrame(() => scrollTo(0, homeScroll));
      onHome = true;
      document.title = 'SvanteDex';
    }
    lastRoute = h;
  };

  // Appen kan ha legat öppen över natten: räkna om julknappen när den syns igen (v109).
  const wake = () => { if (document.visibilityState === 'visible' && home && !home.hidden && window.Jul && $('#julBtn', home)) window.Jul.home($('#julBtn', home)); };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('pageshow', wake);

  if (!ME) {
    // Ingen spelare vald än: visa Vem är du? eller Skapa tränare.
    home.hidden = true; view.hidden = false;
    PR.renderStart(view);
  } else {
    buildHome();
    filter();
    addEventListener('hashchange', route);
    route();
  }

  // ---------- Spara appen för användning utan internet ----------
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      // Leta efter en ny version varje gång appen öppnas igen.
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
    // När en ny version tar över: ladda om en gång, men bara på startsidan så att inget spel avbryts.
    let reloaded = false;
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded || !hadController) return;
      const go = () => { if (!reloaded && !location.hash.replace('#', '')) { reloaded = true; location.reload(); } };
      go(); addEventListener('hashchange', go);
    });
  }
}
