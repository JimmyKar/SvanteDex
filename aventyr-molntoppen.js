// Äventyret: akt 3, Molntoppen (PLAN.md Plan 24 steg 7). Moln som är så tjocka att man kan gå på dem. Molnboden, Molnvågen på stigen
// (lika tungt på båda sidor), Vädertavlan (läs ett diagram), Önskestjärnan (en önskan varje dag), Molnhoppet (hoppa i rätt ögonblick),
// striden två mot två mot Solbritt och Regnar, Molnledaren Idun och maskinerna som startar.
// Sparas i Väderlandets state.extra: tavla: { day, n }, onskan: { day, n, sista }, moln: { day, n, best }, beats.maskin, beats.kampat, beats.idun.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, esc, speak, stopSpeaking, I, view, $, state, save, modal, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    MO_ARRIVE, MO_BLOCK, MO_SIDES, MO_ICONS, MO_COLOR, MO_EXTRA, MO_TRAINER, VA, VA_STORY, VA_QUESTS, VA_KECLEON, plufs, vaShop, vaDay: day, MALTE_LOOK, SOL_LOOK, REGN_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const pos = () => (state.areas.moln ? +state.areas.moln.pos || 0 : 0);
  const par = (w = 100) => `<div class="mo-pair">${PR.avatar(SOL_LOOK, w)}${PR.avatar(REGN_LOOK, w)}</div>`;

  const ANTE = { skin: '#C98F62', hairStyle: 'lockigt', hair: '#F4F4F4', shirt: '#A9C4E6', pants: '#6F9BD1', neck: '#F27FB2' };
  Object.assign(TRAINER_LOOK, {
    'Molnledaren Idun': { skin: '#F1C7A8', hairStyle: 'rakt', hair: '#F4F4F4', head: 'harband', headColor: '#6F9BD1', shirt: '#6F9BD1', pants: '#2B4C8C', neck: '#FFC93C', tall: true },
    'Vindfångaren Vidar': { skin: '#8D5A3B', hairStyle: 'spretigt', hair: '#2B2B2B', shirt: '#4FB3BF', pants: '#4A4E69', neck: '#F28C28' },
    'Solbritt och Regnar': SOL_LOOK
  });
  AV.PAIR_LOOK['Solbritt och Regnar'] = [SOL_LOOK, REGN_LOOK];
  AV.LEADER_TIPS.moln = 'Mina drakar är starka! Is och Fe är bäst mot dem, och drakar är bra mot andra drakar. Spheal från Snövulkanen och Ralts från Pölbyn kan bli dina bästa vänner här.';
  VA_KECLEON.moln = [88, 92];

  // ---------- Kartan: moln som seglar förbi. Efter ledaren syns tornet ----------
  const MOLN = (w, c = '#fff') => `<svg viewBox="0 0 100 60" width="${w}" height="${w * 0.6}" aria-hidden="true"><path d="M22 54C4 54 2 32 18 30 16 12 40 4 50 18 62 4 86 12 82 30c16 0 16 24-2 24z" fill="${c}" stroke="#9DB6D6" stroke-width="2.500"/></svg>`;
  MO_EXTRA.moln = (a, STOPS, mx, my) => `<span class="va-molnhav" aria-hidden="true">${[[8, 70, 0], [40, 4, 7], [70, 60, 14], [20, 30, 21]].map(([x, y, d]) => `<i style="--x:${x}%;top:${y}%;animation-delay:${-d}s">${MOLN(120)}</i>`).join('')}${VA().beats.idun ? '<svg class="va-torn" viewBox="0 0 60 120" width="50" height="100"><path d="M18 118l5-84 7-22 7 22 5 84z" fill="#D9C7F0" stroke="#6E5A94" stroke-width="2.500"/><circle cx="30" cy="42" r="5" fill="#FFE27A" stroke="#6E5A94" stroke-width="2"/></svg>' : ''}</span>${AV.kecleonHtml(a, mx, my)}`;

  MO_ARRIVE.moln = async () => {
    await modal({ title: 'Molntoppen', text: `Du tar ett steg ut från berget. BOING! Molnet är mjukt som en hoppborg, och det håller! Långt där nere syns hela Väderlandet: torget, eken, havet och öknen. ${plufs()} är hemma. Alla molnen vinkar.` });
    await modal({ title: 'Ante i Molnboden', fig: PR.avatar(ANTE, 120), text: `Hej ${ME.name}! Akta hålen. Och akta maskinerna! Högst upp bygger två galna kaptener varsin. Den ena går på sol och den andra på regn. Marken skakar redan så att min sockervadd ramlar.` });
  };

  // ---------- Molnvågen: lika tungt på båda sidor ----------
  const makeVag = (st) => {
    const [a, b, top] = st <= 1 ? [[2, 1, 5], [2, 2, 5]][rnd(2)] : st <= 3 ? [[2, 2, 9], [3, 2, 8]][rnd(2)] : [3, 3, 14];
    for (;;) {
      const L = Array.from({ length: a }, () => 1 + rnd(top)), S = L.reduce((x, y) => x + y, 0), R = Array.from({ length: b - 1 }, () => 1 + rnd(top)), last = S - R.reduce((x, y) => x + y, 0);
      if (last < 1 || last > (b === 1 ? top * 2 : top)) continue;
      const all = shuffle([...L.map((v) => [v, 0]), ...[...R, last].map((v) => [v, 1])]);
      return { w: all.map(([v]) => v), sol: all.map(([, s]) => s) };
    }
  };
  const playVag = () => new Promise((resolve) => {
    stopSpeaking();
    const NEED = 3, st = PR.step('math'), SAY = 'Gör lika tungt på båda sidor. Alla moln måste vara med!';
    let n = 0, k = makeVag(st), at = k.w.map(() => null), lit = 0, busy = false;
    const sum = (s) => k.w.reduce((t, v, i) => t + (at[i] === s ? v : 0), 0);
    const draw = (msg = '') => {
      window.Aventyr.vag = k.sol; // används av testerna
      const L = sum(0), R = sum(1), tilt = Math.max(-11, Math.min(11, (R - L) * 1.4)), cl = (i) => `<button type="button" class="va-tyngd" data-i="${i}" aria-label="Moln som väger ${k.w[i]}">${MOLN(74)}<b>${k.w[i]}</b></button>`, side = (s) => k.w.map((_, i) => i).filter((i) => at[i] === s).map(cl).join('');
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Molnvågen</h1>
          <div class="mo-say"><p class="ask-q">${SAY}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-vagen"><div class="va-balk" style="rotate:${tilt}deg"><div class="va-skal">${side(0)}</div><div class="va-skal">${side(1)}</div></div><span class="va-fot"></span></div>
          <p class="va-expr">${st >= 4 && !lit ? (L === R ? 'Lika!' : L > R ? 'Vänster är tyngst' : 'Höger är tyngst') : `${L} ${L === R ? '=' : L > R ? '>' : '<'} ${R}`}</p>
          <div class="va-tyngder">${side(null) || '<span class="hint">Alla moln är med</span>'}</div>
          <p class="hint" id="vgMsg" aria-live="polite">${esc(msg) || `Grind ${n + 1} av ${NEED}. Tryck på ett moln för att flytta det.`}</p>
          <button type="button" class="btn" id="vgHelp">Hjälp mig</button></section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#vaRead', view).addEventListener('click', () => speak(SAY));
      // Hjälpen börjar om från en känd lösning och lägger ett moln till varje gång
      $('#vgHelp', view).addEventListener('click', () => { if (busy) return; lit = Math.min(k.w.length, lit + 1); at = k.w.map((_, i) => (i < lit ? k.sol[i] : null)); after('Så här kan det börja. Var ska resten vara?'); });
      view.querySelectorAll('.va-tyngd').forEach((b) => b.addEventListener('click', () => { if (busy) return; const i = +b.dataset.i; at[i] = at[i] === null ? 0 : at[i] === 0 ? 1 : null; after(); }));
    };
    const after = async (msg) => {
      const won = at.every((x) => x !== null) && sum(0) === sum(1);
      draw(won ? 'Pling! Vågen står rakt och grinden öppnas.' : msg);
      if (!won) return;
      busy = true; speak('Pling! Lika tungt!');
      const box = $('.va-vagen', view);
      await AV.wait(AV.reduced() ? 150 : 1700);
      if (!box.isConnected) return; // barnet har lämnat skärmen
      busy = false; n++;
      if (n >= NEED) { resolve(true); return; }
      k = makeVag(st); at = k.w.map(() => null); lit = 0; draw();
    };
    draw(); speak(SAY);
  });
  const maskinerna = async () => {
    await modal({ title: 'De två maskinerna', html: par(), big: true, text: 'Bakom den sista grinden står de. Solmaskinen glöder röd. Regnmaskinen droppar blå. Och mitt emellan står Solbritt och Regnar med ryggarna mot varandra.' });
    await modal({ title: 'Lyssna!', pic: 351, text: `"VÄNTA!" ropar du. ${plufs()} håller upp brevet så högt den kan. Men maskinerna dånar. "Någon vill förstöra min maskin!" skriker Solbritt. "Och min!" skriker Regnar. De hör inte ett ord.` });
    const e = VA(); e.beats.maskin = true; save();
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `"De kommer att försöka stoppa oss längre fram på stigen", säger Sam. "Båda två! Då kör vi också ihop, ${ME.name}. Du och jag."`, buttons: [['ok', 'Tillsammans!', 'yellow']] });
  };
  MO_BLOCK.moln = {
    at: 5, label: 'Till molngrinden', hint: 'En grind av moln stänger vägen. Det sitter en våg på den!',
    done: () => !!VA().beats.maskin,
    run: async () => {
      const ans = await modal({ title: 'Molngrinden', text: 'På grinden sitter en stor våg och en skylt: "Bara den som är rättvis får komma in. Lika tungt på båda sidor!" Under vågen ligger en hög med små moln.', buttons: [['nej', 'Inte nu'], ['ja', 'Jag väger!', 'yellow']] });
      if (ans !== 'ja') return;
      if (!(await playVag())) return;
      await maskinerna();
      renderMap();
    }
  };

  // ---------- Vädertavlan: läs ett diagram ----------
  const DAG = ['måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag'], VX = { sol: '☀️', regn: '🌧️', moln: '☁️' };
  const makeTavla = (st) => {
    const top = st <= 1 ? 10 : 20, t = shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, 5), v = shuffle(['regn', 'regn', 'sol', 'sol', 'moln']), one = v.indexOf('moln');
    const best = (f) => t.reduce((b, x, i) => (f(x, t[b]) ? i : b), 0), D = (i) => DAG[i], rest = (i) => shuffle(DAG.filter((_, k) => k !== i)).slice(0, 2), num = (x) => shuffle([x + 1, x - 1, x + 2, x + 3].filter((y) => y >= 0 && y !== x)).slice(0, 2).map(String);
    const hot = best((a, b) => a > b), cold = best((a, b) => a < b), [p, q] = shuffle([0, 1, 2, 3, 4]).slice(0, 2).sort((a, b) => t[b] - t[a]), lim = [...t].sort((a, b) => a - b)[1 + rnd(3)], over = t.filter((x) => x > lim).length, wet = t.filter((x, i) => v[i] === 'regn'), wetHot = v[hot];
    const easy = [{ q: 'Vilken dag blir varmast?', right: D(hot), wrong: rest(hot) }, { q: 'Vilken dag blir kallast?', right: D(cold), wrong: rest(cold) }, { q: 'Vilken dag är det bara moln?', right: D(one), wrong: rest(one) }, { q: `Hur många grader är det på ${D(p)}?`, right: String(t[p]), wrong: num(t[p]) }, { q: 'Hur många dagar regnar det?', right: '2', wrong: ['3', '1'] }];
    const mid = [{ q: `Hur många grader varmare är det på ${D(p)} än på ${D(q)}?`, right: String(t[p] - t[q]), wrong: num(t[p] - t[q]) }, { q: `Hur många dagar blir varmare än ${lim} grader?`, right: String(over), wrong: num(over) }, { q: 'Vad är det för väder den varmaste dagen?', right: { sol: 'Sol', regn: 'Regn', moln: 'Moln' }[wetHot], wrong: ['Sol', 'Regn', 'Moln'].filter((x) => x.toLowerCase() !== wetHot) }];
    const S = t[p] + t[q], hard = [{ q: `Lägg ihop graderna på ${D(p)} och ${D(q)}.`, right: String(S), wrong: num(S) }, { q: 'Hur stor är skillnaden mellan den varmaste och den kallaste dagen?', right: String(t[hot] - t[cold]), wrong: num(t[hot] - t[cold]) }, { q: 'Lägg ihop graderna på dagarna då det regnar.', right: String(wet[0] + wet[1]), wrong: num(wet[0] + wet[1]) }, { q: `På lördag blir det 4 grader kallare än på ${D(p)}. Hur många grader blir det?`, right: `${t[p] - 4 < 0 ? '−' : ''}${Math.abs(t[p] - 4)}`, wrong: [String(t[p] + 4), `${t[p] - 3 < 0 ? '−' : ''}${Math.abs(t[p] - 3)}`] }];
    return { t, v, top, qs: shuffle(st <= 1 ? easy : st <= 3 ? [...mid, ...shuffle(easy).slice(0, 2)] : [...hard, ...shuffle(mid).slice(0, 1)]).slice(0, 5) };
  };
  const visitTavla = async () => {
    const d = day('tavla');
    const ans = await modal({ title: 'Vädertavlan', fig: PR.avatar(MALTE_LOOK, 120), text: `Här uppe mäter jag vädret. Eller, tavlan mäter. Jag har aldrig förstått den. Kan du läsa av staplarna åt mig?${d.day === today() ? ' Du har redan fått dagens pris, men jag glömmer så fort.' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Jag läser av!', 'yellow']] });
    if (ans === 'ja') playTavla();
  };
  const playTavla = () => {
    stopSpeaking();
    const st = PR.step('math'), k = makeTavla(st);
    let n = 0, miss = 0, busy = false;
    const draw = () => {
      const q = k.qs[n], opts = shuffle([q.right, ...q.wrong]);
      window.Aventyr.tavla = q.right; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Vädertavlan</h1>
          <div class="va-tavla" style="--n:${k.top / (k.top > 10 ? 5 : 2)}">${k.t.map((x, i) => `<div><span class="va-stapel" style="height:${x / k.top * 100}%"><b>${x}</b></span></div>`).join('')}</div>
          <div class="va-dagar">${DAG.map((d, i) => `<span>${VX[k.v[i]]}<b>${d}</b></span>`).join('')}</div>
          <div class="mo-say"><p class="ask-q">${q.q}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="ask-opts">${opts.map((o) => `<button type="button" class="pick" data-o="${o}">${o}</button>`).join('')}</div>
          <div class="feedback" id="fb" aria-live="polite">Fråga ${n + 1} av ${k.qs.length}. Siffran på stapeln är antalet grader.</div></section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      const read = () => speak(`${q.q} ${opts.join(', ')}.`);
      $('#vaRead', view).addEventListener('click', read); read();
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const fb = $('#fb', view);
        if (b.dataset.o !== q.right) { miss++; b.classList.add('wrong'); b.disabled = true; fb.className = 'feedback'; fb.textContent = 'Titta på staplarna en gång till. Hög stapel betyder varmt.'; speak(fb.textContent); return; }
        busy = true; b.classList.add('right'); fb.className = 'feedback good'; fb.textContent = 'Rätt avläst!'; speak('Rätt avläst!');
        await AV.wait(AV.reduced() ? 150 : 1300);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        busy = false; n++;
        if (n < k.qs.length) { draw(); return; }
        const d = day('tavla'), first = d.day !== today();
        d.day = today(); d.n += 1; if (first) state.balls += miss > 2 ? 1 : 3; save();
        const coins = first ? AV.SD.earn(20, 'adv') : 0;
        await modal({ title: 'Meteorolog!', fig: PR.avatar(MALTE_LOOK, 120), big: true, text: `"Jaså, HÖGA staplar är varma?" säger Malte. "Det förklarar en hel del."${first ? ` Du får ${coins} mynt och ${miss > 2 ? 'en stjärnboll' : '3 stjärnbollar'}.` : ''}` });
        renderMap();
      }));
    };
    draw();
  };

  // ---------- Önskestjärnan: en önskan varje dag ----------
  const VEM = ['alla barn', 'min familj', 'alla Pokémon', 'den som är ledsen', 'min bästa vän', 'den som är ensam', 'alla i Väderlandet'];
  const VAD = ['får en kram i dag', 'får äta pannkakor', 'får skratta tills magen gör ont', 'får en bra dag i morgon', 'vågar säga förlåt', 'får se en regnbåge', 'får sova gott i natt'];
  const visitOnska = async () => {
    const o = day('onskan'), star = '<div class="va-onske" aria-hidden="true">★</div>';
    if (o.day === today()) { await modal({ title: 'Önskestjärnan', html: star, text: `Stjärnan minns din önskan: "${esc(o.sista || '')}" Kom tillbaka i morgon och önska igen. Den har hört ${o.n} av dina önskningar.` }); return; }
    const vem = shuffle(VEM).slice(0, 3), vad = shuffle(VAD).slice(0, 3);
    const a = await modal({ title: 'Önskestjärnan', html: star, text: 'En ensam stjärna lyser mitt på dagen. Folk säger att den lyssnar på en önskan varje dag. Vem vill du önska något åt? Jag önskar att …', buttons: [...vem.map((x) => [x, `${x} …`, 'yellow']), ['nej', 'Inte nu']] });
    if (a === 'nej') return;
    const b = await modal({ title: 'Önskestjärnan', html: star, text: `Jag önskar att ${a} …`, buttons: vad.map((x) => [x, `… ${x}`, 'yellow']) });
    o.day = today(); o.n += 1; o.sista = `Jag önskar att ${a} ${b}.`; state.balls += 1; save();
    await modal({ title: 'Stjärnan blinkar', html: star, big: true, text: `"${o.sista}" Stjärnan blinkar till, som om den nickade. En stjärnboll faller ner i din hand.${o.n === 3 ? ' Du tycker att du hör någon fnissa inne i ljuset.' : ''}`, buttons: [['ok', 'God natt, stjärnan!', 'yellow']] });
    renderMap();
  };

  // ---------- Molnhoppet: hoppa i rätt ögonblick ----------
  const visitHopp = async () => {
    const m = day('moln');
    const ans = await modal({ title: 'Molnhoppet', pic: 334, text: `Molnet ovanför seglar fram och tillbaka. Tryck på HOPP när det är rakt över dig! Hur högt kommer du? Altaria fångar dig om du missar, tre gånger.${m.best ? ` Ditt rekord är ${m.best} moln.` : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Jag hoppar!', 'yellow']] });
    if (ans === 'ja') playHopp();
  };
  const playHopp = () => {
    stopSpeaking();
    let n = 0, lives = 3, stars = 0, base = 50, x = 10, dir = 1, busy = false;
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button><span class="adv-pill" id="mhN"></span></div>
      <section class="panel mo-box va-book"><h1>Molnhoppet</h1>
        <div class="va-himmel" id="mhB"><span class="va-hmoln" id="mhT">${MOLN(120)}</span><span class="va-hmoln bas" id="mhG">${MOLN(120)}</span><span class="va-hopp" id="mhP">${PR.avatar(ME.look, 66)}</span></div>
        <p class="hint" id="mhMsg" aria-live="polite">Vänta tills molnet är rakt ovanför dig …</p>
        <div class="va-dirs"><button type="button" class="btn yellow va-nu" id="mhGo">HOPP!</button></div></section>`;
    const T = $('#mhT', view), G = $('#mhG', view), P = $('#mhP', view), msg = $('#mhMsg', view), pill = $('#mhN', view), box = $('#mhB', view);
    const show = () => { G.style.left = P.style.left = `${base}%`; pill.textContent = `${n} moln · ${'♥'.repeat(lives)}${stars ? ` · ★ ${stars}` : ''}`; };
    const speed = () => (0.75 + Math.min(1.7, n * 0.09)) * (AV.reduced() ? 0.7 : 1), tol = () => Math.max(8, 14 - n * 0.35);
    const timer = setInterval(() => {
      if (!T.isConnected) { clearInterval(timer); return; }
      if (busy) return;
      x += dir * speed(); if (x > 90 || x < 10) { dir = -dir; x = Math.max(10, Math.min(90, x)); }
      T.style.left = `${x}%`; window.Aventyr.moln = Math.abs(x - base) / tol(); // används av testerna
    }, 25);
    $('#vaBack', view).addEventListener('click', () => { clearInterval(timer); renderMap(); });
    $('#mhGo', view).addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      const d = Math.abs(x - base), ok = d <= tol(), perfect = d <= 2.5;
      P.classList.add('upp');
      await AV.wait(AV.reduced() ? 100 : 420);
      if (!T.isConnected) return; // barnet har lämnat skärmen
      if (ok) {
        n++; if (perfect) stars++;
        msg.textContent = perfect ? 'PERFEKT! Mitt på molnet!' : 'Boing!';
        base = x; box.classList.add('ner'); P.style.left = `${base}%`;
        await AV.wait(AV.reduced() ? 100 : 380);
        if (!T.isConnected) return;
        box.classList.remove('ner'); P.classList.remove('upp'); x = rnd(2) ? 10 : 90; dir = x < 50 ? 1 : -1; T.style.left = `${x}%`;
      } else {
        lives--; msg.textContent = lives ? 'Hoppsan! Altaria fångade dig.' : 'Altaria bär ner dig till marken.'; P.classList.remove('upp'); P.classList.add('faller');
        await AV.wait(AV.reduced() ? 100 : 900);
        if (!T.isConnected) return;
        P.classList.remove('faller');
      }
      show();
      if (!lives) { clearInterval(timer); done(); return; }
      busy = false;
    });
    const done = async () => {
      const m = day('moln'), first = m.day !== today() && n >= 5, rec = n > (+m.best || 0);
      m.n += 1; m.best = Math.max(+m.best || 0, n); if (first) { m.day = today(); state.balls += 2; } save();
      const coins = first ? AV.SD.earn(20 + Math.min(10, stars * 2), 'adv') : 0;
      const ans = await modal({ title: rec && n ? 'Nytt rekord!' : 'Bra hoppat!', pic: 334, big: rec, text: `Du kom ${n} moln högt${stars ? ` och fick ${stars} ${stars === 1 ? 'stjärna' : 'stjärnor'} för perfekta hopp` : ''}.${coins ? ` Du får ${coins} mynt och 2 stjärnbollar.` : m.day === today() ? '' : ' Fem moln ger dagens pris!'}`, buttons: [['nej', 'Till stigen'], ['ja', 'En gång till', 'yellow']] });
      if (ans === 'ja') playHopp(); else renderMap();
    };
    T.style.left = `${x}%`; show(); speak('Tryck på hopp när molnet är rakt ovanför dig.');
  };

  // ---------- Molnboden ----------
  const visitBod = () => vaShop({ who: 'Ante', look: ANTE, hello: `Hej ${ME.name}! Färsk sockervadd, plockad i morse.`, food: 'Sockervadd av moln', foodPrice: 15, foodText: 'Den smälter på tungan. Hela laget blir piggt och lite fluffigt.',
    more: [['prat', 'Fråga om Himmelstornet', (fig) => modal({ title: 'Ante', fig, text: '"Tornet är gömt i molnen. Det visar sig bara när vädret är riktigt illa. Högst upp sover någon som är lång som en flod och grön som en ädelsten. Farfar kallade den himlens väktare."' })]] });

  // ---------- Efter striden mot kaptenerna ----------
  MO_TRAINER['Solbritt och Regnar'] = async () => {
    const e = VA();
    if (e.beats.kampat) return;
    await modal({ title: 'Märkte ni inget?', html: par(), text: '"Ni kämpade ju ihop!" säger Sam. Solbritt tittar på Regnar. "Du skyddade min Solrock", säger hon långsamt. "Du ropade åt mig att akta mig", säger Regnar. "Precis som förr …"' });
    await modal({ title: 'NU!', pic: 351, text: `Nu hoppar ${plufs()} fram med brevet. Solbritt gör stora ögon. "Lilla Molnet? Är det du?" Men precis då börjar båda maskinerna tjuta. PIIIIP! "Vad har du GJORT?" ropar de till varandra. Och så springer de.` });
    e.beats.kampat = true; save();
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: '"Så nära!" suckar Sam. "Kom, Molnledaren Idun kan vägen till tornet. Vi måste hinna före maskinerna!"', buttons: [['ok', 'Spring!', 'yellow']] });
  };

  // ---------- Efter ledaren: maskinerna startar och tornet visar sig ----------
  const jattar = async () => {
    const e = VA();
    await modal({ title: 'Himlen spricker', big: true, text: 'Halva himlen blir eldröd. Halva blir kolsvart. Det regnar och gassar på samma gång. Maskinerna skakar, ryker och går inte att stänga av. "Jag kan inte stoppa den!" ropar Solbritt. "Inte jag heller!" ropar Regnar.' });
    await modal({ title: 'Landets jätte vaknar', pic: 383, text: 'I öknen spricker marken. Groudon reser sig, yrvaken och arg. Varje steg låter som ett åskväder.' });
    await modal({ title: 'Havets jätte vaknar', pic: 382, text: 'Ur havet stiger Kyogre. Vågorna slår mot bergen. De två jättarna får syn på varandra. Det här är inte bra. Det här är inte bra alls.' });
    await modal({ title: 'Himmelstornet', fig: PR.avatar(TRAINER_LOOK['Molnledaren Idun'], 120), text: `"Titta!" ropar Idun. Molnen glider isär. Där står tornet från fotot, högt som himlen. "Bara himlens väktare kan lugna dem. Och bara flöjten kan väcka väktaren, ${ME.name}. En hel flöjt."` });
    e.beats.idun = true; save();
    await modal({ title: `${plufs()} pekar`, pic: 351, text: `${plufs()} pekar på tornet, på brevet och på de två kaptenerna. Den är rädd för åskan. Den skakar i hela kroppen. Men den gömmer sig inte.`, buttons: [['ok', 'Nu gör vi det här!', 'yellow']] });
  };
  const par8 = () => { const p = state.areas && state.areas.moln; return !!(p && (p.beaten || []).includes(8) && !VA().beats.kampat && AV.area().id === 'moln'); };
  VA_STORY.moln = { win: jattar, winBeat: 'idun', more: [[par8, () => MO_TRAINER['Solbritt och Regnar']()]] };

  VA_QUESTS.push(() => {
    const out = [], t = day('tavla'), o = day('onskan'), m = day('moln'), n = pos();
    if (!VA().beats['arrive-moln']) return out;
    if (n >= 3 || t.n) out.push([t.day === today(), 'Vädertavlan', t.day === today() ? 'Avläst för i dag!' : 'Hjälp Malte att läsa av staplarna.']);
    if (n >= 5 || o.n) out.push([o.day === today(), 'Önskestjärnan', o.day === today() ? 'Stjärnan har hört dagens önskan.' : 'Önska något fint åt någon.']);
    if (n >= 6 || m.n) out.push([m.day === today(), 'Molnhoppet', m.day === today() ? `Klart för i dag! Ditt rekord är ${+m.best || 0} moln.` : 'Hoppa från moln till moln. Fem moln ger pris.']);
    return out;
  });

  const ic = (d) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  Object.assign(MO_ICONS, {
    molbod: ic('<path d="M12 22l-4-9h8zM7 13c-4-1-4-6 0-7 1-4 9-4 10 0 4 1 4 6 0 7"/>'),
    vaderkarta: ic('<path d="M4 20V4M4 20h16M8 20v-6M12 20V9M16 20v-9"/>'),
    onska: ic('<path d="M12 3l2.500 6 6.500.5-5 4.200 1.600 6.300L12 16.500 6.400 20 8 13.700 3 9.500 9.500 9z"/>'),
    molnhopp: ic('<path d="M7 20c-5 0-5-6-1-6 0-5 8-6 9-1 5-1 5 7 1 7zM12 9V2M9 5l3-3 3 3"/>')
  });
  Object.assign(MO_COLOR, { molbod: '#D8688C', vaderkarta: '#3FA34D', onska: '#8E5EA8', molnhopp: '#3D8BEA' });
  Object.assign(MO_SIDES, { molbod: visitBod, vaderkarta: visitTavla, onska: visitOnska, molnhopp: visitHopp });
  AV.vaMoln = { makeVag, makeTavla }; // används av testerna
})();
