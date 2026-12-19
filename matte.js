// Pokémon-matte: Butiken, Räkna Pokémon och Räknerace. Svårigheten följer PR.step('math').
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
  const opts = (ans, spread = 2) => {
    const set = new Set([ans]);
    for (const d of shuffle([1, -1, 2, -2, spread, -spread, 3, -3, spread * 2])) { if (set.size >= 3) break; if (ans + d >= 0) set.add(ans + d); }
    return shuffle([...set]);
  };
  const FRIENDS = [25, 1, 4, 7, 39, 52, 54, 133, 143, 35, 16, 19, 129, 74, 92, 132];
  const say = (t) => speak(t);
  const readBtn = (text) => `<button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button>`;

  // Ett gemensamt frågeflöde: visar frågan, tar emot svar, rapporterar till motorn.
  const ask = ({ title, html, text, q, ans, spread, bar, onDone }) => {
    const choices = opts(ans, spread);
    let tries = 0;
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Pokémon-matte</button>${bar || ''}</div>
      <div class="ask">
        <h1>${title}</h1>
        <div class="panel ask-card">
          <div class="ask-top"><span>Räkna och svara!</span>${readBtn()}</div>
          ${html || ''}
          ${text ? `<p class="read-text">${wordsHtml(text)}</p>` : ''}
          <p class="ask-q">${esc(q)}</p>
        </div>
        <div class="ask-opts">${choices.map((c) => `<button type="button" class="pick" data-o="${c}">${c}</button>`).join('')}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </div>`;
    $('#back', view).addEventListener('click', render);
    $('#read', view).addEventListener('click', () => say(`${text || ''} ${q}`));
    view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => {
      const ok = +b.dataset.o === ans;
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
  const grid = (id, rows, cols) => `<div class="mt-grid" style="grid-template-columns:repeat(${cols}, 1fr)">${Array.from({ length: rows * cols }, () => `<img src="${img(id)}" alt="">`).join('')}</div>`;
  const group = (id, n) => `<span class="mt-group">${Array.from({ length: n }, () => `<img src="${img(id)}" alt="">`).join('')}</span>`;
  const countTask = () => {
    const s = st(), a = pick(FRIENDS), b = pick(FRIENDS.filter((x) => x !== a)), A = BY_ID.get(a).name, B = BY_ID.get(b).name;
    if (s === 0) { const n = rnd(2, 6); return { html: group(a, n), q: `Hur många ${A} ser du?`, ans: n, spread: 1 }; }
    if (s === 1) { const x = rnd(2, 5), y = rnd(1, 5); return { html: `<div class="mt-row">${group(a, x)}<b>+</b>${group(b, y)}</div>`, q: 'Hur många Pokémon är det tillsammans?', ans: x + y, spread: 1 }; }
    if (s === 2) {
      if (Math.random() < 0.5) { const x = rnd(5, 10), y = rnd(1, x - 1); return { html: `<div class="mt-row">${group(a, x)}</div><div class="mt-row">${group(b, y)}</div>`, q: `Hur många fler ${A} än ${B} är det?`, ans: x - y, spread: 1 }; }
      const r = rnd(2, 4), c = 5; return { html: grid(a, r, c), q: `Det är ${c} i varje rad. Hur många ${A} är det?`, ans: r * c, spread: 5 };
    }
    if (s === 3) { const r = rnd(2, 5), c = rnd(3, 5); return { html: grid(a, r, c), q: `Hur många ${A} är det? Räkna raderna.`, ans: r * c, spread: c }; }
    if (s === 4) {
      if (Math.random() < 0.5) { const r = rnd(4, 6), c = rnd(4, 6); return { html: grid(a, r, c), q: `${r} rader med ${c} ${A} i varje. Hur många är det?`, ans: r * c, spread: c }; }
      const k = rnd(2, 4), per = rnd(2, 5); return { html: group(a, k * per), q: `${k * per} ${A} ska dela lika på ${k} lag. Hur många blir det i varje lag?`, ans: per, spread: 1 };
    }
    const r = rnd(4, 6), c = rnd(4, 7), gone = rnd(3, 9);
    return { html: grid(a, r, c), q: `${r} rader med ${c} ${A}. Sedan springer ${gone} iväg. Hur många är kvar?`, ans: r * c - gone, spread: 5 };
  };
  const playCount = (k = 0, score = 0) => {
    if (k >= 6) return finish('Räkna Pokémon', score, 6);
    const t = countTask();
    ask({ title: 'Räkna Pokémon', bar: `<span class="adv-pill">${k + 1} av 6</span>`, html: t.html, q: t.q, ans: t.ans, spread: t.spread,
      onDone: (first) => playCount(k + 1, score + (first ? 1 : 0)) });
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
        <div class="bar"><button type="button" class="btn" id="back">${I.back}Pokémon-matte</button><span class="adv-pill" id="clock">0 s</span></div>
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
          <div class="bar"><button type="button" class="btn" id="back">${I.back}Pokémon-matte</button></div>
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
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Pokémon-matte</button></div>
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
    ['count', 'Räkna Pokémon', 'Räkna, lägg ihop och jämför.', 7],
    ['race', 'Räknerace', 'Svara snabbt och slå ditt rekord!', 133]
  ];
  const render = () => {
    stopSpeaking();
    const m = readM();
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Spel</a></div>
      <div class="quiz">
        <h1>Pokémon-matte <button type="button" class="btn round" id="sayM" aria-label="Läs upp">${I.speaker}</button></h1>
        <div class="story-list">${MODES.map(([k, name, desc, pic]) => `<button type="button" class="story-card" data-mode="${k}">
          <span class="story-pic" style="background:${tint(BY_ID.get(pic).types[0], 30)}"><img src="${img(pic)}" alt=""></span>
          <span class="display">${name}</span><span class="hint">${desc}${k === 'race' && m.best ? ` Rekord: ${m.best} s.` : ''}</span></button>`).join('')}</div>
      </div>`;
    $('#sayM', view).addEventListener('click', () => say(`Pokémon-matte. ${MODES.map((x) => `${x[1]}. ${x[2]}`).join(' ')}`));
    view.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => ({ shop: () => playShop(), count: () => playCount(), race: playRace })[b.dataset.mode]()));
  };

  window.Matte = { render };
  if (location.hash === '#matte') render();
})();
