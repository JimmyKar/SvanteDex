// Äventyret: akt 2, Isgrottan (PLAN.md Plan 23 steg 11). Topis frusna bastu (tinas med en eld-Pokémon), Topis galna utmaning
// och dopp i isvaken, bastuboden (skridskor), Isglidet (glid på isen till målet), Isvaken (fiske), Sams vändning
// (han lämnar tillbaka den stulna kartbiten efter striden) och Isledaren Tove.
// Sparas i Morgonlandets state.extra: bastu: { thawed, day, n }, glid: { day, n }, beats.sam, beats.tove.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, esc, speak, stopSpeaking, I, view, $, state, save, modal, ICON, TRAINER_LOOK, LOTTA_LOOK, STEFAN_LOOK, stats,
    MO, MO_SIDES, MO_ARRIVE, MO_WIN, MO_TRAINER, MO_ICONS, MO_COLOR, MO_QUESTS, helperWith, rnd } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const both = (h = 100) => `<div class="mo-pair">${PR.avatar(LOTTA_LOOK, h)}${PR.avatar(STEFAN_LOOK, h)}</div>`;

  const TOVE = { skin: '#F6D2B8', hairStyle: 'rakt', hair: '#F3D27C', head: 'mossa', headColor: '#7ACFCB', shirt: '#BFE3F5', pants: '#3D5A8A', neck: '#FFFFFF' };
  // Topi har tillfälligt utseende tills föräldern har beskrivit honom.
  const TOPI = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#E0A43A', head: null, shirt: '#E8483B', pants: '#3D5A8A', neck: '#FFFFFF', tall: true };
  Object.assign(TRAINER_LOOK, {
    'Isledaren Tove': TOVE,
    'Skidåkaren Frida': { skin: '#E3B08B', hairStyle: 'tvatofsar', hair: '#C8553D', head: 'mossa', headColor: '#E8483B', shirt: '#3D8BEA', pants: '#1D2342' }
  });

  // ---------- Ankomst ----------
  MO_ARRIVE.is = async () => {
    await modal({ title: 'Isgrottan', html: both(),
      text: 'Brr! Här är allt täckt av blank is. Det glittrar i taket. Farfar Stefan pekar: Där borta ryker det från en liten stuga. Eller … nej, den ryker inte alls. Den är helt frusen!' });
  };

  // ---------- Topis bastu ----------
  const BA = () => { const b = MO().bastu = MO().bastu || {}; b.n = +b.n || 0; return b; };
  const fireMon = () => [...state.team, ...state.box].find((m) => BY_ID.get(m.id).types.includes('fire')) || helperWith(['fire']);
  const SHOP = ['ft-skridskor', 'h-vitmossa', 'n-bastuhandduk'];
  const visitBastu = async () => {
    const b = BA(), fig = PR.avatar(TOPI, 120);
    if (!b.thawed) {
      await modal({ title: 'Topi', fig, big: true,
        text: `Hei hei! Jag heter Topi! Välkommen till min bastu! Eller … det var en bastu. Det mörka ovädret kom på natten och nu är hela bastun en isklump! Har du en Pokémon som kan göra eld, ${ME.name}?` });
      const f = fireMon();
      if (!f) { await modal({ title: 'Topi', fig, text: 'Ingen eld-Pokémon? Då får vi vänta. Cyndaquil, Magby eller kanske en gammal kompis från Kanto, som Charizard, skulle klara det på en sekund!' }); return; }
      const nm = BY_ID.get(f.id).name;
      const ans = await modal({ title: 'Topi', fig, text: `Du har ${nm}! Kan ${nm} smälta isen?`, buttons: [['nej', 'Inte nu'], ['ja', `Kör, ${nm}!`, 'yellow']] });
      if (ans !== 'ja') return;
      b.thawed = today(); state.balls += 3; save();
      if (window.Sfx) window.Sfx.play('catch');
      await modal({ title: 'Isen smälter!', pic: f.id, big: true, text: `Fsss! ${nm} blåser varm eld på bastun. Isen smälter och droppar. Snart ryker det ur skorstenen igen! Topi dansar: Kiitos! Tack! Här får du 3 stjärnbollar.` });
    }
    for (;;) {
      const done = b.day === today();
      const ans = await modal({ title: 'Topis bastu', fig, text: done ? 'Topi sitter i bastun och sjunger. Du har redan gjort dagens utmaning. Vill du titta i bastuboden?' : `Topi hoppar upp och ner: ${ME.name}! Vill du göra dagens galna utmaning?`,
        buttons: [['nej', 'Hejdå'], ['bod', 'Bastuboden', 'yellow'], ...(done ? [] : [['ja', 'Galen utmaning!', 'yellow']])] });
      if (ans === 'ja') { await crazy(fig); continue; }
      if (ans === 'bod') { await shop(); continue; }
      renderMap(); return;
    }
  };
  // Topis galna utmaning: spring varv runt bastun (tryck snabbt), sedan ett dopp i isvaken
  const crazy = (fig) => new Promise((resolve) => {
    const goal = PR.textLevel() === 'latt' ? 12 : 16, secs = 10, b = BA();
    let n = 0, left = secs, t = null, started = false;
    const back = () => { clearInterval(t); renderMap(); resolve(); };
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="isBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel is-box"><h1>Topis galna utmaning</h1>
        <p class="lead" id="isMsg">Spring ${goal} varv runt bastun på ${secs} sekunder! Tryck på knappen så snabbt du kan.</p>
        <div class="is-run"><span class="is-sauna"></span><span class="is-runner" id="isRunner">${PR.avatar(ME.look, 70)}</span></div>
        <p class="is-count"><b id="isN">0</b> av ${goal} varv · <span id="isT">${secs}</span> sekunder</p>
        <button type="button" class="btn yellow big is-tap" id="isTap">Spring!</button>
      </section>`;
    speak(`Spring ${goal} varv runt bastun! Tryck så snabbt du kan.`);
    $('#isBack', view).addEventListener('click', back);
    const finish = async (ok) => {
      clearInterval(t);
      const btn = $('#isTap', view); if (btn) btn.disabled = true;
      if (ok) {
        b.day = today(); b.n += 1; save();
        const coins = AV.SD.earn(20, 'adv');
        await modal({ title: 'Plums!', fig, big: true, text: `Du klarade det! Sedan hoppar du och Topi rakt ner i isvaken. BRRRR! Och sedan snabbt in i den varma bastun igen. Topi skrattar: Du är galnare än jag! Du får ${coins} mynt.` });
      } else {
        await modal({ title: 'Nästan!', fig, text: `Du sprang ${n} varv. Topi flåsar: Puh! Försök igen!`, buttons: [['ok', 'Okej', 'yellow']] });
      }
      resolve();
    };
    $('#isTap', view).addEventListener('click', () => {
      if (!started) {
        started = true;
        t = setInterval(() => { left--; const el = $('#isT', view); if (el) el.textContent = left; if (left <= 0) finish(false); }, 1000);
      }
      n++;
      const el = $('#isN', view); if (el) el.textContent = n;
      const r = $('#isRunner', view), a = n * 0.42; if (r) { r.style.left = `${130 + 92 * Math.cos(a) - 24}px`; r.style.top = `${112 + 78 * Math.sin(a) - 40}px`; }
      if (n >= goal) finish(true);
    });
  });
  const shop = async () => {
    for (;;) {
      const list = SHOP.map((id) => PR.ITEM[id]).filter(Boolean), w = PR.wallet();
      const b = await modal({ title: 'Bastuboden', text: `Mössor, handdukar och skridskor! Du har ${w.coins} mynt.`,
        html: `<div class="mo-shop">${list.map((it) => `<p><b>${esc(it.name)}</b> · ${PR.owns(it.id) ? 'Köpt' : `${it.price} mynt`}${it.id === 'ft-skridskor' ? '<br><span>Med dem kan du åka på Isglidet.</span>' : ''}</p>`).join('')}</div>`,
        buttons: [['nej', 'Tillbaka'], ...list.filter((it) => !PR.owns(it.id)).map((it) => [it.id, `${esc(it.name)} (${it.price})`, 'yellow'])] });
      const it = PR.ITEM[b];
      if (!it) return;
      if (!PR.buy(it.id)) { await modal({ title: 'Bastuboden', text: `Den kostar ${it.price} mynt, och du har ${PR.wallet().coins}. Samla lite mer!` }); continue; }
      if (window.Sfx) window.Sfx.play('coin');
      await modal({ title: 'Tack för köpet!', fig: PR.avatar(PR.wear(ME.look, it), 120), text: it.id === 'ft-skridskor' ? 'Nu kan du åka på Isglidet!' : `Du köpte ${it.name}. Byt kläder i garderoben i Byn.` });
    }
  };

  // ---------- Isglidet: glid på isen tills du stöter i en sten ----------
  const GL = () => { const g = MO().glid = MO().glid || {}; g.n = +g.n || 0; return g; };
  const STEP = { u: [-1, 0], d: [1, 0], l: [0, -1], r: [0, 1] };
  const slide = (rocks, N, [r, c], dir) => {
    const [dr, dc] = STEP[dir];
    while (true) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= N || nc < 0 || nc >= N || rocks.has(nr * N + nc)) return [r, c];
      r = nr; c = nc;
    }
  };
  const solve = (rocks, N, start, goal) => {
    const key = ([r, c]) => r * N + c, seen = new Map([[key(start), 0]]), q = [start];
    while (q.length) {
      const p = q.shift(), d = seen.get(key(p));
      if (p[0] === goal[0] && p[1] === goal[1]) return d;
      for (const dir of 'udlr') { const np = slide(rocks, N, p, dir); if (!seen.has(key(np))) { seen.set(key(np), d + 1); q.push(np); } }
    }
    return -1;
  };
  const makeLevel = () => {
    const lv = PR.textLevel(), N = lv === 'latt' ? 5 : lv === 'mellan' ? 6 : 7, [lo, hi] = lv === 'latt' ? [2, 4] : lv === 'mellan' ? [3, 6] : [4, 8];
    for (let k = 0; k < 500; k++) {
      const rocks = new Set(), start = [N - 1, 0], goal = [rnd(2), 1 + rnd(N - 1)];
      for (let i = 0; i < N * N; i++) if (Math.random() < 0.2) rocks.add(i);
      rocks.delete(start[0] * N + start[1]); rocks.delete(goal[0] * N + goal[1]);
      const m = solve(rocks, N, start, goal);
      if (m >= lo && m <= hi) return { N, rocks, start, goal, min: m };
    }
    return { N: 5, rocks: new Set([7, 13]), start: [4, 0], goal: [0, 4], min: 2 };
  };
  // L = en fast bana { N, rocks, start, goal, min } (annars en slumpad), o = { title, skates: bild med skridskor }.
  // "Visa mig" visar nästa drag (bästa vägen räknas ut). Används också av Isbron på stigen (aventyr-huvudvag.js).
  const nextMove = (L, from) => {
    const key = ([r, c]) => r * L.N + c, prev = new Map([[key(from), null]]), q = [from];
    while (q.length) {
      const p = q.shift();
      if (p[0] === L.goal[0] && p[1] === L.goal[1]) { let k = key(p), d = null; while (prev.get(k)) { d = prev.get(k).d; k = prev.get(k).k; } return d; }
      for (const dir of 'udlr') { const np = slide(L.rocks, L.N, p, dir); if (!prev.has(key(np))) { prev.set(key(np), { k: key(p), d: dir }); q.push(np); } }
    }
    return null;
  };
  const playGlid = (fixed, o = {}) => new Promise((resolve) => {
    stopSpeaking();
    const L = fixed || makeLevel();
    let me = [...L.start], moves = 0, busy = false, hint = null;
    if (window.Aventyr) window.Aventyr.glid = { ...L, me: () => me, slide: (p, d) => slide(L.rocks, L.N, p, d) }; // används av testerna
    const ARR = { u: 'M12 19V6M7 10l5-5 5 5', d: 'M12 5v13M7 14l5 5 5-5', l: 'M19 12H6M10 7l-5 5 5 5', r: 'M5 12h13M14 7l5 5-5 5' };
    const draw = () => {
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="glBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel is-box"><h1>${esc(o.title || 'Isglidet')}</h1>
          <p class="lead">På isen glider du tills du stöter i en sten. Kan du stanna på flaggan?</p>
          <div class="is-ice" style="--n:${L.N}">${Array.from({ length: L.N * L.N }, (_, i) => {
            const r = Math.floor(i / L.N), c = i % L.N;
            const cls = L.rocks.has(i) ? 'rock' : r === L.goal[0] && c === L.goal[1] ? 'goal' : '';
            return `<span class="is-cell ${cls}">${r === me[0] && c === me[1] ? `<span class="is-me">${PR.avatar(PR.wear(ME.look, PR.ITEM['ft-skridskor']), 44)}</span>` : ''}</span>`;
          }).join('')}</div>
          <div class="is-pad">${['u', 'l', 'r', 'd'].map((d) => `<button type="button" class="btn is-dir is-${d}${hint === d ? ' is-hint' : ''}" data-d="${d}" aria-label="${{ u: 'Upp', d: 'Ner', l: 'Vänster', r: 'Höger' }[d]}"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${ARR[d]}"/></svg></button>`).join('')}</div>
          <p class="hint">Drag: ${moves} · Det går att klara på ${L.min}. <button type="button" class="btn" id="glReset">Börja om</button> <button type="button" class="btn" id="glHelp">Visa mig</button></p>
        </section>`;
      $('#glBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#glReset', view).addEventListener('click', () => { if (busy) return; me = [...L.start]; moves = 0; hint = null; draw(); });
      $('#glHelp', view).addEventListener('click', () => { if (busy) return; hint = nextMove(L, me); if (!hint) { me = [...L.start]; hint = nextMove(L, me); } draw(); speak(`Prova ${{ u: 'upp', d: 'ner', l: 'vänster', r: 'höger' }[hint]}!`); });
      view.querySelectorAll('.is-dir').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const np = slide(L.rocks, L.N, me, b.dataset.d);
        if (np[0] === me[0] && np[1] === me[1]) { AV.toast('Där tar det stopp direkt!'); return; }
        me = np; moves++; hint = null; draw();
        if (me[0] === L.goal[0] && me[1] === L.goal[1]) { busy = true; await AV.wait(400); resolve(moves); }
      }));
    };
    draw();
    speak('Du glider tills du stöter i en sten. Kan du stanna på flaggan?');
  });
  AV.playGlid = playGlid;
  const visitGlid = async () => {
    const g = GL();
    if (!PR.owns('ft-skridskor')) { await modal({ title: 'Isglidet', text: 'En stor, blank isyta med stenar här och där. Utan skridskor ramlar man direkt! Skridskor finns i Topis bastubod.' }); return; }
    if (g.day === today()) { await modal({ title: 'Isglidet', text: `Du har redan åkt i dag. Du har klarat isglidet ${g.n} ${g.n === 1 ? 'gång' : 'gånger'}. Kom tillbaka i morgon!` }); return; }
    const ans = await modal({ title: 'Isglidet', text: 'Du knyter på dig skridskorna. På isen glider man tills man stöter i något. Vill du försöka nå flaggan?', buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    const moves = await playGlid();
    if (!moves) return;
    g.day = today(); g.n += 1; state.balls += 2; save();
    const coins = AV.SD.earn(15, 'adv');
    await modal({ title: 'Mål!', text: `Du stannade precis på flaggan efter ${moves} drag! Du får ${coins} mynt och 2 stjärnbollar.` });
    renderMap();
  };

  // ---------- Sams vändning ----------
  MO_TRAINER.Sam = async () => {
    const e = MO();
    if (e.beats.sam) return;
    e.beats.sam = true;
    const had = e.karta.stolen;
    e.karta.stolen = null; save();
    const fig = PR.avatar(AV.SAM_LOOK, 120);
    await modal({ title: 'Sam', fig, big: true,
      text: `Sam sätter sig på isen och tittar ner. "Förlåt", säger han tyst. "Nattskuggan lovade mig en ovanlig Pokémon om jag hjälpte honom. Det var så jag fick Murkrow. Men han är elak. Han vill att alla ska vara rädda i mörkret."` });
    await modal({ title: 'Sam', fig, html: had ? '<div class="ly-box-pkg"></div>' : '',
      text: `"Här är kartbiten han tog. Jag tog den tillbaka när han sov. Och jag vet var han gömmer sig: i Nattborgen, långt bort där det alltid är natt. Kan vi vara vänner nu, ${ME.name}?"`,
      buttons: [['ok', 'Ja, vi är vänner!', 'yellow']] });
    if (had) await modal({ title: 'Kartbiten är tillbaka!', text: 'Lotta och Stefans karta är hel igen, så långt du har kommit. Bra jobbat!' });
  };

  // ---------- Isledaren Tove ----------
  MO_WIN.is = async () => {
    const e = MO();
    if (e.beats.tove) return;
    e.beats.tove = true; save();
    await modal({ title: 'Isledaren Tove', fig: PR.avatar(TOVE, 120),
      text: `Bra kämpat, ${ME.name}! Men titta upp. Himlen blir mörkare och mörkare, fast det är mitt på dagen. Nattskuggan har börjat. Snart blir det natt i hela landet. Skynda dig till Stålberget!` });
  };

  // ---------- Kartan: ikoner, färger och uppdrag ----------
  Object.assign(MO_ICONS, {
    bastu: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M4 11l8-6 8 6v9H4z"/><path d="M9 9c0-2 2-2 2-4M13 9c0-2 2-2 2-4" stroke-linecap="round"/></svg>',
    isglid: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M5 16h11l3-3M5 19h15"/><path d="M8 16V9h5l2 4"/></svg>'
  });
  Object.assign(MO_COLOR, { bastu: '#C0392B', isglid: '#5BB8E8' });
  Object.assign(MO_SIDES, { bastu: visitBastu, isglid: visitGlid });
  MO_QUESTS.push(() => {
    const e = MO();
    if (!e.beats['arrive-is']) return [];
    const b = BA(), g = GL(), out = [];
    out.push([!!b.thawed, 'Topis bastu', b.thawed ? 'Bastun är varm igen!' : 'Bastun är frusen. Den behöver en eld-Pokémon.']);
    if (b.thawed) out.push([b.day === today(), 'Galen utmaning', b.day === today() ? 'Klar för i dag!' : 'Gör Topis galna utmaning.']);
    out.push([g.day === today(), 'Isglidet', PR.owns('ft-skridskor') ? (g.day === today() ? 'Klar för i dag!' : 'Åk till flaggan på Isglidet.') : 'Köp skridskor i Topis bastubod.']);
    if (e.karta.stolen) out.push([false, 'Den stulna kartbiten', 'Nattskuggan har en av kartbitarna. Kanske vet Sam något?']);
    return out;
  });
})();
