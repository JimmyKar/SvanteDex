// Svantes äventyr – steg 1: Skogen.
// Använder hjälpfunktioner som app.js lägger i window.SD.
(() => {
  const SD = window.SD;
  const { BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, wordsHtml, shuffle, markSeen, view, toast, heightText, heightCmp, $ } = SD;
  const KEY = 'svantedex-adventure';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- Attacker och typer ----------
  const MOVE = {
    normal: 'Tackla', fire: 'Eldslunga', water: 'Vattenstråle', grass: 'Bladvirvel', electric: 'Blixt',
    bug: 'Insektsbett', flying: 'Vindpust', poison: 'Giftsprut', ground: 'Jordskalv', rock: 'Stenkast',
    psychic: 'Tankevåg', fighting: 'Karateslag', ice: 'Isvind', ghost: 'Skuggslag', dragon: 'Drakklo',
    fairy: 'Feglitter', steel: 'Stålslag'
  };
  const SUPER = {
    fire: ['grass', 'bug', 'ice', 'steel'], water: ['fire', 'rock', 'ground'], grass: ['water', 'rock', 'ground'],
    electric: ['water', 'flying'], ice: ['grass', 'flying', 'dragon', 'ground'], fighting: ['rock', 'ice', 'steel'],
    poison: ['grass', 'fairy'], ground: ['fire', 'electric', 'rock', 'poison', 'steel'], flying: ['grass', 'bug', 'fighting'],
    psychic: ['fighting', 'poison'], bug: ['grass', 'psychic'], rock: ['fire', 'flying', 'bug', 'ice'],
    ghost: ['psychic', 'ghost'], dragon: ['dragon'], fairy: ['dragon', 'fighting'], steel: ['rock', 'ice', 'fairy']
  };
  const effect = (moveType, targetTypes) => {
    let m = 1;
    for (const t of targetTypes) {
      if (SUPER[moveType] && SUPER[moveType].includes(t)) m *= 2;
      else if (moveType !== 'normal' && SUPER[t] && SUPER[t].includes(moveType)) m *= 0.5;
    }
    return Math.min(2, Math.max(0.5, m));
  };
  const movesFor = (id) => {
    const p = BY_ID.get(id);
    const list = p.types.map((t) => ({ name: MOVE[t], type: t, power: t === 'normal' ? 1 : 1.2 }));
    if (list.length === 1) list.push(p.types[0] === 'normal' ? { name: 'Snabbattack', type: 'normal', power: 1 } : { name: 'Tackla', type: 'normal', power: 1 });
    return list;
  };

  // ---------- Pokémon i äventyret ----------
  const maxHp = (m) => Math.round(12 + m.lvl * 3 + BY_ID.get(m.id).hp * m.lvl / 40);
  const make = (id, lvl) => { const m = { uid: state ? state.uid++ : 0, id, lvl, xp: 0, hp: 0 }; m.hp = maxHp(m); return m; };
  const atkStat = (m) => { const p = BY_ID.get(m.id); return Math.max(p.atk, p.spa); };
  const defStat = (m) => { const p = BY_ID.get(m.id); return (p.df + p.spd) / 2; };
  const name = (m) => BY_ID.get(m.id).name;
  const healAll = () => state.team.forEach((m) => { m.hp = maxHp(m); });

  // ---------- Sparat läge ----------
  const fresh = () => ({ v: 1, uid: 1, team: [], box: [], caught: [], pos: 0, balls: 5, potions: 1, badges: [], beaten: [], opened: [] });
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { state = null; }
  if (!state || state.v !== 1) state = fresh();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  // ---------- Skogen ----------
  const STOPS = [
    { kind: 'start', x: 6, y: 80 },
    { kind: 'grass', x: 15, y: 60 },
    { kind: 'chest', x: 24, y: 80 },
    { kind: 'grass', x: 33, y: 58 },
    { kind: 'trainer', x: 40, y: 34, who: 'Tränare Ella', team: [[19, 4]] },
    { kind: 'grass', x: 50, y: 20 },
    { kind: 'center', x: 60, y: 37 },
    { kind: 'grass', x: 68, y: 60 },
    { kind: 'trainer', x: 77, y: 80, who: 'Tränare Max', team: [[16, 5], [10, 5]] },
    { kind: 'grass', x: 87, y: 64 },
    { kind: 'chest', x: 78, y: 40 },
    { kind: 'leader', x: 93, y: 16, who: 'Skogsledaren Ida', team: [[70, 6], [12, 7]], badge: 'Lövmärket' }
  ];
  const LABEL = { start: 'Start', grass: 'Gräs', chest: 'Kista', trainer: 'Tränare', center: 'Center', leader: 'Ledare' };
  // [id, vikt] – högre vikt = vanligare
  const WILD = [[10, 30], [13, 30], [16, 25], [19, 25], [21, 12], [43, 15], [69, 15], [46, 10], [48, 10], [29, 8], [32, 8], [23, 8], [25, 3]];
  const rarity = (w) => w >= 20 ? ['Vanlig', 1] : w >= 9 ? ['Lite ovanlig', 0.85] : ['Ovanlig', 0.65];
  const rollWild = () => {
    const total = WILD.reduce((s, [, w]) => s + w, 0);
    let r = Math.random() * total;
    for (const [id, w] of WILD) { r -= w; if (r <= 0) return { id, w, lvl: 2 + Math.floor(state.pos / 4) + Math.floor(Math.random() * 2) }; }
    return { id: 16, w: 25, lvl: 2 };
  };

  // ---------- Ikoner ----------
  const ICON = {
    ball: (s = 28) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#FFC93C" stroke="#1D2342" stroke-width="1.8"/><path d="M12 6.2l1.7 3.5 3.8.5-2.8 2.7.7 3.8L12 15l-3.4 1.7.7-3.8-2.8-2.7 3.8-.5z" fill="#fff" stroke="#1D2342" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    leaf: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19l8-8"/></svg>`,
    person: (c, s = 34) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M4 21c1-4.5 4.5-7 8-7s7 2.5 8 7"/></svg>`,
    chest: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3 13h18M5 9a7 5 0 0 1 14 0"/><rect x="10.5" y="11.5" width="3" height="4" rx="1"/></svg>`,
    heart: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
    crown: (c, s = 40) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"><path d="M3 18l1.5-10 5 4.5L12 5l2.5 7.5 5-4.5L21 18z"/></svg>`,
    flag: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/></svg>`,
    check: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    potion: (s = 26) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#1D2342" stroke-width="2" stroke-linejoin="round"><path d="M9 3h6M10 3v5l-4.5 8A3 3 0 0 0 8 21h8a3 3 0 0 0 2.5-5L14 8V3"/><path d="M7 15h10" stroke="#E8483B" stroke-width="3"/></svg>`
  };
  const STOP_STYLE = {
    start: ['#FFFFFF', '#1D2342', ICON.flag], grass: ['#5FAE48', '#FFFFFF', ICON.leaf], chest: ['#FFC93C', '#1D2342', ICON.chest],
    trainer: ['#1D2342', '#FFFFFF', (c) => ICON.person(c)], center: ['#FFFFFF', '#E8483B', ICON.heart], leader: ['#7B4FD6', '#FFE27A', (c) => ICON.crown(c)]
  };

  // ---------- Små byggstenar ----------
  const hpBar = (m) => {
    const pct = Math.max(0, Math.round(m.hp / maxHp(m) * 100));
    const col = pct > 50 ? '#3FA34D' : pct > 20 ? '#E9A23B' : '#D9534F';
    return `<span class="hp"><span style="width:${pct}%;background:${col}"></span></span>`;
  };
  const pill = (inner) => `<span class="adv-pill">${inner}</span>`;
  const stats = () => `<div class="adv-stats">
      ${pill(`${ICON.ball(26)}<span>${state.balls}</span>`)}
      ${pill(`${ICON.potion(24)}<span>${state.potions}</span>`)}
      ${pill(`${ICON.crown('#C9A227', 24)}<span>${state.badges.length}/4</span>`)}
    </div>`;

  // Ruta som visas ovanpå skärmen. Returnerar vilken knapp som trycktes.
  const modal = ({ title, text, pic, buttons = [['ok', 'Okej!', 'yellow']], say = true }) => new Promise((resolve) => {
    const box = document.createElement('div');
    box.className = 'adv-modal';
    box.innerHTML = `<div class="adv-card" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        ${pic ? `<div class="adv-modal-pic" style="background:${tint(BY_ID.get(pic).types[0], 30)}"><img src="${img(pic)}" alt=""></div>` : ''}
        <h2>${esc(title)}</h2>
        ${text ? `<p>${esc(text)}</p>` : ''}
        <div class="adv-modal-btns">${buttons.map(([k, label, cls]) => `<button type="button" class="btn ${cls || ''}" data-k="${k}">${label}</button>`).join('')}</div>
      </div>`;
    view.appendChild(box);
    if (say) speak(text ? `${title} ${text}` : title);
    box.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.k.startsWith('#')) { box.remove(); location.hash = b.dataset.k; return; }
      box.remove(); resolve(b.dataset.k);
    }));
    const first = box.querySelector('.btn.yellow') || box.querySelector('.btn');
    if (first) first.focus({ preventScroll: true });
  });

  // ---------- Välj första Pokémon ----------
  const STARTERS = [[1, 'Lugn och snäll. Ett frö växer på ryggen.'], [4, 'Modig och het. Har en eld på svansen.'], [7, 'Glad och snabb. Gömmer sig i sitt skal.']];
  const renderStart = () => {
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Tillbaka</a></div>
      <div class="quiz">
        <h1>Svantes äventyr</h1>
        <p class="lead">Välj din första Pokémon! <button type="button" class="btn round" id="sayStart" aria-label="Läs upp">${I.speaker}</button></p>
        <div class="starters">
          ${STARTERS.map(([id, txt]) => { const p = BY_ID.get(id); return `
            <button type="button" class="starter" data-id="${id}">
              <span class="starter-pic" style="background:${tint(p.types[0], 30)}"><img src="${img(id)}" alt=""></span>
              <span class="display">${esc(p.name)}</span>
              <span class="badge" style="background:${tint(p.types[0], 26)}"><span class="dot" style="background:${TYPES[p.types[0]][1]}"></span>${TYPES[p.types[0]][0]}</span>
              <span class="starter-txt">${txt}</span>
            </button>`; }).join('')}
        </div>
      </div>`;
    $('#sayStart', view).addEventListener('click', () => speak('Välj din första Pokémon! Bulbasaur, Charmander eller Squirtle.'));
    view.querySelectorAll('.starter').forEach((b) => b.addEventListener('click', async () => {
      const id = +b.dataset.id, n = BY_ID.get(id).name;
      speak(n);
      const ans = await modal({ title: `Vill du välja ${n}?`, pic: id, buttons: [['nej', 'Nej, vänta'], ['ja', `Ja, ${n}!`, 'yellow']], say: false });
      if (ans !== 'ja') return;
      state = fresh();
      state.team.push(make(id, 5));
      state.caught.push(id);
      save(); markSeen(id);
      await modal({ title: `Du valde ${n}!`, text: 'Nu börjar äventyret i Skogen. Lycka till!', pic: id, buttons: [['ok', 'Kör!', 'yellow']] });
      renderMap();
    }));
  };

  // ---------- Stigen ----------
  const blocking = (i) => (STOPS[i].kind === 'trainer' || STOPS[i].kind === 'leader') && !state.beaten.includes(i);
  const renderMap = () => {
    stopSpeaking();
    const pos = state.pos, cur = STOPS[pos];
    const d = STOPS.map((s, i) => `${i ? 'L' : 'M'}${s.x} ${s.y}`).join(' ');
    let btnLabel = 'Gå vidare!', btnOff = false, hint = '';
    if (blocking(pos)) { btnLabel = `Kämpa mot ${cur.who}!`; hint = `${cur.who} vill kämpa!`; }
    else if (pos === STOPS.length - 1) { btnLabel = 'Skogen är klar!'; btnOff = true; hint = 'Du har klarat Skogen! Fler områden kommer snart.'; }
    else {
      const nxt = STOPS[pos + 1].kind;
      hint = { grass: 'Nästa: högt gräs. Kanske en vild Pokémon?', chest: 'Nästa: en skattkista!', trainer: 'Nästa: en tränare vill kämpa!', center: 'Nästa: Pokémon-center. Där blir alla pigga.', leader: 'Nästa: Skogsledaren Ida!' }[nxt];
    }
    const mx = (x) => (4 + x * 0.92).toFixed(1), my = (y) => (7 + y * 0.86).toFixed(1);
    const canSearch = STOPS.some((s, i) => s.kind === 'grass' && i <= pos);
    view.innerHTML = `
      <div class="bar">
        <a class="btn" href="#spel">${I.back}Spel</a>
        ${stats()}
      </div>
      <div class="adv-head"><h1>Skogen</h1><span>Område 1 av 4</span></div>
      <div class="adv-map">
        <span class="tree" style="left:3%;top:6%;width:9%"></span><span class="tree" style="left:22%;top:20%;width:6%"></span>
        <span class="tree" style="left:56%;top:62%;width:7%"></span><span class="tree" style="left:70%;top:8%;width:8%"></span>
        <span class="tree" style="left:44%;top:72%;width:5%"></span><span class="tree" style="left:94%;top:70%;width:9%"></span>
        <svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="${d}" fill="none" stroke="#F3E3B5" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        </svg>
        ${STOPS.map((s, i) => {
          const [bg, fg, ic] = STOP_STYLE[s.kind];
          const done = i < pos || (i === pos && !blocking(i));
          const next = i === pos + 1 && !blocking(pos);
          const search = s.kind === 'grass' && i <= pos;
          const revisit = s.kind === 'center' && i <= pos;
          const label = search ? 'Leta här' : revisit ? 'Vila här' : LABEL[s.kind];
          return `<button type="button" class="stop ${s.kind}${next ? ' next' : ''}${done && !search && !revisit ? ' done' : ''}${search ? ' search' : ''}" data-i="${i}" style="left:${mx(s.x)}%;top:${my(s.y)}%"
              aria-label="${LABEL[s.kind]}${search ? ', leta efter Pokémon' : ''}">
              <span class="dotbig" style="background:${bg}">${ic(fg)}${i < pos && s.kind !== 'grass' ? `<span class="tick">${ICON.check}</span>` : ''}</span>
              <span class="stop-label">${label}</span>
            </button>`;
        }).join('')}
        <span class="me" style="left:${mx(cur.x)}%;top:${my(cur.y)}%"><span>Svante</span></span>
      </div>
      <div class="adv-foot">
        <p>${esc(hint)}${canSearch ? '<br><span class="small">Tryck på ett gräs du har gått förbi för att leta efter fler Pokémon.</span>' : ''}${state.pos >= 6 && state.team.some((m) => m.hp < maxHp(m)) ? '<br><span class="small">Trötta Pokémon? Tryck på Center för att vila.</span>' : ''}</p>
        <div class="adv-foot-btns">
          <button type="button" class="btn" id="teamBtn">${ICON.person('#1D2342', 24)}Laget</button>
          <button type="button" class="btn yellow big" id="go" ${btnOff ? 'disabled' : ''}>${esc(btnLabel)}${btnOff ? '' : I.next}</button>
        </div>
      </div>`;

    $('#teamBtn', view).addEventListener('click', renderTeam);
    $('#go', view).addEventListener('click', () => {
      if (blocking(state.pos)) { startBattle(state.pos); return; }
      if (state.pos >= STOPS.length - 1) return;
      state.pos++; save();
      arrive(state.pos);
    });
    view.querySelectorAll('.stop').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i, s = STOPS[i];
      if (s.kind === 'grass' && i <= state.pos) { renderWild(); return; }
      if (s.kind === 'center' && i <= state.pos) { healAll(); state.balls = Math.max(state.balls, 3); save(); renderMap(); modal({ title: 'Pokémon-center', text: 'Alla i laget är pigga igen!' }); return; }
      if (i === state.pos + 1 && !blocking(state.pos)) { $('#go', view).click(); return; }
      speak(LABEL[s.kind]);
    }));
  };

  const arrive = async (i) => {
    const s = STOPS[i];
    if (s.kind === 'grass') { renderMap(); await wait(reduced() ? 0 : 350); renderWild(); return; }
    renderMap();
    if (s.kind === 'chest') {
      if (state.opened.includes(i)) return;
      state.opened.push(i);
      const balls = Math.random() < 0.6;
      if (balls) state.balls += 3; else state.potions += 1;
      save(); renderMap();
      await modal({ title: 'Du hittade en skattkista!', text: balls ? 'Det låg 3 stjärnbollar i den.' : 'Det låg en dryck i den. Den gör en Pokémon pigg.' });
    } else if (s.kind === 'center') {
      healAll();
      state.balls = Math.max(state.balls, 3);
      save(); renderMap();
      await modal({ title: 'Pokémon-center', text: 'Alla i laget är pigga igen!' });
    } else if (s.kind === 'trainer' || s.kind === 'leader') {
      const ans = await modal({ title: `${s.who} vill kämpa!`, text: s.kind === 'leader' ? 'Vinn för att få Lövmärket!' : '', buttons: [['ok', 'Kör!', 'yellow']] });
      if (ans) startBattle(i);
    }
  };

  // ---------- Läsfrågor ----------
  const TYPE_LIST = Object.keys(TYPES);
  const typeName = (t) => TYPES[t][0];
  const firstSentences = (p, n) => {
    const parts = p.text.match(/[^.!?]+[.!?]/g) || [p.text];
    return parts.slice(0, n).map((s) => s.trim().split(p.name).join('Den')).join(' ').replace(/Den Den/g, 'Den');
  };
  const makeQuestion = (id) => {
    const p = BY_ID.get(id);
    const kinds = ['type', 'size', 'truth', 'who'];
    const kind = pick(kinds);
    if (kind === 'type') {
      const t = p.types[0];
      const others = shuffle(TYPE_LIST.filter((x) => !p.types.includes(x))).slice(0, 2);
      return { kind, text: `${p.name} är en ${typeName(t)}-Pokémon. ${firstSentences(p, 1)}`, q: `Vilken typ är ${p.name}?`,
        options: shuffle([t, ...others].map(typeName)), answer: typeName(t) };
    }
    if (kind === 'size') {
      const right = heightText(p.h);
      const alts = new Set([right]);
      for (const f of shuffle([0.3, 0.5, 2, 3, 5])) { const h = Math.max(10, Math.round(p.h * f / 10) * 10); alts.add(heightText(h)); if (alts.size === 3) break; }
      return { kind, text: `${p.name} är ${right} lång. ${heightCmp(p.h)}.`, q: `Hur lång är ${p.name}?`,
        options: shuffle([...alts]), answer: right };
    }
    if (kind === 'truth') {
      const truth = Math.random() < 0.5;
      const t = truth ? p.types[0] : pick(TYPE_LIST.filter((x) => !p.types.includes(x)));
      return { kind, text: `${firstSentences(p, 1)} ${p.name} är en ${typeName(t)}-Pokémon.`, q: 'Är det sant?',
        options: ['Sant', 'Falskt'], answer: truth ? 'Sant' : 'Falskt' };
    }
    const others = [];
    while (others.length < 2) { const o = SD.randId([id, ...others]); others.push(o); }
    return { kind: 'who', text: firstSentences(p, 2), q: 'Vem handlar det om?',
      options: shuffle([id, ...others].map((x) => BY_ID.get(x).name)), answer: p.name, hideName: true };
  };

  // ---------- Vild Pokémon ----------
  const renderWild = () => {
    stopSpeaking();
    const wild = rollWild();
    const p = BY_ID.get(wild.id);
    const [rareText, chance] = rarity(wild.w);
    const isNew = !state.caught.includes(wild.id);
    markSeen(wild.id);
    let wrong = 0, busy = false, question = makeQuestion(wild.id);

    const draw = () => {
      const hide = question.hideName;
      if (window.Aventyr) window.Aventyr.question = question; // används av testerna
      view.innerHTML = `
        <div class="bar">
          <button type="button" class="btn" id="run">${I.back}Spring iväg</button>
          <div class="adv-stats">${pill(`${ICON.ball(26)}<span id="ballN">${state.balls}</span> kvar`)}</div>
        </div>
        <div class="wild">
          <div class="scene">
            <div class="scene-info"><b class="display">${hide ? 'Vem är det?' : esc(p.name)}</b><span>Nivå ${wild.lvl} · ${rareText}</span></div>
            <div class="scene-mon" id="mon"><img src="${img(wild.id)}" alt="En vild Pokémon"></div>
            <div class="scene-ball" id="ball">${ICON.ball(64)}</div>
            ${isNew ? '<span class="scene-new">Ny för dig!</span>' : ''}
          </div>
          <div class="ask">
            <h1>${hide ? 'En vild Pokémon dök upp!' : `En vild ${esc(p.name)} dök upp!`}</h1>
            <div class="panel ask-card">
              <div class="ask-top"><span>Läs och svara rätt, så får du kasta!</span>
                <button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
              <p class="read-text" id="qtext">${wordsHtml(question.text)}</p>
              <p class="ask-q">${esc(question.q)}</p>
            </div>
            <div class="ask-opts">${question.options.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
            <div class="feedback" id="fb" aria-live="polite"></div>
          </div>
        </div>`;
      const words = [...view.querySelectorAll('.w')];
      const clear = () => words.forEach((w) => w.classList.remove('hl'));
      $('#read', view).addEventListener('click', () => speak(`${question.text} ${question.q}`, {
        onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
      words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
      $('#run', view).addEventListener('click', () => { if (!busy) renderMap(); });
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => answer(b)));
    };

    const answer = async (b) => {
      if (busy) return;
      const fb = $('#fb', view);
      if (b.dataset.o !== question.answer) {
        wrong++;
        b.classList.add('wrong'); b.disabled = true;
        if (wrong >= 2) {
          busy = true;
          fb.textContent = `${p.name} sprang iväg!`;
          await modal({ title: `${p.name} sprang iväg!`, text: 'Det gör inget. Det finns fler i gräset.', pic: wild.id });
          renderMap(); return;
        }
        fb.className = 'feedback'; fb.textContent = 'Inte riktigt. Här kommer en ny fråga!';
        speak('Inte riktigt. Här kommer en ny fråga!');
        busy = true; await wait(1400); busy = false;
        question = makeQuestion(wild.id); draw(); return;
      }
      b.classList.add('right');
      if (state.balls <= 0) {
        busy = true;
        await modal({ title: 'Du har inga stjärnbollar!', text: 'Hitta fler i kistor, vinn mot tränare eller gå till ett Pokémon-center.' });
        renderMap(); return;
      }
      busy = true;
      state.balls--; save();
      $('#ballN', view).textContent = state.balls;
      fb.className = 'feedback good'; fb.textContent = 'Rätt! Kasta!';
      speak('Rätt! Kasta!');
      const ball = $('#ball', view), mon = $('#mon', view);
      ball.classList.add('throw');
      await wait(reduced() ? 100 : 650);
      mon.classList.add('inside');
      ball.classList.add('wiggle');
      await wait(reduced() ? 300 : 2100);
      if (Math.random() < chance) {
        ball.classList.add('caught');
        const m = make(wild.id, wild.lvl);
        const toTeam = state.team.length < 6;
        (toTeam ? state.team : state.box).push(m);
        if (!state.caught.includes(wild.id)) state.caught.push(wild.id);
        save();
        const ans = await modal({ title: `Hurra! Du fångade ${p.name}!`, pic: wild.id,
          text: toTeam ? `${p.name} är nu med i ditt lag.` : `Laget är fullt, så ${p.name} får vila i lådan.`,
          buttons: [[`#p-${wild.id}`, `Läs om ${esc(p.name)}`], ['ok', 'Till stigen', 'yellow']] });
        if (ans === 'ok') renderMap();
      } else {
        ball.classList.remove('throw', 'wiggle'); mon.classList.remove('inside');
        fb.className = 'feedback'; fb.textContent = 'Åh nej, den kom loss! Svara på en ny fråga.';
        speak('Åh nej, den kom loss!');
        await wait(1600); busy = false;
        question = makeQuestion(wild.id); draw();
      }
    };
    draw();
  };

  // ---------- Strid ----------
  const startBattle = (stopIndex) => {
    stopSpeaking();
    const stop = STOPS[stopIndex];
    const foes = stop.team.map(([id, lvl]) => make(id, lvl));
    let fi = 0;
    let me = state.team.find((m) => m.hp > 0);
    if (!me) { healAll(); me = state.team[0]; }
    let busy = false;

    const side = (m, who) => `
      <div class="fighter ${who}">
        <div class="f-info"><div class="f-top"><b class="display">${esc(name(m))}</b><span>Nivå ${m.lvl}</span></div>${hpBar(m)}
          <span class="f-sub">${who === 'foe' ? esc(stop.who) : `${m.hp} / ${maxHp(m)}`}</span></div>
        <div class="f-pic" id="${who}Pic"><img src="${img(m.id)}" alt="${esc(name(m))}"></div>
      </div>`;
    const draw = (msg) => {
      const foe = foes[fi];
      view.innerHTML = `
        <div class="bar">
          <span class="adv-pill">${ICON.person('#1D2342', 24)}${esc(stop.who)} · ${foes.filter((f) => f.hp > 0).length} kvar</span>
          ${stats()}
        </div>
        <div class="arena">${side(foe, 'foe')}${side(me, 'mine')}</div>
        <div class="panel msg"><p id="msg">${esc(msg || `Vad ska ${name(me)} göra?`)}</p>
          <button type="button" class="btn round" id="sayMsg" aria-label="Läs högt">${I.speaker}</button></div>
        <div class="actions">
          ${movesFor(me.id).map((mv, k) => `<button type="button" class="move" data-k="${k}" style="background:${tint(mv.type, 30)}">
            <span class="display">${mv.name}</span><span class="mt"><span class="dot" style="background:${TYPES[mv.type][1]}"></span>${typeName(mv.type)}</span></button>`).join('')}
          <button type="button" class="act" id="swap">Byt Pokémon</button>
          <button type="button" class="act" id="potion">${ICON.potion()} Dryck (${state.potions})</button>
        </div>`;
      $('#sayMsg', view).addEventListener('click', () => speak($('#msg', view).textContent));
      view.querySelectorAll('.move').forEach((b) => b.addEventListener('click', () => turn(movesFor(me.id)[+b.dataset.k])));
      $('#swap', view).addEventListener('click', swap);
      $('#potion', view).addEventListener('click', usePotion);
    };
    const say = async (text, ms = 1300) => { const el = $('#msg', view); if (el) el.textContent = text; await wait(reduced() ? 500 : ms); };
    const lock = (on) => { busy = on; view.querySelectorAll('.actions button').forEach((b) => { b.disabled = on; }); };
    const refresh = () => {
      const foe = foes[fi];
      const fs = view.querySelector('.fighter.foe'), ms = view.querySelector('.fighter.mine');
      if (fs) fs.querySelector('.hp').outerHTML = hpBar(foe);
      if (ms) { ms.querySelector('.hp').outerHTML = hpBar(me); ms.querySelector('.f-sub').textContent = `${me.hp} / ${maxHp(me)}`; }
    };
    const hit = async (who) => { const el = $(`#${who}Pic`, view); if (!el) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); await wait(reduced() ? 0 : 450); };
    const attack = async (att, def, mv, defWho) => {
      await say(`${name(att)} använder ${mv.name}!`, 1000);
      const e = effect(mv.type, BY_ID.get(def.id).types);
      const dmg = Math.max(2, Math.round((4 + att.lvl * 1.2) * mv.power * e * Math.sqrt(atkStat(att) / defStat(def)) * (0.85 + Math.random() * 0.15)));
      await hit(defWho);
      def.hp = Math.max(0, def.hp - dmg);
      refresh();
      if (e > 1) await say('Det var superbra!', 1100);
      else if (e < 1) await say('Det gick inte så bra…', 1100);
    };
    const enemyTurn = async () => {
      const foe = foes[fi];
      await attack(foe, me, pick(movesFor(foe.id)), 'mine');
      if (me.hp <= 0) {
        await say(`${name(me)} är trött och behöver vila.`, 1500);
        const next = state.team.find((m) => m.hp > 0);
        if (!next) { await lose(); return false; }
        me = next; save(); draw(`Kör, ${name(me)}!`);
        lock(true); await wait(900); lock(false);
      }
      return true;
    };
    const gainXp = async (foe) => {
      const gain = foe.lvl * 7;
      const msgs = [];
      for (const m of state.team) {
        if (m.hp <= 0) continue;
        m.xp += m === me ? gain : Math.ceil(gain / 2);
        while (m.xp >= m.lvl * 10) {
          m.xp -= m.lvl * 10;
          const before = maxHp(m);
          m.lvl++;
          m.hp = Math.min(maxHp(m), m.hp + (maxHp(m) - before) + 3);
          msgs.push(`${name(m)} blev starkare! Nivå ${m.lvl}!`);
        }
      }
      save();
      for (const t of msgs) { refresh(); await say(t, 1500); }
    };
    const turn = async (mv) => {
      if (busy) return;
      lock(true);
      const foe = foes[fi];
      await attack(me, foe, mv, 'foe');
      if (foe.hp <= 0) {
        await say(`${name(foe)} är trött!`, 1200);
        await gainXp(foe);
        fi++;
        if (fi >= foes.length) { await win(); return; }
        draw(`${stop.who} skickar ut ${name(foes[fi])}!`);
        lock(true); await wait(1300); lock(false);
        $('#msg', view).textContent = `Vad ska ${name(me)} göra?`;
        return;
      }
      if (!(await enemyTurn())) return;
      $('#msg', view) && ($('#msg', view).textContent = `Vad ska ${name(me)} göra?`);
      save(); lock(false);
    };
    const swap = async () => {
      if (busy) return;
      const options = state.team.filter((m) => m !== me && m.hp > 0);
      if (!options.length) { toast('Ingen annan i laget orkar kämpa just nu.'); return; }
      const ans = await modal({ title: 'Vem ska kämpa?', say: false,
        buttons: [...options.map((m) => [String(m.uid), `${esc(name(m))} (nivå ${m.lvl})`]), ['x', 'Avbryt']] });
      if (ans === 'x') return;
      me = state.team.find((m) => String(m.uid) === ans);
      draw(`Kör, ${name(me)}!`);
      lock(true); await wait(900);
      if (await enemyTurn()) { $('#msg', view).textContent = `Vad ska ${name(me)} göra?`; lock(false); }
    };
    const usePotion = async () => {
      if (busy) return;
      if (state.potions <= 0) { toast('Du har ingen dryck. Leta i kistor!'); return; }
      if (me.hp >= maxHp(me)) { toast(`${name(me)} är redan pigg.`); return; }
      lock(true);
      state.potions--;
      me.hp = Math.min(maxHp(me), me.hp + 25);
      save(); draw(`${name(me)} dricker och blir piggare!`);
      lock(true); await wait(1200);
      if (await enemyTurn()) { $('#msg', view).textContent = `Vad ska ${name(me)} göra?`; lock(false); }
    };
    const win = async () => {
      state.beaten.push(stopIndex);
      state.team.forEach((m) => { if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + Math.round(maxHp(m) * 0.3)); });
      state.balls += 2;
      if (stop.kind === 'leader') state.badges.push('skog');
      save();
      if (stop.kind === 'leader') {
        await modal({ title: `Du vann mot ${stop.who}!`, text: `Du fick ${stop.badge} och 2 stjärnbollar! Skogen är klar. Fler områden kommer snart.`, buttons: [['ok', 'Hurra!', 'yellow']] });
      } else {
        await modal({ title: 'Du vann!', text: `${stop.who} gav dig 2 stjärnbollar.` });
      }
      renderMap();
    };
    const lose = async () => {
      state.pos = Math.max(0, stopIndex - 2);
      healAll();
      save();
      await modal({ title: 'Alla i laget är trötta.', text: 'Ni går tillbaka två steg och vilar. Sedan får du försöka igen!', buttons: [['ok', 'Okej', 'yellow']] });
      renderMap();
    };
    draw(`${stop.who} skickar ut ${name(foes[0])}!`);
    lock(true);
    setTimeout(() => { if ($('#msg', view)) { $('#msg', view).textContent = `Vad ska ${name(me)} göra?`; lock(false); } }, reduced() ? 300 : 1500);
  };

  // ---------- Laget ----------
  const card = (m, where, i) => `
    <div class="tm${where === 'team' && i === 0 ? ' lead' : ''}">
      <span class="tm-pic" style="background:${tint(BY_ID.get(m.id).types[0], 30)}"><img src="${img(m.id)}" alt=""></span>
      <span class="tm-info"><b class="display">${esc(name(m))}</b><span>Nivå ${m.lvl}${where === 'team' && i === 0 ? ' · Först i striden' : ''}${m.hp <= 0 ? ' · Trött' : ''}</span>${hpBar(m)}</span>
      <span class="tm-btns">
        ${where === 'team' && i > 0 ? `<button type="button" class="btn" data-first="${m.uid}">Först</button>` : ''}
        ${where === 'team' && state.team.length > 1 ? `<button type="button" class="btn" data-rest="${m.uid}">Vila</button>` : ''}
        ${where === 'box' ? `<button type="button" class="btn" data-join="${m.uid}" ${state.team.length >= 6 ? 'disabled' : ''}>Ta med</button>` : ''}
      </span>
    </div>`;
  const renderTeam = () => {
    stopSpeaking();
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toMap">${I.back}Stigen</button>${stats()}</div>
      <div class="adv-head"><h1>Mitt lag</h1><span>${state.team.length} av 6</span></div>
      <div class="team-grid">${state.team.map((m, i) => card(m, 'team', i)).join('')}</div>
      <div class="adv-head"><h2>Vilar i lådan</h2><span>Fångade: ${state.caught.length} av 151</span></div>
      ${state.box.length ? `<div class="team-grid">${state.box.map((m, i) => card(m, 'box', i)).join('')}</div>` : '<p class="hint" style="font-size:18px">Här hamnar Pokémon när laget är fullt.</p>'}
      <p style="text-align:center;margin-top:24px"><button type="button" class="btn" id="reset">Börja om äventyret</button></p>`;
    $('#toMap', view).addEventListener('click', renderMap);
    view.querySelectorAll('[data-first]').forEach((b) => b.addEventListener('click', () => {
      const i = state.team.findIndex((m) => String(m.uid) === b.dataset.first);
      state.team.unshift(...state.team.splice(i, 1)); save(); renderTeam();
    }));
    view.querySelectorAll('[data-rest]').forEach((b) => b.addEventListener('click', () => {
      const i = state.team.findIndex((m) => String(m.uid) === b.dataset.rest);
      state.box.push(...state.team.splice(i, 1)); save(); renderTeam();
    }));
    view.querySelectorAll('[data-join]').forEach((b) => b.addEventListener('click', () => {
      if (state.team.length >= 6) return;
      const i = state.box.findIndex((m) => String(m.uid) === b.dataset.join);
      state.team.push(...state.box.splice(i, 1)); save(); renderTeam();
    }));
    $('#reset', view).addEventListener('click', async () => {
      const ans = await modal({ title: 'Vill du börja om?', text: 'Alla fångade Pokémon i äventyret försvinner. SvanteDex påverkas inte.', say: false,
        buttons: [['nej', 'Nej, fortsätt'], ['ja', 'Ja, börja om']] });
      if (ans !== 'ja') return;
      state = fresh(); save(); renderStart();
    });
  };

  window.Aventyr = {
    render: () => { if (!state.team.length) renderStart(); else renderMap(); }
  };
  // Om appen öppnades direkt på äventyret hann app.js visa sidan innan den här filen laddades.
  if (location.hash === '#aventyr') window.Aventyr.render();
})();
