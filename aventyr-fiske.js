// Äventyret: fisket, fiskespelet och fiskeboken.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const {
    SD, ME, PR, LV, BY_ID, img, esc, speak, stopSpeaking, I, view, $, wait, reduced, EX, FABBE_LOOK, state,
    save, area, isNight, rollWild, ICON, pill, modal
  } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const renderWild = fwd('renderWild');

  const ROD = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M4 21L18 4"/><path d="M18 4v11"/><circle cx="18" cy="17" r="2" fill="#E8483B" stroke="#fff"/></svg>';
  // ---------- Fisket (PLAN.md plan 3 och 4) ----------
  // Varje plats har egna fiskar och eget utseende. Allt sparas i state.extra.fish:
  // { n: antal fångade, rod: 'vanligt'|'bra'|'super', book: { id: { c: antal, best: kg } }, record: { id, kg } }
  const FISH_POOLS = {
    skog: [[129, 30], [118, 25], [60, 22], [54, 15], [79, 8], [119, 3], [61, 2]],
    strand: [[129, 25], [72, 22], [118, 20], [116, 15], [120, 12], [98, 12], [90, 10], [86, 8], [73, 4], [121, 2], [131, 1]],
    grotta: [[129, 25], [118, 22], [98, 18], [90, 14], [119, 8], [99, 4], [130, 1]],
    sno: [[86, 25], [90, 22], [129, 18], [87, 8], [91, 5], [131, 2]],
    drak: [[129, 22], [118, 18], [117, 12], [119, 10], [130, 8], [147, 8], [148, 2]],
    farje: [[129, 25], [223, 20], [72, 18], [118, 15], [170, 10], [211, 8], [222, 6], [226, 3], [224, 2]],
    virvel: [[129, 20], [72, 18], [223, 16], [116, 14], [222, 12], [211, 10], [90, 10], [226, 6], [117, 5], [224, 4], [130, 2], [230, 1]],
    is: [[86, 22], [90, 20], [129, 18], [223, 14], [118, 12], [87, 6], [91, 5], [224, 4], [131, 2]]
  };
  const FISH_PLACE = { skog: 'Bäcken i Skogen', strand: 'Havet vid Stranden', grotta: 'Underjordiska sjön', sno: 'Isfisket i Snöberget', drak: 'Vattenfallet på Drakfjället', farje: 'Hamnen i Färjestad', virvel: 'Bryggan på Virvelöarna', is: 'Isvaken i Isgrottan' };
  const RODS = { vanligt: ['Metspö', 1], bra: ['Bra spö', 2], super: ['Superspö', 3] };
  // Kvällsfiske: fler ovanliga fiskar efter klockan 18
  const NIGHT_FISH = { skog: [[119, 8], [61, 6]], strand: [[73, 8], [121, 5], [130, 2]], grotta: [[130, 3], [99, 6]], sno: [[87, 8], [91, 6]], drak: [[148, 3], [130, 4]], farje: [[170, 10], [171, 4], [211, 6]], virvel: [[170, 12], [171, 6], [73, 4]], is: [[215, 6], [91, 4]] };
  // Fiskar-Fabbes utmaningar: [id, text, mynt, klar?]
  const CHALLENGES = [
    ['tio', 'Fiska upp 10 Pokémon', 10, (f) => f.n >= 10],
    ['tung30', 'Fånga en fisk som väger mer än 30 kg', 20, (f) => !!f.record && f.record.kg > 30],
    ['sju', 'Fånga 7 olika sorters fiskar', 25, (f) => Object.keys(f.book).length >= 7],
    // Morgonlandet har en egen fiskebok och tre fiskeplatser (samma id, egen lista med inlösta utmaningar).
    ['alla4', () => AV.inMorgon() ? 'Fiska på alla tre fiskeplatserna' : 'Fiska på alla fyra fiskeplatserna', 30, (f) => (f.places || []).length >= (AV.inMorgon() ? 3 : 4)],
    ['tung100', 'Fånga en fisk som väger mer än 100 kg', 40, (f) => !!f.record && f.record.kg > 100],
    ['gyarados', 'Fånga en Gyarados', 50, (f) => !!f.book[130]]
  ];
  const FISH = () => { const f = EX().fish = EX().fish || { n: 0 }; f.rod = f.rod || 'vanligt'; f.book = f.book || {}; f.places = f.places || []; f.claimed = f.claimed || []; return f; };
  const BOTTLE = '<svg aria-hidden="true" width="110" height="110" viewBox="0 0 100 100"><rect x="40" y="8" width="20" height="14" rx="3" fill="#B5651D"/><path d="M38 22h24v10c10 6 16 16 16 28v26a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8V60c0-12 6-22 16-28z" fill="#BFE3F5" stroke="#7FB6D6" stroke-width="3"/><rect x="34" y="50" width="32" height="30" rx="3" fill="#FFF6DB" transform="rotate(-8 50 65)"/><path d="M40 60h20M40 67h16M40 74h18" stroke="#8E6C4A" stroke-width="2" transform="rotate(-8 50 65)"/></svg>';
  const kgText = (kg) => String(kg).replace('.', ',');
  const fishDone = (id, kg, aid) => {
    const f = FISH(), nm = BY_ID.get(id).name;
    f.n++;
    if (aid && !f.places.includes(aid)) f.places.push(aid);
    const e = f.book[id] = f.book[id] || { c: 0, best: 0 };
    e.c++; if (kg > e.best) e.best = kg;
    let note = `${nm} väger ${kgText(kg)} kg!`;
    if (!f.record || kg > f.record.kg) { if (f.record) note += ' Det är din nya rekordfisk!'; f.record = { id, kg }; }
    const ready = CHALLENGES.filter(([cid, , , ok]) => ok(f) && !f.claimed.includes(cid)).length;
    if (ready) note += ` Du har klarat en utmaning! Hämta mynt i Fiskeboken.`;
    if (f.n >= 25 && f.rod !== 'super') { f.rod = 'super'; note += ' Fiskar-Fabbe skickar dig ett Superspö! Nu nappar ännu fler ovanliga fiskar.'; }
    else if (f.n >= 10 && f.rod === 'vanligt') { f.rod = 'bra'; note += ' Fiskar-Fabbe skickar dig ett Bra spö! Nu nappar fler ovanliga fiskar.'; }
    return note;
  };
  const fishPool = (id) => {
    const mult = RODS[FISH().rod][1];
    const base = (FISH_POOLS[id] || area().wild).concat(isNight() ? (NIGHT_FISH[id] || []) : []);
    return base.map(([fid, w]) => [fid, w <= 8 ? w * mult : w]);
  };
  const renderFish = () => {
    stopSpeaking();
    const aid = FISH_POOLS[area().id] ? area().id : 'strand', f = FISH();
    let phase = 'wait', t = null, hooked = null;
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Till stigen</button>
        <div class="adv-foot-btns"><button type="button" class="btn" id="book">Fiskebok</button>${pill(`${ICON.ball(26)}<span>${state.balls}</span> kvar`)}</div></div>
      <div class="ask">
        <h1>${FISH_PLACE[aid]}</h1>
        <p class="fish-rod">${isNight() ? 'Kvällsfiske, nu nappar andra fiskar · ' : ''}${RODS[f.rod][0]} · ${f.n} fiskar fångade${f.record ? ` · Rekord: ${esc(BY_ID.get(f.record.id).name)} ${kgText(f.record.kg)} kg` : ''}</p>
        <div class="fish-pond t-${aid}">
          <span class="fish-deco"></span>
          <span class="fish-shadow s1"></span><span class="fish-shadow s2"></span><span class="fish-shadow s3"></span>
          <span class="fish-line"></span>
          <span class="fish-hook" id="hook"></span>
          <span class="fish-float" id="float"></span>
          <span class="fish-splash" id="splash"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </div>
        <p class="lead fish-msg" id="fb">Vänta tills flötet doppar. Tryck då snabbt på Dra upp!</p>
        <button type="button" class="btn yellow big" id="pull">Dra upp!</button>
      </div>`;
    const fl = $('#float', view), fb = $('#fb', view), hook = $('#hook', view);
    const alive = () => view.contains(fl);
    const say = (txt, talk = true) => { fb.textContent = txt; if (talk) speak(txt); };
    const arm = () => {
      phase = 'wait'; fl.classList.remove('dip'); hook.className = 'fish-hook';
      hooked = rollWild(fishPool(aid));
      t = setTimeout(() => {
        if (!alive()) return;
        hook.className = `fish-hook ${hooked.w <= 3 ? 'huge' : hooked.w <= 9 ? 'big' : 'small'} show`;
        if (hooked.w <= 9) say(hooked.w <= 3 ? 'Oj, en jättestor skugga!' : 'En stor skugga simmar fram …', false);
        t = setTimeout(() => {
          if (!alive()) return;
          phase = 'dip'; fl.classList.add('dip');
          t = setTimeout(() => { if (!alive()) return; say('Fisken simmade iväg. Vänta på nästa!'); arm(); }, LV() === 'latt' ? 1900 : 1400);
        }, 900 + Math.random() * 900);
      }, 1200 + Math.random() * 2500);
    };
    $('#back', view).addEventListener('click', () => { clearTimeout(t); renderMap(); });
    $('#book', view).addEventListener('click', () => { clearTimeout(t); renderFishBook(renderFish); });
    $('#pull', view).addEventListener('click', async () => {
      if (phase === 'done') return;
      clearTimeout(t);
      if (phase === 'wait') { say('För tidigt! Vänta tills flötet doppar.'); arm(); return; }
      phase = 'done'; say('Det nappar!');
      $('#splash', view).classList.add('go'); fl.classList.add('up'); hook.classList.remove('show');
      await wait(reduced() ? 200 : 1100);
      if (!alive()) return;
      // Flaskpost med ett bananfrö: en gång, ibland, när man har fiskat lite.
      const fz = FISH();
      if (!fz.bottle && fz.n >= 3 && Math.random() < 0.3) {
        fz.bottle = true; save();
        if (window.Tradgard) window.Tradgard.addSeed('banan');
        await modal({ title: 'En flaskpost!', fig: BOTTLE, big: true,
          text: 'På kroken sitter en flaska med ett brev i. Det står: Hej du som hittar flaskan! Jag bor på en varm ö långt borta, där det växer bananer. Här är ett bananfrö till dig. Plantera det hos någon som har ett varmt växthus! Hälsningar, Kapten Kokos.',
          buttons: [['ok', 'Ett bananfrö! Tack!', 'yellow']] });
        if (alive()) renderFish();
        return;
      }
      const p = BY_ID.get(hooked.id), kg = Math.max(0.1, Math.round(p.w * (0.7 + Math.random() * 0.7) * 10) / 10);
      const w = hooked; w.done = () => { w.note = fishDone(w.id, kg, aid); };
      renderWild(w);
    });
    speak('Vänta tills flötet doppar. Tryck då snabbt på Dra upp!');
    arm();
  };
  const renderFishBook = (back) => {
    stopSpeaking();
    const f = FISH();
    // Bara platserna i det land man är i, och även fiskar som bara nappar på kvällen.
    const places = Object.keys(FISH_POOLS).filter((pl) => ((AV.AREA[pl] && AV.AREA[pl].land) || 'kanto') === AV.land());
    const poolOf = (pl) => { const day = FISH_POOLS[pl].map(([id]) => id), night = (NIGHT_FISH[pl] || []).map(([id]) => id).filter((id) => !day.includes(id)); return [...day.map((id) => [id, false]), ...night.map((id) => [id, true])]; };
    const saveKey = AV.away() ? AV.land() : 'adventure';
    let rivals = [];
    try {
      rivals = (JSON.parse(localStorage.getItem('svantedex-profiles') || '{}').list || []).map((pr) => {
        let fx = null;
        try { fx = ((JSON.parse(localStorage.getItem(`svantedex-p${pr.id}-${saveKey}`) || 'null') || {}).extra || {}).fish || null; } catch (e) {}
        return { name: pr.name, me: String(pr.id) === String(PR.activeId()), n: fx ? fx.n || 0 : 0, rec: fx && fx.record ? fx.record : null };
      });
    } catch (e) {}
    if (rivals.length < 2) rivals = [];
    const best = rivals.reduce((m, r) => (r.rec && (!m || r.rec.kg > m.rec.kg) ? r : m), null);
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Tillbaka</button>${pill(`${f.n} fiskar`)}</div>
      <div class="quiz fishbook">
        <h1>Fiskebok</h1>
        <p class="lead">${f.record ? `Din rekordfisk: ${esc(BY_ID.get(f.record.id).name)}, ${kgText(f.record.kg)} kg. ` : ''}Du fiskar med: ${RODS[f.rod][0]}.${f.rod === 'vanligt' ? ' Efter 10 fiskar får du ett Bra spö.' : f.rod === 'bra' ? ' Efter 25 fiskar får du ett Superspö.' : ''}</p>
        <h2 class="fb-place">Fiskar-Fabbes utmaningar</h2>
        <div class="fb-ch">${CHALLENGES.map(([cid, txt, coins, ok]) => { const done = f.claimed.includes(cid), ready = ok(f) && !done; return `<div class="fb-ch-row${done ? ' done' : ''}">
          <span>${done ? '✔' : ready ? '★' : '○'}</span><b>${typeof txt === 'function' ? txt() : txt}</b>${ready ? `<button type="button" class="btn yellow" data-claim="${cid}">Hämta ${coins} mynt</button>` : `<i>${done ? 'Klar!' : `${coins} mynt`}</i>`}</div>`; }).join('')}</div>
        ${rivals.length ? `<h2 class="fb-place">Fisketävling</h2>
        <div class="fb-ch">${rivals.map((r) => `<div class="fb-ch-row${r.me ? ' me' : ''}"><span>${best && r === best ? '👑' : '🎣'}</span><b>${esc(r.name)}</b><i>${r.rec ? `Rekord: ${esc(BY_ID.get(r.rec.id).name)}, ${kgText(r.rec.kg)} kg · ${r.n} fiskar` : 'Har inte fiskat än'}</i></div>`).join('')}</div>` : ''}
        ${places.map((pl) => `<h2 class="fb-place">${FISH_PLACE[pl]}</h2>
          <div class="fb-grid">${poolOf(pl).map(([id, night]) => { const e = f.book[id]; return `<span class="fb-card${e ? '' : ' unknown'}">
            <img src="${img(id)}" alt=""><b>${e ? esc(BY_ID.get(id).name) : '?'}</b><span>${e ? `${e.c} st · störst ${kgText(e.best)} kg` : night ? 'Nappar bara på kvällen' : 'Inte fångad än'}</span></span>`; }).join('')}</div>`).join('')}
      </div>`;
    $('#back', view).addEventListener('click', back || renderMap);
    view.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', () => {
      const ch = CHALLENGES.find((c) => c[0] === b.dataset.claim);
      if (!ch || f.claimed.includes(ch[0]) || !ch[3](f)) return;
      f.claimed.push(ch[0]); save();
      const c = SD.earn(ch[2], 'adv');
      speak(`Bra fiskat! Fiskar-Fabbe ger dig ${c} mynt.`);
      renderFishBook(back);
    }));
  };
  const visitSpot = async (sd) => {
    const n = FISH().n;
    const ans = await modal({ title: sd.label, pic: (FISH_POOLS[area().id] || [[129]])[0][0], text: `${sd.text} Du har fiskat upp ${n} Pokémon totalt.`, buttons: [['nej', 'Inte nu'], ['bok', 'Fiskebok'], ['ja', 'Fiska!', 'yellow']] });
    if (ans === 'ja') renderFish();
    if (ans === 'bok') renderFishBook(renderMap);
  };
  const visitFish = async () => {
    const q = EX().quest.fabbe = EX().quest.fabbe || { rod: false };
    const fig = PR.avatar(FABBE_LOOK, 120);
    if (((EX().fish || {}).n || 0) >= 10 && !q.hat) {
      q.hat = true; save(); PR.checkRewards();
      await modal({ title: 'Fiskar-Fabbe', fig: PR.avatar(PR.wear(ME.look, PR.ITEM['r-fiskehatt']), 130), big: true, text: `Du har fiskat upp tio Pokémon, ${ME.name}! Du är en riktig fiskare. Här får du min fina fiskehatt!`, buttons: [['ok', 'Tack, Fabbe!', 'yellow']] });
    }
    if (!q.rod) {
      q.rod = true; save();
      await modal({ title: 'Fiskar-Fabbe', fig, text: `Hej ${ME.name}! Jag är Fiskar-Fabbe. Här får du låna mitt metspö. Kom hit när du vill fiska!`, buttons: [['ok', 'Tack, Fabbe!', 'yellow']] });
      renderMap();
    }
    const f = FISH();
    const ans = await modal({ title: 'Fiskar-Fabbe', fig, text: f.n ? `Du har fiskat upp ${f.n} Pokémon med ditt ${RODS[f.rod][0].toLowerCase()}. Ska vi fiska i havet?` : 'Vill du fiska? Vänta tills flötet doppar. Tryck då snabbt!', buttons: [['nej', 'Inte nu'], ['bok', 'Fiskebok'], ['ja', 'Fiska!', 'yellow']] });
    if (ans === 'ja') renderFish();
    if (ans === 'bok') renderFishBook(renderMap);
  };

  Object.assign(AV, {
    ROD, FISH_POOLS, FISH_PLACE, NIGHT_FISH, visitSpot, visitFish
  });
})();
