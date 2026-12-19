// Spelare och tränare: profiler, tränarfigur, Vem är du?, Skapa tränare och föräldrarsidan.
// Laddas före app.js. Varje spelare sparar sina saker under egna nycklar.
(() => {
  const LIST_KEY = 'svantedex-profiles';
  const ACTIVE_KEY = 'svantedex-active';
  // Kontrollsumma (SHA-256) av föräldrarnas lösenord. Själva lösenordet finns inte i koden.
  const PARENT_HASH = '6d9b6590bd702fbb0f81e874be0a7e5ebdfae326d3e88e7711bd200dd9543a74';
  const MAX = 6;

  const load = () => { try { return JSON.parse(localStorage.getItem(LIST_KEY) || 'null') || { seq: 0, list: [] }; } catch (e) { return { seq: 0, list: [] }; } };
  const store = (d) => { try { localStorage.setItem(LIST_KEY, JSON.stringify(d)); } catch (e) {} };
  let data = load();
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
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (t) => { if (window.SD) window.SD.speak(t); };
  const genitive = (n) => /[sxz]$/i.test(n) ? n : n + 's';

  // ---------- Utseende ----------
  const SKIN = ['#FBE0CC', '#F6D2B8', '#E3B08B', '#B97C55', '#7A4A2C'];
  const HAIR = ['#2B2B2B', '#6B4423', '#A86B3C', '#E0A43A', '#C8553D'];
  const STYLES = [['kort', 'Kort'], ['langt', 'Långt'], ['tofs', 'Tofs']];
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

  // Tränarfiguren, ritad i SVG (egen design).
  // look: skin, hairStyle, hair, head (keps|mossa|harband|null), headColor, headEmblem (blad|stjarna|null),
  //       shirt, shirtPattern (rand|stjarna|null), pants, pantsStyle (shorts|null), face (glasogon|null), back (färg|null)
  const avatar = (look, w = 120) => {
    const L = Object.assign({ skin: SKIN[1], hairStyle: 'kort', hair: HAIR[1], head: 'keps', headColor: '#E8483B', shirt: SHIRT[0], pants: PANTS[0] }, look || {});
    const hairBack = L.hairStyle === 'langt' ? `<path d="M30 56c0-20 12-32 30-32s30 12 30 32v32h-10V56c-6-8-14-11-20-11s-14 3-20 11v32H30z" fill="${L.hair}"/>` : '';
    let hairFront = `<path d="M32 50c0-18 12-28 28-28s28 10 28 28c-6-8-16-12-28-12s-22 4-28 12z" fill="${L.hair}"/>`;
    if (L.hairStyle === 'tofs') hairFront += `<path d="M86 40c12 2 16 14 12 30-4-6-8-10-14-12z" fill="${L.hair}"/>`;
    const emblem = L.headEmblem === 'blad' ? `<path d="M55 36c0-7 4-11 11-12-1 7-4 11-11 12z" fill="#B9E79A"/>`
      : L.headEmblem === 'stjarna' ? `<path d="M60 25l2.2 4.6 5 .7-3.6 3.5.9 5L60 36.4 55.5 38.8l.9-5-3.6-3.5 5-.7z" fill="#FFE27A"/>`
      : '<circle cx="60" cy="32" r="5" fill="#fff"/>';
    let head = '';
    if (L.head === 'keps') head = `<path d="M32 44c0-16 12-24 28-24s28 8 28 24z" fill="${L.headColor}"/><path d="M60 40h42c0 6-6 8-14 8H60z" fill="${L.headColor}"/>${emblem}`;
    else if (L.head === 'mossa') head = `<path d="M32 46c0-18 12-28 28-28s28 10 28 28z" fill="${L.headColor}"/><rect x="30" y="40" width="60" height="9" rx="4" fill="#fff" opacity=".85"/><circle cx="60" cy="16" r="7" fill="#fff"/>`;
    else if (L.head === 'harband') head = `<path d="M35 42Q60 18 85 42" fill="none" stroke="${L.headColor}" stroke-width="7" stroke-linecap="round"/><circle cx="81" cy="33" r="5" fill="${L.headColor}"/><circle cx="88" cy="30" r="4" fill="${L.headColor}"/>`;
    const pattern = L.shirtPattern === 'rand' ? '<rect x="35" y="88" width="50" height="5" fill="#fff" opacity=".75"/><rect x="35" y="100" width="50" height="5" fill="#fff" opacity=".75"/><rect x="36" y="112" width="48" height="5" fill="#fff" opacity=".75"/>'
      : L.shirtPattern === 'stjarna' ? '<path d="M60 86l4 8.2 9 1.3-6.5 6.3 1.5 9L60 106.6l-8 4.2 1.5-9-6.5-6.3 9-1.3z" fill="#FFC93C"/>'
      : '<circle cx="60" cy="98" r="7" fill="#fff" opacity=".9"/>';
    const legs = L.pantsStyle === 'shorts'
      ? `<rect x="44" y="128" width="11" height="20" rx="5" fill="${L.skin}"/><rect x="65" y="128" width="11" height="20" rx="5" fill="${L.skin}"/><rect x="42" y="116" width="15" height="17" rx="6" fill="${L.pants}"/><rect x="63" y="116" width="15" height="17" rx="6" fill="${L.pants}"/>`
      : `<rect x="42" y="116" width="15" height="32" rx="6" fill="${L.pants}"/><rect x="63" y="116" width="15" height="32" rx="6" fill="${L.pants}"/>`;
    const pack = L.back ? `<rect x="78" y="80" width="22" height="38" rx="8" fill="${L.back}"/><rect x="82" y="96" width="14" height="10" rx="3" fill="#000" opacity=".12"/>` : '';
    const straps = L.back ? '<path d="M44 80v40M76 80v40" stroke="#6B4423" stroke-width="3.5" opacity=".7"/>' : '';
    const glasses = L.face === 'glasogon' ? '<circle cx="50" cy="56" r="7" fill="none" stroke="#1D2342" stroke-width="2.5"/><circle cx="70" cy="56" r="7" fill="none" stroke="#1D2342" stroke-width="2.5"/><path d="M57 56h6" stroke="#1D2342" stroke-width="2.5"/>' : '';
    return `<svg aria-hidden="true" width="${w}" height="${Math.round(w * 160 / 120)}" viewBox="0 0 120 160" class="avatar">
      <ellipse cx="60" cy="154" rx="34" ry="5" fill="#000" opacity=".1"/>
      ${pack}
      ${legs}
      <ellipse cx="49" cy="149" rx="11" ry="5" fill="#2B2B2B"/><ellipse cx="71" cy="149" rx="11" ry="5" fill="#2B2B2B"/>
      <rect x="24" y="82" width="14" height="34" rx="7" fill="${L.shirt}"/><rect x="82" y="82" width="14" height="34" rx="7" fill="${L.shirt}"/>
      <circle cx="31" cy="118" r="7" fill="${L.skin}"/><circle cx="89" cy="118" r="7" fill="${L.skin}"/>
      <rect x="34" y="78" width="52" height="46" rx="16" fill="${L.shirt}"/>
      ${pattern}${straps}
      <rect x="54" y="70" width="12" height="12" rx="4" fill="${L.skin}"/>
      ${hairBack}
      <circle cx="60" cy="54" r="27" fill="${L.skin}"/>
      ${hairFront}
      <circle cx="50" cy="56" r="3.5" fill="#1D2342"/><circle cx="70" cy="56" r="3.5" fill="#1D2342"/>
      <circle cx="44" cy="64" r="4" fill="#F49A9A" opacity=".6"/><circle cx="76" cy="64" r="4" fill="#F49A9A" opacity=".6"/>
      <path d="M52 66c4 4 12 4 16 0" fill="none" stroke="#1D2342" stroke-width="2.5" stroke-linecap="round"/>
      ${glasses}
      ${head}
    </svg>`;
  };

  // ---------- Kläder ----------
  // slot: head | shirt | pants | face | back | lyx. set: vad som ändras på figuren.
  const SLOT_KEYS = { head: ['head', 'headColor', 'headEmblem'], shirt: ['shirt', 'shirtPattern'], pants: ['pants', 'pantsStyle'], face: ['face'], back: ['back'] };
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
    { id: 'b-ryggsack', name: 'Ryggsäck', slot: 'back', price: 40, village: 'skog', set: { back: '#F2A541' } },
    { id: 'x-foljeslagare', name: 'Följeslagare', slot: 'lyx', price: 500, village: 'skog', lyx: true, text: 'En av dina Pokémon följer med dig överallt.' }
  ];
  const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const FREE = ITEMS.filter((i) => i.price === 0).map((i) => i.id);
  const isOn = (look, it) => {
    if (!it.set) return false;
    const keys = SLOT_KEYS[it.slot] || Object.keys(it.set);
    return keys.every((k) => (look[k] ?? null) === (it.set[k] ?? null));
  };
  const wear = (look, it) => {
    const L = { ...look };
    if (!it.set) return L;
    const keys = SLOT_KEYS[it.slot] || [];
    if ((it.slot === 'face' || it.slot === 'back') && isOn(look, it)) { keys.forEach((k) => { L[k] = null; }); return L; }
    keys.forEach((k) => { L[k] = it.set[k] ?? null; });
    return L;
  };

  // ---------- Mynt ----------
  const DAILY_MINI = 50;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const wallet = () => {
    const w = Object.assign({ coins: 0, owned: [], day: '', dayMini: 0 }, readJSON(key('wallet'), {}));
    if (w.day !== today()) { w.day = today(); w.dayMini = 0; }
    return w;
  };
  const saveWallet = (w) => { try { localStorage.setItem(key('wallet'), JSON.stringify(w)); } catch (e) {} };
  // kind: 'mini' (minispel, tak per dag) eller 'adv' (äventyret, inget tak). Returnerar hur många mynt man fick.
  const earn = (n, kind = 'adv') => {
    if (!activeId()) return 0;
    const w = wallet();
    let got = n;
    if (kind === 'mini') { got = Math.max(0, Math.min(n, DAILY_MINI - w.dayMini)); w.dayMini += got; }
    w.coins += got; saveWallet(w);
    return got;
  };
  const spend = (n) => { const w = wallet(); if (w.coins < n) return false; w.coins -= n; saveWallet(w); return true; };
  const owns = (id) => FREE.includes(id) || wallet().owned.includes(id);
  const buy = (id) => {
    const it = ITEM[id], w = wallet();
    if (!it || owns(id) || w.coins < it.price) return false;
    w.coins -= it.price; w.owned.push(id); saveWallet(w); return true;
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
    return `${LEVELS[p.level][0]} · Sett ${seen.length} av 151 · ${badges} märken`;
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
        <button type="button" class="btn small-link" id="parents">Föräldrar</button>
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
    const optBtn = (group, v, label, inner, on) => `<button type="button" class="opt${on ? ' on' : ''}" data-g="${group}" data-v="${v}">${inner}<span>${label}</span></button>`;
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
              <div class="orow"><span>Hår</span><div>${STYLES.map(([v, l]) => optBtn('hairStyle', v, l, avatar({ ...look, hairStyle: v, head: null }, 46), look.hairStyle === v)).join('')}
                <span class="gap"></span>${HAIR.map((c) => swatch('hair', c, look.hair === c)).join('')}</div></div>
              <div class="orow"><span>Huvud</span><div>${HEADS.map(([h, c, l], i) => optBtn('head', String(i), l, avatar({ ...look, head: h, headColor: c }, 46), look.head === h && (h === null || look.headColor === c))).join('')}</div></div>
              <div class="orow"><span>Tröja</span><div>${SHIRT.map((c) => swatch('shirt', c, look.shirt === c)).join('')}</div></div>
              <div class="orow"><span>Byxor</span><div>${PANTS.map((c) => swatch('pants', c, look.pants === c)).join('')}</div></div>
              <p class="hint">Fler kläder kan du köpa i byarna när du har samlat mynt.</p>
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
          const id = String(++data.seq);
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
    root.querySelector('#back').addEventListener('click', () => renderPicker(root));
    root.querySelector('#pwf').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = root.querySelector('#pw').value;
      let ok = false;
      try { ok = (await sha256('svantedex:' + pw)) === PARENT_HASH; } catch (err) { ok = false; }
      if (ok) renderParent(root);
      else { root.querySelector('#pwmsg').textContent = 'Fel lösenord.'; root.querySelector('#pw').value = ''; }
    });
    root.querySelector('#pw').focus();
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
            <span class="lvl-tag">${LEVELS[p.level][0]}</span>
            <button type="button" class="btn" data-save>Spara namn</button>
            <button type="button" class="btn danger" data-del>Ta bort</button>
          </div>`).join('') : '<p class="hint">Det finns inga tränare än.</p>'}
      </div>
      <p class="hint">Säkerhetskopia kommer i ett senare steg.</p>`;
    root.querySelector('#back').addEventListener('click', () => renderPicker(root));
    root.querySelectorAll('.parent-row').forEach((row) => {
      const id = row.dataset.id, p = data.list.find((x) => x.id === id);
      row.querySelector('[data-save]').addEventListener('click', () => {
        const v = row.querySelector('input').value.trim();
        if (!v) return;
        p.name = v; store(data);
        row.querySelector('[data-save]').textContent = 'Sparat!';
        setTimeout(() => { row.querySelector('[data-save]').textContent = 'Spara namn'; }, 1500);
      });
      row.querySelector('[data-del]').addEventListener('click', (e) => {
        const b = e.currentTarget;
        if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `Ja, ta bort ${p.name} och allt ${p.name} har samlat`; return; }
        Object.keys(localStorage).filter((k) => k.startsWith(`svantedex-p${id}-`)).forEach((k) => localStorage.removeItem(k));
        data.list = data.list.filter((x) => x.id !== id); store(data);
        if (sess.get() === id) sess.set('valj');
        renderParent(root);
      });
    });
  };

  window.Profiles = {
    activeId, current, key, avatar, face, genitive, chooseAgain, LEVELS,
    ITEMS, ITEM, isOn, wear, wallet, earn, spend, owns, buy, setLook, DAILY_MINI,
    renderStart: (root) => { if (data.list.length) renderPicker(root); else renderCreate(root); }
  };
})();
