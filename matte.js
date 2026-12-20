// Sifferjakten: Butiken, Räkna Pokémon (många sorters uppgifter, TYPES) och Räknerace. Svårigheten följer PR.step('math').
// Rekord i räkneracet sparas i svantedex-p<id>-matte: { best: sekunder }
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, esc, speak, stopSpeaking, I, view, img, tint, BY_ID, $, shuffle, wordsHtml, coinIcon } = SD;
  const KEY = PR.key('matte');
  const readM = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
  const saveM = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const st = () => PR.step('math');
  const opts = (ans, spread = 2, n = 3) => {
    const set = new Set([ans]);
    for (const d of shuffle([1, -1, 2, -2, spread, -spread, 3, -3, spread * 2, -spread * 2, 4, -4, 5])) { if (set.size >= n) break; if (ans + d >= 0) set.add(ans + d); }
    for (let d = 1; set.size < n; d++) set.add(ans + d);
    return shuffle([...set]);
  };
  const FRIENDS = [25, 1, 4, 7, 39, 52, 54, 133, 143, 35, 16, 19, 129, 74, 92, 132];
  const say = (t) => speak(t);
  const readBtn = (text) => `<button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button>`;

  // Ett gemensamt frågeflöde: visar frågan, tar emot svar, rapporterar till motorn.
  // choices: färdiga svar (till exempel ord). n: antal svarsalternativ. after: körs när uppgiften visas.
  const ask = ({ title, html, text, q, ans, spread, bar, onDone, choices: given, n, after }) => {
    const choices = given ? shuffle([...given]) : opts(ans, spread, n);
    let tries = 0;
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Sifferjakten</button>${bar || ''}</div>
      <div class="ask">
        <h1>${title}</h1>
        <div class="panel ask-card">
          <div class="ask-top"><span>Räkna och svara!</span>${readBtn()}</div>
          ${html || ''}
          ${text ? `<p class="read-text">${wordsHtml(text)}</p>` : ''}
          <p class="ask-q">${esc(q)}</p>
        </div>
        <div class="ask-opts${choices.length === 4 ? ' four' : ''}">${choices.map((c) => `<button type="button" class="pick" data-o="${esc(String(c))}">${esc(String(c))}</button>`).join('')}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </div>`;
    $('#back', view).addEventListener('click', render);
    $('#read', view).addEventListener('click', () => say(`${text || ''} ${q}`));
    if (after) after();
    view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => {
      const ok = b.dataset.o === String(ans);
      if (!tries) PR.skillResult('math', ok);
      tries++;
      const fb = $('#fb', view);
      if (!ok) { b.classList.add('wrong'); b.disabled = true; fb.className = 'feedback'; fb.textContent = 'Inte riktigt. Räkna en gång till!'; say('Inte riktigt. Räkna en gång till!'); if (onDone && onDone.wrong) onDone.wrong(); return; }
      b.classList.add('right'); fb.className = 'feedback good'; fb.textContent = 'Rätt!'; say('Rätt!');
      view.querySelectorAll('.pick').forEach((x) => { x.disabled = true; });
      setTimeout(() => onDone(tries === 1), 900);
    }));
  };

  // ---------- Butiken ----------
  const GOODS = [['ett bär', 'bär'], ['en stjärnboll', 'stjärnbollar'], ['en dryck', 'drycker'], ['en mössa', 'mössor'], ['en glass', 'glassar']];
  const shopTask = (wid) => {
    const s = st(), who = BY_ID.get(wid).name;
    if (s <= 1) { const a = rnd(1, s ? 6 : 3), b = rnd(1, s ? 4 : 2); const [g1] = pick(GOODS), [g2] = pick(GOODS); return { text: `${who} köper ${g1} för ${a} mynt och ${g2} för ${b} mynt.`, q: 'Hur mycket blir det?', ans: a + b, spread: 1, coins: s ? 0 : a + b }; }
    if (s === 2) {
      if (Math.random() < 0.5) { const a = rnd(3, 9), b = rnd(2, 9); const [g1] = pick(GOODS), [g2] = pick(GOODS); return { text: `${who} köper ${g1} för ${a} mynt och ${g2} för ${b} mynt.`, q: 'Hur mycket blir det?', ans: a + b }; }
      const p = rnd(3, 15); return { text: `${who} köper något för ${p} mynt och betalar med 20 mynt.`, q: 'Hur mycket ska den få tillbaka?', ans: 20 - p };
    }
    if (s === 3) {
      if (Math.random() < 0.5) { const p = pick([2, 3, 4, 5, 10]), k = rnd(2, 9), [, pl] = pick(GOODS); return { text: `${who} köper ${k} ${pl}. De kostar ${p} mynt styck.`, q: 'Hur mycket blir det?', ans: p * k, spread: p }; }
      const p = rnd(12, 85); return { text: `${who} köper något för ${p} mynt och betalar med 100 mynt.`, q: 'Hur mycket ska den få tillbaka?', ans: 100 - p, spread: 10 };
    }
    if (s === 4) {
      if (Math.random() < 0.6) { const p = rnd(3, 9), k = rnd(3, 9), [, pl] = pick(GOODS); return { text: `${who} köper ${k} ${pl}. De kostar ${p} mynt styck.`, q: 'Hur mycket blir det?', ans: p * k, spread: p }; }
      const p = rnd(3, 9), k = rnd(2, 6); return { text: `${who} köper ${k} saker för ${p} mynt styck och betalar med 100 mynt.`, q: 'Hur mycket ska den få tillbaka?', ans: 100 - p * k, spread: 10 };
    }
    const p1 = rnd(12, 40), k1 = rnd(2, 5), p2 = rnd(5, 20), pay = pick([200, 500]);
    return { text: `${who} köper ${k1} mössor för ${p1} mynt styck och en glass för ${p2} mynt. Den betalar med ${pay} mynt.`, q: 'Hur mycket ska den få tillbaka?', ans: pay - k1 * p1 - p2, spread: 10 };
  };
  const coinRow = (n) => `<div class="mt-coins">${Array.from({ length: n }, () => coinIcon(30)).join('')}</div>`;
  const playShop = (k = 0, score = 0) => {
    if (k >= 5) return finish('Butiken', score, 5);
    const who = pick(FRIENDS), t = shopTask(who);
    ask({ title: 'Pokémon-butiken', bar: `<span class="adv-pill">Kund ${k + 1} av 5</span>`,
      html: `<div class="mt-customer"><span class="mt-pic" style="background:${tint(BY_ID.get(who).types[0], 30)}"><img src="${img(who)}" alt=""></span>${t.coins ? coinRow(t.coins) : ''}</div>`,
      text: t.text, q: t.q, ans: t.ans, spread: t.spread, onDone: (first) => playShop(k + 1, score + (first ? 1 : 0)) });
  };

  // ---------- Räkna Pokémon ----------
  // Många sorters uppgifter som blandas, så att samma sort aldrig kommer två gånger i rad.
  // TYPES: namn -> [lägsta räknesteg, högsta räknesteg, (steg) => uppgift].
  const grid = (id, rows, cols) => `<div class="mt-grid" style="grid-template-columns:repeat(${cols}, 1fr)">${Array.from({ length: rows * cols }, () => `<img src="${img(id)}" alt="">`).join('')}</div>`;
  const group = (id, n) => `<span class="mt-group">${Array.from({ length: n }, () => `<img src="${img(id)}" alt="">`).join('')}</span>`;
  // Utspridda Pokémon är svårare att räkna än en rad.
  const scatter = (id, n) => {
    const cells = shuffle(Array.from({ length: 32 }, (_, i) => i)).slice(0, n);
    return `<div class="mt-scatter">${cells.map((c) => `<img src="${img(id)}" alt="" style="left:${(c % 8) * 12 + rnd(0, 3)}%;top:${Math.floor(c / 8) * 24 + rnd(0, 5)}%">`).join('')}</div>`;
  };
  const gone = (id, n, k) => `<span class="mt-group">${Array.from({ length: n }, (_, i) => `<span class="mt-pk${i >= n - k ? ' mt-away' : ''}"><img src="${img(id)}" alt=""></span>`).join('')}</span>`;
  const BUSH = '<svg class="mt-bush" viewBox="0 0 100 70" aria-hidden="true"><circle cx="28" cy="44" r="24" fill="#5FAE48"/><circle cx="56" cy="34" r="30" fill="#4E9A3B"/><circle cx="80" cy="46" r="20" fill="#5FAE48"/><circle cx="44" cy="30" r="4" fill="#E8483B"/><circle cx="66" cy="44" r="4" fill="#E8483B"/></svg>';
  const BALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#fff" stroke="#1D2342" stroke-width="1.6"/><path d="M2.2 11a10 10 0 0 1 19.6 0z" fill="#E8483B" stroke="#1D2342" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="#fff" stroke="#1D2342" stroke-width="1.6"/></svg>';
  const tenFrame = (k) => `<div class="mt-ten">${Array.from({ length: 10 }, (_, i) => `<span>${i < k ? BALL : ''}</span>`).join('')}</div>`;
  const cards = (id, list) => `<div class="mt-seq">${list.map((x) => `<span class="mt-card${x === '?' ? ' q' : ''}"><img src="${img(id)}" alt=""><b>${x}</b></span>`).join('')}</div>`;
  const balance = (left, right) => `<div class="mt-scale"><span class="mt-pan">${left}</span><span class="mt-eq">=</span><span class="mt-pan">${right}</span></div>`;
  const nm = (id) => BY_ID.get(id).name;
  const two = () => { const a = pick(FRIENDS); return [a, pick(FRIENDS.filter((x) => x !== a))]; };
  // Snabbtitt: göm bilderna efter en stund.
  const peek = (ms) => () => setTimeout(() => { const el = view.querySelector('.mt-peek'); if (el) el.classList.add('hidden'); }, ms);

  const TYPES = {
    // Räkna hur många
    rakna: [0, 5, (s) => {
      const [a] = two(), n = [rnd(3, 7), rnd(6, 12), rnd(10, 18), rnd(15, 24), rnd(18, 28), rnd(20, 30)][s];
      return { html: s === 0 ? group(a, n) : scatter(a, n), q: `Hur många ${nm(a)} ser du?`, ans: n, spread: 1 };
    }],
    // Två grupper, plus
    plus: [0, 3, (s) => {
      const [a, b] = two();
      if (s === 3) { const t = rnd(2, 5), u = rnd(1, 9); return { html: `${grid(a, t, 10)}<div class="mt-row">${group(a, u)}</div>`, q: `Det är 10 ${nm(a)} i varje rad. Hur många är det tillsammans?`, ans: t * 10 + u, spread: 10 }; }
      const [x, y] = [[rnd(1, 4), rnd(1, 3)], [rnd(2, 6), rnd(2, 5)], [rnd(5, 10), rnd(3, 9)]][s];
      return { html: `<div class="mt-row">${group(a, x)}<b>+</b>${group(b, y)}</div>`, q: 'Hur många Pokémon är det tillsammans?', ans: x + y, spread: 1 };
    }],
    // Några springer iväg, minus
    borta: [0, 2, (s) => {
      const [a] = two(), n = [rnd(3, 6), rnd(6, 10), rnd(10, 16)][s], k = rnd(1, [2, 4, 7][s]);
      return { html: gone(a, n, k), text: `Det var ${n} ${nm(a)}. Några sprang iväg.`, q: 'Hur många är kvar?', ans: n - k, spread: 1 };
    }],
    // Några gömmer sig bakom busken
    gomda: [0, 3, (s) => {
      const [a] = two(), N = [rnd(4, 6), rnd(7, 10), rnd(11, 20), pick([20, 25, 30])][s], hid = rnd(1, Math.min(N - 1, [3, 5, 9, 14][s]));
      return { html: `<div class="mt-row">${N - hid > 10 ? scatter(a, N - hid) : group(a, N - hid)}${BUSH}</div>`, text: `Det ska vara ${N} ${nm(a)}. Resten gömmer sig bakom busken.`, q: 'Hur många gömmer sig?', ans: hid, spread: 1 };
    }],
    // Snabbtitt: titta noga innan de gömmer sig
    snabb: [0, 3, (s) => {
      const [a, b] = two();
      if (s >= 2) { const x = rnd(3, s === 2 ? 6 : 9), y = rnd(2, s === 2 ? 5 : 8); return { html: `<div class="mt-row mt-peek">${group(a, x)}<b>+</b>${group(b, y)}</div>`, text: 'Titta noga! Snart gömmer de sig.', q: 'Hur många Pokémon var det?', ans: x + y, spread: 1, after: peek(3000) }; }
      const n = s === 0 ? rnd(2, 5) : rnd(4, 8);
      return { html: `<div class="mt-row mt-peek">${group(a, n)}</div>`, text: 'Titta noga! Snart gömmer de sig.', q: `Hur många ${nm(a)} var det?`, ans: n, spread: 1, after: peek(s === 0 ? 2500 : 2000) };
    }],
    // Talmönster: vilket tal kommer sedan?
    monster: [0, 5, (s) => {
      const [a] = two();
      if (s === 5 && Math.random() < 0.4) { const b = rnd(1, 3), l = [b, b * 2, b * 4, b * 8]; return { html: cards(a, [...l.slice(0, 3), '?']), q: 'Talen blir dubbelt så stora varje gång. Vilket tal kommer sedan?', ans: l[3], spread: b * 2 }; }
      const d = pick([[1], [1, -1, 2], [2, 5, 10, -1], [3, 4, 5, 10, -2], [3, 6, 7, 9, -2, -5, -10], [11, 12, 15, 25, -3]][s]);
      const start = d < 0 ? rnd(-d * 3, -d * 3 + 10) : s === 0 ? rnd(1, 4) : s <= 2 ? rnd(0, 10) : rnd(1, 30);
      const l = [0, 1, 2, 3].map((i) => start + i * d);
      return { html: cards(a, [...l.slice(0, 3), '?']), q: d < 0 ? 'Talen blir mindre. Vilket tal ska stå på den sista?' : 'Vilket tal ska stå på den sista?', ans: l[3], spread: Math.abs(d) };
    }],
    // Vilka är flest? (svar med namn)
    flest: [0, 1, (s) => {
      const [a, b] = two(); let x = rnd(2, s ? 9 : 6), y = rnd(2, s ? 9 : 6); if (x === y) y = x + 1;
      return { html: `<div class="mt-row">${s ? scatter(a, x) : group(a, x)}</div><div class="mt-row">${group(b, y)}</div>`, q: 'Vilka är flest?', ans: x > y ? nm(a) : nm(b), choices: [nm(a), nm(b)] };
    }],
    // Tiokompisar: hur många fattas till 10 (eller 20)?
    tio: [0, 2, (s) => {
      if (s === 2) { const k = rnd(11, 19); return { html: `<div class="mt-row">${tenFrame(10)}${tenFrame(k - 10)}</div>`, text: 'Två lådor med plats för tio bollar i varje.', q: 'Hur många bollar fattas till 20?', ans: 20 - k, spread: 1 }; }
      const k = s === 0 ? rnd(4, 9) : rnd(1, 9);
      return { html: tenFrame(k), text: 'Lådan har plats för tio bollar.', q: 'Hur många bollar fattas till 10?', ans: 10 - k, spread: 1 };
    }],
    // Hur många fler?
    fler: [1, 3, (s) => {
      const [a, b] = two(), x = rnd([0, 5, 8, 12][s], [0, 9, 15, 20][s]), y = rnd(2, x - 1);
      return { html: `<div class="mt-row">${s === 3 ? scatter(a, x) : group(a, x)}</div><div class="mt-row">${group(b, y)}</div>`, q: `Hur många fler ${nm(a)} än ${nm(b)} är det?`, ans: x - y, spread: 1 };
    }],
    // Dubbelt och hälften
    dubbelt: [1, 4, (s) => {
      const [a] = two();
      if (s === 1) { const n = rnd(2, 6); return { html: `<div class="mt-row">${group(a, n)}<b>+</b>${group(a, n)}</div>`, text: `Dubbelt så många som ${n} är ${n} och ${n} till.`, q: `Vad är dubbelt så mycket som ${n}?`, ans: n * 2, spread: 1 }; }
      if (s === 2) { const n = rnd(2, 8) * 2; return { html: group(a, n), text: `Här är ${n} ${nm(a)}. Hälften av dem ska sova.`, q: `Vad är hälften av ${n}?`, ans: n / 2, spread: 1 }; }
      if (Math.random() < 0.5) { const n = s === 3 ? rnd(6, 25) : rnd(26, 60); return { html: cards(a, [n, '?']), q: `Vad är dubbelt så mycket som ${n}?`, ans: n * 2, spread: 2 }; }
      const n = (s === 3 ? rnd(5, 25) : rnd(26, 60)) * 2;
      return { html: cards(a, [n, '?']), q: `Vad är hälften av ${n}?`, ans: n / 2, spread: 1 };
    }],
    // Udda eller jämnt? (svar med ord)
    udda: [1, 3, (s) => {
      const [a] = two(), n = s === 3 ? rnd(21, 99) : rnd(s === 1 ? 3 : 8, s === 1 ? 10 : 18);
      return { html: s === 3 ? cards(a, [n]) : `<div class="mt-pairs">${group(a, n)}</div>`, text: s === 3 ? '' : 'Pokémon vill gå två och två.', q: s === 3 ? `Är ${n} jämnt eller udda?` : 'Får alla en kompis att gå med? Är det jämnt eller udda?', ans: n % 2 ? 'Udda' : 'Jämnt', choices: ['Jämnt', 'Udda'] };
    }],
    // Vågen: vilket tal fattas?
    vagen: [1, 5, (s) => {
      if (s >= 4 && Math.random() < 0.5) { const b = rnd(2, 9), x = rnd(2, s === 4 ? 9 : 12); return { html: balance(`? · ${b}`, `${x * b}`), text: 'Det ska bli lika mycket på båda sidor.', q: 'Vilket tal ska stå där frågetecknet är?', ans: x, spread: 1 }; }
      const c = [0, rnd(5, 10), rnd(11, 20), rnd(30, 100), rnd(50, 200), rnd(100, 999)][s], a = rnd(1, c - 1);
      return { html: balance(`${a} + ?`, `${c}`), text: 'Det ska bli lika mycket på båda sidor.', q: 'Vilket tal ska stå där frågetecknet är?', ans: c - a, spread: s >= 3 ? 10 : 1 };
    }],
    // Rader: gånger
    rader: [2, 5, (s) => {
      const [a] = two(), r = rnd(2, [0, 0, 4, 5, 6, 6][s]), c = [0, 0, 5, rnd(3, 5), rnd(4, 6), rnd(4, 7)][s];
      if (s === 5) { const g = rnd(3, 9); return { html: grid(a, r, c), q: `${r} rader med ${c} ${nm(a)}. Sedan springer ${g} iväg. Hur många är kvar?`, ans: r * c - g, spread: 5 }; }
      return { html: grid(a, r, c), q: s === 2 ? `Det är ${c} i varje rad. Hur många ${nm(a)} är det?` : `Hur många ${nm(a)} är det? Räkna raderna.`, ans: r * c, spread: c };
    }],
    // Dela lika
    dela: [3, 5, (s) => {
      const [a] = two(), k = rnd(2, s === 3 ? 3 : 5), per = rnd(2, s === 3 ? 4 : 6);
      return { html: group(a, k * per), q: `${k * per} ${nm(a)} ska dela lika på ${k} lag. Hur många blir det i varje lag?`, ans: per, spread: 1 };
    }],
    // Vilket är störst? (fyra tal att välja mellan)
    storst: [2, 5, (s) => {
      const [a] = two();
      if (s === 5) {
        const val = (t) => t.split(' · ').reduce((p, x) => p * +x, 1), l = new Map();
        while (l.size < 4) { const t = `${rnd(2, 9)} · ${rnd(2, 9)}`, v = val(t); if (![...l.values()].includes(v)) l.set(t, v); }
        const arr = [...l.keys()], best = arr.reduce((m, t) => l.get(t) > l.get(m) ? t : m);
        return { html: cards(a, ['?']), q: 'Vilket blir störst?', ans: best, choices: arr };
      }
      const max = [0, 0, 20, 100, 1000][s], l = new Set(); while (l.size < 4) l.add(rnd(Math.floor(max / 3), max));
      const arr = [...l];
      return { html: cards(a, ['?']), q: 'Vilket tal är störst?', ans: Math.max(...arr), choices: arr };
    }]
  };
  const ROUND = 8;
  // Blanda sorterna som passar räknesteget, utan samma sort två gånger i rad.
  const roundTypes = () => {
    const s = st(), pool = Object.keys(TYPES).filter((k) => s >= TYPES[k][0] && s <= TYPES[k][1]);
    const list = [];
    while (list.length < ROUND) {
      const bag = shuffle([...pool]);
      if (list.length && bag[0] === list[list.length - 1]) bag.push(bag.shift());
      list.push(...bag);
    }
    return list.slice(0, ROUND);
  };
  const playCount = (k = 0, score = 0, list = roundTypes()) => {
    if (k >= ROUND) return finish('Räkna Pokémon', score, ROUND);
    const s = st(), t = TYPES[list[k]][2](s);
    ask({ title: 'Räkna Pokémon', bar: `<span class="adv-pill">${k + 1} av ${ROUND}</span>`, html: t.html, text: t.text, q: t.q, ans: t.ans, spread: t.spread,
      choices: t.choices, n: s === 0 ? 3 : 4, after: t.after,
      onDone: (first) => playCount(k + 1, score + (first ? 1 : 0), list) });
  };

  // ---------- Räknerace ----------
  const raceTask = () => {
    const s = st();
    if (s === 0) { const a = rnd(0, 4), b = rnd(1, 3); return [`${a} + ${b}`, a + b, 1]; }
    if (s === 1) { if (Math.random() < 0.5) { const a = rnd(1, 6), b = rnd(1, 4); return [`${a} + ${b}`, a + b, 1]; } const a = rnd(4, 10), b = rnd(1, a); return [`${a} − ${b}`, a - b, 1]; }
    if (s === 2) { const r = Math.random(); if (r < 0.4) { const a = rnd(5, 12), b = rnd(3, 8); return [`${a} + ${b}`, a + b, 2]; } if (r < 0.8) { const a = rnd(11, 20), b = rnd(2, 9); return [`${a} − ${b}`, a - b, 2]; } const t = pick([2, 5, 10]), k = rnd(1, 5); return [`${k} · ${t}`, k * t, t]; }
    if (s === 3) { const r = Math.random(); if (r < 0.35) { const a = rnd(20, 70), b = rnd(10, 29); return [`${a} + ${b}`, a + b, 10]; } if (r < 0.6) { const a = rnd(40, 99), b = rnd(11, 39); return [`${a} − ${b}`, a - b, 10]; } const t = pick([2, 3, 4, 5, 10]), k = rnd(2, 10); return [`${k} · ${t}`, k * t, t]; }
    if (s === 4) { if (Math.random() < 0.6) { const a = rnd(2, 10), b = rnd(2, 10); return [`${a} · ${b}`, a * b, a]; } const a = rnd(2, 10), b = rnd(2, 10); return [`${a * b} / ${a}`, b, 1]; }
    const r = Math.random();
    if (r < 0.35) { const a = rnd(120, 600), b = rnd(100, 300); return [`${a} + ${b}`, a + b, 100]; }
    if (r < 0.6) { const a = rnd(400, 999), b = rnd(100, 399); return [`${a} − ${b}`, a - b, 100]; }
    const a = rnd(3, 12), b = rnd(3, 12); return [`${a} · ${b}`, a * b, a];
  };
  const playRace = () => {
    stopSpeaking();
    const N = 10, runner = pick(FRIENDS), start = Date.now();
    let k = 0, penalty = 0, busy = false;
    const draw = () => {
      const [expr, ans, spread] = raceTask(), choices = opts(ans, spread);
      let first = true;
      view.innerHTML = `
        <div class="bar"><button type="button" class="btn" id="back">${I.back}Sifferjakten</button><span class="adv-pill" id="clock">0 s</span></div>
        <div class="ask">
          <h1>Räknerace</h1>
          <div class="race-track mt-track"><span class="race-sled mt-runner" style="left:${4 + k / N * 84}%"><img src="${img(runner)}" alt=""></span><span class="race-goal">Mål</span></div>
          <div class="panel ask-card"><div class="ask-top"><span>Fråga ${k + 1} av ${N}. Fel svar ger 3 sekunder extra.</span></div><p class="race-word display">${expr} = ?</p></div>
          <div class="ask-opts">${choices.map((c) => `<button type="button" class="pick" data-o="${c}">${c}</button>`).join('')}</div>
        </div>`;
      $('#back', view).addEventListener('click', () => { clearInterval(tick); render(); });
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const ok = +b.dataset.o === ans;
        if (first) PR.skillResult('math', ok);
        first = false;
        if (!ok) { b.classList.add('wrong'); b.disabled = true; penalty += 3; return; }
        busy = true; b.classList.add('right');
        await new Promise((r) => setTimeout(r, 300)); busy = false;
        if (++k < N) { draw(); return; }
        clearInterval(tick);
        const secs = Math.round((Date.now() - start) / 1000) + penalty;
        const m = readM(), record = !m.best || secs < m.best;
        if (record) { m.best = secs; saveM(m); }
        const c = SD.earn(record ? 10 : 5, 'mini');
        view.innerHTML = `
          <div class="bar"><button type="button" class="btn" id="back">${I.back}Sifferjakten</button></div>
          <div class="quiz story-end"><span class="story-pic big" style="background:${tint(BY_ID.get(runner).types[0], 30)}"><img src="${img(runner)}" alt=""></span>
            <h1>I mål på ${secs} sekunder!</h1>
            <p class="lead">${record ? 'Det är ditt nya rekord!' : `Ditt rekord är ${m.best} sekunder.`}${c ? ` Du fick ${c} mynt.` : ''}</p>
            <button type="button" class="btn yellow big" id="again">Kör igen</button></div>`;
        say(`I mål på ${secs} sekunder! ${record ? 'Nytt rekord!' : ''}`);
        $('#back', view).addEventListener('click', render);
        $('#again', view).addEventListener('click', playRace);
      }));
    };
    const tick = setInterval(() => { const el = $('#clock', view); if (!el) { clearInterval(tick); return; } el.textContent = `${Math.round((Date.now() - start) / 1000) + penalty} s`; }, 500);
    draw();
  };

  // ---------- Slut och meny ----------
  const finish = (name, score, of) => {
    const c = score ? SD.earn(score, 'mini') : 0;
    const who = pick(FRIENDS);
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Sifferjakten</button></div>
      <div class="quiz story-end"><span class="story-pic big" style="background:${tint(BY_ID.get(who).types[0], 30)}"><img src="${img(who)}" alt=""></span>
        <h1>Bra räknat, ${esc(ME.name)}!</h1>
        <p class="lead">Du hade ${score} av ${of} rätt på första försöket.${c ? ` Du fick ${c} mynt.` : ''}</p>
        <button type="button" class="btn yellow big" id="again">Spela igen</button></div>`;
    say(`Bra räknat, ${ME.name}! Du hade ${score} av ${of} rätt.`);
    $('#back', view).addEventListener('click', render);
    $('#again', view).addEventListener('click', () => (name === 'Butiken' ? playShop() : playCount()));
  };

  const MODES = [
    ['shop', 'Pokémon-butiken', 'Var kassör. Räkna ihop och ge tillbaka pengar.', 25],
    ['count', 'Räkna Pokémon', 'Räkna, jämför, hitta mönster och mycket mer.', 7],
    ['race', 'Räknerace', 'Svara snabbt och slå ditt rekord!', 133]
  ];
  const render = () => {
    stopSpeaking();
    const m = readM();
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Spel</a></div>
      <div class="quiz">
        <h1>Sifferjakten <button type="button" class="btn round" id="sayM" aria-label="Läs upp">${I.speaker}</button></h1>
        <div class="story-list">${MODES.map(([k, name, desc, pic]) => `<button type="button" class="story-card" data-mode="${k}">
          <span class="story-pic" style="background:${tint(BY_ID.get(pic).types[0], 30)}"><img src="${img(pic)}" alt=""></span>
          <span class="display">${name}</span><span class="hint">${desc}${k === 'race' && m.best ? ` Rekord: ${m.best} s.` : ''}</span></button>`).join('')}</div>
      </div>`;
    $('#sayM', view).addEventListener('click', () => say(`Sifferjakten. ${MODES.map((x) => `${x[1]}. ${x[2]}`).join(' ')}`));
    view.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => ({ shop: () => playShop(), count: () => playCount(), race: playRace })[b.dataset.mode]()));
  };

  window.Matte = { render };
  if (location.hash === '#matte') render();
})();
