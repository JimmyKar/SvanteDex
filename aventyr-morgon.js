// Äventyret: akt 2, Morgonlandet (PLAN.md Plan 23). Båten dit och hem, start-Pokémon, Lotta och Stefans karta,
// områdeslistan i Morgonlandet och vad som händer när man vinner mot en ledare där.
// Morgonlandet sparas i svantedex-p<id>-morgon (se aventyr.js: goLand). I state.extra finns:
//   intro: true när välkomsten är visad, karta: { got: [område-id] } för kartbitarna, beats: { <id>: true } för händelser i historien.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, view, $, markSeen, state, save, prog, make, modal, ICON,
    MORGON, AREA, inMorgon, goLand, unlocked, TRAINER_LOOK, SARA_LOOK, LOTTA_LOOK, STEFAN_LOOK, stats } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');

  Object.assign(TRAINER_LOOK, {
    'Vindledaren Vera': { skin: '#F1C7A8', hairStyle: 'langt', hair: '#C8553D', head: null, shirt: '#7FB6E8', shirtPattern: 'stjarna', pants: '#1D2342', back: '#FFFFFF', backType: 'vingar' },
    'Seglaren Mia': { skin: '#F6D2B8', hairStyle: 'tofs', hair: '#E0A43A', head: 'keps', headColor: '#FFFFFF', shirt: '#FFFFFF', shirtPattern: 'randbla', pants: '#1D2342' },
    'Fiskarpojken Kalle': { skin: '#E3B08B', hairStyle: 'kort', hair: '#6B4423', head: 'solhatt', headColor: '#E8C547', shirt: '#E8613B', pants: '#3D5A8A' }
  });

  const MO = () => {
    state.extra = state.extra || {};
    const e = state.extra;
    e.karta = e.karta || {}; e.karta.got = Array.isArray(e.karta.got) ? e.karta.got : [];
    e.beats = e.beats || {};
    return e;
  };
  const both = (h = 110) => `<div class="mo-pair">${PR.avatar(LOTTA_LOOK, h)}${PR.avatar(STEFAN_LOOK, h)}</div>`;

  // ---------- Båten ----------
  const sail = async () => {
    stopSpeaking();
    const o = document.createElement('div');
    o.className = 'mo-sail';
    o.innerHTML = `<span class="mo-sea"></span><span class="mo-boat">${AV.SHIP || ''}</span><span class="mo-sail-txt display">Båten åker över havet …</span>`;
    document.body.appendChild(o);
    speak('Båten åker över havet.');
    await AV.wait(AV.reduced() ? 200 : 2200);
    o.classList.add('out');
    setTimeout(() => o.remove(), 600);
  };

  // Från Områden i Kanto (bara för den som är Mästare)
  const goMorgon = async () => {
    if (!AV.isChamp()) { await modal({ title: 'Morgonlandet', text: 'Kapten Saras båt till Morgonlandet går när du har blivit Mästare på Mästarön.' }); return; }
    const m = AV.readMorgon();
    const first = !m || !m.extra || !m.extra.intro;
    const ans = await modal({ title: 'Kapten Sara', fig: PR.avatar(SARA_LOOK, 120), big: first,
      text: first ? `Hej Mästaren ${ME.name}! Professor Carl har berättat om ett land på andra sidan havet. Det heter Morgonlandet. Där finns Pokémon som ingen här har sett. Vill du följa med min båt dit?`
        : 'Ska vi åka till Morgonlandet igen? Ditt lag där väntar på dig.',
      buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi åker!', 'yellow']] });
    if (ans !== 'ja') return;
    await sail();
    goLand('morgon');
    if (!state.team.length) return renderStart();
    renderMap();
  };

  // Hem till Kanto
  const goHome = async () => {
    const ans = await modal({ title: 'Kapten Sara', fig: PR.avatar(SARA_LOOK, 120), text: 'Ska vi åka hem? Allt här i Morgonlandet väntar tills du kommer tillbaka.',
      buttons: [['nej', 'Stanna här'], ['ja', 'Ja, åk hem!', 'yellow']] });
    if (ans !== 'ja') return;
    await sail();
    goLand('kanto');
    renderMap();
  };

  // ---------- Välkommen och start-Pokémon ----------
  const STARTERS = [[152, 'Lugn och snäll. Har ett blad som doftar gott.'], [155, 'Blyg men modig. Har eld på ryggen.'], [158, 'Glad och busig. Biter i allt den ser.']];
  const renderStart = async () => {
    stopSpeaking();
    const e = MO();
    if (!e.intro) {
      view.innerHTML = '<div class="bar"><span></span><span></span></div>';
      await modal({ title: 'Farmor Lotta och Farfar Stefan', html: both(), big: true,
        text: `Välkommen till Färjestad, ${ME.name}! Vi var här för länge sedan, när vi reste runt i världen. Vad roligt att du kom!` });
      await modal({ title: 'Farfar Stefan', fig: PR.avatar(STEFAN_LOOK, 120),
        text: 'Här börjar du om med en ny Pokémon. Dina gamla Pokémon vilar hemma så länge. Senare får de komma hit och hjälpa till.' });
      e.intro = true; save();
    }
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Spel</a><button type="button" class="btn" id="moHome">${AV.SHIP ? AV.SHIP.replace(/#fff/g, '#1D2342') : ''}Åk hem</button></div>
      <div class="quiz">
        <h1>Morgonlandet</h1>
        <p class="lead">Välj din nya Pokémon, ${esc(ME.name)}! <button type="button" class="btn round" id="sayStart" aria-label="Läs upp">${I.speaker}</button></p>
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
    $('#sayStart', view).addEventListener('click', () => speak('Välj din nya Pokémon! Chikorita, Cyndaquil eller Totodile.'));
    $('#moHome', view).addEventListener('click', goHome);
    view.querySelectorAll('.starter').forEach((b) => b.addEventListener('click', async () => {
      const id = +b.dataset.id, n = BY_ID.get(id).name;
      speak(n);
      const ans = await modal({ title: `Vill du välja ${n}?`, pic: id, buttons: [['nej', 'Nej, vänta'], ['ja', `Ja, ${n}!`, 'yellow']], say: false });
      if (ans !== 'ja') return;
      state.team.push(make(id, 5));
      state.caught.push(id);
      state.area = 'farje'; prog();
      save(); markSeen(id);
      await modal({ title: `Du valde ${n}!`, pic: id, text: `${n} tittar glatt på dig. Ni ska bli bästa vänner!`, buttons: [['ok', 'Hurra!', 'yellow']] });
      await modal({ title: 'Farmor Lotta', fig: PR.avatar(LOTTA_LOOK, 120), html: kartaHtml(), big: true,
        text: 'Titta, här är vår gamla karta. Den gick sönder i åtta bitar. Varje ledare i Morgonlandet har en bit. Om du hittar alla kan kartan visa vägen till något hemligt.' });
      await modal({ title: 'Farfar Stefan', fig: PR.avatar(STEFAN_LOOK, 120),
        text: 'En sak till. Morgonklockan i Klocktornet har slutat ringa. Nu kommer solen upp sent varje morgon, och ingen vet varför. Börja här i Färjestad. Vindledaren Vera väntar längst bort på stigen.',
        buttons: [['ok', 'Nu kör vi!', 'yellow']] });
      renderMap();
    }));
  };

  // ---------- Kartan med åtta bitar ----------
  const kartaHtml = () => {
    const got = MO().karta.got;
    return `<div class="mo-karta" aria-label="Kartan, ${got.length} av ${MORGON.length} bitar">${MORGON.map((a, i) => got.includes(a.id)
      ? `<span class="mo-bit got" style="background:${a.bg}"><span class="mo-bit-ic" style="background:${a.wildColor}">${ICON[a.wildIcon]('#fff')}</span><b>${esc(a.name)}</b></span>`
      : `<span class="mo-bit"><b>${i + 1}</b></span>`).join('')}</div>`;
  };
  const renderKarta = () => {
    stopSpeaking();
    const n = MO().karta.got.length;
    const text = n === 0 ? 'Kartan är sönderriven i åtta bitar. Varje ledare i Morgonlandet har en bit.'
      : n < MORGON.length ? `Du har ${n} av ${MORGON.length} kartbitar. Varje ledare har en bit till.` : 'Kartan är hel! Den visar vägen till något hemligt …';
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="moBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box"><h1>Lotta och Stefans karta</h1>
        ${kartaHtml()}
        <div class="mo-say"><p class="read-text">${esc(text)}</p><button type="button" class="btn round" id="moRead" aria-label="Läs upp">${I.speaker}</button></div>
      </section>`;
    speak(text);
    $('#moBack', view).addEventListener('click', renderMap);
    $('#moRead', view).addEventListener('click', () => speak(text));
  };
  const MAPICON = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2z"/><path d="M9 3v16M15 5l-1 4 1 3-1 4 1 3"/></svg>';
  const kartaBtn = () => `<button type="button" class="btn" id="kartaBtn">${MAPICON}Kartan ${MO().karta.got.length}/${MORGON.length}</button>`;

  // ---------- Områden i Morgonlandet ----------
  const renderWorld = () => {
    stopSpeaking();
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toMap">${I.back}Stigen</button>${stats()}</div>
      <div class="adv-head"><h1>Morgonlandet</h1><span>Vinn märket för att öppna nästa</span></div>
      <div class="world">
        ${MORGON.map((a, i) => {
          const open = unlocked(a), has = state.badges.includes(a.id), here = a.id === state.area;
          return `<button type="button" class="area${open ? '' : ' locked'}${here ? ' here' : ''}" data-a="${a.id}" style="background:${a.bg}">
            <span class="area-icon" style="background:${open ? a.wildColor : '#8A90A8'}">${open ? ICON[a.wildIcon]('#fff') : ICON.lock}</span>
            <span class="display">${a.name}</span>
            <span class="area-sub">Område ${i + 1} · Nivå ${a.base}–${a.base + 6}</span>
            <span class="area-badge">${has ? `${ICON.crown('#C9A227', 22)} ${a.badge}` : open ? 'Inget märke än' : a.soon ? 'Vägen byggs, kommer snart' : 'Låst'}</span>
            ${here ? '<span class="area-here">Du är här</span>' : ''}
          </button>`;
        }).join('')}
      </div>
      <button type="button" class="area safari-card" id="homeBtn" style="background:#D6EEF7">
        <span class="area-icon" style="background:#3D8BEA">${AV.SHIP || ''}</span>
        <span class="display">Båten hem</span>
        <span class="area-sub">Kapten Sara kör dig hem till Kanto</span>
        <span class="area-badge">Allt här väntar tills du kommer tillbaka</span>
      </button>`;
    $('#toMap', view).addEventListener('click', renderMap);
    $('#homeBtn', view).addEventListener('click', goHome);
    view.querySelectorAll('.area[data-a]').forEach((b) => b.addEventListener('click', () => {
      const a = AREA[b.dataset.a];
      if (a.soon && (MORGON.indexOf(a) === 0 || state.badges.includes(MORGON[MORGON.indexOf(a) - 1].id))) { AV.toast('Vägen dit byggs. Den blir klar snart!'); speak(`Vägen till ${a.name} byggs. Den blir klar snart!`); return; }
      if (!unlocked(a)) { const prev = MORGON[MORGON.indexOf(a) - 1]; AV.toast(`Vinn ${prev.badge} i ${prev.name} först!`); speak(`Vinn ${prev.badge} först!`); return; }
      state.area = a.id; prog(); save(); renderMap();
    }));
  };

  // Kortet i Kanto: Områden
  const kantoCard = () => AV.isChamp() ? `<button type="button" class="area safari-card" id="morgonBtn" style="background:#FCE9C8">
      <span class="area-icon" style="background:#E8A33D">${AV.SHIP || ''}</span>
      <span class="display">Morgonlandet</span>
      <span class="area-sub">Akt 2 · Ett nytt land med nya Pokémon</span>
      <span class="area-badge">${AV.readMorgon() ? 'Åk tillbaka med Kapten Sara' : 'Kapten Sara väntar vid båten'}</span>
    </button>` : '';

  // ---------- Ledarna i Morgonlandet ----------
  const leaderWin = async (cfg, coins) => {
    const a = AV.area(), e = MO();
    const firstTime = !e.karta.got.includes(a.id);
    if (firstTime) { e.karta.got.push(a.id); save(); }
    await modal({ title: `Du fick ${cfg.badge}!`, big: true, fig: PR.avatar(TRAINER_LOOK[cfg.who] || {}, 120),
      text: `Du vann mot ${cfg.who} och fick 4 stjärnbollar och ${coins} mynt.${firstTime ? ` ${cfg.who.split(' ').pop()} ger dig också en kartbit!` : ''}`, buttons: [['ok', 'Hurra!', 'yellow']] });
    if (firstTime) await modal({ title: 'En kartbit!', html: kartaHtml(), text: `Nu har du ${e.karta.got.length} av ${MORGON.length} bitar. Tryck på Kartan för att titta på den.` });
    if (a.id === 'farje' && !e.beats.fyren) {
      e.beats.fyren = true; save();
      await nightScene();
    }
    const next = MORGON[MORGON.indexOf(a) + 1];
    if (next && next.soon) await modal({ title: `Vägen till ${next.name}`, text: `Bron till ${next.name} lagas just nu. Den blir klar snart! Under tiden kan du fånga fler Pokémon här.` });
    else if (next) {
      const ans = await modal({ title: `Nu kan du gå till ${next.name}!`, buttons: [['stay', 'Stanna här'], ['go', `Till ${next.name}`, 'yellow']] });
      if (ans === 'go') { state.area = next.id; prog(); save(); }
    }
  };

  // Läskigt men tryggt: en kort scen, sedan något tryggt.
  const nightScene = async () => {
    const o = document.createElement('div');
    o.className = 'mo-night';
    o.innerHTML = `<span class="mo-tower"><i></i></span><span class="mo-cliff"></span><span class="mo-shadow"><i></i><i></i></span>`;
    view.appendChild(o);
    await AV.wait(AV.reduced() ? 100 : 900);
    o.classList.add('dark');
    await modal({ title: 'Samma kväll …', cls: 'mo-dark-card',
      text: 'Det blir mörkt i Färjestad. Plötsligt slocknar fyren i hamnen. Ute på klipporna står någon i en lång svart kappa. Två gula ögon lyser i mörkret. Sedan är den borta.',
      buttons: [['ok', 'Vem var det?', 'yellow']] });
    o.classList.replace('dark', 'light');
    await modal({ title: 'Farmor Lotta och Farfar Stefan', html: both(100),
      text: `Såg du också det, ${ME.name}? Vem kan det vara? Vi får hålla ögonen öppna. Nu tänder vi fyren igen och går in och dricker varm choklad.`,
      buttons: [['ok', 'Mmm, varm choklad!', 'yellow']] });
    o.remove();
  };

  // Carls tips i Morgonlandet
  const morgonHint = () => {
    if (!inMorgon()) return '';
    const n = MO().karta.got.length;
    if (n === 0) return ' Lotta och Stefans karta är sönderriven i åtta bitar. Varje ledare har en bit.';
    return '';
  };

  Object.assign(AV, { goMorgon, goHome, renderMorgonStart: renderStart, renderMorgonWorld: renderWorld, renderKarta, kartaBtn, kantoCard, morgonLeaderWin: leaderWin, morgonHint });
})();
