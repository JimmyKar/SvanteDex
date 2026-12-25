// Äventyret: akt 2, kopplingar till akt 1 (PLAN.md Plan 23 steg 15, omgång 2).
// - Brev från Professor Carl: ett nytt brev när man kommer till Morgonlandet, för varje märke och efter slutet.
//   Knappen Brev syns i Morgonlandet när ett brev väntar. Varje brev har en liten present.
// - Kusinerna Hugo, Sixten och Nanna i Färjestad efter slutet på akt 2: en strid om dagen, svårare för varje vinst.
// - Morfar Anders och Lillemor kommer till lyktfesten i Lyktstaden efter slutet (en gång).
// - Cykeln (köps på Lotte Mart) och cykelbanan i Färjestad: undvik stenar och pölar och tävla mot Judith och Siw.
// - Ledarna vill kämpa igen efter slutet: tryck på ledaren på stigen. Starkare lag (nivå 65–75), en gång om dagen per ledare.
// Sparas i Morgonlandets state.extra: brev = antal lästa brev (standard 0), kusin = { day, wins } (standard tomt),
// beats.familj = Morfar Anders och Lillemor har varit på lyktfesten, revansch = { <område-id>: { day, wins } } (standard tomt),
// cykel = { day, wins, best } för cykelbanan (standard tomt).
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, state, save, modal, TRAINER_LOOK, ANDERS_LOOK, CARL_LOOK, inMorgon, MO, MO_SIDES, MO_SHOW, MO_ICONS, MO_COLOR, MO_QUESTS, MORGON, EVOLVE } = AV;
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const B = () => MO().beats;
  const today = () => AV.todayStr();

  // ---------- Brev från Professor Carl ----------
  // [villkor, text, present]. Breven kommer i ordning, ett i taget.
  const nb = () => (state.badges || []).length;
  const LETTERS = [
    [() => !!MO().intro, 'Hej {namn}! Lotta och Stefan skriver att du har kommit fram till Morgonlandet. Där finns Pokémon som jag aldrig har sett! Skriv upp alla i SvanteDex. Här är fem stjärnbollar.', { balls: 5 }],
    [() => nb() >= 1, 'Grattis till ditt första märke! Visste du att vissa Pokémon kläcks ur ägg? Fråga Adde och Per-Arne på fritids i Bärskogen. Här är två drycker.', { potions: 2 }],
    [() => nb() >= 2, 'Jag har läst om Unown. De ser ut som bokstäver, och det finns 26 olika. Kan du läsa vad de skriver i Ruinerna? Här är tre stjärnbollar.', { balls: 3 }],
    [() => nb() >= 3, 'I Lyktstaden äter man stekt ris och dricker drakfruktsjuice. Ta med ett drakfruktsfrö hem till Lillemor, så kan hon odla det! Här är lite mynt.', { coins: 20 }],
    [() => nb() >= 4, 'En gammal saga säger att Ho-Oh har fjädrar i alla regnbågens färger. Den flyger bara när Morgonklockan ringer. Här är tre stjärnbollar.', { balls: 3 }],
    [() => nb() >= 5, 'Lugia bor djupt nere i havet. När den flaxar med vingarna blir det storm. Var försiktig på Virvelöarna! Här är två drycker.', { potions: 2 }],
    [() => nb() >= 6, 'Swinub letar svamp under snön med nosen. Och Delibird bär mat i svansen, precis som en tomte med säck! Här är tre stjärnbollar.', { balls: 3 }],
    [() => nb() >= 7, 'Jag hörde att det är natt i hela Morgonlandet. Var inte rädd. Ta med ljus och håll dig nära dina Pokémon. Jag tror på dig! Här är tre drycker.', { potions: 3 }],
    [() => !!B().slut, 'Du räddade morgonen! Alla i Kanto pratar om det. Morfar Anders och Lillemor vill komma på lyktfesten i Lyktstaden. Dina kusiner väntar på dig i Färjestad, och alla ledare vill kämpa igen. Här är 50 mynt.', { coins: 50 }]
  ];
  const read = () => Math.max(0, +MO().brev || 0);
  const waiting = () => { let n = 0; for (let i = read(); i < LETTERS.length && LETTERS[i][0](); i++) n += 1; return n; };
  const ENVELOPE = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  const brevBtn = () => inMorgon() && waiting() ? `<button type="button" class="btn" id="brevBtn">${ENVELOPE}Brev <span class="mo-count">${waiting()}</span></button>` : '';
  const giftText = (g) => [g.balls ? `${g.balls} stjärnbollar` : '', g.potions ? `${g.potions} drycker` : '', g.coins ? `${g.coins} mynt` : ''].filter(Boolean).join(' och ');
  const openBrev = async () => {
    if (!waiting()) { renderMap(); return; }
    const i = read(), [, text, g] = LETTERS[i];
    await modal({ title: 'Ett brev från Professor Carl', fig: PR.avatar(CARL_LOOK, 110), cls: 'carl', text: text.replace('{namn}', ME.name), buttons: [['ok', 'Tack, Carl!', 'yellow']] });
    MO().brev = i + 1;
    if (g.balls) state.balls += g.balls;
    if (g.potions) state.potions = (+state.potions || 0) + g.potions;
    if (g.coins) AV.SD.earn(g.coins, 'adv');
    save();
    if (window.Sfx) window.Sfx.play('coin');
    AV.toast(`Du fick ${giftText(g)}!`);
    renderMap();
  };

  // ---------- Kusinerna i Färjestad (efter slutet) ----------
  // En kusin om dagen. Lagen blir starkare för varje vinst (nivå 55 till 63).
  const KUSINER = [
    ['Kusin Hugo', [214, 217, 232, 247], 'Jag har tränat hela vintern. Nu ska jag vinna!'],
    ['Kusin Sixten', [181, 196, 227, 230], 'Mina Pokémon är snabba som blixten. Är du redo?'],
    ['Kusin Nanna', [176, 184, 241, 242], 'Mina Pokémon är snälla, men de är starka också!']
  ];
  const KU = () => { const k = MO().kusin = MO().kusin || {}; k.wins = +k.wins || 0; return k; };
  const dayNo = () => Math.floor(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getTime() / 864e5);
  const visitKusin = async () => {
    const k = KU(), [who, ids, hello] = KUSINER[dayNo() % 3], look = TRAINER_LOOK[who];
    if (k.day === today()) { await modal({ title: who, fig: PR.avatar(look, 110), text: `Bra kämpat i dag, ${ME.name}! I morgon kommer en annan kusin och vill kämpa.` }); return; }
    if (!state.team.length) return;
    const ans = await modal({ title: who, fig: PR.avatar(look, 110),
      text: `Hej ${ME.name}! Vi har åkt hit med båten för att träffa dig. ${hello} Vill du kämpa?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    const lvl = 55 + Math.min(k.wins, 6);
    AV.startBattle({ kind: 'trainer', who, look, team: ids.map((id, n) => [id, lvl + (n === ids.length - 1 ? 2 : n % 2)]),
      onWin: async () => {
        const kk = KU(); kk.day = today(); kk.wins += 1; state.balls += 3; save();
        const coins = AV.SD.earn(40, 'adv');
        await modal({ title: 'Du vann!', fig: PR.avatar(look, 110), text: `${who} säger: Wow, vad du är bra! Här får du 3 stjärnbollar och ${coins} mynt. I morgon blir det en ny match.` });
        renderMap();
      },
      onLose: async () => {
        await modal({ title: 'Bra kämpat!', fig: PR.avatar(look, 110), text: `${who} säger: Det var spännande! Vila lite, så kan vi kämpa igen.`, buttons: [['ok', 'Okej', 'yellow']] });
        renderMap();
      } });
  };

  // ---------- Morfar Anders och Lillemor på lyktfesten (efter slutet) ----------
  const familyVisit = async () => {
    const lm = window.Tradgard ? window.Tradgard.LILLEMOR : null;
    const pair = `<div class="mo-pair">${PR.avatar(ANDERS_LOOK, 100)}${lm ? PR.avatar(lm, 100) : ''}</div>`;
    await modal({ title: 'Vilka är det där?', html: pair, big: true,
      text: `Två personer kliver av båten och vinkar. Det är Morfar Anders och Lillemor! De har åkt ända från Kanto för att gå på lyktfesten med dig, ${ME.name}.`, buttons: [['ok', 'Hej!', 'yellow']] });
    const coins = AV.SD.earn(50, 'adv');
    if (window.Tradgard) window.Tradgard.addSeed('drakfrukt');
    B().familj = true; save();
    await modal({ title: 'Morfar Anders och Lillemor', html: pair,
      text: `Morfar Anders säger: Vi har hört att du räddade morgonen. Så stolt jag är! Här är ${coins} mynt. Lillemor ler: Och här är ett drakfruktsfrö. Vi odlar det tillsammans när du kommer hem.`, buttons: [['ok', 'Tack!', 'yellow']] });
  };

  // ---------- Ledarna kämpar igen (efter slutet) ----------
  // Samma ledare, men Pokémon har utvecklats och är på nivå 65–75. Vinst ger 60 mynt och 4 stjärnbollar.
  // Den som har vunnit mot alla åtta igen får Ledarpokalen till Mitt hus.
  const RV = () => { const r = MO().revansch = MO().revansch && typeof MO().revansch === 'object' ? MO().revansch : {}; return r; };
  const rvOf = (id) => { const r = RV(); const o = r[id] = r[id] && typeof r[id] === 'object' ? r[id] : {}; o.wins = +o.wins || 0; return o; };
  const grown = (id, lvl) => { for (let k = 0; k < 4 && EVOLVE[id] && EVOLVE[id][0][1] <= lvl; k++) id = EVOLVE[id][0][0]; return id; };
  const canRematch = (a) => !!(inMorgon() && B().slut && MORGON.includes(a) && state.badges.includes(a.id));
  const rematch = async (a) => {
    const [who, team] = a.leader, look = TRAINER_LOOK[who], o = rvOf(a.id), fig = look ? PR.avatar(look, 120) : '';
    if (o.day === AV.todayStr()) { await modal({ title: who, fig, text: `Vilken match i dag, ${ME.name}! Kom tillbaka i morgon, så kämpar vi igen.` }); return; }
    const base = Math.min(65 + MORGON.indexOf(a) + Math.min(o.wins, 3), 73); // starkaste Pokémon är base + 2, alltså högst 75
    const ans = await modal({ title: `${who} vill kämpa igen!`, fig,
      text: `Mina Pokémon har tränat hårt sedan sist. Nu är de på nivå ${base} och starkare än någonsin. Vågar du?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja' || !state.team.length) return;
    AV.startBattle({ kind: 'leader', who, look, team: team.map(([id], n) => [grown(id, base), base + (n === team.length - 1 ? 2 : n % 2)]),
      onWin: async () => {
        const oo = rvOf(a.id); oo.day = AV.todayStr(); oo.wins += 1; state.balls += 4; save();
        const coins = AV.SD.earn(60, 'adv');
        const allWon = MORGON.every((x) => rvOf(x.id).wins > 0);
        await modal({ title: 'Du vann igen!', fig, text: `${who} säger: Otroligt, ${ME.name}! Du är ännu starkare nu. Du får 4 stjärnbollar och ${coins} mynt.` });
        if (allWon && PR.buy('m-ledarpokal')) await modal({ title: 'Ledarpokalen!', big: true, text: 'Du har vunnit mot alla åtta ledare igen! Du får Ledarpokalen. Den finns nu i Mitt hus.', buttons: [['ok', 'Hurra!', 'yellow']] });
        renderMap();
      },
      onLose: async () => {
        await modal({ title: 'Bra kämpat!', fig, text: `${who} säger: Nästan! Vila lite och försök igen.`, buttons: [['ok', 'Okej', 'yellow']] });
        renderMap();
      } });
  };

  // ---------- Cykelbanan i Färjestad ----------
  // Tre filer. Stenar och pölar kommer mot dig, och du styr med knapparna. Max två krockar för att vinna.
  // En gång om dagen ger vinst mynt. Det går alltid att cykla för skojs skull.
  const CY = () => { const c = MO().cykel = MO().cykel && typeof MO().cykel === 'object' ? MO().cykel : {}; c.wins = +c.wins || 0; c.best = +c.best || 0; return c; };
  const BIKE = '<svg aria-hidden="true" viewBox="0 0 48 32" width="54" height="36"><circle cx="10" cy="22" r="8" fill="none" stroke="#1D2342" stroke-width="3"/><circle cx="38" cy="22" r="8" fill="none" stroke="#1D2342" stroke-width="3"/><path d="M10 22l9-12h12l7 12M19 10l6 12h-15M31 10l-2-4h-5" fill="none" stroke="#E8483B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const race = () => new Promise((resolve) => {
    AV.stopSpeaking();
    const lv = PR.textLevel(), wins = CY().wins;
    const total = lv === 'latt' ? 14 : lv === 'mellan' ? 18 : 22;
    const gap = Math.max(650, (lv === 'latt' ? 1300 : lv === 'mellan' ? 1100 : 950) - Math.min(wins, 5) * 40);
    const fall = lv === 'latt' ? 2600 : 2200;
    AV.view.innerHTML = `<div class="bar"><span class="adv-pill" id="cyLeft">${total} kvar</span><span class="adv-pill" id="cyHits">0 krockar</span></div>
      <section class="panel cy-box"><h1>Cykelbanan</h1><p class="hint">Styr förbi stenarna och pölarna! Högst två krockar.</p>
        <div class="cy-road" id="cyRoad"><i class="cy-line" style="left:33.3%"></i><i class="cy-line" style="left:66.6%"></i><span class="cy-me" id="cyMe" style="left:50%">${BIKE}</span></div>
        <div class="cy-btns"><button type="button" class="btn big" data-ln="0">Vänster</button><button type="button" class="btn big" data-ln="1">Mitten</button><button type="button" class="btn big" data-ln="2">Höger</button></div></section>`;
    const road = AV.$('#cyRoad', AV.view), me = AV.$('#cyMe', AV.view);
    let lane = 1, hits = 0, spawned = 0, passed = 0, over = false;
    const obs = [];
    const alive = () => document.body.contains(road);
    const setLane = (n) => { lane = Math.max(0, Math.min(2, n)); me.style.left = `${16.7 + lane * 33.3}%`; };
    AV.view.querySelectorAll('[data-ln]').forEach((b) => b.addEventListener('click', () => setLane(+b.dataset.ln)));
    const spawn = () => {
      const el = document.createElement('span'), ln = Math.floor(Math.random() * 3), puddle = Math.random() < 0.4;
      el.className = `cy-obs${puddle ? ' pol' : ''}`; el.style.left = `${16.7 + ln * 33.3}%`;
      road.appendChild(el); obs.push({ el, ln, t0: performance.now(), done: false }); spawned += 1;
    };
    let last = 0;
    const tick = (now) => {
      if (over) return;
      if (!alive()) { over = true; resolve(null); return; }
      if (spawned < total && now - last >= gap) { spawn(); last = now; }
      for (const o of obs) {
        if (o.done) continue;
        const p = (now - o.t0) / fall;
        o.el.style.top = `${p * 100}%`;
        if (p >= 0.82 && p < 0.95 && o.ln === lane) { o.done = true; hits += 1; o.el.classList.add('hit'); if (window.Sfx) window.Sfx.play('wrong'); AV.$('#cyHits', AV.view).textContent = `${hits} ${hits === 1 ? 'krock' : 'krockar'}`; }
        if (p >= 1) { o.done = true; o.el.remove(); }
        if (o.done) { passed += 1; AV.$('#cyLeft', AV.view).textContent = `${total - passed} kvar`; }
      }
      if (passed >= total) { over = true; resolve({ hits, total }); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const visitCykel = async () => {
    if (!PR.owns('u-cykel')) { await modal({ title: 'Cykelbanan', text: 'Här tävlar Judith och Siw på cykel varje dag. Du behöver en cykel för att vara med. Cyklar finns på Lotte Marts tredje våning i Lyktstaden.' }); return; }
    const c = CY(), paid = c.day !== AV.todayStr();
    const ans = await modal({ title: 'Cykelbanan', html: `<div class="cy-pic">${BIKE}</div>`,
      text: `Judith och Siw väntar vid starten. Styr förbi stenarna och pölarna. Om du krockar högst två gånger vinner du!${paid ? '' : ' I dag har du redan fått pris, men du kan cykla för skojs skull.'}`, buttons: [['nej', 'Inte nu'], ['ja', 'Cykla!', 'yellow']] });
    if (ans !== 'ja') return;
    const r = await race();
    if (!r) return;
    const won = r.hits <= 2, cc = CY();
    let text;
    if (won && paid) { cc.day = AV.todayStr(); cc.wins += 1; const coins = AV.SD.earn(r.hits === 0 ? 40 : 25, 'adv'); text = `Du kom först i mål med ${r.hits} ${r.hits === 1 ? 'krock' : 'krockar'}! Judith och Siw jublar. Du får ${coins} mynt.`; }
    else if (won) text = `Snyggt! Bara ${r.hits} ${r.hits === 1 ? 'krock' : 'krockar'}. Kom tillbaka i morgon för ett nytt pris.`;
    else text = `Du krockade ${r.hits} gånger. Siw kom först den här gången. Försök igen!`;
    if (r.hits === 0) cc.best = Math.max(cc.best, r.total);
    save();
    if (won && window.Sfx) window.Sfx.play('catch');
    await modal({ title: won ? 'Du vann!' : 'Nästan!', html: `<div class="cy-pic">${BIKE}</div>`, text, buttons: [['ok', 'Okej', 'yellow']] });
    renderMap();
  };
  MO_SHOW.cykel = () => PR.owns('u-cykel') || (state.badges || []).length >= 4;
  MO_SIDES.cykel = visitCykel;

  MO_SHOW.kusin = () => !!B().slut;
  MO_SIDES.kusin = visitKusin;
  Object.assign(MO_ICONS, { kusin: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="7" cy="8" r="2.5"/><circle cx="17" cy="8" r="2.5"/><circle cx="12" cy="6" r="2.5"/><path d="M3 19c0-4 2-6 4-6s4 2 4 6M13 19c0-4 2-6 4-6s4 2 4 6M9 17c0-4 1-6 3-6s3 2 3 6"/></svg>' });
  Object.assign(MO_COLOR, { kusin: '#7B4FD6', cykel: '#2EC4B6' });
  MO_ICONS.cykel = BIKE.replace(/#1D2342|#E8483B/g, '#fff').replace('width="54" height="36"', 'width="36" height="26"');

  MO_QUESTS.push(() => {
    const b = B(), out = [];
    if (!b.slut) return out;
    out.push([!!b.familj, 'Lyktfesten', b.familj ? 'Morfar Anders och Lillemor var på lyktfesten.' : 'Morfar Anders och Lillemor väntar på lyktfesten i Lyktstaden.']);
    const rv = MORGON.filter((x) => rvOf(x.id).wins > 0).length;
    out.push([rv >= MORGON.length, 'Ledarna igen', rv >= MORGON.length ? 'Du har vunnit mot alla åtta ledare igen!' : `Tryck på ledaren i varje område och kämpa igen. Du har vunnit ${rv} av ${MORGON.length}.`]);
    out.push([KU().wins > 0, 'Kusinerna', KU().wins > 0 ? `Du har vunnit mot kusinerna ${KU().wins} ${KU().wins === 1 ? 'gång' : 'gånger'}.` : 'Dina kusiner vill kämpa i Färjestad.']);
    return out;
  });

  Object.assign(AV, { brevBtn, openBrev, familyVisit, canRematch, rematch });
})();
