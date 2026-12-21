// Äventyret: Mästarön och slutet på akt 1 (PLAN.md Plan 22).
// Kapten Sara kör barnet dit när alla åtta märken är vunna. På ön: Träningsstranden, Center och turneringen
// (fyra Mästarvakter och sist Mästaren Farbror Danne). Förlorar man börjar turneringen om från första vakten.
// Sparas i state.extra.master: { visited, best: flest vakter i rad, champ: antal gånger Mästare, teams: [{ day, team: [[id, nivå]] }], end }.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, img, esc, speak, stopSpeaking, I, view, $, reduced, EX, state, save, prog, healAll, modal, todayStr,
    MASTER, TRAINER_LOOK, ANDERS_LOOK, OLOF_LOOK, SARA_LOOK, SIGNE_LOOK, LOTTA_LOOK, STEFAN_LOOK, CARL_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');

  const MX = () => { const m = EX().master = EX().master || {}; m.teams = Array.isArray(m.teams) ? m.teams : []; m.best = +m.best || 0; m.champ = +m.champ || 0; return m; };
  const FIRST_FIGHT = MASTER.kinds.indexOf('trainer'), CENTER = MASTER.kinds.indexOf('center');
  const DANNE = 'Farbror Danne';
  const open = () => state.badges.includes('drak');
  // Båten går först när man har fångat minst 120 av de 151 (v108). Den som redan har varit på ön stängs aldrig ute.
  const NEED_CAUGHT = 120;
  const caughtOk = () => { const m = MX(); return AV.caughtCount() >= NEED_CAUGHT || !!m.visited || (m.champ || 0) > 0 || state.area === MASTER.id; };

  // Från Områden: Kapten Sara kör båten
  const goMaster = async () => {
    if (!open()) { await modal({ title: 'Mästarön', text: 'Båten till Mästarön går när du har alla åtta märken. Det sista märket finns på ett hemligt ställe …' }); return; }
    if (!caughtOk()) {
      const n = AV.caughtCount();
      await modal({ title: 'Kapten Sara', fig: PR.avatar(SARA_LOOK, 120), big: true,
        text: `Hej ${ME.name}! Vad fint att du har alla åtta märken! Men innan vi åker till Mästarön vill jag se att du har fångat minst ${NEED_CAUGHT} Pokémon. Då har du många att välja bland i turneringen. Du har fångat ${n}. Fånga ${NEED_CAUGHT - n} till, så kör vi!` });
      return;
    }
    const m = MX();
    if (!m.visited) {
      const a = await modal({ title: 'Kapten Sara', fig: PR.avatar(SARA_LOOK, 120), big: true,
        text: `Hej ${ME.name}! Du har alla åtta märken. Då får du åka med min båt till Mästarön. Där väntar de starkaste tränarna, och längst bort väntar Mästaren. Ska vi åka?`,
        buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi åker!', 'yellow']] });
      if (a !== 'ja') return;
      m.visited = todayStr();
    }
    state.area = MASTER.id; prog(); save(); renderMap();
    if (m.champ === 0 && !m.toldRules) {
      m.toldRules = true; save();
      await modal({ title: 'Mästarön', text: 'På Träningsstranden finns starka vilda Pokémon. Träna ditt lag där. Sedan börjar turneringen: fyra Mästarvakter i rad och sist Mästaren. Före varje vakt får du se deras Pokémon och välja vem som börjar. Mellan vakterna blir de som orkade pigga igen, och du får två Mästardrycker. Om hela laget blir trött börjar turneringen om från första vakten. Lycka till!', buttons: [['ok', 'Jag är redo!', 'yellow']] });
    }
  };

  // Efter varje vunnen vakt
  const masterWin = () => {
    const P = prog(), m = MX();
    const won = P.beaten.filter((i) => i >= FIRST_FIGHT).length;
    if (won > m.best) { m.best = won; save(); }
  };
  // Hela laget trött i turneringen: börja om från första vakten
  const masterLose = async (cfg) => {
    const P = prog();
    if (cfg.kind === 'wild' || cfg.stopIndex < FIRST_FIGHT) return false;
    P.beaten = P.beaten.filter((i) => i < FIRST_FIGHT);
    P.pos = CENTER;
    healAll(); save();
    await modal({ title: 'Turneringen börjar om', text: 'Alla i laget är trötta. Turneringen börjar om från första vakten. Laget har vilat på Center. Träna lite till på Träningsstranden och försök igen!', buttons: [['ok', 'Jag försöker igen', 'yellow']] });
    renderMap();
    return true;
  };

  // ---------- Mästaren! ----------
  const championWin = async () => {
    const m = MX(), first = m.champ === 0, P = prog();
    m.champ += 1; m.best = 5;
    m.teams.push({ day: todayStr(), team: state.team.map((x) => [x.id, x.lvl]) });
    m.teams = m.teams.slice(-10);
    // Turneringen kan göras igen
    P.beaten = P.beaten.filter((i) => i < FIRST_FIGHT); P.pos = CENTER;
    state.balls += 10; healAll(); save();
    const coins = AV.SD.earn(first ? 300 : 100, 'adv');
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: 'Du vann!', fig: PR.avatar(TRAINER_LOOK[DANNE], 130), big: true,
      text: `Farbror Danne skakar din hand: Grattis, ${ME.name}! Du vann mot mig och alla fyra vakterna. Från och med i dag är du Mästaren!`, buttons: [['ok', 'Tack, Farbror Danne!', 'yellow']] });
    const rw = PR.checkRewards();
    await modal({ title: 'Mästarhallen', html: hallTeam(m.teams[m.teams.length - 1]), big: true,
      text: `Ditt lag sparas i Mästarhallen för alltid. Du fick 10 stjärnbollar och ${coins} mynt${rw.length ? `, och ${rw.join(' och ')}` : ''}.`, buttons: [['ok', 'Hurra!', 'yellow']] });
    if (first) return renderParty();
    renderMap();
  };

  const hallTeam = (t) => `<div class="ms-team">${t.team.map(([id, lvl]) => `<span><img src="${img(id)}" alt=""><b>${esc(BY_ID.get(id).name)}</b><small>Nivå ${lvl}</small></span>`).join('')}</div>`;

  // Mästarhallen på ön
  const visitHall = () => {
    stopSpeaking();
    const m = MX();
    const text = m.champ ? `Här är alla gånger du har blivit Mästare, ${ME.name}. Du har vunnit ${m.champ === 1 ? 'en gång' : `${m.champ} gånger`}!` : 'Mästarhallen är tom. När du vinner turneringen sparas ditt lag här för alltid.';
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="msBack">${I.back}Mästarön</button><span></span></div>
      <section class="panel ms-box"><h1>Mästarhallen</h1>
        <div class="ms-say"><p class="read-text">${esc(text)}</p><button type="button" class="btn round" id="msRead" aria-label="Läs upp">${I.speaker}</button></div>
        ${[...m.teams].reverse().map((t, i) => `<div class="ms-entry"><h2>${i === m.teams.length - 1 ? 'Första gången' : `Mästare nummer ${m.teams.length - i}`} · ${esc(t.day)}</h2>${hallTeam(t)}</div>`).join('')}
        ${m.end ? '<button type="button" class="btn" id="msEnd">Se slutet på akt 1 igen</button>' : ''}
      </section>`;
    speak(text);
    $('#msBack', view).addEventListener('click', renderMap);
    $('#msRead', view).addEventListener('click', () => speak(text));
    if ($('#msEnd', view)) $('#msEnd', view).addEventListener('click', renderParty);
  };

  // ---------- Firandet och slutet på akt 1 ----------
  const GUESTS = () => [
    ['Morfar Anders', ANDERS_LOOK], ['Lillemor', window.Tradgard ? window.Tradgard.LILLEMOR : null], ['Moster Signe', SIGNE_LOOK], ['Morbror Olof', OLOF_LOOK],
    ['Professor Carl', CARL_LOOK], ['Farbror Danne', TRAINER_LOOK[DANNE]], ['Kapten Sara', SARA_LOOK], ['Farmor Lotta', LOTTA_LOOK], ['Farfar Stefan', STEFAN_LOOK],
    ['Kusin Hugo', TRAINER_LOOK['Kusin Hugo']], ['Kusin Sixten', TRAINER_LOOK['Kusin Sixten']], ['Kusin Nanna', TRAINER_LOOK['Kusin Nanna']]
  ].filter(([, l]) => l);
  const confetti = () => reduced() ? '' : `<div class="ms-confetti" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<span style="left:${(i * 31) % 100}%;background:${['#E8483B', '#FFE27A', '#3D8BEA', '#5FAE48', '#E8679E'][i % 5]};animation-delay:${(i % 8) * 0.1}s"></span>`).join('')}</div>`;
  const renderParty = () => {
    stopSpeaking();
    const text = `Grattis, Mästaren ${ME.name}! Alla har kommit för att fira dig. Morfar Anders säger: Jag har alltid vetat att du skulle klara det!`;
    view.innerHTML = `${confetti()}<div class="bar"><span></span><span></span></div>
      <section class="panel ms-box"><h1>Mästaren ${esc(ME.name)}!</h1>
        <div class="ms-hero">${PR.avatar(Object.assign({}, ME.look, { back: '#C9A227', backType: 'cape' }), 150)}</div>
        <div class="ms-guests">${GUESTS().map(([n, l]) => `<span>${PR.avatar(l, 76)}<b>${esc(n)}</b></span>`).join('')}</div>
        <div class="ms-say"><p class="read-text">${esc(text)}</p><button type="button" class="btn round" id="msRead" aria-label="Läs upp">${I.speaker}</button></div>
        <button type="button" class="btn yellow big" id="msNext">Vad händer nu?</button>
      </section>`;
    speak(text);
    $('#msRead', view).addEventListener('click', () => speak(text));
    $('#msNext', view).addEventListener('click', renderEnd);
  };
  // Professor Carl visar kartan över ett land långt borta (akt 2)
  const NEXT = [152, 155, 158, 175];
  const renderEnd = () => {
    stopSpeaking();
    const m = MX(); m.end = true; save();
    const text = `Professor Carl har något att visa dig. Han vecklar ut en gammal karta och säger: Långt bort, på andra sidan havet, finns ett land med Pokémon som ingen här har sett. Kanske åker vi dit en dag, ${ME.name}?`;
    view.innerHTML = `<div class="bar"><span></span><span></span></div>
      <section class="panel ms-box"><h1>Ett nytt land?</h1>
        <div class="ms-carl">${PR.avatar(CARL_LOOK, 120)}<div class="ms-map">${NEXT.map((id) => `<img src="${img(id)}" alt="">`).join('')}<span class="ms-q">?</span></div></div>
        <div class="ms-say"><p class="read-text">${esc(text)}</p><button type="button" class="btn round" id="msRead" aria-label="Läs upp">${I.speaker}</button></div>
        <p class="ms-the-end">Slut på akt 1. Fortsättning följer!</p>
        <button type="button" class="btn yellow big" id="msDone">Tillbaka till Mästarön</button>
      </section>`;
    speak(text);
    $('#msRead', view).addEventListener('click', () => speak(text));
    $('#msDone', view).addEventListener('click', renderMap);
  };

  const HALL = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><path d="M3 9l9-6 9 6z" fill="#fff"/><path d="M5 10h2v8H5zM11 10h2v8h-2zM17 10h2v8h-2z" fill="#fff"/><rect x="3" y="19" width="18" height="2.5" rx="1" fill="#fff"/></svg>';
  const SHIP = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><path d="M3 15h18l-3 5H6z" fill="#fff"/><path d="M11 3v11M11 4l7 8h-7z" fill="#fff"/></svg>';
  // Carls tips
  const masterHint = () => {
    if (!open()) return '';
    const m = MX();
    if (!caughtOk()) return ` Kapten Sara kör båten till Mästarön när du har fångat ${NEED_CAUGHT} Pokémon. Du har ${AV.caughtCount()}. Fråga mig var de saknade finns!`;
    if (!m.visited) return ' Du har alla åtta märken! Kapten Sara väntar med båten. Tryck på Områden och välj Mästarön.';
    if (!m.champ && state.area === MASTER.id) return ' Träna ditt lag på Träningsstranden tills dina Pokémon är på nivå 55 eller mer. Glöm inte att vila på Center innan turneringen!';
    return '';
  };
  const isChamp = () => MX().champ > 0;

  // ---------- Taktik före varje vakt (v103) ----------
  // Visar nästa vakts Pokémon och typer och låter barnet välja vem som börjar. Nivåerna ändras inte.
  // Den valda flyttas först i laget (samma som "Först i striden" under Laget). Inget nytt sparfält.
  const { effect, movesFor, maxHp, name, TYPES, toast } = AV;
  const TYPE_LIST = Object.keys(TYPES);
  const vsFoes = (types, foes) => foes.reduce((s, [id]) => s + effect(types, BY_ID.get(id).types), 0) / foes.length;
  const memberScore = (m, foes) => foes.reduce((s, [id]) => s + Math.max(...movesFor(m.id).map((mv) => effect(mv.type, BY_ID.get(id).types) * mv.power)), 0) / foes.length;
  const masterPlan = async (cfg) => {
    const fit = state.team.filter((m) => m.hp > 0);
    if (!Array.isArray(cfg.team)) return;
    const foes = cfg.team;
    const best = TYPE_LIST.filter((t) => t !== 'normal').map((t) => [t, vsFoes(t, foes)]).sort((x, y) => y[1] - x[1]).slice(0, 2).map(([t]) => TYPES[t][0]);
    const foeHtml = `<div class="ms-foes">${foes.map(([id, lvl]) => `<span><img src="${img(id)}" alt=""><b>${esc(BY_ID.get(id).name)}</b><small>${BY_ID.get(id).types.map((x) => TYPES[x][0]).join(', ')} · ${lvl}</small></span>`).join('')}</div>`;
    const good = (m) => memberScore(m, foes) >= 1.4;
    const label = (m) => `${good(m) ? '★ ' : ''}${esc(name(m))} · nivå ${m.lvl}${m.hp < maxHp(m) ? ` · ${Math.round(100 * m.hp / maxHp(m))} % liv` : ''}`;
    const choose = fit.length >= 2;
    const ans = await modal({ title: `Nästa: ${cfg.who}`, html: foeHtml,
      text: `${cfg.who} har ${foes.length} Pokémon. Bäst mot dem är ${best[0]} och ${best[1]}.${choose ? ' Stjärnan visar vem i laget som är bra mot dem. Vem ska börja?' : ''}`,
      buttons: choose ? [...fit.map((m) => [String(m.uid), label(m), good(m) ? 'yellow' : '']), ['same', 'Som laget står']] : [['ok', 'Kör!', 'yellow']] });
    const pickM = fit.find((m) => String(m.uid) === ans);
    if (pickM && state.team[0] !== pickM) { state.team.splice(state.team.indexOf(pickM), 1); state.team.unshift(pickM); save(); }
  };

  // Paus efter varje vunnen vakt: en Mästardryck gör en Pokémon helt pigg, även en trött. Barnet väljer vem.
  // Nivåerna är desamma, men turneringen kräver taktik i stället för bara nivåer. Inget sparfält: drycken används direkt.
  const masterBreak = async () => {
    // Två Mästardrycker efter varje vakt (v105). Barnet väljer en Pokémon för varje dryck.
    for (let n = 1; n <= 2; n++) {
      const need = state.team.filter((m) => m.hp < maxHp(m));
      if (!need.length) return;
      const ans = await modal({ title: `Paus mellan vakterna · dryck ${n} av 2`, big: true,
        text: n === 1 ? 'Alla som orkade är pigga igen. Du får två Mästardrycker. En dryck gör en Pokémon helt pigg, även en som är trött. Vem ska få den första? Tänk på vem som är bra mot nästa vakt!' : 'Vem ska få den andra Mästardrycken?',
        buttons: need.map((m) => [String(m.uid), `${esc(name(m))} · nivå ${m.lvl} · ${m.hp <= 0 ? 'trött' : `${Math.round(100 * m.hp / maxHp(m))} % liv`}`, 'yellow']) });
      const m = need.find((x) => String(x.uid) === ans);
      if (!m) return;
      m.hp = maxHp(m); save();
      toast(`${name(m)} är pigg igen!`);
    }
  };

  Object.assign(AV, { goMaster, masterWin, masterLose, championWin, visitHall, masterHint, isChamp, HALL, SHIP, MX, masterPlan, masterBreak, masterReady: caughtOk, MASTER_NEED: NEED_CAUGHT });
})();
