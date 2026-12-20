// Lillemors trädgård: en sidostig i Skogen leder hit. Lillemor är Morfar Anders fru och älskar att odla.
// Man sår, vattnar en gång om dagen och skördar. Plantor dör aldrig, de växer bara inte de dagar man glömmer.
// Gräs-Pokémon kommer på besök och kan följa med. Blommor blir möbler i Mitt hus, grönsaker blir middag i Köket.
// Slöjdboden finns men är inte öppen än.
// Sparas i svantedex-p<id>-tradgard (standard {}):
// { v: 1, met, quest: [hittade saker], seeds: { frö: antal }, boxes: [{ seed, water, last }], basket: { frö: antal },
//   harvests, kinds: [skördade sorter], visit: { day, id, done }, joined, lmHouse, helped: [{ from, day }], gave: { day, seed }, helps, dinners,
//   carl: antal bananer som Professor Carl har fått }
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, esc, speak, stopSpeaking, I, view, img, BY_ID, $, toast, markSeen, wordsHtml } = SD;
  const MYID = String(PR.activeId());
  const keyOf = (pid) => `svantedex-p${pid}-tradgard`;
  const rd = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch (e) { return fb; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const obj = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const arr = (v) => Array.isArray(v) ? v : [];
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const LV = () => PR.textLevel();
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const SFX = (n) => { if (window.Sfx) window.Sfx.play(n); };
  const winter = () => [10, 11, 0, 1, 2].includes(new Date().getMonth());

  // ---------- Sparat ----------
  const readG = (pid = MYID) => {
    const o = obj(rd(keyOf(pid), {}));
    return {
      v: 1, met: !!o.met, quest: arr(o.quest), seeds: obj(o.seeds), basket: obj(o.basket),
      boxes: arr(o.boxes).map((b) => ({ seed: obj(b).seed || null, water: +obj(b).water || 0, last: obj(b).last || '' })),
      harvests: +o.harvests || 0, kinds: arr(o.kinds), visit: o.visit && typeof o.visit === 'object' ? o.visit : null,
      joined: +o.joined || 0, lmHouse: !!o.lmHouse, helped: arr(o.helped), gave: obj(o.gave), helps: +o.helps || 0, dinners: +o.dinners || 0, carl: +o.carl || 0
    };
  };
  const saveG = (g, pid = MYID) => wr(keyOf(pid), g);

  // ---------- Frön och plantor ----------
  // id: [namn, dagar att växa, sort (gron|blomma), färg, möbel man får första gången]
  const PLANTS = {
    radisa: ['Rädisa', 1, 'gron', '#E8483B', null],
    morot: ['Morot', 2, 'gron', '#F28C28', null],
    jordgubbe: ['Jordgubbe', 2, 'gron', '#D62B4A', null],
    tulpan: ['Tulpan', 2, 'blomma', '#E8679E', 'g-tulpaner'],
    solros: ['Solros', 3, 'blomma', '#F7C72C', 'g-solros'],
    pumpa: ['Pumpa', 4, 'gron', '#F28C28', 'g-pumpa'],
    // Banan: fröet hittar man hos Mankey på Stranden eller i en flaskpost. Professor Carl älskar bananer.
    banan: ['Banan', 5, 'gron', '#F7D33C', null],
    // Drakfrukt: fröet köper man på flytande marknaden i Lyktstaden (akt 2). Det blir en kaktus i Mitt hus.
    drakfrukt: ['Drakfrukt', 3, 'gron', '#E8679E', 'g-drakfrukt']
  };
  const plural = { radisa: 'rädisor', morot: 'morötter', jordgubbe: 'jordgubbar', tulpan: 'tulpaner', solros: 'solrosor', pumpa: 'pumpor', banan: 'bananer', drakfrukt: 'drakfrukter' };
  // Lillemor ger ett nytt frö varje dag. De sista sorterna kommer när man har skördat lite.
  const dailySeed = (g) => {
    const open = ['radisa', 'morot', 'tulpan', 'jordgubbe', ...(g.harvests >= 2 ? ['solros'] : []), ...(g.harvests >= 4 ? ['pumpa'] : [])];
    const d = new Date(); return open[(d.getDate() + d.getMonth()) % open.length];
  };
  // Fler lådor ju mer man skördar.
  const boxesFor = (g) => 1 + (g.harvests >= 1 ? 1 : 0) + (g.harvests >= 5 ? 1 : 0) + (g.harvests >= 10 ? 1 : 0);
  // En planta är färdig när den har fått vatten tillräckligt många dagar och har sovit en natt efter sista vattningen.
  const wateredToday = (b) => b.last === today();
  const need = (b) => PLANTS[b.seed][1];
  const full = (b) => !!b.seed && b.water >= need(b);
  const ready = (b) => full(b) && !wateredToday(b);
  const thirsty = (b) => !!b.seed && !full(b) && !wateredToday(b);
  const stage = (b) => { if (!b.seed) return -1; if (ready(b)) return 3; return b.water === 0 ? 0 : b.water * 2 >= need(b) ? 2 : 1; };

  // ---------- Bilder ----------
  const LILLEMOR = { skin: '#F6D2B8', hairStyle: 'lugg', hair: '#BFC3CC', head: null, face: 'glasogon', shirt: '#5FAE48', pants: '#3D5A8A', neck: '#E8679E', tall: true };
  const lillemor = (w = 110) => `<span class="tg-lm">${PR.avatar(LILLEMOR, w)}</span>`;
  const plantSvg = (b, size = 90) => {
    const s = stage(b), c = b.seed ? PLANTS[b.seed][3] : '#5FAE48', flower = b.seed && PLANTS[b.seed][2] === 'blomma';
    let p = '';
    if (s === 0) p = '<ellipse cx="50" cy="66" rx="6" ry="3" fill="#6B4423"/>';
    else if (s === 1) p = '<path d="M50 70V56" stroke="#4E9A3B" stroke-width="4" stroke-linecap="round"/><path d="M50 58c-8-2-12-8-10-12 6 0 10 6 10 12zM50 60c8-2 12-8 10-12-6 0-10 6-10 12z" fill="#5FAE48"/>';
    else if (s === 2) p = '<path d="M50 70V38" stroke="#4E9A3B" stroke-width="4" stroke-linecap="round"/><path d="M50 56c-12-2-18-10-16-16 8 0 14 8 16 16zM50 50c12-2 18-10 16-16-8 0-14 8-16 16z" fill="#5FAE48"/>' + (flower ? `<circle cx="50" cy="36" r="5" fill="${c}" opacity=".6"/>` : '');
    else if (s === 3) {
      p = '<path d="M50 70V34" stroke="#4E9A3B" stroke-width="4" stroke-linecap="round"/><path d="M50 58c-12-2-18-10-16-16 8 0 14 8 16 16zM50 52c12-2 18-10 16-16-8 0-14 8-16 16z" fill="#5FAE48"/>';
      if (b.seed === 'solros') p += '<g>' + Array.from({ length: 10 }, (_, k) => `<ellipse cx="50" cy="18" rx="5" ry="10" fill="#F7C72C" transform="rotate(${k * 36} 50 30)"/>`).join('') + '<circle cx="50" cy="30" r="8" fill="#6B4423"/></g>';
      else if (b.seed === 'tulpan') p += `<path d="M38 34c0-12 6-16 12-16s12 4 12 16c-4 4-20 4-24 0z" fill="${c}"/><path d="M44 22l6 8 6-8" fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"/>`;
      else if (b.seed === 'pumpa') p += '<ellipse cx="50" cy="62" rx="22" ry="14" fill="#F28C28"/><path d="M40 52v20M60 52v20M50 48v28" stroke="#D86E12" stroke-width="2"/><rect x="47" y="42" width="6" height="8" rx="2" fill="#6B4423"/>';
      else if (b.seed === 'banan') p = '<path d="M50 72V26" stroke="#8E6C4A" stroke-width="6" stroke-linecap="round"/><path d="M50 28C36 14 18 18 10 28 26 24 38 26 50 32zM50 28C64 14 82 18 90 28 74 24 62 26 50 32zM50 30C44 16 50 6 56 4 54 14 54 22 50 32z" fill="#5FAE48"/><path d="M52 34c6 2 10 8 10 16-2-6-6-10-10-12zM48 34c-6 2-10 8-10 16 2-6 6-10 10-12zM50 36c4 4 4 12 2 18-1-6-2-12-2-18z" fill="#F7D33C" stroke="#C9A227" stroke-width="1"/>';
      else if (b.seed === 'drakfrukt') p = '<path d="M50 72V40M50 58L36 50V36M50 52l14-8V30" stroke="#5FAE48" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="36" cy="32" rx="6" ry="8" fill="#E8679E"/><ellipse cx="64" cy="26" rx="6" ry="8" fill="#E8679E"/><ellipse cx="50" cy="36" rx="5" ry="7" fill="#E8679E"/>';
      else if (b.seed === 'jordgubbe') p += `<path d="M38 40c-4 6 0 14 6 12 4-2 4-10-6-12zM62 40c4 6 0 14-6 12-4-2-4-10 6-12z" fill="${c}"/><circle cx="50" cy="30" r="5" fill="#fff"/><circle cx="50" cy="30" r="2" fill="#F7C72C"/>`;
      else p += `<path d="M44 64c0-10 2-18 6-20 4 2 6 10 6 20z" fill="${c}"/>`;
    }
    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${p}</svg>`;
  };
  const seedIcon = (id, s = 34) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3" fill="#F3E3B5" stroke="#8E6C4A" stroke-width="1.5"/><circle cx="12" cy="12" r="4.5" fill="${PLANTS[id][3]}"/></svg>`;
  const ITEMS_ART = {
    kanna: '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path d="M5 9h10v10H5z" fill="#3D8BEA"/><path d="M15 11l6-4" stroke="#3D8BEA" stroke-width="2.5" stroke-linecap="round"/><path d="M7 9a3 3 0 0 1 6 0" fill="none" stroke="#1D5FAE" stroke-width="2"/></svg>',
    frop: '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><rect x="6" y="4" width="12" height="16" rx="2" fill="#F3E3B5" stroke="#8E6C4A" stroke-width="1.5"/><circle cx="12" cy="11" r="3.5" fill="#E8679E"/></svg>',
    spade: '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path d="M12 3v11" stroke="#8E6C4A" stroke-width="2.5" stroke-linecap="round"/><path d="M8 13h8l-1 6c-2 2-4 2-6 0z" fill="#9AA3BF"/></svg>'
  };

  // ---------- Läs upp ----------
  const talk = (text) => `<div class="tg-talk">${lillemor()}<div class="tg-bubble"><p class="read-text">${wordsHtml(text)}</p><button type="button" class="btn round" id="tgRead" aria-label="Läs upp">${I.speaker}</button></div></div>`;
  const bindTalk = (text) => {
    const words = [...view.querySelectorAll('.tg-bubble .w')];
    const clear = () => words.forEach((w) => w.classList.remove('hl'));
    const b = $('#tgRead', view);
    if (b) b.addEventListener('click', () => speak(text, { onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
    words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
  };
  let back = '#';
  const bar = () => `<div class="bar"><a class="btn" href="${back}">${I.back}${back === '#aventyr' ? 'Till stigen' : back === '#hus' ? 'Mitt hus' : 'Hem'}</a><span></span></div>`;

  // ---------- Första besöket: hitta tre saker ----------
  const PLACES = [['banken', 'Bänken'], ['appel', 'Äppelträdet'], ['brunn', 'Brunnen'], ['bod', 'Boden'], ['ros', 'Rosenbusken']];
  const QUEST = [
    { id: 'kanna', name: 'vattenkannan', at: 'brunn', latt: 'Kannan står vid brunnen.', mellan: 'Vattenkannan står där man hämtar vatten.', svar: 'Jag fyllde vattenkannan med vatten i morse, och sedan glömde jag den där jag fyllde den.' },
    { id: 'frop', name: 'fröpåsen', at: 'banken', latt: 'Påsen ligger på bänken.', mellan: 'Fröpåsen ligger där jag sitter och vilar.', svar: 'Jag satte mig och vilade en stund i solen, och då lade jag fröpåsen bredvid mig.' },
    { id: 'spade', name: 'spaden', at: 'appel', latt: 'Spaden är vid trädet.', mellan: 'Spaden står vid trädet med röda äpplen.', svar: 'Spaden lutar mot det stora trädet, det som får röda frukter på hösten.' }
  ];
  const renderQuest = () => {
    const g = readG(), next = QUEST.find((q) => !g.quest.includes(q.id));
    if (!next) {
      g.met = true; g.boxes = [{ seed: null, water: 0, last: '' }]; ['radisa', 'morot', 'tulpan'].forEach((k) => { g.seeds[k] = (+g.seeds[k] || 0) + 1; }); saveG(g);
      SFX('catch');
      const text = `Tack, ${ME.name}! Nu har jag allt. Här får du en egen odlingslåda och tre frön: en rädisa, en morot och en tulpan. Kom och vattna varje dag, så växer de!`;
      view.innerHTML = `${bar()}<section class="panel tg-box"><h1>Tack för hjälpen!</h1>${talk(text)}<div class="tg-found">${QUEST.map((q) => `<span>${ITEMS_ART[q.id]}</span>`).join('')}</div><button type="button" class="btn yellow big" id="tgStart">Till min låda</button></section>`;
      bindTalk(text); speak(text);
      $('#tgStart', view).addEventListener('click', () => renderGarden());
      return;
    }
    const first = !g.quest.length;
    const text = (first ? `Hej ${ME.name}! Vad roligt att du hittade hit. Jag är Lillemor, och det här är min trädgård. Men jag har tappat bort tre saker. Kan du hjälpa mig? ` : '') + `Var är ${next.name}? ${next[LV()]}`;
    const opts = [next.at, ...PLACES.map(([p]) => p).filter((p) => p !== next.at).sort(() => Math.random() - 0.5).slice(0, LV() === 'latt' ? 1 : 2)].sort(() => Math.random() - 0.5);
    view.innerHTML = `${bar()}<section class="panel tg-box"><h1>Lillemors trädgård</h1>${talk(text)}
      <p class="tg-q">Var letar du?</p>
      <div class="tg-opts">${opts.map((p) => `<button type="button" class="btn big tg-opt" data-p="${p}">${PLACES.find(([x]) => x === p)[1]}</button>`).join('')}</div>
      <p class="tg-count">${QUEST.map((q) => `<span class="${g.quest.includes(q.id) ? 'got' : ''}">${ITEMS_ART[q.id]}</span>`).join('')}</p></section>`;
    bindTalk(text);
    let firstTry = true;
    view.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.p !== next.at) {
        if (firstTry) PR.skillResult('read', false); firstTry = false;
        b.classList.add('wrong'); b.disabled = true; SFX('wrong'); speak('Där var den inte. Läs igen!'); toast('Där var den inte. Läs igen!'); return;
      }
      if (firstTry) PR.skillResult('read', true);
      SFX('right'); g.quest.push(next.id); saveG(g);
      const t = `Du hittade ${next.name}!`; toast(t); speak(t);
      setTimeout(renderQuest, 900);
    }));
  };

  // ---------- Trädgården ----------
  const VISITORS = [43, 69, 1, 12, 46, 102, 114, 48];
  const hasBloom = (g) => g.boxes.some((b) => b.seed && stage(b) >= 2);
  const todaysVisit = (g) => {
    if (g.visit && g.visit.day === today()) return g.visit;
    if (!hasBloom(g)) return null;
    const v = { day: today(), id: pick(VISITORS), done: false };
    g.visit = v; saveG(g);
    return v;
  };
  const others = () => { const l = obj(rd('svantedex-profiles', {})); return arr(l.list).filter((p) => String(p.id) !== MYID); };

  const renderGarden = (msg) => {
    stopSpeaking();
    const g = readG();
    while (g.boxes.length < boxesFor(g)) g.boxes.push({ seed: null, water: 0, last: '' });
    // Hälsningar från syskon som har vattnat
    const helped = g.helped.filter((h) => h && h.from);
    if (helped.length) { g.helped = []; }
    // Dagens frö från Lillemor
    let gift = null;
    if (g.gave.day !== today()) { gift = dailySeed(g); g.seeds[gift] = (+g.seeds[gift] || 0) + 1; g.gave = { day: today(), seed: gift }; }
    saveG(g);
    const visit = todaysVisit(g);
    const needWater = g.boxes.filter(thirsty).length;
    const anyReady = g.boxes.some(ready);
    const empty = g.boxes.some((b) => !b.seed) && Object.values(g.seeds).some((n) => n > 0);
    const text = msg || [
      helped.length ? `${[...new Set(helped.map((h) => h.from))].join(' och ')} har vattnat åt dig. Så snällt!` : '',
      gift ? `Hej ${ME.name}! I dag får du ett frö av mig: ${PLANTS[gift][0].toLowerCase()}.` : `Hej igen, ${ME.name}!`,
      g.seeds.banan > 0 && !g.kinds.includes('banan') && !g.boxes.some((b) => b.seed === 'banan') ? 'Oj, ett bananfrö! Det växer bara i mitt varma växthus, och det tar fem dagar. Visste du att Professor Carl älskar bananer?' : '',
      g.seeds.drakfrukt > 0 && !g.kinds.includes('drakfrukt') && !g.boxes.some((b) => b.seed === 'drakfrukt') ? 'Ett drakfruktsfrö från Lyktstaden! Så spännande. Det blir en kaktus med rosa frukter. Den tar tre dagar.' : '',
      anyReady ? 'Något är färdigt! Tryck på det för att skörda.' : needWater ? 'Plantorna är törstiga. Tryck på Vattna.' : empty ? 'Du har en tom låda. Tryck på plustecknet och så ett frö.' : 'Nu får plantorna växa i natt. Kom tillbaka i morgon!',
      visit && !visit.done ? `Titta, en ${BY_ID.get(visit.id).name} har kommit på besök!` : ''
    ].filter(Boolean).join(' ');
    const sibs = others().map((p) => ({ p, g: readG(p.id) })).filter((x) => x.g.met && x.g.boxes.some(thirsty));
    view.innerHTML = `${bar()}
      <div class="tg-head"><h1>Lillemors trädgård</h1><span class="tg-basket">${Object.entries(g.basket).filter(([, n]) => n > 0).map(([id, n]) => `<span>${seedIcon(id, 24)} ${n} ${esc(n === 1 ? PLANTS[id][0].toLowerCase() : plural[id])}</span>`).join('') || '<span>Korgen är tom</span>'}</span></div>
      <div class="tg-scene${winter() ? ' winter' : ''}">
        ${winter() ? '<span class="tg-glass" aria-hidden="true"></span>' : ''}
        <span class="tg-scene-lm">${lillemor(90)}</span>
        <button type="button" class="tg-shed" id="tgShed" aria-label="Slöjdboden"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M10 46L50 14l40 32z" fill="#B5651D"/><rect x="18" y="44" width="64" height="48" fill="#C0392B"/><rect x="42" y="60" width="16" height="32" fill="#7A3B12"/><rect x="24" y="54" width="12" height="10" fill="#BFE3F5"/><rect x="64" y="54" width="12" height="10" fill="#BFE3F5"/><rect x="26" y="30" width="48" height="12" rx="2" fill="#FFF6DB"/></svg><span>Slöjdboden</span><small>Öppnar snart</small></button>
        ${window.Pussel && window.Pussel.available('tradgard') ? `<button type="button" class="tg-piece" id="tgPiece" aria-label="Något glittrar">${window.Pussel.symbol('tradgard', 44)}</button>` : ''}
        ${visit && !visit.done ? `<button type="button" class="tg-visitor" id="tgVisit" aria-label="${esc(BY_ID.get(visit.id).name)} på besök"><img src="${img(visit.id)}" alt=""></button>` : ''}
        <div class="tg-boxes">${g.boxes.map((b, i) => `
          <div class="tg-plot${ready(b) ? ' ready' : ''}">
            <button type="button" class="tg-plant" data-box="${i}" aria-label="${b.seed ? `${PLANTS[b.seed][0]}${ready(b) ? ', färdig att skörda' : ''}` : 'Tom låda'}">${b.seed ? plantSvg(b) : '<span class="tg-empty">+</span>'}</button>
            <span class="tg-soil"></span>
            <span class="tg-label">${b.seed ? `${PLANTS[b.seed][0]}${ready(b) ? ' · Skörda!' : ` · ${'💧'.repeat(Math.min(b.water, need(b)))}${'○'.repeat(Math.max(0, need(b) - b.water))}`}` : 'Tom låda'}</span>
            ${b.seed && !full(b) ? `<button type="button" class="btn tg-water${wateredToday(b) ? ' done' : ''}" data-water="${i}" ${wateredToday(b) ? 'disabled' : ''}>${ITEMS_ART.kanna}${wateredToday(b) ? 'Vattnad' : 'Vattna'}</button>` : b.seed && !ready(b) ? '<span class="tg-soon">Klar i morgon!</span>' : ''}
          </div>`).join('')}</div>
      </div>
      ${talk(text)}
      <div class="tg-seeds"><b>Dina frön:</b> ${Object.entries(g.seeds).filter(([, n]) => n > 0).map(([id, n]) => `<span>${seedIcon(id, 26)} ${n} ${esc(PLANTS[id][0].toLowerCase())}</span>`).join('') || 'Inga frön just nu. Lillemor ger dig ett nytt i morgon.'}</div>
      ${sibs.length ? `<section class="panel tg-sib"><h2>Hjälp till</h2>${sibs.map(({ p, g: sg }) => `<div class="tg-sibrow">${PR.face(p.look, 36)}<span>${esc(p.name)} har ${sg.boxes.filter(thirsty).length === 1 ? 'en törstig planta' : `${sg.boxes.filter(thirsty).length} törstiga plantor`}.</span><button type="button" class="btn" data-sib="${esc(String(p.id))}">${ITEMS_ART.kanna}Vattna åt ${esc(p.name)}</button></div>`).join('')}</section>` : ''}
      <p class="hint tg-tip">${winter() ? 'Det är vinter, så Lillemor odlar i sitt varma växthus. ' : ''}Blommor du skördar kan bli möbler i Mitt hus. Grönsaker blir middag i Köket.</p>`;
    bindTalk(text);
    if (msg || gift || helped.length) speak(text);
    view.querySelectorAll('[data-water]').forEach((b) => b.addEventListener('click', () => water(+b.dataset.water)));
    view.querySelectorAll('[data-box]').forEach((b) => b.addEventListener('click', () => tapBox(+b.dataset.box)));
    view.querySelectorAll('[data-sib]').forEach((b) => b.addEventListener('click', () => waterSib(b.dataset.sib)));
    $('#tgShed', view).addEventListener('click', () => {
      const t = `Det här är min slöjdbod. Jag kan sticka, väva, tälja och nästan allt annat! Snart ska vi slöjda tillsammans, ${ME.name}. Boden öppnar snart.`;
      toast('Slöjdboden öppnar snart!'); speak(t);
      const p = $('.tg-bubble .read-text', view); if (p) p.textContent = t;
    });
    if ($('#tgVisit', view)) $('#tgVisit', view).addEventListener('click', () => renderVisit(visit));
    if ($('#tgPiece', view)) $('#tgPiece', view).addEventListener('click', renderPiece);
  };

  const water = (i) => {
    const g = readG(), b = g.boxes[i];
    if (!b || !thirsty(b)) return;
    b.water += 1; b.last = today(); saveG(g);
    SFX('splash');
    const t = full(b) ? `Plask! Nu har ${PLANTS[b.seed][0].toLowerCase()} fått allt vatten den behöver. I morgon kan du skörda!` : `Plask! ${PLANTS[b.seed][0]} fick vatten. Den växer lite till i natt.`;
    renderGarden(t);
  };

  const tapBox = (i) => {
    const g = readG(), b = g.boxes[i];
    if (!b) return;
    if (!b.seed) return chooseSeed(i);
    if (ready(b)) return harvest(i);
    const left = need(b) - b.water;
    const t = full(b) ? `${PLANTS[b.seed][0]} är nästan klar. I morgon kan du skörda!` : wateredToday(b) ? `${PLANTS[b.seed][0]} växer. Vattna igen i morgon. ${left === 1 ? 'En gång kvar!' : `${left} gånger kvar.`}` : `${PLANTS[b.seed][0]} är törstig. Tryck på Vattna!`;
    toast(t); speak(t);
  };

  const chooseSeed = (i) => {
    const g = readG(), have = Object.entries(g.seeds).filter(([, n]) => n > 0);
    if (!have.length) { const t = 'Du har inga frön just nu. Lillemor ger dig ett nytt i morgon.'; toast(t); speak(t); return; }
    const text = 'Vilket frö vill du så?';
    view.innerHTML = `${bar()}<section class="panel tg-box"><h1>Så ett frö</h1>${talk(text)}
      <div class="tg-opts">${have.map(([id, n]) => `<button type="button" class="btn big tg-seedbtn" data-seed="${id}">${seedIcon(id, 40)}<span>${PLANTS[id][0]}<small>${n} st · ${PLANTS[id][1]} ${PLANTS[id][1] === 1 ? 'dag' : 'dagar'}</small></span></button>`).join('')}</div>
      <button type="button" class="btn" id="tgBack">Tillbaka</button></section>`;
    bindTalk(text);
    $('#tgBack', view).addEventListener('click', () => renderGarden());
    view.querySelectorAll('[data-seed]').forEach((b) => b.addEventListener('click', () => {
      const g2 = readG(), id = b.dataset.seed;
      if (!(g2.seeds[id] > 0) || !g2.boxes[i] || g2.boxes[i].seed) return renderGarden();
      g2.seeds[id] -= 1; g2.boxes[i] = { seed: id, water: 0, last: '' }; saveG(g2);
      renderGarden(`Du sådde ${PLANTS[id][0].toLowerCase()}. Glöm inte att vattna!`);
    }));
  };

  const harvest = (i) => {
    const g = readG(), b = g.boxes[i];
    if (!b || !ready(b)) return;
    const id = b.seed, [nm, days, sort, , furn] = PLANTS[id];
    const n = id === 'pumpa' ? 1 : id === 'banan' || id === 'drakfrukt' ? 2 : 3;
    g.basket[id] = (+g.basket[id] || 0) + n;
    g.seeds[id] = (+g.seeds[id] || 0) + 1; // ett frö tillbaka, så man kan odla igen
    g.harvests += 1;
    const firstKind = !g.kinds.includes(id);
    if (firstKind) g.kinds.push(id);
    g.boxes[i] = { seed: null, water: 0, last: '' };
    saveG(g);
    const coins = PR.earn(5 + days, 'adv');
    const extra = [];
    if (furn && PR.buy(furn)) extra.push(`Du kan ställa ${PR.ITEM[furn].name.toLowerCase()} i Mitt hus.`);
    if (g.harvests === 1 && PR.buy('r-tradgardshatt')) extra.push('Och här är en trädgårdshatt, så att du ser ut som en riktig odlare!');
    if (id === 'banan') extra.push('Ta med en banan till Professor Carl. Tryck på lampan i äventyret!');
    if (g.harvests === 1) extra.push('Du får en låda till.');
    else if (g.harvests === 5 || g.harvests === 10) extra.push('Du har odlat så fint att du får en låda till!');
    SFX('catch');
    renderGarden(`Du skördade ${n} ${n === 1 ? nm.toLowerCase() : plural[id]} och fick ${coins} mynt. ${extra.join(' ')}`);
  };

  const waterSib = (pid) => {
    const sg = readG(pid);
    let n = 0;
    sg.boxes.forEach((b) => { if (thirsty(b)) { b.water += 1; b.last = today(); n += 1; } });
    if (!n) return renderGarden();
    sg.helped = sg.helped.concat([{ from: ME.name, day: today() }]).slice(-10);
    saveG(sg, pid);
    const g = readG(); g.helps += 1; saveG(g);
    const p = others().find((x) => String(x.id) === String(pid));
    SFX('splash');
    renderGarden(`Du vattnade ${n} ${n === 1 ? 'planta' : 'plantor'} åt ${p ? p.name : 'ditt syskon'}. Så snällt!`);
  };

  // ---------- Pokémon på besök ----------
  const VISIT_Q = [
    { latt: ['Vad behöver en planta?', 'Vatten', 'Sand', 'Snö'], mellan: ['Vad behöver en planta för att växa?', 'Vatten och sol', 'Snö och is', 'Sand och sten'], svar: ['Vad behöver en liten planta varje dag för att den ska bli stor?', 'Vatten och sol', 'Godis och saft', 'Snö och mörker'] },
    { latt: ['Var växer en morot?', 'I jorden', 'I trädet', 'I vattnet'], mellan: ['Var växer moroten medan den blir stor?', 'Under jorden', 'Uppe i ett träd', 'I en sjö'], svar: ['Moroten är orange och söt. Var växer den medan den blir stor?', 'Under jorden', 'Högt uppe i ett träd', 'På botten av havet'] },
    { latt: ['Vad har en solros?', 'Gula blad', 'Blå fjäll', 'Röda horn'], mellan: ['Vilken färg har en solros?', 'Gul', 'Blå', 'Svart'], svar: ['Solrosen vänder sig mot solen. Vilken färg har dess stora kronblad?', 'Gul', 'Lila', 'Svart'] },
    { latt: ['Vem gillar blommor?', 'Ett bi', 'En fisk', 'En sten'], mellan: ['Vilket djur hämtar mat från blommor?', 'Ett bi', 'En fisk', 'En säl'], svar: ['Vilket litet djur flyger från blomma till blomma och gör honung?', 'Ett bi', 'En snigel', 'En fisk'] }
  ];
  const adv = () => { const a = rd(PR.key('adventure'), null); return a && a.v === 2 && Array.isArray(a.team) ? a : null; };
  const renderVisit = (v) => {
    stopSpeaking();
    const p = BY_ID.get(v.id), a = adv(), canJoin = !!(a && a.team.length && window.Aventyr && window.Aventyr.edit);
    const Q = pick(VISIT_Q)[LV()], opts = Q.slice(1).sort(() => Math.random() - 0.5);
    const text = canJoin ? `${p.name} tycker om din trädgård! Lillemor säger: Svara rätt, så vill den följa med dig. ${Q[0]}` : `${p.name} tycker om din trädgård! Börja äventyret först, så kan den följa med dig sen.`;
    view.innerHTML = `${bar()}<section class="panel tg-box"><h1>${esc(p.name)} på besök</h1><img class="tg-visit-big" src="${img(v.id)}" alt="">${talk(text)}
      ${canJoin ? `<div class="tg-opts">${opts.map((o) => `<button type="button" class="btn big tg-opt" data-a="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}
      <button type="button" class="btn" id="tgBack">Tillbaka till trädgården</button></section>`;
    bindTalk(text); speak(text); markSeen(v.id);
    $('#tgBack', view).addEventListener('click', () => renderGarden());
    let firstTry = true;
    view.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.a !== Q[1]) {
        if (firstTry) PR.skillResult('read', false); firstTry = false;
        b.classList.add('wrong'); b.disabled = true; SFX('wrong'); speak('Inte riktigt. Försök igen!'); return;
      }
      if (firstTry) PR.skillResult('read', true);
      const g = readG();
      if (!g.visit || g.visit.day !== today() || g.visit.done) return renderGarden();
      const lvl = Math.max(5, Math.min(30, Math.round(a.team.reduce((s, m) => s + (+m.lvl || 5), 0) / a.team.length) - 2));
      const where = window.Aventyr.edit((st, h) => {
        const m = h.make(v.id, lvl);
        (st.team.length < 6 ? st.team : (st.box = st.box || [])).push(m);
        if (!st.caught.includes(v.id)) st.caught.push(v.id);
        return st.team.includes(m) ? 'laget' : 'lådan';
      });
      g.visit.done = true; g.joined += 1; saveG(g);
      SFX('catch');
      renderGarden(`Rätt! ${p.name} vill följa med dig. Den finns nu i ${where} i äventyret.`);
    }));
  };

  // ---------- Pusselbiten hos Lillemor (aventyr-pussel.js) ----------
  const renderPiece = () => {
    stopSpeaking();
    const R = window.Pussel.riddle('tradgard');
    const text = `Titta, något glittrar bland blommorna! Det är en pusselbit. Lös min gåta, så får du den. ${R.q}`;
    view.innerHTML = `${bar()}<section class="panel tg-box"><h1>En pusselbit!</h1><div class="tg-found">${window.Pussel.symbol('tradgard', 72)}</div>${talk(text)}
      <div class="tg-opts">${R.opts.map((o, i) => `<button type="button" class="btn big tg-opt" data-o="${i}">${esc(o)}</button>`).join('')}</div>
      <button type="button" class="btn" id="tgBack">Tillbaka</button></section>`;
    bindTalk(text); speak(text);
    $('#tgBack', view).addEventListener('click', () => renderGarden());
    let firstTry = true;
    view.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => {
      const ok = R.opts[+b.dataset.o] === R.ans;
      if (firstTry) PR.skillResult('read', ok); firstTry = false;
      if (!ok) { b.classList.add('wrong'); b.disabled = true; SFX('wrong'); speak('Inte riktigt. Läs gåtan igen!'); return; }
      const n = window.Pussel.add('tradgard'); SFX('catch');
      renderGarden(`Rätt! Här är pusselbiten. Nu har du ${n} av ${window.Pussel.total}. Lägg den i pusslet på kartan i äventyret.`);
    }));
  };

  // ---------- Kopplingar till andra delar ----------
  // Köket i Mitt hus: en grönsak gör middagen extra god. Returnerar namnet på grönsaken eller null.
  const useVeggie = () => {
    const g = readG();
    const id = ['pumpa', 'morot', 'radisa', 'jordgubbe', 'drakfrukt'].find((x) => (+g.basket[x] || 0) > 0);
    if (!id) return null;
    g.basket[id] -= 1; g.dinners += 1; saveG(g);
    return PLANTS[id][0].toLowerCase();
  };
  const veggies = () => { const g = readG(); return ['pumpa', 'morot', 'radisa', 'jordgubbe', 'drakfrukt'].reduce((s, x) => s + (+g.basket[x] || 0), 0); };
  // Lillemor hälsar på i Mitt hus en gång. Returnerar texten första gången, annars null.
  const houseGreeting = () => {
    const g = readG();
    if (!g.met || g.lmHouse) return null;
    return `Knack knack! Det är Lillemor. Vad fint du har det, ${ME.name}! Jag ser att du har gjort det mysigt. Kom snart och odla hos mig igen.`;
  };

  const render = (from) => {
    back = from === 'aventyr' ? '#aventyr' : from === 'hus' ? '#hus' : '#';
    stopSpeaking();
    if (!readG().met) return renderQuest();
    renderGarden();
  };

  // Bananer: fröet kommer från äventyret, bananerna går till Professor Carl.
  const addSeed = (id) => { const g = readG(); g.seeds[id] = (+g.seeds[id] || 0) + 1; saveG(g); };
  const bananas = () => +readG().basket.banan || 0;
  const takeBanana = () => { const g = readG(); if (!(g.basket.banan > 0)) return 0; g.basket.banan -= 1; g.carl += 1; saveG(g); return g.carl; };
  const houseGreeted = () => { const g = readG(); g.lmHouse = true; saveG(g); };
  window.Tradgard = { render, met: () => readG().met, useVeggie, veggies, houseGreeting, houseGreeted, addSeed, bananas, takeBanana, lillemor, read: readG, PLANTS, VISITORS, LILLEMOR };
  if (location.hash === '#tradgard') render();
})();
