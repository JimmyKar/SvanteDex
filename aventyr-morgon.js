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
  const sail = async (txt = 'Båten åker över havet …', icon = AV.SHIP || '', land = false) => {
    stopSpeaking();
    const o = document.createElement('div');
    o.className = 'mo-sail' + (land ? ' mo-land' : '');
    o.innerHTML = `<span class="mo-sea"></span><span class="mo-boat">${icon}</span><span class="mo-sail-txt display">${txt}</span>`;
    document.body.appendChild(o);
    speak(txt.replace(' …', '.'));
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
    if (!goLand('morgon')) return;
    if (!state.team.length) return renderStart();
    renderMap();
  };

  // Hem till Kanto
  const goHome = async () => {
    const ans = await modal({ title: 'Kapten Sara', fig: PR.avatar(SARA_LOOK, 120), text: 'Ska vi åka hem? Allt här i Morgonlandet väntar tills du kommer tillbaka.',
      buttons: [['nej', 'Stanna här'], ['ja', 'Ja, åk hem!', 'yellow']] });
    if (ans !== 'ja') return;
    await sail();
    if (!goLand('kanto')) return;
    renderMap();
  };

  // ---------- Välkommen och start-Pokémon ----------
  const STARTERS = [[152, 'Lugn och snäll. Har ett blad som doftar gott.'], [155, 'Blyg men modig. Har eld på ryggen.'], [158, 'Glad och busig. Biter i allt den ser.']];
  const renderStart = async () => {
    if (AV.locked()) { AV.renderMap(); return; } // visar rutan för en låst sparning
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
    const stolen = MO().karta.stolen;
    return `<div class="mo-karta" aria-label="Kartan, ${got.length} av ${MORGON.length} bitar">${MORGON.map((a, i) => a.id === stolen
      ? `<span class="mo-bit stolen"><span class="mo-shadow-eyes"><i></i><i></i></span><b>Stulen!</b></span>`
      : got.includes(a.id)
      ? `<span class="mo-bit got" style="background:${a.bg}"><span class="mo-bit-ic" style="background:${a.wildColor}">${ICON[a.wildIcon]('#fff')}</span><b>${esc(a.name)}</b></span>`
      : `<span class="mo-bit"><b>${i + 1}</b></span>`).join('')}</div>`;
  };
  const renderKarta = () => {
    stopSpeaking();
    const n = MO().karta.got.length - (MO().karta.stolen ? 1 : 0); // en stulen bit räknas inte som hittad
    const text = n === 0 ? 'Kartan är sönderriven i åtta bitar. Varje ledare i Morgonlandet har en bit.'
      : n < MORGON.length ? `Du har ${n} av ${MORGON.length} kartbitar. Varje ledare har en bit till.` : 'Kartan är hel! Den visar vägen till något hemligt …';
    const st = MO().karta.stolen ? ` Och en bit är stulen av Nattskuggan! Den måste vi få tillbaka.` : '';
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="moBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box"><h1>Lotta och Stefans karta</h1>
        ${kartaHtml()}
        <div class="mo-say"><p class="read-text">${esc(text + st)}</p><button type="button" class="btn round" id="moRead" aria-label="Läs upp">${I.speaker}</button></div>
      </section>`;
    speak(text + st);
    $('#moBack', view).addEventListener('click', renderMap);
    $('#moRead', view).addEventListener('click', () => speak(text + st));
  };
  const MAPICON = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2z"/><path d="M9 3v16M15 5l-1 4 1 3-1 4 1 3"/></svg>';
  const kartaBtn = () => { const k = MO().karta, have = k.got.length - (k.stolen ? 1 : 0); return `<button type="button" class="btn" id="kartaBtn">${MAPICON}Kartan ${have}/${MORGON.length}${k.stolen ? ' · 1 stulen' : ''}</button>`; };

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
      ${AV.castleCard ? AV.castleCard() : ''}${AV.vaderCard()}
      <button type="button" class="area safari-card" id="homeBtn" style="background:#D6EEF7">
        <span class="area-icon" style="background:#3D8BEA">${AV.SHIP || ''}</span>
        <span class="display">Båten hem</span>
        <span class="area-sub">Kapten Sara kör dig hem till Kanto</span>
        <span class="area-badge">Allt här väntar tills du kommer tillbaka</span>
      </button>`;
    $('#toMap', view).addEventListener('click', renderMap);
    $('#homeBtn', view).addEventListener('click', goHome);
    AV.bindVaderCard();
    if ($('#castleBtn', view)) $('#castleBtn', view).addEventListener('click', () => AV.morgonEndGo());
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
    if (a.castle) { if (WIN[a.id]) await WIN[a.id](a); return 'keep'; } // Nattborgen: ingen kartbit, finalen ritar egna skärmar
    const firstTime = !e.karta.got.includes(a.id);
    if (firstTime) { e.karta.got.push(a.id); save(); }
    await modal({ title: `Du fick ${cfg.badge}!`, big: true, fig: PR.avatar(TRAINER_LOOK[cfg.who] || {}, 120),
      text: `Du vann mot ${cfg.who} och fick 4 stjärnbollar och ${coins} mynt.${firstTime ? ` ${cfg.who.split(' ').pop()} ger dig också en kartbit!` : ''}`, buttons: [['ok', 'Hurra!', 'yellow']] });
    if (firstTime) await modal({ title: 'En kartbit!', html: kartaHtml(), text: `Nu har du ${e.karta.got.length - (e.karta.stolen ? 1 : 0)} av ${MORGON.length} bitar. Tryck på Kartan för att titta på den.` });
    await leaderStory(a);
    const next = MORGON[MORGON.indexOf(a) + 1];
    if (next && next.soon) await modal({ title: `Vägen till ${next.name}`, text: `Bron till ${next.name} lagas just nu. Den blir klar snart! Under tiden kan du fånga fler Pokémon här.` });
    else if (next) {
      const ans = await modal({ title: `Nu kan du gå till ${next.name}!`, buttons: [['stay', 'Stanna här'], ['go', `Till ${next.name}`, 'yellow']] });
      if (ans === 'go') { state.area = next.id; prog(); save(); }
    }
    // Efter första märket: de gamla Pokémon får följa med som hjälpare (öppnar en egen skärm)
    if (!e.beats.helpers && kantoMons().length) { await helpersIntro(); return 'keep'; }
    e.beats.helpers = true; save();
  };

  // Det som händer efter en ledarvinst (utom kartbiten). Varje del visas bara en gång (beats), så den kan köras igen
  // när berättelsen ska fortsätta efter ett avbrott (aventyr-fortsatt.js).
  const leaderStory = async (a) => {
    const e = MO();
    if (a.id === 'farje' && !e.beats.fyren) {
      e.beats.fyren = true; save();
      await nightScene();
    }
    if (WIN[a.id]) await WIN[a.id](a);
    if (a.id === 'bar' && !e.beats.ivar) {
      e.beats.ivar = true; save();
      await modal({ title: 'Skogsledaren Ivar', fig: PR.avatar(IVAR, 120),
        text: `Kapten Dimma? Han är inte farlig, ${ME.name}. Han vill bara sova länge. Men i går natt såg jag honom prata med någon i en lång svart kappa … Någon med gula ögon. Var försiktig.` });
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
    // Det som stoppar berättelsen kommer först, dagens läxa sist.
    const n = MO().karta.got.length, k = MO().skola || {};
    if (n === 0) return ' Lotta och Stefans karta är sönderriven i åtta bitar. Varje ledare har en bit.';
    if (MO().beats.fyren && !(MO().fyren && MO().fyren.lit)) return ' Fyren är släckt. Fyrvaktaren Gösta behöver hjälp av en Pokémon av typen Elektrisk.';
    if (MO().karta.stolen) return ' Nattskuggan har stulit en av dina kartbitar. Fortsätt framåt i Morgonlandet, så får du kanske tillbaka den.';
    if (k.day !== AV.todayStr()) return ' Fröken Anna och fröken Sara har en läxa åt dig i Skolan.';
    return '';
  };

  // ---------- Sidospår i Färjestad (Plan 23 steg 4b) ----------
  // Sparas i state.extra: skola: { day, n }, dag: { day, id, uid0, done }, fyren: { lit }.
  const today = () => AV.todayStr();
  const ANNA = { skin: '#F6D2B8', hairStyle: 'langt', hair: '#A86B3C', head: null, face: 'glasogon', shirt: '#E8679E', pants: '#3D5A8A', tall: true };
  const SARA_F = { skin: '#F1C7A8', hairStyle: 'knut', hair: '#2B2B2B', head: null, shirt: '#5FAE48', pants: '#1D2342', tall: true };
  const GOSTA = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#D5D8E0', mustache: '#D5D8E0', head: 'mossa', headColor: '#1D2342', shirt: '#3D5A8A', shirtPattern: 'rand', pants: '#2B2B2B' };
  const ICONS = {
    willys: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.6" fill="#fff"/><circle cx="17" cy="19" r="1.6" fill="#fff"/></svg>',
    skola: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/></svg>',
    fyren: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M9 21l1.5-13h3L15 21z"/><path d="M9.5 8h5l-.5-3h-4z"/><path d="M4 6l4 1M20 6l-4 1"/></svg>',
    gast: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>',
    bok: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><path d="M9 8h6"/></svg>'
  };
  const COLOR = { willys: '#E8483B', skola: '#3D8BEA', fyren: '#2E2A48', gast: '#E8679E', fritids: '#F28C28', loppis: '#8E6C4A', tavling: '#A6B91A', helgedom: '#4F9A8A' };
  Object.assign(ICONS, {
    fritids: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#fff"><ellipse cx="12" cy="13.5" rx="6.5" ry="8"/><path d="M8 10l2 2 2-2 2 2 2-2" stroke="#F28C28" stroke-width="1.6" fill="none"/></svg>',
    loppis: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M12 4a2 2 0 0 1 2 2c0 1.2-2 1.6-2 3"/><path d="M12 9L3 16h18z"/></svg>',
    tavling: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/></svg>',
    helgedom: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M6 21V11a6 6 0 0 1 12 0v10z"/><path d="M12 9c-2 2-2 4 0 6 2-2 2-4 0-6z" fill="#fff"/></svg>'
  });
  const skola = () => { const k = MO().skola = MO().skola || {}; k.n = +k.n || 0; return k; };
  const lexDone = () => skola().day === today();
  const dag = () => MO().dag || {};
  const fyrenLit = () => !!(MO().fyren && MO().fyren.lit);
  const doneMark = (sd) => (sd.kind === 'skola' && lexDone()) || (sd.kind === 'fyren' && fyrenLit()) || (sd.kind === 'gast' && dag().day === today() && dag().done)
    || (sd.kind === 'tavling' && tav().day === today() && !!tav().score);
  const moStop = (sd, mx, my) => `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${esc(sd.label)}">
      <span class="dotbig" style="background:${sd.kind === 'fyren' && !fyrenLit() && MO().beats.fyren ? '#120E1F' : COLOR[sd.kind]}">${ICONS[sd.kind]}${doneMark(sd) ? `<span class="tick">${ICON.check}</span>` : ''}</span>
      <span class="stop-label">${esc(sd.label)}</span></button>`;
  // Andra filer (till exempel aventyr-ruinerna.js) lägger till sina platser i SIDES, ICONS och COLOR.
  const SIDES = {};
  // DELIVER: funktioner som körs först när man trycker på en plats (till exempel Tobias paket). Returnerar true för att stoppa.
  const DELIVER = [];
  const visitMo = async (sd) => { for (const f of DELIVER) if (await f(sd)) return; SIDES[sd.kind](sd); };
  // Platser som bara syns ibland: SHOW[kind] = () => true/false
  const SHOW = {};
  const moShow = (sd) => !SHOW[sd.kind] || SHOW[sd.kind](sd);
  // Extra saker på kartan och stopp på stigen, per område: EXTRA[id](a, STOPS, mx, my), BLOCK[id] = { at, done: () => bool, run: async () => {} }
  const EXTRA = {}, BLOCK = {};
  const moExtra = (a, STOPS, mx, my) => EXTRA[a.id] ? EXTRA[a.id](a, STOPS, mx, my) : '';
  const moBlocked = (a, pos) => !!(BLOCK[a.id] && BLOCK[a.id].at === pos && !BLOCK[a.id].done());
  const moBlock = (a) => BLOCK[a.id].run();
  // Händelser per område: ARRIVE[id](a) första gången, WIN[id](a) efter ledaren
  const ARRIVE = {}, WIN = {};
  // Händelser efter att man har vunnit mot en viss tränare: TRAINER[namn](cfg)
  const TRAINER = {};

  // Willys: mat och dryck
  const WARES = [
    ['bollar', 'Fem stjärnbollar', 20, 'Att fånga Pokémon med.'],
    ['dryck', 'En dryck', 8, 'Gör en Pokémon pigg.'],
    ['juice', 'Drakfruktsjuice', 15, 'Hela laget dricker och blir pigga direkt.']
  ];
  const visitWillys = async () => {
    for (;;) {
      const w = PR.wallet();
      const ans = await modal({ title: 'Willys', html: `<div class="mo-shop">${WARES.map(([k, n, price, t]) => `<p><b>${n}</b> · ${price} mynt<br><span>${t}</span></p>`).join('')}</div>`,
        text: `Välkommen till Willys! Du har ${w.coins} mynt. Vad vill du köpa?`,
        buttons: [['nej', 'Hejdå!'], ...WARES.map(([k, n, price]) => [k, `${n} (${price})`, 'yellow'])] });
      const it = WARES.find(([k]) => k === ans);
      if (!it) return;
      if (!PR.spend(it[2])) { await modal({ title: 'Willys', text: `Det kostar ${it[2]} mynt, och du har ${PR.wallet().coins}. Samla lite mer och kom tillbaka!` }); continue; }
      if (it[0] === 'bollar') state.balls += 5;
      else if (it[0] === 'dryck') state.potions += 1;
      else AV.healAll();
      save(); renderMap();
      if (window.Sfx) window.Sfx.play('coin');
      await modal({ title: 'Tack för köpet!', text: it[0] === 'juice' ? 'Mmm, drakfruktsjuice! Hela laget är piggt igen.' : `Du köpte ${it[1].toLowerCase()}.` });
    }
  };

  // Skolan: dagens läxa (fröken Anna = läsning, fröken Sara = räkning, varannan dag)
  const PK = [161, 163, 165, 179, 183, 187, 152, 155, 158];
  const rnd = (n) => Math.floor(Math.random() * n);
  // Felalternativen håller sig inom stegets gräns (max), precis som rätt svar.
  const opts = (right, near, max = Infinity) => { const set = new Set([right]); for (let k = 0; set.size < 3 && k < 200; k++) { const v = right + (rnd(2) ? 1 : -1) * (1 + rnd(near)); if (v >= 0 && v <= max) set.add(v); } for (let v = 0; set.size < 3; v++) set.add(v); return AV.shuffle([...set]); };
  const mathQ = () => {
    const s = PR.step('math'), a = BY_ID.get(PK[rnd(PK.length)]).name, b = BY_ID.get(PK[rnd(PK.length)]).name;
    let q, r, near = 3, max = Infinity;
    if (s <= 0) { const x = 1 + rnd(5), y = 1 + rnd(4); q = `Det finns ${x} ${a} och ${y} ${b}. Hur många är det tillsammans?`; r = x + y; max = 10; }
    // Steg 1 är plus och minus till 10 (som på föräldrarsidan): alla tal och svar högst 10.
    else if (s === 1) { if (rnd(2)) { const x = 4 + rnd(7), y = 1 + rnd(x - 1); q = `${x} ${a} leker i hamnen. ${y} går hem. Hur många är kvar?`; r = x - y; } else { const x = 2 + rnd(7), y = 1 + rnd(10 - x); q = `${x} ${a} och ${y} ${b} väntar på båten. Hur många är de?`; r = x + y; } max = 10; }
    // Steg 2 är till 20 och steg 3 till 100 (MATH_NAMES i tranare.js): alla tal, svar och felalternativ inom gränsen.
    else if (s === 2) { if (rnd(2)) { const x = 11 + rnd(10), y = 2 + rnd(Math.min(8, x - 2)); q = `Willys har ${x} drakfrukter. De säljer ${y}. Hur många finns kvar?`; r = x - y; } else { const x = 10 + rnd(8), y = 2 + rnd(19 - x); q = `Det kommer ${x} båtar och sedan ${y} till. Hur många båtar?`; r = x + y; } max = 20; }
    else if (s === 3) { const x = 20 + rnd(50), y = 10 + rnd(Math.min(30, 91 - x)); q = `Vera har flugit ${x} meter. Hon flyger ${y} meter till. Hur långt har hon flugit?`; r = x + y; near = 10; max = 100; }
    else if (s === 4) { const x = [2, 5, 10][rnd(3)], y = 2 + rnd(8); q = `${y} ${a} har ${x} bär var. Hur många bär är det?`; r = x * y; near = 4; }
    else { const x = 3 + rnd(7), y = 3 + rnd(7); if (rnd(2)) { q = `${x} båtar har ${y} Pokémon i varje. Hur många Pokémon?`; r = x * y; } else { q = `${x * y} drakfrukter delas lika mellan ${x} ${a}. Hur många får var och en?`; r = y; } near = 4; }
    return { q, right: String(r), choices: opts(r, near, max).map(String), kind: 'math' };
  };
  // Läsläxan använder samma läsfrågor som i äventyret (fragor.js, lasQuestion i aventyr-strid.js). asked = redan ställda i dag.
  const readQ = (asked) => {
    const ids = PR.dexList().filter((p) => p.id > 151 && p.id <= PR.MORGON_MAX && !asked.has(p.id)).map((p) => p.id);
    const id = ids.length ? ids[rnd(ids.length)] : 152, st = PR.step('read'), f = AV.lasQuestion(id, st, st >= 3 ? 4 : st === 2 ? 3 : 2);
    asked.add(id);
    return { q: `${f.text} ${f.q}`, right: f.answer, choices: f.options, kind: 'read', pic: id };
  };
  const visitSkola = async () => {
    const k = skola(), lexDay = new Date().getDate() % 2 === 0 ? 'read' : 'math';
    const fig = PR.avatar(lexDay === 'read' ? ANNA : SARA_F, 120), who = lexDay === 'read' ? 'Fröken Anna' : 'Fröken Sara';
    if (lexDone()) { await modal({ title: who, fig, text: `Bra jobbat i dag, ${ME.name}! Du har gjort ${k.n} ${k.n === 1 ? 'läxa' : 'läxor'}. Kom tillbaka i morgon, då har vi en ny läxa.` }); return; }
    const ans = await modal({ title: 'Skolan', html: `<div class="mo-pair">${PR.avatar(ANNA, 110)}${PR.avatar(SARA_F, 110)}</div>`,
      text: `Hej ${ME.name}! Vi är fröken Anna och fröken Sara. Varje dag har vi en liten läxa. I dag har ${who.replace('Fr', 'fr')} ${lexDay === 'read' ? 'en läsläxa' : 'en räkneläxa'}. Vill du göra den?`,
      buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    let right = 0;
    const asked = new Set();
    for (let n = 0; n < 3; n++) {
      const Q = lexDay === 'read' ? readQ(asked) : mathQ();
      let first = true;
      for (;;) {
        const a = await modal({ title: `Fråga ${n + 1} av 3`, fig, text: Q.q, say: Q.kind === 'math' || PR.textLevel() === 'latt',
          buttons: Q.choices.map((c) => [c, esc(c), 'yellow']) });
        const ok = a === Q.right;
        if (first) { PR.skillResult(Q.kind, ok); if (ok) right++; }
        if (ok) { await modal({ title: 'Rätt!', fig, pic: Q.pic, text: `Ja, svaret är: ${Q.right}.` }); break; }
        first = false;
        await modal({ title: 'Inte riktigt', fig, text: 'Läs en gång till och försök igen!', buttons: [['ok', 'Okej', 'yellow']] });
      }
    }
    k.day = today(); k.n += 1; state.balls += 2; save();
    const coins = AV.SD.earn(right === 3 ? 20 : 15, 'adv');
    await modal({ title: `Läxan är klar!`, fig, big: true,
      text: `${right === 3 ? 'Alla rätt på första försöket! ' : ''}Du fick ${coins} mynt och 2 stjärnbollar. Det är din läxa nummer ${k.n}.${k.n % 5 === 0 ? ' Fem läxor till! Du får en guldstjärna i boken.' : ''}`,
      buttons: [['ok', 'Tack!', 'yellow']] });
    renderMap();
  };

  // Lotta och Stefan: dagens uppdrag (fånga en viss Pokémon)
  const dayTarget = () => {
    // Bara Pokémon som är lätta att hitta (inte de ovanligaste), helst en man inte har fångat.
    // Helst en som finns i området där man frågar (v117), annars någonstans dit man kan resa.
    const easy = (areas) => [...new Set(areas.flatMap((a) => [...a.wild, ...(a.night || [])].filter(([, w]) => w >= 8).map(([id]) => id)))].filter((id) => !a0night(id) || AV.isNight());
    const near = easy([AV.area()]), pool = near.length ? near : easy(MORGON.filter((a) => unlocked(a)));
    const fresh = pool.filter((id) => !state.caught.includes(id));
    const list = fresh.length ? fresh : pool;
    const h = [...today()].reduce((x, c) => x * 31 + c.charCodeAt(0), 7);
    return list[Math.abs(h) % list.length];
  };
  const a0night = (id) => MORGON.some((a) => (a.night || []).some(([x]) => x === id)) && !MORGON.some((a) => (a.wild || []).some(([x]) => x === id));
  // Samma art, eller en utveckling av den (om barnet hann utveckla fångsten innan det kom tillbaka).
  const family = (id) => { const out = new Set([id]); for (const x of out) for (const [to] of AV.EVOLVE[x] || []) out.add(to); return out; };
  const caughtSince = (id, uid0) => { const f = family(id); return [...state.team, ...state.box].some((m) => f.has(m.id) && m.uid >= uid0); };
  // Var dagens Pokémon finns: området man är i först, annars det första man kan resa till
  const targetPlace = (id) => {
    const has = (a) => [...(a.wild || []), ...(a.night || [])].some(([x]) => x === id), here = AV.area();
    const a = has(here) ? here : MORGON.find((x) => !x.soon && unlocked(x) && has(x));
    return !a ? '' : a === here ? ` Den finns här i ${a.name}.` : ` Den finns i ${a.name}.`;
  };
  // Knappen på kartan i alla områden i Morgonlandet (v117). Försvinner när dagens uppdrag är klart.
  const dagBtn = () => {
    const d = dag(), same = d.day === today();
    if (same && d.done) return '';
    return `<button type="button" class="btn daily-btn" id="dagBtn">${PR.face(LOTTA_LOOK, 30)}${same && caughtSince(d.id, d.uid0) ? 'Visa Lotta och Stefan!' : 'Dagens uppdrag'}</button>`;
  };
  const visitGast = async () => {
    const fig = both(100);
    let d = dag();
    if (d.day !== today()) {
      d = MO().dag = { day: today(), id: dayTarget(), uid0: state.uid, done: false }; save();
    }
    const nm = BY_ID.get(d.id).name;
    if (d.done) {
      const ans = await modal({ title: 'Farmor Lotta och Farfar Stefan', html: fig, text: `Tack för i dag, ${ME.name}! I morgon har vi ett nytt uppdrag åt dig.`,
        buttons: MO().beats.helpers ? [['hjalp', 'Mina hjälpare'], ['ok', 'Okej!', 'yellow']] : [['ok', 'Okej!', 'yellow']] });
      if (ans === 'hjalp') renderHelpers();
      return;
    }
    if (caughtSince(d.id, d.uid0)) {
      d.done = true; state.balls += 3; save();
      const coins = AV.SD.earn(20, 'adv');
      await modal({ title: 'Farmor Lotta och Farfar Stefan', html: fig, pic: d.id, big: true, text: `Du fångade en ${nm}! Vad fin den är. Här får du ${coins} mynt och 3 stjärnbollar.`, buttons: [['ok', 'Tack!', 'yellow']] });
      renderMap(); return;
    }
    const ans = await modal({ title: 'Dagens uppdrag', html: fig, pic: d.id,
      text: `Hej ${ME.name}! I dag vill vi gärna se en ${nm}. Fånga en ny och visa oss, så får du en present.${targetPlace(d.id)}${a0night(d.id) ? ' Den syns bara på kvällen.' : ''}`,
      buttons: MO().beats.helpers ? [['hjalp', 'Mina hjälpare'], ['ok', 'Okej!', 'yellow']] : [['ok', 'Okej!', 'yellow']] });
    if (ans === 'hjalp') renderHelpers();
  };

  // Fyren: tänds igen med en elektrisk Pokémon
  const visitFyren = async () => {
    const fig = PR.avatar(GOSTA, 120);
    if (!MO().beats.fyren) { await modal({ title: 'Fyrvaktaren Gösta', fig, text: `Hej ${ME.name}! Jag heter Gösta och tar hand om fyren. Den lyser varje natt så att båtarna hittar hem.` }); return; }
    if (fyrenLit()) { await modal({ title: 'Fyrvaktaren Gösta', fig, text: `Fyren lyser igen, tack vare dig! Men den där med de gula ögonen … jag har inte sett den sedan dess. Akta dig i mörkret, ${ME.name}.` }); return; }
    const el = [...state.team, ...state.box].find((m) => BY_ID.get(m.id).types.includes('electric')) || helperWith(['electric']);
    if (!el) {
      await modal({ title: 'Fyrvaktaren Gösta', fig,
        text: `Fyren har inte lyst sedan den där kvällen. Lampan behöver el! Har du en Pokémon av typen Elektrisk? Mareep brukar finnas i gräset här i Färjestad.` });
      return;
    }
    const nm = BY_ID.get(el.id).name;
    const ans = await modal({ title: 'Fyrvaktaren Gösta', fig, text: `Du har ${nm}! Kan ${nm} ge lampan lite el?`, buttons: [['nej', 'Inte nu'], ['ja', `Ja, kör ${nm}!`, 'yellow']] });
    if (ans !== 'ja') return;
    MO().fyren = { lit: today() }; state.balls += 5; save();
    const coins = AV.SD.earn(40, 'adv');
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: 'Fyren lyser!', pic: el.id, big: true, text: `Bzzz! ${nm} ger lampan el, och fyren lyser över hela hamnen igen. Gösta ger dig ${coins} mynt och 5 stjärnbollar.`, buttons: [['ok', 'Hurra!', 'yellow']] });
    renderMap();
  };

  // ---------- Bärskogen (Plan 23 steg 6) ----------
  // Sparas i state.extra: agg: { warm: [dagar], hatched: [id], has }, lek: dag, tav: { day, score, id, best, wins }.
  const SAM = { skin: '#F6D2B8', hairStyle: 'pott', hair: '#6B4423', head: null, shirt: '#8A90A8', pants: '#1D2342' };
  TRAINER_LOOK.Sam = SAM;
  const DIMMA = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#A86B3C', head: 'tomte', headColor: '#3D5A8A', shirt: '#BFD6F2', shirtPattern: 'rand', pants: '#BFD6F2' };
  const ADDE = { skin: '#E3B08B', hairStyle: 'kort', hair: '#2B2B2B', head: 'keps', headColor: '#F28C28', shirt: '#F28C28', pants: '#3D5A8A', tall: true };
  const PERARNE = { skin: '#F6D2B8', hairStyle: 'kort', hair: '#A86B3C', head: null, face: 'glasogon', shirt: '#5FAE48', pants: '#5A4632', tall: true };
  const IVAR = { skin: '#E3B08B', hairStyle: 'langt', hair: '#6B4423', head: 'solhatt', headColor: '#5FAE48', shirt: '#7AC74C', shirtPattern: 'rand', pants: '#5A4632' };
  Object.assign(TRAINER_LOOK, {
    'Skogsledaren Ivar': IVAR,
    'Insektsfångaren Tim': { skin: '#F6D2B8', hairStyle: 'kort', hair: '#E0A43A', head: 'keps', headColor: '#A6B91A', shirt: '#FFFFFF', pants: '#5A6180' },
    'Bärplockaren Lisa': { skin: '#B97C55', hairStyle: 'tvatofsar', hair: '#2B2B2B', head: null, shirt: '#E8679E', pants: '#3D5A8A' }
  });
  const BABIES = [172, 173, 174, 175, 236, 238, 239, 240];
  const START_IDS = [152, 155, 158];
  // Var nya Pokémon går att få utanför det vilda gräset. Används av Carls ledtrådar (whereIs i aventyr-carl.js).
  // Varje fil kan lägga till: CATCH.push([[id, ...], 'Plats: hur']).
  const CATCH = [
    [BABIES, 'Bärskogen: ägg på fritids'],
    [START_IDS, 'Bärskogen: ägg på fritids, när alla bebisar har kläckts'],
    [[165, 167, 10, 13, 11, 14, 204, 193, 123, 214, 127, 12, 15], 'Bärskogen: insektstävlingen'],
    [[251], 'Bärskogen: den gamla stenen, efter slutet på akt 2']
  ];

  // Första gången i ett område
  const arrive = async (a) => {
    const e = MO(), k = 'arrive-' + a.id;
    if (e.beats[k]) {
      if (state.badges.length && !e.beats.helpers && kantoMons().length) { setTimeout(() => { if (!document.querySelector('.adv-modal')) helpersIntro(); }, 600); return; }
      helperGift(); return;
    }
    e.beats[k] = true; save();
    if (ARRIVE[a.id]) return ARRIVE[a.id](a);
    if (a.id === 'bar') {
      await modal({ title: 'Bärskogen', text: 'Vad konstigt! Alla bärbuskar är tomma. Någon har plockat varenda bär.' });
      await modal({ title: 'Vem är det där?', fig: PR.avatar(DIMMA, 120), big: true,
        text: 'Bakom ett träd står en sömnig figur i nattmössa och pyjamas. Han har en korg full av bär. Han gäspar stort: "Ooaah … Kapten Dimma heter jag. Det här är mina bär nu!" Sedan smyger han iväg in i skogen.',
        buttons: [['ok', 'Stopp!', 'yellow']] });
      await modal({ title: 'Farfar Stefan', fig: PR.avatar(STEFAN_LOOK, 120), text: `Kapten Dimma! Kan det vara han som släckte fyren, ${ME.name}? Håll utkik. Och titta noga i buskarna. Ibland lyser det något där inne …` });
    }
  };

  // Fritids: Adde och Per-Arne passar Pokémon-ägg
  const agg = () => { const g = MO().agg = MO().agg || {}; g.warm = Array.isArray(g.warm) ? g.warm : []; g.hatched = Array.isArray(g.hatched) ? g.hatched : []; return g; };
  // Vilka ägg som finns: först bebisarna, sedan de startfamiljer man inte har, sedan valfri bebis igen.
  const eggPool = () => {
    const g = agg(), babies = BABIES.filter((id) => !g.hatched.includes(id));
    if (babies.length) return babies;
    const starters = START_IDS.filter((id) => ![id, id + 1, id + 2].some((x) => state.caught.includes(x)));
    return starters.length ? starters : BABIES;
  };
  const eggsDone = () => BABIES.every((id) => agg().hatched.includes(id)) && START_IDS.every((id) => [id, id + 1, id + 2].some((x) => state.caught.includes(x)));
  const visitFritids = async () => {
    const fig = `<div class="mo-pair">${PR.avatar(ADDE, 110)}${PR.avatar(PERARNE, 110)}</div>`, g = agg();
    const ans = await modal({ title: 'Fritids', html: fig,
      text: `Hej ${ME.name}! Vi är Adde och Per-Arne. Här på fritids passar vi Pokémon-ägg och leker. Vad vill du göra?`,
      buttons: [['nej', 'Hejdå'], ['lek', 'Leka', 'yellow'], ['agg', g.has ? 'Värma ägget' : 'Få ett ägg', 'yellow']] });
    if (ans === 'lek') return playHide();
    if (ans !== 'agg') return;
    if (!g.has) {
      if (eggsDone()) {
        const more = await modal({ title: 'Adde', html: fig, text: 'Du har kläckt alla sorters ägg! Vilken fin samling. Vill du ha ett ägg till ändå?', buttons: [['nej', 'Nej tack'], ['ja', 'Ja!', 'yellow']] });
        if (more !== 'ja') return;
      }
      if (g.lastHatch === today()) { await modal({ title: 'Per-Arne', html: fig, text: 'Ett ägg kläcktes ju nyss! Kom tillbaka i morgon, så har vi ett nytt ägg åt dig.' }); return; }
      // När alla bebisar har kläckts en gång får barnet önska vilken bebis ägget ska bli (extra.agg.want, standard null).
      g.want = null;
      if (BABIES.every((id) => g.hatched.includes(id))) {
        const wish = await modal({ title: 'Per-Arne', html: fig, text: 'Du har kläckt alla våra bebisar en gång. Nu får du önska! Vilken bebis vill du att ägget ska bli?',
          buttons: [['slump', 'Överraska mig'], ...BABIES.map((id) => [String(id), BY_ID.get(id).name, 'yellow'])] });
        if (BABIES.includes(+wish)) g.want = +wish;
      }
      g.has = true; g.warm = []; save();
      await modal({ title: 'Ett Pokémon-ägg!', html: `<div class="mo-egg"></div>`, big: true, text: 'Adde ger dig ett prickigt ägg. Något rör sig där inne! Värm det här på fritids en gång om dagen. Efter tre dagar kläcks det.' });
    }
    if (g.warm.includes(today())) { await modal({ title: 'Ägget', html: `<div class="mo-egg"></div>`, text: `Du har redan värmt ägget i dag. Det har fått värme ${g.warm.length} av 3 dagar. Kom tillbaka i morgon!` }); renderMap(); return; }
    g.warm.push(today()); save();
    if (g.warm.length < 3) { await modal({ title: 'Du värmer ägget', html: `<div class="mo-egg wiggle"></div>`, text: `Mysigt och varmt! Ägget har fått värme ${g.warm.length} av 3 dagar.${g.warm.length === 2 ? ' Det knakar lite. I morgon kanske det kläcks!' : ''}` }); renderMap(); return; }
    const pool = eggPool(), id = BABIES.includes(g.want) ? g.want : pool[rnd(pool.length)];
    g.want = null;
    await modal({ title: 'Knack, knack …', html: `<div class="mo-egg wiggle crack"></div>`, text: 'Ägget skakar och spricker!', buttons: [['ok', 'Titta!', 'yellow']] });
    g.has = false; g.warm = []; g.hatched.push(id); g.lastHatch = today();
    const m = make(id, 5), toTeam = state.team.length < 6;
    (toTeam ? state.team : state.box).push(m);
    if (!state.caught.includes(id)) state.caught.push(id);
    save(); markSeen(id);
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: `Det blev en ${BY_ID.get(id).name}!`, pic: id, big: true, text: `${START_IDS.includes(id) ? 'En liten startpokémon från Morgonlandet!' : 'En liten bebis-Pokémon!'} ${toTeam ? 'Den följer med i ditt lag.' : 'Laget är fullt, så den vilar i lådan.'} Adde och Per-Arne har fler ägg. Kom tillbaka i morgon!`, buttons: [['ok', 'Hej lilla vän!', 'yellow']] });
    renderMap();
  };
  // Kurragömma: en gång om dagen
  const playHide = async () => {
    const fig = PR.avatar(PERARNE, 110);
    if (MO().lek === today()) { await modal({ title: 'Per-Arne', fig, text: 'Vi har redan lekt i dag. Kom tillbaka i morgon, så leker vi igen!' }); return; }
    const pool = MORGON[1].wild.map(([id]) => id), id = pool[rnd(pool.length)], nm = BY_ID.get(id).name, spot = rnd(3);
    const BUSH = ['Den stora busken', 'Stubben', 'Det höga gräset'];
    for (let tries = 0; tries < 2; tries++) {
      const pick = await modal({ title: 'Kurragömma', fig, text: tries ? 'Nej, inte där! Försök en gång till.' : `${nm} har gömt sig! Var tror du att den är?`,
        buttons: BUSH.map((b, i) => [String(i), b, 'yellow']) });
      if (+pick === spot) {
        MO().lek = today(); save();
        const coins = AV.SD.earn(10, 'adv');
        await modal({ title: 'Hittad!', pic: id, text: `Där var ${nm}! Bra letat. Du fick ${coins} mynt.` });
        return;
      }
    }
    MO().lek = today(); save();
    await modal({ title: 'Där var den!', pic: id, text: `${nm} gömde sig vid ${BUSH[spot].toLowerCase()}. Vi leker igen i morgon!` });
  };

  // Loppis: tre begagnade saker varje dag, halva priset
  const loppisToday = () => {
    const owned = (id) => PR.owns(id);
    const cloth = PR.ITEMS.filter((it) => !['pol', 'vader'].includes(it.village) && it.price > 0 && it.price <= 300 && it.village && !['hem', 'tapet', 'golv', 'lyx', 'gear'].includes(it.slot) && !owned(it.id));
    const home = PR.ITEMS.filter((it) => it.village !== 'vader' && it.price > 0 && it.price <= 300 && it.village && it.slot === 'hem' && !owned(it.id));
    let h = [...today()].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 11);
    const take = (list, n) => { const out = []; const l = [...list]; while (out.length < n && l.length) { h = (h * 1103515245 + 12345) >>> 0; out.push(l.splice(h % l.length, 1)[0]); } return out; };
    return [...take(cloth, 2), ...take(home, 1)];
  };
  const LOPPIS = { skin: '#F6D2B8', hairStyle: 'knut', hair: '#D5D8E0', head: null, face: 'glasogon', shirt: '#C8553D', pants: '#5A4632', tall: true };
  const visitLoppis = async () => {
    for (;;) {
      const list = loppisToday(), w = PR.wallet(), half = (it) => Math.max(5, Math.round(it.price / 2));
      if (!list.length) { await modal({ title: 'Loppis', fig: PR.avatar(LOPPIS, 120), text: 'Oj, du har redan köpt allt! Kom tillbaka en annan dag.' }); return; }
      const ans = await modal({ title: 'Loppis', fig: PR.avatar(LOPPIS, 120),
        text: `Välkommen till Loppis! Här finns begagnade saker till halva priset. Nya saker varje dag. Du har ${w.coins} mynt.`,
        html: `<div class="mo-shop">${list.map((it) => `<p><b>${esc(it.name)}</b> · ${half(it)} mynt <s>${it.price}</s><br><span>${it.slot === 'hem' ? 'Möbel till Mitt hus' : /hair/i.test(it.slot) ? 'Till frisyren' : 'Att ha på sig'}</span></p>`).join('')}</div>`,
        buttons: [['nej', 'Hejdå!'], ...list.map((it) => [it.id, `${esc(it.name)} (${half(it)})`, 'yellow'])] });
      const it = list.find((x) => x.id === ans);
      if (!it) return;
      if (!PR.buyAt(it.id, half(it))) { await modal({ title: 'Loppis', text: `Den kostar ${half(it)} mynt, och du har ${PR.wallet().coins}. Samla lite mer!` }); continue; }
      if (window.Sfx) window.Sfx.play('coin');
      await modal({ title: 'Fint fynd!', fig: it.slot === 'hem' ? '' : PR.avatar(PR.wear(ME.look, it), 120),
        text: it.slot === 'hem' ? `Du köpte ${it.name}. Den finns nu i Mitt hus.` : `Du köpte ${it.name}. Byt kläder i garderoben i Byn.` });
    }
  };

  // Insektstävlingen: tisdag, torsdag och lördag. Fånga en insekt, den finaste vinner.
  const BUGS = [[165, 25], [167, 22], [10, 20], [13, 20], [11, 10], [14, 10], [204, 9], [193, 5], [123, 3], [214, 3], [127, 3], [12, 2], [15, 2]];
  const tav = () => { const t = MO().tav = MO().tav || {}; t.wins = +t.wins || 0; return t; };
  const contestDay = () => [2, 4, 6].includes(new Date().getDay());
  const JUDGE = { skin: '#E3B08B', hairStyle: 'kort', hair: '#D5D8E0', mustache: '#D5D8E0', head: 'solhatt', headColor: '#A6B91A', shirt: '#FFFFFF', shirtPattern: 'rand', pants: '#5A4632' };
  const scoreOf = (id, lvl) => { const w = (BUGS.find(([x]) => x === id) || [0, 10])[1]; return lvl + (w <= 3 ? 20 : w <= 10 ? 10 : 0); };
  const visitTavling = async () => {
    const fig = PR.avatar(JUDGE, 120), t = tav();
    if (!contestDay()) { await modal({ title: 'Domaren Bo', fig, text: `Hej ${ME.name}! Insektstävlingen är på tisdagar, torsdagar och lördagar. Då får du fånga en insekt, och den finaste vinner!` }); return; }
    if (t.day === today() && t.score) {
      await modal({ title: 'Domaren Bo', fig, pic: t.id, text: `Din ${BY_ID.get(t.id).name} fick ${t.score} poäng i dag. Bra jobbat! Nästa tävling är snart.` }); return;
    }
    if (t.day === today() && t.caught) return judge();
    const ans = await modal({ title: 'Insektstävlingen', fig,
      text: 'Välkommen till tävlingen! Du får fånga en insekt i gräset här. Ju ovanligare och starkare den är, desto fler poäng. Tim och Lisa tävlar också. Vill du vara med?',
      buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag tävlar!', 'yellow']] });
    if (ans !== 'ja') return;
    t.day = today(); t.caught = false; t.score = 0; save();
    let r = rnd(BUGS.reduce((x, [, w]) => x + w, 0)), hit = BUGS[0];
    for (const b of BUGS) { r -= b[1]; if (r < 0) { hit = b; break; } }
    const lvl = 9 + rnd(6);
    AV.renderWild({ id: hit[0], w: hit[1], lvl, chance: 0.85, label: 'Tävlingsinsekt', done: () => { t.caught = true; t.id = hit[0]; t.lvl = lvl; save(); setTimeout(judge, 50); } });
  };
  const judge = async () => {
    const t = tav(), fig = PR.avatar(JUDGE, 120);
    await AV.wait(400);
    while (document.querySelector('.adv-modal')) await AV.wait(300);
    const score = scoreOf(t.id, t.lvl), tim = 20 + rnd(6), lisa = 16 + rnd(6);
    t.score = score; const place = 1 + [tim, lisa].filter((x) => x > score).length;
    if (place === 1) t.wins += 1;
    t.best = Math.max(+t.best || 0, score);
    state.balls += place === 1 ? 5 : 2; save();
    const coins = AV.SD.earn(place === 1 ? 40 : place === 2 ? 20 : 10, 'adv');
    await modal({ title: place === 1 ? 'Du vann tävlingen!' : `Du kom på plats ${place}!`, fig, pic: t.id, big: place === 1,
      text: `Din ${BY_ID.get(t.id).name} på nivå ${t.lvl} fick ${score} poäng. Tim fick ${tim} och Lisa fick ${lisa}. Du får ${coins} mynt och ${place === 1 ? 5 : 2} stjärnbollar.${place === 1 && t.wins === 1 ? ' Det är din första vinst!' : ''}`,
      buttons: [['ok', 'Hurra!', 'yellow']] });
    renderMap();
  };

  // Den gamla stenen (Celebis helgedom): stängd till slutet av akt 2
  const visitHelgedom = async () => {
    if (AV.postGame && await AV.postGame('celebi')) return;
    await modal({ title: 'Den gamla stenen', text: 'Mitt i skogen står en gammal sten med en blomma inristad. Det är alldeles tyst här. Det känns som om något sover … Kanske vaknar det en dag.' });
  };

  // ---------- De gamla Pokémon som hjälpare (Plan 23 steg 5) ----------
  // Efter första märket får upp till tre Pokémon från Kanto följa med. De kämpar inte, men syns bredvid tränaren,
  // hjälper till i sidospår (helperWith) och hittar en liten present varje dag. Sparas i state.extra.helpers = [{ uid, id, lvl }]
  // (bara en kopia av id och nivå; Kanto-sparningen ändras inte). state.extra.hgift = dagen för senaste presenten.
  const HMAX = 3;
  const helpers = () => (Array.isArray(MO().helpers) ? MO().helpers : []).filter((h) => BY_ID.has(h.id));
  const helperWith = (types) => helpers().find((h) => BY_ID.get(h.id).types.some((t) => types.includes(t))) || null;
  const helperIs = (ids) => helpers().find((h) => ids.includes(h.id)) || null;
  const kantoMons = () => {
    let k = null;
    try { k = JSON.parse(localStorage.getItem(AV.KEY) || 'null'); } catch (e) { k = null; }
    const seen = new Set();
    return k && Array.isArray(k.team) ? [...k.team, ...(k.box || [])].filter((m) => m && BY_ID.has(m.id) && !seen.has(m.uid) && seen.add(m.uid)) : [];
  };
  const helperImgs = () => helpers().map((h) => `<img class="mo-helper" src="${img(h.id)}" alt="">`).join('');
  const helpersIntro = async () => {
    MO().beats.helpers = true; save();
    if (!kantoMons().length) return;
    await modal({ title: 'Kapten Sara', fig: PR.avatar(SARA_LOOK, 120), big: true,
      text: `Grattis till märket, ${ME.name}! Jag har varit hemma och hämtat post. Dina gamla Pokémon saknar dig så mycket! Upp till tre av dem får följa med hit som hjälpare. De kämpar inte här, men de kan hjälpa dig på många sätt.`,
      buttons: [['ok', 'Välj hjälpare!', 'yellow']] });
    renderHelpers();
  };
  const renderHelpers = () => {
    stopSpeaking();
    const mons = kantoMons(), pickd = new Set(helpers().map((h) => h.uid));
    const draw = () => {
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="moBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box"><h1>Mina hjälpare</h1>
          <div class="mo-say"><p class="read-text">Välj upp till tre Pokémon från Kanto. De följer med dig och hjälper till, men de kämpar inte här. Du har valt ${pickd.size} av ${HMAX}.</p><button type="button" class="btn round" id="moRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="mo-helpers">${mons.map((m) => `<button type="button" class="mo-hcard${pickd.has(m.uid) ? ' on' : ''}" data-u="${m.uid}">
            <img src="${img(m.id)}" alt=""><b>${esc(BY_ID.get(m.id).name)}</b><small>Nivå ${m.lvl}</small>${pickd.has(m.uid) ? `<span class="mo-hcheck">${ICON.check}</span>` : ''}</button>`).join('')}</div>
          <button type="button" class="btn yellow big" id="moDone">Klar!</button>
        </section>`;
      $('#moRead', view).addEventListener('click', () => speak('Välj upp till tre Pokémon från Kanto. De följer med dig och hjälper till, men de kämpar inte här.'));
      $('#moBack', view).addEventListener('click', done);
      $('#moDone', view).addEventListener('click', done);
      view.querySelectorAll('.mo-hcard').forEach((b) => b.addEventListener('click', () => {
        const u = +b.dataset.u;
        if (pickd.has(u)) pickd.delete(u);
        else if (pickd.size >= HMAX) { AV.toast(`Du kan ha ${HMAX} hjälpare. Ta bort en först.`); speak(`Du kan ha ${HMAX} hjälpare.`); return; }
        else pickd.add(u);
        draw();
      }));
    };
    const done = () => {
      MO().helpers = mons.filter((m) => pickd.has(m.uid)).map((m) => ({ uid: m.uid, id: m.id, lvl: m.lvl }));
      if (AV.joinHelpers) AV.joinHelpers();
      save(); renderMap();
      const h = helpers();
      if (h.length) AV.toast(`${h.map((x) => BY_ID.get(x.id).name).join(', ')} följer med dig!`);
    };
    draw();
  };
  // En liten present från en hjälpare, en gång om dagen
  const helperGift = () => {
    const h = helpers();
    if (!h.length || MO().hgift === today()) return;
    setTimeout(async () => {
      if (document.querySelector('.adv-modal') || !document.querySelector('.adv-map') || !inMorgon() || MO().hgift === today()) return;
      MO().hgift = today();
      const x = h[rnd(h.length)], nm = BY_ID.get(x.id).name, kind = rnd(3);
      if (kind === 0) state.balls += 3; else if (kind === 1) state.potions += 1;
      save();
      const coins = kind === 2 ? AV.SD.earn(15, 'adv') : 0;
      await modal({ title: `${nm} har hittat något!`, pic: x.id, text: `${nm} kommer springande med något i munnen. Det är ${['3 stjärnbollar', 'en dryck', `${coins} mynt`][kind]}! Bra jobbat, ${nm}!`, buttons: [['ok', 'Tack!', 'yellow']] });
      renderMap();
    }, 700);
  };

  // ---------- Uppdragsboken ----------
  // Andra filer lägger till rader här: QUESTS.push(() => [[klar, rubrik, text], ...])
  const QUESTS = [];
  const quests = () => {
    const d = dag(), out = [];
    out.push([lexDone(), 'Dagens läxa', lexDone() ? 'Klar för i dag. Ny läxa i morgon!' : 'Gå till Skolan i Färjestad.']);
    out.push([d.day === today() && d.done, 'Dagens uppdrag', d.day === today() ? (d.done ? 'Klart för i dag!' : `Fånga en ${BY_ID.get(d.id).name} och visa Lotta och Stefan.`) : 'Tryck på Dagens uppdrag på kartan.']);
    if (MO().beats['arrive-bar']) {
      const g = agg();
      const kinds = BABIES.filter((id) => g.hatched.includes(id)).length;
      out.push([g.has ? g.warm.includes(today()) : eggsDone(), 'Ägget på fritids', g.has ? `Värm ägget en gång om dagen (${g.warm.length} av 3).`
        : eggsDone() ? 'Alla sorters ägg är kläckta! Du kan få fler ägg om du vill.'
        : kinds < BABIES.length ? `Hämta ett ägg hos Adde och Per-Arne. Du har kläckt ${kinds} av ${BABIES.length} bebisar.` : 'Adde och Per-Arne har ägg med nya startpokémon åt dig!']);
      if (contestDay()) out.push([tav().day === today() && !!tav().score, 'Insektstävlingen', 'I dag är det tävling i Bärskogen!']);
    }
    if (MO().beats.helpers) out.push([helpers().length > 0, 'Hjälpare', helpers().length ? `${helpers().map((x) => BY_ID.get(x.id).name).join(', ')} hjälper dig. Byt hos Lotta och Stefan.` : 'Välj gamla Pokémon som hjälpare hos Lotta och Stefan i Färjestad.']);
    for (const f of QUESTS) out.push(...f());
    if (MO().beats.fyren) out.push([fyrenLit(), 'Tänd fyren', fyrenLit() ? 'Fyren lyser igen!' : 'Fyrvaktaren Gösta behöver en Pokémon av typen Elektrisk.']);
    out.push([MO().karta.got.length >= MORGON.length, 'Kartan', `${MO().karta.got.length} av ${MORGON.length} kartbitar. Varje ledare har en bit.`]);
    return out;
  };
  const questBtn = () => { const left = quests().filter(([ok]) => !ok).length; return `<button type="button" class="btn" id="questBtn">${ICONS.bok}Uppdrag${left ? ` <span class="mo-count">${left}</span>` : ''}</button>`; };
  // Nästa steg i berättelsen: en enda sak, med samma ord som på kartan. null när akt 2 är klar.
  const nextGoal = () => {
    const p = AV.storyPending ? AV.storyPending() : null;
    if (p) return ['Fortsätt berättelsen', AV.storyHint];
    const a = AV.area(), P = AV.prog();
    if (a.land && moBlocked(a, P.pos)) { const b = BLOCK[a.id]; return [b.label || a.name, `${a.name}: ${b.hint || ''}`]; }
    const todo = MORGON.find((x) => !state.badges.includes(x.id));
    if (todo) return [todo.name, todo === a ? `Följ stigen i ${todo.name} och vinn mot ${todo.leader[0]}.` : `Res till ${todo.name}. Där väntar ${todo.leader[0]}.`];
    if (!MO().beats.kartahel) return ['Kartan', AV.morgonEndHint ? AV.morgonEndHint() : 'Hitta alla kartbitar.'];
    if (!MO().beats.slut) return ['Nattborgen', 'Kapten Sara kör dig till Nattborgen. Nattskuggan väntar där. Sam och Kapten Dimma hjälper dig.'];
    return null;
  };
  const renderQuests = () => {
    stopSpeaking();
    const list = quests(), goal = nextGoal();
    const open = list.filter(([ok]) => !ok), done = list.filter(([ok]) => ok);
    const goalText = goal ? `${goal[0]}. ${goal[1]}` : 'Du har räddat morgonen! Berättelsen i Morgonlandet är klar.';
    const moreText = open.map(([, t, d]) => `${t}: ${d}`).join(' ') || 'Allt är klart för i dag!';
    const li = ([ok, t, d]) => `<li class="${ok ? 'ok' : ''}"><span class="mo-q-mark">${ok ? ICON.check : ''}</span><span><b>${esc(t)}</b><br>${esc(d)}</span></li>`;
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="moBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box"><h1>Uppdragsboken</h1>
        <div class="mo-next${goal ? '' : ' done'}"><div><span class="mo-next-tag">${goal ? 'Nästa steg' : 'Klart!'}</span><b>${esc(goal ? goal[0] : 'Morgonen är räddad')}</b><p class="read-text">${esc(goal ? goal[1] : 'Berättelsen i Morgonlandet är klar. Nu kan du samla, fiska och utforska i lugn och ro.')}</p></div>
          <button type="button" class="btn round" id="moReadGoal" aria-label="Läs upp nästa steg">${I.speaker}</button></div>
        <h2 class="mo-more">Fler saker att göra <button type="button" class="btn round" id="moRead" aria-label="Läs upp fler saker">${I.speaker}</button></h2>
        <ul class="mo-quests">${open.map(li).join('')}${done.map(li).join('')}</ul>
        <p class="hint">Fler uppdrag kommer när du reser vidare i Morgonlandet.</p>
      </section>`;
    $('#moBack', view).addEventListener('click', renderMap);
    $('#moReadGoal', view).addEventListener('click', () => speak(goalText));
    $('#moRead', view).addEventListener('click', () => speak(moreText));
    speak(goalText);
  };

  Object.assign(AV, { MO_CATCH: CATCH });
  Object.assign(SIDES, { willys: visitWillys, skola: visitSkola, fyren: visitFyren, gast: visitGast, fritids: visitFritids, loppis: visitLoppis, tavling: visitTavling, helgedom: visitHelgedom });
  Object.assign(AV, { SAM_LOOK: SAM, MO_TRAINER: TRAINER, DIMMA_LOOK: DIMMA, moTravel: sail, MO_DELIVER: DELIVER, MO, MO_SIDES: SIDES, MO_SHOW: SHOW, MO_EXTRA: EXTRA, MO_BLOCK: BLOCK, MO_ARRIVE: ARRIVE, MO_WIN: WIN, MO_ICONS: ICONS, MO_COLOR: COLOR, MO_QUESTS: QUESTS,
    moShow, moExtra, moBlocked, moBlock, helpers, helperWith, helperIs, helperImgs, renderHelpers, rnd,
    morgonArrive: arrive, goMorgon, goHome, renderMorgonStart: renderStart, renderMorgonWorld: renderWorld, renderKarta, kartaBtn, dagBtn, visitGast, kantoCard, morgonLeaderWin: leaderWin, morgonLeaderStory: leaderStory, morgonHint,
    moStop, visitMo, questBtn, renderQuests, nextGoal });
})();
