// Äventyret: akt 2, Virvelöarna (PLAN.md Plan 23 steg 10). Man flyger dit. Flygplatsen med souvenirbutiken (dykmask),
// Strömmarna (vänd pilarna så att båten kommer fram), Dykplatsen (med dykmask), Bryggan (fiske), Virvelgrottan där Lugia sover
// (stängd till slutet av akt 2) och Vattenledaren Nora.
// Sparas i Morgonlandets state.extra: strom: { day, n }, dyk: { day, n }, beats.lugiasang, beats.nora.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, esc, speak, stopSpeaking, I, view, $, state, save, prog, make, modal, TRAINER_LOOK, LOTTA_LOOK, STEFAN_LOOK, stats,
    MORGON, unlocked, MO, MO_SIDES, MO_SHOW, MO_ARRIVE, MO_WIN, MO_BLOCK, MO_ICONS, MO_COLOR, MO_QUESTS, rnd } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const both = (h = 100) => `<div class="mo-pair">${PR.avatar(LOTTA_LOOK, h)}${PR.avatar(STEFAN_LOOK, h)}</div>`;

  const NORA = { skin: '#B97C55', hairStyle: 'langt', hair: '#2B2B2B', head: null, face: 'solglas', shirt: '#3D8BEA', shirtPattern: 'randbla', pants: '#1D2342', back: '#2EC4B6', backType: 'surf' };
  const PILOT = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#E0A43A', head: 'keps', headColor: '#1D2342', shirt: '#FFFFFF', pants: '#1D2342', tall: true };
  Object.assign(TRAINER_LOOK, {
    'Vattenledaren Nora': NORA,
    'Surfaren Leo': { skin: '#E3B08B', hairStyle: 'langt', hair: '#E0A43A', head: null, shirt: '#F28C28', pants: '#3D8BEA', back: '#F2C318', backType: 'surf' },
    'Dykaren Ines': { skin: '#F6D2B8', hairStyle: 'knut', hair: '#6B4423', head: null, face: 'dykmask', shirt: '#2E2A48', pants: '#2E2A48' }
  });
  AV.KIM_LOOK = PILOT; // flyger också till Väderlandet
  const PLANE = '<svg aria-hidden="true" width="80" height="80" viewBox="0 0 24 24" fill="#fff"><path d="M2 13l8-1 5-8h2l-2 8 5 .5 2-2.5h1.5l-1 4 1 4H21l-2-2.5-5 .5 2 8h-2l-5-8-8-1z"/></svg>';

  // ---------- Ankomst: man flyger dit ----------
  MO_ARRIVE.virvel = async () => {
    await AV.moTravel('Planet flyger över havet …', PLANE, false);
    await modal({ title: 'Piloten Kim', fig: PR.avatar(PILOT, 120),
      text: `Välkommen till Virvelöarna, ${ME.name}! Flyget har varit inställt i flera dagar. Ett konstigt mörkt oväder har legat över havet. Men i dag kunde vi äntligen flyga.` });
    await modal({ title: 'Farfar Stefan', html: both(),
      text: 'Lyssna! Hör du? Någonstans under vattnet sjunger någon. En lång, sorglig sång … Det sägs att en stor Pokémon som heter Lugia sover här bland öarna.' });
  };

  // ---------- Flygplatsen: flyga tillbaka och souvenirbutiken ----------
  const SOUV = ['f-dykmask', 'n-snacka'];
  const visitFlyg = async () => {
    const fig = PR.avatar(PILOT, 120);
    for (;;) {
      const ans = await modal({ title: 'Flygplatsen', fig, text: 'Piloten Kim vinkar. Här kan du flyga till andra ställen, eller titta i souvenirbutiken.',
        buttons: [['nej', 'Hejdå'], ['flyg', 'Flyg', 'yellow'], ['butik', 'Souvenirbutiken', 'yellow']] });
      if (ans === 'flyg') {
        const dests = MORGON.filter((a) => a.id !== state.area && unlocked(a) && MO().beats['arrive-' + a.id]);
        const d = await modal({ title: 'Vart vill du flyga?', fig, buttons: [['nej', 'Stanna här'], ...dests.map((a) => [a.id, a.name, 'yellow'])] });
        const a = MORGON.find((x) => x.id === d);
        if (!a) continue;
        await AV.moTravel('Planet flyger över havet …', PLANE, false);
        state.area = a.id; prog(); save(); renderMap(); return;
      }
      if (ans !== 'butik') return;
      for (;;) {
        const list = SOUV.map((id) => PR.ITEM[id]).filter(Boolean), w = PR.wallet();
        const b = await modal({ title: 'Souvenirbutiken', text: `Snäckor, solhattar och dykmasker! Du har ${w.coins} mynt.`,
          html: `<div class="mo-shop">${list.map((it) => `<p><b>${esc(it.name)}</b> · ${PR.owns(it.id) ? 'Köpt' : `${it.price} mynt`}${it.id === 'f-dykmask' ? '<br><span>Med den kan du dyka på Dykplatsen.</span>' : ''}</p>`).join('')}</div>`,
          buttons: [['nej', 'Tillbaka'], ...list.filter((it) => !PR.owns(it.id)).map((it) => [it.id, `${esc(it.name)} (${it.price})`, 'yellow'])] });
        const it = PR.ITEM[b];
        if (!it) break;
        if (!PR.buy(it.id)) { await modal({ title: 'Souvenirbutiken', text: `Den kostar ${it.price} mynt, och du har ${PR.wallet().coins}. Samla lite mer!` }); continue; }
        if (window.Sfx) window.Sfx.play('coin');
        await modal({ title: 'Tack för köpet!', fig: PR.avatar(PR.wear(ME.look, it), 120), text: it.id === 'f-dykmask' ? 'Nu kan du dyka på Dykplatsen! Du behöver inte ha den på dig, det räcker att du har den.' : `Du köpte ${it.name}. Byt kläder i garderoben i Byn.` });
      }
    }
  };

  // ---------- Strömmarna: vänd pilarna så att båten kommer fram ----------
  // Ett rutnät med 3 rader. Båten kommer in från vänster i mittenraden och följer pilarna. Den ska ut till höger vid ön.
  const DIRS = ['r', 'u', 'd'];
  const ARROW = { r: 'M6 12h11M13 7l5 5-5 5', u: 'M12 19V6M7 10l5-5 5 5', d: 'M12 5v13M7 14l5 5 5-5' };
  const ST = () => { const s = MO().strom = MO().strom || {}; s.n = +s.n || 0; return s; };
  const run = (grid, cols) => {
    let r = 1, c = 0; const path = [];
    for (let k = 0; k < 40; k++) {
      if (c >= cols) return { ok: r === GOAL, path, out: r };
      if (r < 0 || r > 2) return { ok: false, path, crash: true };
      path.push([r, c]);
      const d = grid[r][c];
      if (d === 'r') c++; else if (d === 'u') r--; else r++;
    }
    return { ok: false, path, loop: true };
  };
  let GOAL = 0;
  const playStrom = () => new Promise((resolve) => {
    stopSpeaking();
    const lv = PR.textLevel(), cols = lv === 'latt' ? 3 : lv === 'mellan' ? 4 : 5;
    GOAL = rnd(2) ? 0 : 2;
    let grid;
    do { grid = [0, 1, 2].map(() => Array.from({ length: cols }, () => DIRS[rnd(3)])); } while (run(grid, cols).ok);
    let running = false, left = false;
    const draw = (boat) => {
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="stBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel vv-box"><h1>Strömmarna</h1>
          <p class="lead">Tryck på rutorna för att vända pilarna. Båten börjar vid flaggan och ska fram till ön.</p>
          <div class="vv-sea" style="--cols:${cols}">
            ${[0, 1, 2].map((r) => `<span class="vv-edge left">${r === 1 ? '<i class="vv-start"></i>' : ''}</span>${grid[r].map((d, c) => `<button type="button" class="vv-cell${boat && boat.some(([br, bc]) => br === r && bc === c) ? ' trail' : ''}" data-r="${r}" data-c="${c}" aria-label="Pil"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${ARROW[d]}"/></svg></button>`).join('')}<span class="vv-edge right">${r === GOAL ? '<i class="vv-island"></i>' : ''}</span>`).join('')}
          </div>
          <button type="button" class="btn yellow big" id="stGo">Kör båten!</button>
        </section>`;
      $('#stBack', view).addEventListener('click', () => { left = true; resolve(false); renderMap(); });
      view.querySelectorAll('.vv-cell').forEach((b) => b.addEventListener('click', () => {
        if (running) return;
        const r = +b.dataset.r, c = +b.dataset.c;
        grid[r][c] = DIRS[(DIRS.indexOf(grid[r][c]) + 1) % 3]; draw();
      }));
      $('#stGo', view).addEventListener('click', async () => {
        if (running) return;
        running = true;
        const res = run(grid, cols);
        draw(res.path);
        await AV.wait(AV.reduced() ? 100 : 700);
        if (left) return;
        if (res.ok) { resolve(true); return; }
        const why = res.crash ? 'Krasch! Båten åkte in i klipporna vid kanten.' : res.loop ? 'Båten snurrar runt, runt i en virvel!' : 'Båten kom fram, men till fel ställe. Ön ligger där den gröna flaggan är.';
        await modal({ title: 'Oj!', text: `${why} Vänd pilarna och försök igen.`, buttons: [['ok', 'Okej', 'yellow']] });
        running = false;
        if (!left) draw();
      });
    };
    if (window.Aventyr) window.Aventyr.strom = { grid, cols, goal: () => GOAL }; // används av testerna
    draw();
    speak('Tryck på rutorna för att vända pilarna. Båten ska fram till ön.');
  });
  // ---------- Överfarten på stigen: vänd en pil (huvudvägen, GRANSKNING-AKT-2.md del 4) ----------
  // En liten fast bana. Det räcker att vända en pil (rutan i mitten). Den som tar den längre vägen
  // längs nedre raden når en skattkista. Sparas i beats.vag (klar) och beats.vagskatt (skatten tagen).
  const VAG_AT = 2;
  const VAG_START = () => [['r', 'r', 'r'], ['r', 'r', 'd'], ['r', 'r', 'd']];
  const VAG_KEY = [1, 1], VAG_SKATT = [2, 1];
  const playVag = () => new Promise((resolve) => {
    stopSpeaking();
    const cols = 3, grid = VAG_START();
    let miss = 0, help = false, running = false, left = false;
    GOAL = 0;
    // Hjälpen börjar alltid om från startläget, så att den blinkande rutan alltid leder i mål.
    const restart = () => { const s = VAG_START(); s.forEach((row, r) => { grid[r] = row; }); };
    const say = 'Tryck på en ruta för att vända pilen. Båten börjar vid flaggan och ska fram till ön. Det räcker att vända en pil!';
    const draw = (boat) => {
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vgBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel vv-box"><h1>Över till nästa ö</h1>
          <p class="lead">${esc(say)}</p>
          <div class="vv-sea" style="--cols:${cols}">
            ${[0, 1, 2].map((r) => `<span class="vv-edge left">${r === 1 ? '<i class="vv-start"></i>' : ''}</span>${grid[r].map((d, c) => {
              const key = help && r === VAG_KEY[0] && c === VAG_KEY[1] && d !== 'u', chest = !MO().beats.vagskatt && r === VAG_SKATT[0] && c === VAG_SKATT[1];
              return `<button type="button" class="vv-cell${boat && boat.some(([br, bc]) => br === r && bc === c) ? ' trail' : ''}${key ? ' vv-hint' : ''}" data-r="${r}" data-c="${c}" aria-label="${chest ? 'Pil vid skattkistan' : key ? 'Pil, tryck här' : 'Pil'}"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${ARROW[d]}"/></svg>${chest ? '<i class="vv-chest"></i>' : ''}</button>`;
            }).join('')}<span class="vv-edge right">${r === GOAL ? '<i class="vv-island"></i>' : ''}</span>`).join('')}
          </div>
          <div class="vv-btns"><button type="button" class="btn" id="vgHear">Hör igen</button>${miss >= 1 && !help ? '<button type="button" class="btn" id="vgHelp">Visa mig</button>' : ''}<button type="button" class="btn yellow big" id="vgGo">Kör båten!</button></div>
        </section>`;
      $('#vgBack', view).addEventListener('click', () => { left = true; resolve(null); renderMap(); });
      $('#vgHear', view).addEventListener('click', () => speak(say));
      if ($('#vgHelp', view)) $('#vgHelp', view).addEventListener('click', () => { if (running) return; help = true; restart(); draw(); speak('Vi börjar om från början. Tryck på rutan som blinkar, så pekar pilen uppåt. Sedan kör du båten.'); });
      view.querySelectorAll('.vv-cell').forEach((b) => b.addEventListener('click', () => {
        if (running) return;
        const r = +b.dataset.r, c = +b.dataset.c;
        grid[r][c] = DIRS[(DIRS.indexOf(grid[r][c]) + 1) % 3]; draw();
      }));
      $('#vgGo', view).addEventListener('click', async () => {
        if (running) return; // en tur i taget
        running = true;
        const res = run(grid, cols);
        draw(res.path);
        await AV.wait(AV.reduced() ? 100 : 700);
        if (left) return; // barnet har gått tillbaka till stigen under turen
        if (res.ok) { resolve({ skatt: res.path.some(([r, c]) => r === VAG_SKATT[0] && c === VAG_SKATT[1]) }); return; }
        miss += 1;
        const autoHelp = miss >= 2 && !help;
        if (miss >= 2) { help = true; restart(); } // efter två missar: börja om och visa rätt ruta
        const why = res.crash ? 'Krasch! Båten åkte in i klipporna vid kanten.' : res.loop ? 'Båten snurrar runt i en virvel!' : 'Båten kom fram, men till fel ställe.';
        await modal({ title: 'Oj!', text: `${why} ${help ? `${autoHelp ? 'Vi börjar om från början. ' : ''}Vänd rutan som blinkar, så pekar pilen uppåt.` : 'Vänd en pil och försök igen.'}`, buttons: [['ok', 'Okej', 'yellow']] });
        running = false;
        if (!left) draw();
      });
    };
    if (window.Aventyr) window.Aventyr.strom = { grid, cols, goal: () => GOAL }; // används av testerna
    draw();
    speak(say);
  });
  MO_BLOCK.virvel = {
    at: VAG_AT, label: 'Styr båten', hint: 'Stigen tar slut vid vattnet.',
    done: () => !!MO().beats.vag,
    run: async () => {
      const e = MO();
      const ans = await modal({ title: 'Stigen tar slut', text: 'Stigen slutar vid vattnet. Nästa ö ligger en bit bort, och strömmarna snurrar åt alla håll. En liten båt ligger vid bryggan. Kan du styra den över?', buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
      if (ans !== 'ja') return;
      const res = await playVag();
      if (!res) return;
      const skatt = res.skatt && !e.beats.vagskatt;
      e.beats.vag = true;
      if (skatt) { e.beats.vagskatt = true; state.balls += 2; }
      save();
      const coins = skatt ? AV.SD.earn(20, 'adv') : 0;
      await modal({ title: 'Framme!', text: skatt ? `Båten tog den långa vägen och hittade en skattkista! Du får ${coins} mynt och 2 stjärnbollar. Nu kan du gå vidare på ön.` : 'Båten kom fram till nästa ö! Nu kan du gå vidare. Psst: längs nedre raden fanns en skattkista. Lilla båten ligger kvar vid bryggan om du vill leta efter den.' });
      renderMap();
    }
  };

  // Lilla båten ligger kvar vid bryggan: en frivillig tur till skattkistan (syns tills kistan är tagen).
  // Även den som gick förbi ön före Överfarten fanns kan ta den.
  MO_SHOW.vagbat = () => !MO().beats.vagskatt;
  MO_SIDES.vagbat = async () => {
    const e = MO();
    const ans = await modal({ title: 'Lilla båten', text: 'Den lilla båten ligger kvar vid bryggan. Någon säger att en skattkista har flutit iland längs den nedre raden. Vill du leta?', buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    const res = await playVag();
    if (!res) return;
    e.beats.vag = true;
    if (res.skatt && !e.beats.vagskatt) {
      e.beats.vagskatt = true; state.balls += 2; save();
      const coins = AV.SD.earn(20, 'adv');
      await modal({ title: 'Skattkistan!', text: `Båten tog den långa vägen och hittade kistan! Du får ${coins} mynt och 2 stjärnbollar.` });
    } else {
      save();
      await modal({ title: 'Framme!', text: 'Båten kom fram, men kistan låg längs den nedre raden. Vill du försöka igen någon gång?' });
    }
    renderMap();
  };
  Object.assign(MO_ICONS, { vagbat: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h18l-3 5H6z"/><path d="M12 15V4l6 9h-6"/></svg>' });
  Object.assign(MO_COLOR, { vagbat: '#C8873A' });

  const visitStrom = async () => {
    const s = ST(), e = MO();
    if (s.day === today()) { await modal({ title: 'Strömmarna', text: `Du har redan styrt båten i dag. Du har klarat strömmarna ${s.n} ${s.n === 1 ? 'gång' : 'gånger'}. Kom tillbaka i morgon!` }); return; }
    const ans = await modal({ title: 'Strömmarna', text: 'Mellan öarna virvlar vattnet åt alla håll. Kan du styra båten genom strömmarna?', buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    const ok = await playStrom();
    if (!ok) return;
    s.day = today(); s.n += 1; state.balls += 2; save();
    const coins = AV.SD.earn(15, 'adv');
    await modal({ title: 'Framme!', text: `Båten kom fram till ön! Du får ${coins} mynt och 2 stjärnbollar.` });
    if (!e.beats.lugiasang) {
      e.beats.lugiasang = true; save();
      await modal({ title: 'Sången under vattnet', cls: 'mo-dark-card', html: '<div class="vv-wing"></div>',
        text: 'När båten glider in mot ön blir vattnet alldeles stilla. Under ytan syns en enorm vit skugga med stora vingar. Den sjunger en låg, sorglig sång. Sedan dyker den ner i djupet och försvinner in i Virvelgrottan.' });
    }
    renderMap();
  };

  // ---------- Dykplatsen (behöver dykmask) ----------
  const DV = () => { const d = MO().dyk = MO().dyk || {}; d.n = +d.n || 0; return d; };
  const DIVE_MONS = [[222, 30], [170, 25], [211, 20], [90, 20], [226, 10], [116, 10], [131, 3]];
  const visitDyk = async () => {
    const d = DV();
    if (!PR.owns('f-dykmask')) { await modal({ title: 'Dykplatsen', text: 'Vattnet är klart och djupt. Där nere glittrar något! Men du behöver en dykmask. Den finns i souvenirbutiken på Flygplatsen.' }); return; }
    if (d.day === today()) { await modal({ title: 'Dykplatsen', text: 'Du har redan dykt i dag. Dina öron behöver vila! Kom tillbaka i morgon.' }); return; }
    const pick = await modal({ title: 'Dykplatsen', fig: PR.avatar(PR.wear(ME.look, PR.ITEM['f-dykmask']), 120), text: 'Du tar på dig dykmasken. Var vill du dyka?',
      buttons: [['nej', 'Inte nu'], ['0', 'Vid korallerna', 'yellow'], ['1', 'Vid det gamla skeppet', 'yellow'], ['2', 'Vid de stora stenarna', 'yellow']] });
    if (pick === 'nej') return;
    d.day = today(); d.n += 1; save();
    const roll = rnd(10);
    if (roll < 4) {
      let r = rnd(DIVE_MONS.reduce((x, [, w]) => x + w, 0)), hit = DIVE_MONS[0];
      for (const m of DIVE_MONS) { r -= m[1]; if (r < 0) { hit = m; break; } }
      await modal({ title: 'Plask!', text: `Du dyker ner ${['bland korallerna', 'vid det gamla skeppet', 'mellan de stora stenarna'][+pick]}. Där simmar en ${BY_ID.get(hit[0]).name}!`, buttons: [['ok', 'Fånga den!', 'yellow']] });
      AV.renderWild({ id: hit[0], w: hit[1], lvl: 30 + rnd(4), chance: 0.8, label: 'Under vattnet' });
      return;
    }
    if (roll < 7) { state.balls += 4; save(); await modal({ title: 'En skattkista!', text: 'På botten ligger en gammal kista. I den finns 4 stjärnbollar!' }); }
    else { const coins = AV.SD.earn(30, 'adv'); await modal({ title: 'En pärla!', text: `Du hittar ett musselskal med en glänsande pärla. Du säljer den i souvenirbutiken för ${coins} mynt.` }); }
    renderMap();
  };

  // ---------- Virvelgrottan: Lugia sover här (öppnas i slutet av akt 2) ----------
  const visitLugia = async () => {
    if (AV.postGame && await AV.postGame('lugia')) return;
    await modal({ title: 'Virvelgrottan', cls: 'mo-dark-card',
      text: 'Framför grottan snurrar vattnet i en stor virvel. Ingen båt kan ta sig in. Långt där inne hörs sången igen. Lotta och Stefans karta kanske kan visa en väg in en dag …' });
  };

  // ---------- Vattenledaren Nora ----------
  MO_WIN.virvel = async () => {
    const e = MO();
    if (e.beats.nora) return;
    e.beats.nora = true; save();
    await modal({ title: 'Vattenledaren Nora', fig: PR.avatar(NORA, 120),
      text: `Snyggt, ${ME.name}! Har du hört Lugias sång? Den har blivit så sorglig sedan nätterna blev längre. Det mörka ovädret kom från norr, från Isgrottan. Där bor Topi. Han kanske vet mer.` });
  };

  // ---------- Kartan: ikoner, färger och uppdrag ----------
  Object.assign(MO_ICONS, {
    flyg: PLANE.replace('width="80" height="80"', 'width="34" height="34"'),
    strom: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/></svg>',
    dyk: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="4" y="8" width="16" height="8" rx="4"/><path d="M12 8v8M20 10V4"/></svg>',
    lugia: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="12" r="6"/><path d="M12 3a9 9 0 0 1 9 9"/></svg>'
  });
  Object.assign(MO_COLOR, { flyg: '#3D8BEA', strom: '#2EC4B6', dyk: '#1D6FA3', lugia: '#120E1F' });
  Object.assign(MO_SIDES, { flyg: visitFlyg, strom: visitStrom, dyk: visitDyk, lugia: visitLugia });
  AV.MO_CATCH.push([DIVE_MONS.map(([id]) => id), 'Virvelöarna: dykplatsen'], [[249], 'Virvelöarna: Virvelgrottan, efter slutet på akt 2']);
  MO_QUESTS.push(() => {
    const e = MO();
    if (!e.beats['arrive-virvel']) return [];
    const out = [];
    out.push([ST().day === today(), 'Strömmarna', ST().day === today() ? 'Klar för i dag!' : 'Styr båten genom strömmarna på Virvelöarna.']);
    out.push([DV().day === today(), 'Dyka', PR.owns('f-dykmask') ? (DV().day === today() ? 'Du har dykt i dag.' : 'Dyk på Dykplatsen.') : 'Köp en dykmask i souvenirbutiken på Flygplatsen.']);
    return out;
  });
})();
