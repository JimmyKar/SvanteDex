// Äventyret: akt 2, Nattborgen och slutet (PLAN.md Plan 23 steg 13–14). När kartan är hel kör Kapten Sara barnet, Sam och
// Kapten Dimma till Nattborgen. Där finns skuggvakter, dörren som öppnas med ett Unown-ord och slutstriden mot Nattskuggan.
// Efter vinsten faller huvan: han är nattväktaren från målningen i Ruinerna. Barnet ringer Morgonklockan, solen går upp,
// Ho-Oh flyger förbi, alla firar och akt 2 tar slut. Efteråt: Ho-Oh i Klocktornet, Lugia i Virvelgrottan, Celebi vid
// Den gamla stenen, och hjälparna från Kanto får kämpa i Morgonlandet.
// Sparas i Morgonlandets state.extra: beats.borgen (varit där), beats.dorr, beats.morgon (morgonen är tillbaka), beats.slut,
// beats.hooh, beats.lugia, beats.celebi, joined: [Kanto-uid för hjälpare som har gått med i laget].
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, esc, speak, stopSpeaking, I, view, $, state, save, prog, make, modal, ICON, TRAINER_LOOK, LOTTA_LOOK, STEFAN_LOOK, SARA_LOOK,
    NATTBORG, MO, MO_SIDES, MO_SHOW, MO_BLOCK, MO_ARRIVE, MO_WIN, MO_ICONS, MO_COLOR, MO_QUESTS, markSeen } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const both = (h = 100) => `<div class="mo-pair">${PR.avatar(LOTTA_LOOK, h)}${PR.avatar(STEFAN_LOOK, h)}</div>`;
  const B = () => MO().beats;

  // Nattskuggan ritas som en egen siluett (se aventyr-klocktornet.js), och efteråt som nattväktaren.
  TRAINER_LOOK.Nattskuggan = { svg: (s) => AV.SHADOW(Math.round(s * 1.15)) };
  const NATTVAKT = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#D5D8E0', mustache: '#D5D8E0', head: 'mossa', headColor: '#2E2A48', face: 'glasogon', shirt: '#2E2A48', pants: '#1D2342', tall: true };
  const GUARD = { skin: '#8A90A8', hairStyle: 'kort', hair: '#2B2B2B', head: 'mossa', headColor: '#120E1F', shirt: '#1D2342', pants: '#120E1F', back: '#120E1F', backType: 'cape' };
  Object.assign(TRAINER_LOOK, { 'Skuggvakten Mörk': GUARD, 'Skuggvakten Natt': GUARD });

  // ---------- Vägen dit ----------
  const ready = () => !!B().kartahel;
  const castleCard = () => ready() ? `<button type="button" class="area safari-card" id="castleBtn" style="background:#3B3470;color:#fff">
      <span class="area-icon" style="background:#120E1F">${ICON.moon('#FFE27A')}</span>
      <span class="display">Nattborgen</span>
      <span class="area-sub">${B().morgon ? 'Morgonen är tillbaka' : 'Slutstriden · Nivå 50–57'}</span>
      <span class="area-badge">${B().morgon ? `${ICON.crown('#C9A227', 22)} Du räddade morgonen!` : 'Kapten Sara kör dig dit'}</span>
    </button>` : '';
  const goCastle = async () => {
    if (!ready()) return;
    if (AV.area().castle) return;
    if (!B().borgen) {
      const ans = await modal({ title: 'Kapten Sara', fig: PR.avatar(SARA_LOOK, 120), big: true,
        text: `${ME.name}, kartan visar vägen till Nattborgen. Jag kör dig dit med båten. Sam och Kapten Dimma vill följa med. Är du redo?`,
        buttons: [['nej', 'Inte än'], ['ja', 'Ja, nu åker vi!', 'yellow']] });
      if (ans !== 'ja') return;
    }
    await AV.moTravel('Båten glider genom mörkret …');
    state.area = NATTBORG.id; prog(); save(); renderMap();
  };
  // Slutet av stigen när alla märken är vunna (aventyr-karta.js)
  AV.morgonEndLabel = () => AV.area().castle ? (B().morgon ? 'Morgonen är här!' : 'Nattskuggan väntar') : B().morgon ? 'Du räddade morgonen!' : 'Till Nattborgen';
  AV.morgonEndHint = () => AV.area().castle ? 'Klockkläppen är tillbaka och morgonen har kommit. Tack vare dig!'
    : B().morgon ? 'Morgonklockan ringer varje morgon igen. Ho-Oh, Lugia och Celebi har vaknat någonstans i Morgonlandet …'
    : ready() ? 'Kartan är hel! Den visar vägen till Nattborgen. Tryck på knappen så kör Kapten Sara dig dit.' : 'Du har alla åtta märken i Morgonlandet!';
  AV.morgonEndReady = () => !AV.area().castle && ready() && !B().morgon;
  AV.morgonEndGo = () => goCastle();
  AV.castleCard = castleCard;

  // ---------- Ankomst ----------
  MO_ARRIVE.natt = async () => {
    B().borgen = true; save();
    await modal({ title: 'Nattborgen', cls: 'mo-dark-card', html: `<div class="nb-castle"></div>`,
      text: 'Mitt i det svarta havet reser sig en borg av mörk sten. Inga lampor lyser. Från fönstren tittar gula ögon ner på er. Det är kallt och alldeles tyst.' });
    await modal({ title: 'Sam och Kapten Dimma', html: `<div class="mo-pair">${PR.avatar(AV.SAM_LOOK, 100)}${PR.avatar(AV.DIMMA_LOOK, 100)}</div>`,
      text: `Sam tar dig i handen: "Vi är med dig." Kapten Dimma gäspar inte ens längre: "Han är längst upp i tornet, ${ME.name}. Vi klarar det här tillsammans."` });
  };

  // ---------- Dörren som öppnas med ett ord ----------
  const DOOR_AT = 9;
  MO_BLOCK.natt = {
    at: DOOR_AT, label: 'Hjälp Sam öppna dörren', hint: 'En stor svart dörr spärrar vägen.',
    done: () => !!B().dorr,
    run: async () => {
      const lv = PR.textLevel();
      const clue = lv === 'latt' ? 'Det som kommer när solen går upp. Det börjar på M.' : lv === 'mellan' ? 'Det Nattskuggan inte vill att det ska bli. Det kommer när solen går upp.' : 'Motsatsen till natt, när dagen börjar.';
      const words = AV.shuffle(['MORGON', 'NATTEN', 'SKUGGA']);
      // Hjälpen kostar inget: Sam visar bokstäverna, och efter två missar pekar han på rätt ord.
      // Bara första svaret räknas för läsnivån. Man kan alltid gå tillbaka och komma igen.
      let first = true, misses = 0, letters = lv !== 'svar';
      for (;;) {
        const point = misses >= 2 ? words.indexOf('MORGON') : -1;
        const ans = await modal({ title: 'En stor svart dörr', cls: 'mo-dark-card',
          html: `${words.map((w, i) => `<div class="nb-word${i === point ? ' nb-point' : ''}"><b>Ord ${i + 1}</b>${AV.unownTiles ? AV.unownTiles(w, letters) : esc(w)}</div>`).join('')}`,
          text: `På dörren sitter tre ord skrivna med Unown. Bara ett av dem öppnar dörren. Ledtråden: ${clue}${point >= 0 ? ` Sam viskar: "Jag tror att det är ord ${point + 1}!"` : ''}`,
          buttons: [['nej', 'Gå tillbaka'], ...(letters ? [] : [['hjalp', 'Sam, hjälp!']]), ...words.map((w, i) => [w, `Ord ${i + 1}`, 'yellow'])] });
        if (ans === 'nej') return;
        if (ans === 'hjalp') { letters = true; continue; }
        if (first) PR.skillResult('read', ans === 'MORGON');
        first = false;
        if (ans === 'MORGON') break;
        misses += 1;
        await modal({ title: 'Dörren är stängd', cls: 'mo-dark-card', text: misses >= 2 ? 'Dörren knarrar men öppnas inte. Sam kommer fram och tittar på orden.' : 'Dörren knarrar men öppnas inte. Läs ledtråden en gång till!', buttons: [['ok', 'Okej', 'yellow']] });
      }
      B().dorr = true; save();
      if (window.Sfx) window.Sfx.play('catch');
      await modal({ title: 'MORGON!', text: 'Unown på dörren börjar lysa, och den stora dörren glider upp. En trappa leder upp i tornet.' });
      renderMap();
    }
  };

  // ---------- Efter slutstriden: finalen ----------
  MO_WIN.natt = async () => {
    if (B().slut) { renderMap(); return; }
    await modal({ title: 'Nattskuggan faller', cls: 'mo-dark-card', html: AV.SHADOW(140),
      text: 'Nattskuggans sista Pokémon orkar inte mer. Han sjunker ner på knä. Sedan glider huvan av …', buttons: [['ok', 'Vem är han?', 'yellow']] });
    await modal({ title: 'Nattväktaren', fig: PR.avatar(NATTVAKT, 130), big: true,
      text: `Under huvan finns en gammal man med vitt skägg. Det är nattväktaren från målningen i Ruinerna! "Förlåt", säger han tyst. "För hundra år sedan vaktade jag natten och tände lyktorna. Men jag var alltid ensam i mörkret. Till slut glömde jag hur fin morgonen är."` });
    await modal({ title: 'Nattväktaren', fig: PR.avatar(NATTVAKT, 130), html: '<div class="nb-clapper"></div>',
      text: `Han ger dig klockkläppen. "Här. Ring i Morgonklockan, ${ME.name}. Jag vill se solen igen."`, buttons: [['ok', 'Till Klocktornet!', 'yellow']] });
    B().vakt = true; save(); // nattväktaren har visat sig och gett tillbaka kläppen
    await AV.moTravel('Båten skyndar till Klocktornet …');
    state.area = 'klock'; prog(); save();
    renderBell();
  };

  // Ring i Morgonklockan: tryck tre gånger
  const renderBell = () => {
    stopSpeaking();
    let n = 0;
    view.innerHTML = `<section class="nb-sky" id="nbSky"><span class="nb-sun"></span>
        <h1 class="nb-title">Ring i Morgonklockan!</h1>
        <button type="button" class="nb-bell" id="nbBell" aria-label="Morgonklockan"><span></span></button>
        <p class="nb-count" id="nbCount">Tryck på klockan tre gånger!</p>
      </section>`;
    speak('Ring i Morgonklockan! Tryck på klockan tre gånger.');
    $('#nbBell', view).addEventListener('click', async () => {
      if (n >= 3) return;
      n++;
      const bell = $('#nbBell', view); bell.classList.remove('ring'); void bell.offsetWidth; bell.classList.add('ring');
      ding(n);
      $('#nbCount', view).textContent = n < 3 ? `DONG! (${n} av 3)` : 'DONG!';
      $('#nbSky', view).style.setProperty('--dawn', String(n / 3));
      if (n === 3) {
        B().morgon = true; B().slut = true; save();
        await AV.wait(AV.reduced() ? 200 : 1600);
        $('#nbSky', view).classList.add('up');
        await AV.wait(AV.reduced() ? 200 : 1400);
        await sunrise();
      }
    });
  };
  let ac = null;
  const ding = (k) => {
    try {
      if (localStorage.getItem('svantedex-sound') === 'off') return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime;
      for (const f of [196, 392, 523 + k * 20]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 2.3);
      }
    } catch (e) {}
  };
  const sunrise = async () => {
    await modal({ title: 'Solen går upp!', html: '<div class="nb-rise"></div>',
      text: 'Klockan ekar över hela Morgonlandet. Långt borta blir himlen rosa, sedan orange, sedan guld. Solen går upp! Natten är slut.' });
    markSeen(250);
    await modal({ title: 'Ho-Oh!', pic: 250, big: true,
      text: 'Ur solljuset kommer en enorm fågel med fjädrar i alla regnbågens färger. Det är Ho-Oh! Den flyger ett varv runt Klocktornet och tittar på dig. Sedan landar den högst upp i tornet.' });
    await modal({ title: 'Nattväktaren', fig: PR.avatar(NATTVAKT, 130),
      text: 'Nattväktaren har tårar i ögonen. "Så vackert. Jag hade glömt." Från och med i kväll tänder han lyktorna i Lyktstaden igen, varje kväll. Dag och natt behövs båda.' });
    if (!giveRewards()) {
      await modal({ title: 'Vi behöver spara', text: 'Allt gick inte att spara. Be en vuxen om hjälp. Tryck sedan på Fortsätt berättelsen.' });
      renderMap(); return;
    }
    renderParty();
  };
  // Före v98 var manteln bevis på en färdig äldre final. Med nytt plånbokskvitto
  // kan manteln redan finnas när bollarna fortfarande väntar på att sparas.
  const MANTLE = 'r-morgonmantel';
  const rewardsGiven = (w) => B().lon === true ||
    (B().slut && w.morgonReward !== true && w.owned.includes(MANTLE));
  const giveRewards = () => {
    const w = PR.wallet();
    if (rewardsGiven(w)) return true;
    // Mynt, mantel och kvitto i en skrivning. Nästa försök hoppar över den här delen.
    if (w.morgonReward !== true) {
      w.coins += 300;
      w.owned.push(MANTLE);
      w.morgonReward = true;
      if (!PR.saveWallet(w)) return false;
    }
    // Bollar, hjälpare och deras kvitto hör ihop i landet. Vid fel kan vi försöka igen.
    const added = joinHelpers();
    state.balls += 10;
    B().lon = true;
    if (!save()) {
      state.balls -= 10;
      B().lon = false;
      return false;
    }
    if (added.length) AV.toast(`${added.join(', ')} kämpar nu med dig!`);
    return true;
  };

  // ---------- Festen och slutet på akt 2 ----------
  const GUESTS = () => [
    ['Farmor Lotta', LOTTA_LOOK], ['Farfar Stefan', STEFAN_LOOK], ['Sam', AV.SAM_LOOK], ['Kapten Dimma', AV.DIMMA_LOOK], ['Kapten Sara', SARA_LOOK],
    ['Nattväktaren', NATTVAKT], ...['Vindledaren Vera', 'Skogsledaren Ivar', 'Stenledaren Greta', 'Lyktledaren Linh', 'Klockledaren Holger', 'Vattenledaren Nora', 'Isledaren Tove', 'Stålledaren Rune']
      .map((n) => [n.split(' ')[1], TRAINER_LOOK[n]])
  ].filter(([, l]) => l);
  const confetti = () => AV.reduced() ? '' : `<div class="ms-confetti" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<span style="left:${(i * 31) % 100}%;background:${['#E8483B', '#FFE27A', '#3D8BEA', '#5FAE48', '#E8679E'][i % 5]};animation-delay:${(i % 10) * 0.3}s"></span>`).join('')}</div>`;
  const renderParty = () => {
    stopSpeaking();
    const text = `Hurra för ${ME.name}! Alla i Morgonlandet har kommit för att fira. Farfar Stefan säger: Du har räddat morgonen. Du får 300 mynt, 10 stjärnbollar och Morgonsolens mantel.`;
    view.innerHTML = `${confetti()}<div class="bar"><span></span><span></span></div>
      <section class="panel ms-box nb-party"><h1>Morgonen är räddad!</h1>
        <div class="ms-hero">${PR.avatar(Object.assign({}, ME.look, { back: '#F5B67A', backType: 'cape' }), 150)}</div>
        <div class="ms-guests">${GUESTS().map(([n, l]) => `<span>${PR.avatar(l, 70)}<b>${esc(n)}</b></span>`).join('')}</div>
        <div class="ms-say"><p class="read-text">${esc(text)}</p><button type="button" class="btn round" id="nbRead" aria-label="Läs upp">${I.speaker}</button></div>
        <button type="button" class="btn yellow big" id="nbNext">Vad händer nu?</button>
      </section>`;
    speak(text);
    $('#nbRead', view).addEventListener('click', () => speak(text));
    $('#nbNext', view).addEventListener('click', renderEnd);
  };
  const renderEnd = () => {
    stopSpeaking();
    if (!B().fest) { B().fest = true; save(); } // festen och slutet har visats
    const text = `Morgonklockan ringer varje morgon igen. Men något har vaknat i landet: Ho-Oh sitter högst upp i Klocktornet, Lugia sjunger i Virvelgrottan, och vid den gamla stenen i Bärskogen syns ett grönt sken. Och nu får dina gamla Pokémon från Kanto kämpa här också, ${ME.name}!`;
    view.innerHTML = `<div class="bar"><span></span><span></span></div>
      <section class="panel ms-box"><h1>Slut på akt 2</h1>
        <div class="nb-legends">${[250, 249, 251].map((id) => `<img src="${AV.img(id)}" alt="">`).join('')}</div>
        <div class="ms-say"><p class="read-text">${esc(text)}</p><button type="button" class="btn round" id="nbRead" aria-label="Läs upp">${I.speaker}</button></div>
        <p class="ms-the-end">Slut på akt 2. Fortsättning följer!</p>
        <button type="button" class="btn yellow big" id="nbDone">Tillbaka till Morgonlandet</button>
      </section>`;
    speak(text);
    $('#nbRead', view).addEventListener('click', () => speak(text));
    $('#nbDone', view).addEventListener('click', renderMap);
  };

  // ---------- Efteråt: hjälparna får kämpa ----------
  // Kopior av hjälparna läggs i lådan i Morgonlandet (Kanto ändras inte). Varje Kanto-Pokémon går bara med en gång.
  const joinHelpers = () => {
    if (!B().morgon) return [];
    const e = MO(); e.joined = Array.isArray(e.joined) ? e.joined : [];
    const added = [];
    for (const h of AV.helpers()) {
      if (e.joined.includes(h.uid)) continue;
      e.joined.push(h.uid);
      const m = make(h.id, h.lvl);
      (state.team.length < 6 ? state.team : state.box).push(m);
      if (!state.caught.includes(h.id)) state.caught.push(h.id);
      added.push(BY_ID.get(h.id).name);
    }
    return added;
  };
  AV.joinHelpers = joinHelpers; // Den som väljer hjälpare sparar efteråt.

  // ---------- Fortsätt finalen efter ett avbrott (används av aventyr-fortsatt.js) ----------
  // 'final' = slutstriden är vunnen men klockan har inte ringt, 'lon' = belöningen saknas, 'fest' = festen har inte visats.
  const finalWon = () => {
    const p = state.areas && state.areas[NATTBORG.id], li = AV.stopsOf(NATTBORG).findIndex((s) => s.kind === 'leader');
    return !!(p && Array.isArray(p.beaten) && p.beaten.includes(li));
  };
  AV.finaleStep = () => {
    if (finalWon() && !B().morgon) return 'final';
    if (B().slut && !rewardsGiven(PR.wallet())) return 'lon';
    if (B().lon === true && !B().fest) return 'fest';
    return null;
  };
  AV.finaleResume = async () => {
    const s = AV.finaleStep();
    if (s === 'final') {
      if (!B().vakt) { await MO_WIN.natt(); return; }
      state.area = 'klock'; prog(); save(); renderBell(); // kläppen är redan tillbaka: ring i klockan
    } else if (s === 'lon') await sunrise();
    else if (s === 'fest') renderParty();
  };

  // ---------- Efteråt: Ho-Oh, Lugia och Celebi ----------
  const LEG = {
    hooh: [250, 60, 'Ho-Oh', 'Högst upp i Klocktornet sitter Ho-Oh i solskenet. Den tittar på dig med varma ögon. Vill du försöka fånga den?'],
    lugia: [249, 60, 'Lugia', 'Virvlarna har lagt sig. Båten glider in i grottan. Där inne vilar Lugia, havets väktare. Den sjunger inte längre sorgligt. Vill du försöka fånga den?'],
    celebi: [251, 55, 'Celebi', 'Blomman på den gamla stenen lyser grönt. Ett litet ljus surrar runt dig. Det är Celebi, som reser genom tiden! Vill du försöka fånga den?']
  };
  AV.postGame = async (k) => {
    if (!B().morgon) return false;
    const [id, lvl, name, text] = LEG[k];
    if (B()[k]) { await modal({ title: name, pic: id, text: `${name} är din vän nu. Den gamla platsen känns lugn och glad.` }); return true; }
    const ans = await modal({ title: name, pic: id, big: true, text, buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return true;
    AV.renderWild({ id, w: 1, lvl, sure: true, label: 'Legendarisk', done: () => { B()[k] = true; save(); } });
    return true;
  };
  MO_SHOW.hooh = () => !!B().morgon;
  MO_SIDES.hooh = () => AV.postGame('hooh');
  Object.assign(MO_ICONS, { hooh: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M4 18c4-1 6-4 7-9 1 3 3 5 7 5-3 2-6 4-14 4z"/><circle cx="16" cy="6" r="2"/></svg>' });
  Object.assign(MO_COLOR, { hooh: '#E8613B' });

  MO_QUESTS.push(() => {
    const b = B(), out = [];
    if (!b.kartahel) return out;
    out.push([!!b.morgon, 'Nattborgen', b.morgon ? 'Du räddade morgonen!' : 'Åk till Nattborgen och ta tillbaka klockkläppen.']);
    if (b.morgon) {
      out.push([!!b.hooh, 'Ho-Oh', b.hooh ? 'Ho-Oh är din vän.' : 'Ho-Oh sitter högst upp i Klocktornet.']);
      out.push([!!b.lugia, 'Lugia', b.lugia ? 'Lugia är din vän.' : 'Lugia vilar i Virvelgrottan.']);
      out.push([!!b.celebi, 'Celebi', b.celebi ? 'Celebi är din vän.' : 'Något lyser vid den gamla stenen i Bärskogen.']);
    }
    return out;
  });
})();
