// Äventyret: platserna på Drakfjället (PLAN.md Plan 21, steg 4 och senare steg 5).
// Ovanför molnen (steg 5): när Embla är besegrad flyger en Dragonite upp barnet till tre toppar med Articuno, Zapdos och Moltres.
// Sparas i state.extra.peaks: { is, ask, eld } (true när fågeln har följt med). Standard tomt.
// Drakboet: ett drakägg som man värmer en gång om dagen i tre dagar. Sedan kläcks en Dratini.
// Sparas i state.extra.egg: { taken: dag, warm: [dagar], hatched }. Standard tomt.
// Fossilklippan och Vattenfallet använder de vanliga sidostigarna (dig och spot) i aventyr-sidostigar.js och aventyr-fiske.js.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, LV, BY_ID, img, esc, speak, stopSpeaking, I, view, $, shuffle, markSeen, EX, state, save, make, modal, todayStr, OLOF_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');

  const DRAKBO = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><path d="M3 14c2 5 16 5 18 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M5 13c1 2 13 2 14 0" fill="none" stroke="#fff" stroke-width="1.6"/><ellipse cx="12" cy="10" rx="4" ry="5" fill="#fff"/></svg>';
  const eggSvg = (warm, size = 120, cracked = false) => `<svg class="egg-svg${warm ? ` warm${warm}` : ''}" viewBox="0 0 100 120" width="${size}" height="${size * 1.2}" aria-hidden="true">
    <path d="M10 98c10 16 70 16 80 0" fill="none" stroke="#8E6C4A" stroke-width="8" stroke-linecap="round"/><path d="M14 96c12 10 60 10 72 0" fill="none" stroke="#B5651D" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 10C30 10 18 44 18 66c0 20 14 32 32 32s32-12 32-32C82 44 70 10 50 10z" fill="#EAF2FF" stroke="#9FB6E0" stroke-width="3"/>
    <circle cx="40" cy="46" r="7" fill="#7FB6E8"/><circle cx="62" cy="62" r="9" fill="#7FB6E8"/><circle cx="42" cy="78" r="6" fill="#7FB6E8"/><circle cx="60" cy="32" r="5" fill="#7FB6E8"/>
    ${cracked ? '<path d="M24 58l10 6 8-8 8 8 8-8 8 8 10-6" fill="none" stroke="#1D2342" stroke-width="3" stroke-linejoin="round"/>' : ''}
  </svg>`;
  const EGG = () => { const e = EX().egg = EX().egg || {}; e.warm = Array.isArray(e.warm) ? e.warm : []; return e; };
  const DAYS = 3;
  const dots = (n) => `<div class="egg-dots">${Array.from({ length: DAYS }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>`;

  const visitEgg = async () => {
    const e = EGG(), fig = PR.avatar(OLOF_LOOK, 110), day = todayStr();
    if (e.hatched) {
      await modal({ title: 'Drakboet', fig, text: `Boet är tomt nu. Här kläcktes din Dratini, ${ME.name}. Ta väl hand om den!` });
      return;
    }
    if (!e.taken) {
      const a = await modal({ title: 'Ett drakbo!', fig, html: `<div class="egg-box">${eggSvg(0)}</div>`,
        text: 'Morbror Olof viskar: Titta, ett drakbo med ett ägg! Ägget behöver någon som värmer det. Om du värmer det en gång om dagen i tre dagar, så kläcks det. Vill du ta hand om ägget?',
        buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag tar hand om det!', 'yellow']] });
      if (a !== 'ja') return;
      e.taken = day; save();
    }
    if (e.warm.includes(day)) {
      await modal({ title: 'Drakägget', html: `<div class="egg-box">${eggSvg(e.warm.length)}</div>${dots(e.warm.length)}`,
        text: `Du har redan värmt ägget i dag. ${DAYS - e.warm.length === 1 ? 'En dag kvar' : `${DAYS - e.warm.length} dagar kvar`}. Kom tillbaka i morgon!` });
      return;
    }
    const left = DAYS - e.warm.length;
    const a = await modal({ title: 'Drakägget', html: `<div class="egg-box">${eggSvg(e.warm.length)}</div>${dots(e.warm.length)}`,
      text: left === 1 ? 'Det knackar inifrån ägget! Värm det en sista gång.' : e.warm.length ? 'Ägget är lite varmare än i går. Värm det igen!' : 'Ägget är kallt. Lägg händerna runt det och värm det.',
      buttons: [['nej', 'Inte nu'], ['ja', 'Värm ägget', 'yellow']] });
    if (a !== 'ja') return;
    e.warm.push(day); save();
    if (e.warm.length < DAYS) {
      await modal({ title: 'Varmt och skönt', html: `<div class="egg-box">${eggSvg(e.warm.length)}</div>${dots(e.warm.length)}`,
        text: `Ägget blir varmt och rör sig lite. ${DAYS - e.warm.length === 1 ? 'En dag kvar!' : `${DAYS - e.warm.length} dagar kvar!`} Kom tillbaka i morgon och värm det igen.` });
      renderMap();
      return;
    }
    // Kläcks!
    await modal({ title: 'Krack!', html: `<div class="egg-box">${eggSvg(DAYS, 120, true)}</div>`, text: 'Ägget spricker … något tittar ut!', buttons: [['ok', 'Vad är det?', 'yellow']] });
    const m = make(147, 20), toTeam = state.team.length < 6;
    (toTeam ? state.team : state.box).push(m);
    if (!state.caught.includes(147)) state.caught.push(147);
    e.hatched = true; save(); markSeen(147);
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: 'En Dratini!', pic: 147, big: true,
      text: `Det är en liten Dratini! Den tittar på dig och tror att du är dess mamma eller pappa. ${toTeam ? 'Den är nu med i ditt lag.' : 'Laget är fullt, så den vilar i lådan.'}`,
      buttons: [['ok', 'Hej, Dratini!', 'yellow']] });
    await modal({ title: 'Morbror Olof', fig, text: `Bra jobbat, ${ME.name}! Du tog hand om ägget så fint. Dratini kommer att bli en stark drake.`, buttons: [['ok', 'Tack, Morbror Olof!', 'yellow']] });
    renderMap();
  };
  const eggLabel = () => { const e = EGG(); return e.hatched ? 'Boet' : e.taken ? `Ägget ${e.warm.length}/${DAYS}` : 'Drakboet'; };

  // Berg, moln och vattenfall på kartan över Drakfjället
  const DRAK_DECO = `<svg class="drak-deco" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 40L14 12l14 28z" fill="#B9C6D6"/><path d="M10 20l4-8 4 8-2 2-2-1-2 1z" fill="#fff"/>
    <path d="M60 30L78 0l18 30z" fill="#C3CEDD"/><path d="M73 8l5-8 5 8-2 2-3-1-3 1z" fill="#fff"/>
    <path d="M86 100V70c4 10 4 20 2 30z" fill="#BFE3F5"/><path d="M74 26c1 10 2 20 1 30" stroke="#BFE3F5" stroke-width="2.6"/>
    <ellipse cx="74" cy="58" rx="6" ry="2.2" fill="#BFE3F5"/>
    <g fill="#fff" opacity=".8"><ellipse cx="30" cy="6" rx="10" ry="3"/><ellipse cx="52" cy="10" rx="8" ry="2.5"/></g>
  </svg>`;

  // ---------- Ovanför molnen ----------
  const PEAKS = () => { const p = EX().peaks = EX().peaks || {}; return p; };
  const SKY = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><path d="M2 20l6-10 4 6 3-4 7 8z" fill="#fff"/><path d="M6 9a3 3 0 0 1 0-6 4 4 0 0 1 7.5-1A3 3 0 0 1 14 9z" fill="#fff" opacity=".85"/></svg>';
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  // Istoppen: gåtor om is och kyla
  const ICE_Q = {
    latt: [['Vad är kallt och vitt?', 'Snö', 'Sol', 'Eld'], ['Vad blir vatten när det fryser?', 'Is', 'Saft', 'Sand'], ['Vad har man på händerna när det är kallt?', 'Vantar', 'Glasögon', 'Skor'], ['Vem bygger man av snö?', 'En snögubbe', 'En båt', 'En kaka']],
    mellan: [['Vilken årstid faller det mest snö?', 'Vintern', 'Sommaren', 'Våren'], ['Vad händer med en istapp i solen?', 'Den smälter', 'Den växer', 'Den sjunger'], ['Vad kallas ett hus av snöblock?', 'En igloo', 'En stuga', 'Ett tält'], ['Vilken Pokémon har fjädrar av is?', 'Articuno', 'Pikachu', 'Charmander']],
    svar: [['Vatten fryser till is när det blir kallt. Vid hur många grader fryser vatten?', 'Noll grader', 'Femtio grader', 'Hundra grader'], ['En glaciär är en jättestor flod av is som rör sig väldigt sakta. Var finns glaciärer?', 'Högt uppe i kalla berg', 'I varma öknar', 'Under ett hus'], ['När Articuno flyger börjar det snöa. Vad gör att det snöar?', 'Det är kallt i luften', 'Solen skiner', 'Det är sommar'], ['Isbjörnar har tjock päls och fett under skinnet. Varför?', 'För att hålla värmen', 'För att simma snabbt', 'För att synas']]
  };
  const iceQ = () => shuffle([...ICE_Q[LV()]]).slice(0, 3).map(([q, a, b, c]) => ({ q, ans: a, opts: shuffle([a, b, c]) }));
  // Åsktoppen: räkna blixtar, efter räknesteget
  const thunderQ = () => Array.from({ length: 3 }, () => {
    const s = PR.step('math'); let q, ans, sp = 1;
    if (s === 0) { ans = r(2, 6); q = `Zapdos skickar ${ans} blixtar. Räkna dem!`; }
    else if (s === 1) { const a = r(2, 6), b = r(1, 4); ans = a + b; q = `Först kommer ${a} blixtar och sedan ${b} till. Hur många blixtar är det?`; }
    else if (s === 2) { const a = r(9, 18), b = r(2, 8); ans = a - b; q = `Det blixtrar ${a} gånger. ${b} av blixtarna träffar molnen. Hur många träffar inte molnen?`; }
    else if (s === 3) { const a = r(3, 5), b = pick([2, 5, 10]); ans = a * b; sp = b; q = `Zapdos flyger ${a} varv och skickar ${b} blixtar varje varv. Hur många blixtar blir det?`; }
    else if (s === 4) { const a = r(3, 9), b = r(3, 9); ans = a * b; sp = b; q = `Zapdos skickar ${b} blixtar i ${a} omgångar. Hur många blixtar blir det?`; }
    else { const b = r(4, 9), a = r(3, 9); ans = a; q = `${a * b} blixtar delas lika på ${b} moln. Hur många blixtar får varje moln?`; }
    const set = new Set([ans]); for (const d of shuffle([1, -1, 2, -2, sp, -sp, 3])) { if (set.size >= 4) break; if (ans + d > 0) set.add(ans + d); }
    return { q, ans: String(ans), opts: shuffle([...set]).map(String) };
  });
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // Eldtoppen: vilken typ är stark mot vad?
  const FIRE_Q = [['Vilken typ är stark mot eld?', 'Vatten', 'Gräs', 'Insekt'], ['Vilken typ är stark mot gräs?', 'Eld', 'Vatten', 'Sten'], ['Vilken typ är stark mot vatten?', 'Elektrisk', 'Eld', 'Sten'], ['Vilken typ har Moltres?', 'Eld', 'Is', 'Vatten'], ['Vilken typ är stark mot flyg?', 'Sten', 'Gräs', 'Insekt'], ['Vilken typ är stark mot is?', 'Eld', 'Vatten', 'Is']];
  const fireQ = () => shuffle([...FIRE_Q]).slice(0, 3).map(([q, a, b, c]) => ({ q, ans: a, opts: shuffle([a, b, c]) }));
  const PEAK_LIST = [
    ['is', 'Istoppen', 144, '#9FD8F5', 'Articuno sitter på den isiga toppen. Den vill bara följa med den som kan svara på tre isgåtor.', iceQ, 'read'],
    ['ask', 'Åsktoppen', 145, '#FFE27A', 'Det blixtrar runt Zapdos på toppen. Den vill bara följa med den som kan räkna dess blixtar.', thunderQ, 'math'],
    ['eld', 'Eldtoppen', 146, '#F5A07A', 'Moltres flammar på den brinnande toppen. Den vill bara följa med den som kan sina typer.', fireQ, 'read']
  ];
  const visitPeak = async (k) => {
    const [, name, id, , hello, makeQ, skill] = PEAK_LIST.find((p) => p[0] === k), P = PEAKS(), bird = BY_ID.get(id).name;
    if (P[k]) { await modal({ title: name, pic: id, text: `${bird} har redan följt med dig. Toppen är tom och stilla nu.` }); return; }
    const go = await modal({ title: name, pic: id, text: hello, buttons: [['nej', 'Inte nu'], ['ja', 'Jag försöker!', 'yellow']] });
    if (go !== 'ja') return;
    const Q = makeQ();
    for (let i = 0; i < Q.length; i++) {
      let first = true;
      for (;;) {
        const a = await modal({ title: `${name}: ${i + 1} av ${Q.length}`, pic: id, text: Q[i].q, buttons: Q[i].opts.map((o, j) => [`o${j}`, esc(o), 'carl-opt']) });
        const ok = Q[i].opts[+a.slice(1)] === Q[i].ans;
        if (first) PR.skillResult(skill, ok);
        first = false;
        if (ok) break;
        await modal({ title: 'Inte riktigt', pic: id, text: `${bird} väntar. Försök igen!`, buttons: [['ok', 'Jag försöker igen', 'yellow']] });
      }
    }
    const m = make(id, 50), toTeam = state.team.length < 6;
    (toTeam ? state.team : state.box).push(m);
    if (!state.caught.includes(id)) state.caught.push(id);
    P[k] = true; save(); markSeen(id);
    const rw = PR.checkRewards();
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: `${bird} följer med dig!`, pic: id, big: true, text: `Du klarade alla tre! ${bird} breder ut sina vingar och landar bredvid dig. ${toTeam ? 'Den är nu med i ditt lag.' : 'Laget är fullt, så den vilar i lådan.'}`, buttons: [['ok', 'Hurra!', 'yellow']] });
    if (rw.length) await modal({ title: 'En belöning!', fig: PR.avatar(PR.wear(ME.look, PR.ITEMS.find((it) => it.name === rw[0])), 130), big: true, text: `Morbror Olof ger dig ${rw.join(' och ')}! Nu kan du flyga som en drake. Titta i garderoben i byn.` });
    renderSky();
  };
  const renderSky = () => {
    stopSpeaking();
    const P = PEAKS(), n = PEAK_LIST.filter(([k]) => P[k]).length;
    const text = n === 3 ? `Alla tre fåglarna har följt med dig, ${ME.name}! Du är en riktig mästare ovanför molnen.` : 'Dragonite har flugit upp dig ovanför molnen. Här finns tre toppar. På varje topp bor en legendarisk fågel. Vilken topp vill du besöka?';
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="skyBack">${I.back}Flyg ner</button><span class="adv-pill">${n} av 3 fåglar</span></div>
      <section class="sky-box">
        <img class="sky-dragon" src="${img(149)}" alt="">
        <div class="sky-peaks">${PEAK_LIST.map(([k, nm, id, col]) => `<button type="button" class="sky-peak${P[k] ? ' done' : ''}" data-peak="${k}" style="--c:${col}">
          <svg viewBox="0 0 100 80" aria-hidden="true"><path d="M4 80L50 6l46 74z" fill="var(--c)"/><path d="M38 26L50 6l12 20-6 4-6-3-6 3z" fill="#fff" opacity=".85"/></svg>
          <img src="${img(id)}" alt="" class="${P[k] ? '' : 'shadow'}"><b>${nm}</b><span>${P[k] ? `${BY_ID.get(id).name} följde med` : 'Utmaning'}</span></button>`).join('')}</div>
        <div class="sky-clouds" aria-hidden="true"></div>
      </section>
      <div class="panel sky-say"><p class="read-text">${esc(text)}</p><button type="button" class="btn round" id="skyRead" aria-label="Läs upp">${I.speaker}</button></div>`;
    speak(text);
    $('#skyBack', view).addEventListener('click', renderMap);
    $('#skyRead', view).addEventListener('click', () => speak(text));
    view.querySelectorAll('[data-peak]').forEach((b) => b.addEventListener('click', () => visitPeak(b.dataset.peak)));
  };
  const visitSky = async () => {
    if (!state.badges.includes('drak')) { await modal({ title: 'Molnen', pic: 149, text: 'Högt uppe bland molnen flyger en Dragonite. Den vill bara bära den som har vunnit mot Drakledaren Embla.' }); return; }
    const first = !EX().peaks;
    if (first) {
      const a = await modal({ title: 'Dragonite', pic: 149, big: true, text: `En stor, snäll Dragonite landar bredvid dig. Morbror Olof ropar: Den vill flyga dig upp ovanför molnen, ${ME.name}! Där uppe finns tre toppar. Håll i dig!`, buttons: [['nej', 'Inte nu'], ['ja', 'Flyg!', 'yellow']] });
      if (a !== 'ja') return;
      PEAKS(); save();
    }
    renderSky();
  };
  const skyLabel = () => { const P = EX().peaks || {}; const n = ['is', 'ask', 'eld'].filter((k) => P[k]).length; return n ? `Molnen ${n}/3` : 'Molnen'; };

  // Carls tips om Drakfjället
  const drakHint = () => {
    if (!state.badges.includes('drak') && state.area !== 'drak') return '';
    const e = EX().egg || {}, P = EX().peaks || {};
    if (e.taken && !e.hatched && !(e.warm || []).includes(todayStr())) return ' Glöm inte att värma drakägget i Drakboet i dag!';
    if (state.badges.includes('drak') && !(P.is && P.ask && P.eld)) return ' Har du flugit upp ovanför molnen? Tryck på Molnen högst upp på Drakfjället.';
    if (!e.taken && state.area === 'drak') return ' Morbror Olof säger att det finns ett drakbo på Drakfjället. Har du hittat det?';
    return '';
  };

  Object.assign(AV, { drakHint, DRAKBO, visitEgg, eggLabel, DRAK_DECO, SKY, visitSky, skyLabel, PEAK_LIST });
})();
