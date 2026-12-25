// Äventyret: akt 2, Lyktstaden (PLAN.md Plan 23 steg 8). En blinkning till Vietnam: lyktor, flytande marknaden
// (stekt ris och drakfruktsjuice), Lotte Mart, lyktfesten med lyktmönstret, stationen med Tobias och tåget,
// tidtabellen, Tobias paket, Sam för första gången och Lyktledaren Linh.
// Sparas i Morgonlandets state.extra: lykt: { day, n, best }, tid: dag för tidtabellen, paket: { day, to, who, done },
// beats.lykt (lyktorna släcks), beats.linh.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, esc, speak, stopSpeaking, I, view, $, state, save, prog, modal, ICON, TRAINER_LOOK, LOTTA_LOOK, STEFAN_LOOK, stats,
    MORGON, AREA, unlocked, MO, MO_SIDES, MO_EXTRA, MO_ARRIVE, MO_WIN, MO_ICONS, MO_COLOR, MO_QUESTS, MO_DELIVER, rnd } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const both = (h = 100) => `<div class="mo-pair">${PR.avatar(LOTTA_LOOK, h)}${PR.avatar(STEFAN_LOOK, h)}</div>`;

  const LINH = { skin: '#E3B08B', hairStyle: 'langt', hair: '#2B2B2B', head: 'nonla', headColor: '#E9C46A', shirt: '#C0392B', pants: '#2B2B2B', back: '#E8613B', backType: 'cape' };
  // Tobias har tillfälligt utseende tills föräldern har beskrivit honom.
  const TOBIAS = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#A86B3C', head: 'keps', headColor: '#1D2342', shirt: '#3D5A8A', pants: '#1D2342', tall: true };
  const SELLER = { skin: '#E3B08B', hairStyle: 'knut', hair: '#2B2B2B', head: 'nonla', headColor: '#E9C46A', shirt: '#5FAE48', pants: '#2B2B2B', tall: true };
  Object.assign(TRAINER_LOOK, {
    'Lyktledaren Linh': LINH,
    'Lykttändaren Minh': { skin: '#E3B08B', hairStyle: 'kort', hair: '#2B2B2B', head: null, shirt: '#F2C318', pants: '#3D5A8A' },
    'Marknadsflickan Lan': { skin: '#E3B08B', hairStyle: 'tvatofsar', hair: '#2B2B2B', head: 'nonla', headColor: '#E9C46A', shirt: '#E8679E', pants: '#5A4632' }
  });

  // ---------- Ankomst ----------
  MO_ARRIVE.lykt = async () => {
    await modal({ title: 'Lyktstaden', html: both(),
      text: `Titta, ${ME.name}! Hundratals lyktor i alla färger hänger över gränderna. Det luktar stekt ris och söt frukt. Farmor Lotta säger: Här var vi för länge sedan. I kväll är det lyktfest!` });
  };
  // Lyktor som lyser på kartan
  MO_EXTRA.lykt = () => [[12, 10, '#E8483B'], [38, 6, '#F2C318'], [54, 62, '#3D8BEA'], [84, 92, '#E8483B'], [96, 40, '#F2C318'], [46, 92, '#E8679E']]
    .map(([x, y, c], k) => `<span class="ly-lantern" style="left:${x}%;top:${y}%;--c:${c};animation-delay:${k * 0.4}s" aria-hidden="true"></span>`).join('');

  // ---------- Flytande marknaden ----------
  // Drakfruktsfrö till Lillemors trädgård: ett om dagen, det första är gratis. MO().dfro = dagen man senast fick ett.
  const froOk = () => !!window.Tradgard && MO().dfro !== today();
  const froPrice = () => MO().dfro ? '10 mynt' : 'gratis';
  const buyFro = async (fig) => {
    const first = !MO().dfro;
    if (!first && !PR.spend(10)) { await modal({ title: 'Flytande marknaden', fig, text: `Fröet kostar 10 mynt, och du har ${PR.wallet().coins}. Kom tillbaka senare!` }); return; }
    window.Tradgard.addSeed('drakfrukt');
    MO().dfro = today(); save();
    if (window.Sfx) window.Sfx.play('coin');
    const met = window.Tradgard.met();
    await modal({ title: 'Ett drakfruktsfrö!', fig,
      text: `${first ? 'Försäljaren ler: Det första fröet får du gratis! ' : ''}Drakfrukt växer på en kaktus och blir rosa och söt. ${met ? 'Fröet ligger nu hos Lillemor. Så det i hennes trädgård när du är hemma i Kanto!' : 'Lillemor i Skogen i Kanto kan hjälpa dig att odla det.'}` });
  };
  const visitMarknad = async () => {
    const fig = PR.avatar(SELLER, 120);
    for (;;) {
      const w = PR.wallet();
      const ans = await modal({ title: 'Flytande marknaden', fig,
        text: `Båtarna ligger tätt på kanalen. Försäljaren ropar: Xin chào! Hej! Vad vill du ha? Du har ${w.coins} mynt.`,
        html: `<div class="mo-shop"><p><b>Stekt ris</b> · 20 mynt<br><span>Hela laget äter, blir pigga och får lite erfarenhet.</span></p><p><b>Drakfruktsjuice</b> · 15 mynt<br><span>Hela laget blir pigga.</span></p>${froOk() ? `<p><b>Drakfruktsfrö</b> · ${froPrice()}<br><span>Lillemor kan odla det i sin trädgård hemma i Kanto.</span></p>` : ''}</div>`,
        buttons: [['nej', 'Hejdå!'], ['ris', 'Stekt ris (20)', 'yellow'], ['juice', 'Drakfruktsjuice (15)', 'yellow'], ...(froOk() ? [['fro', `Drakfruktsfrö (${froPrice()})`, 'yellow']] : [])] });
      if (ans === 'fro') { await buyFro(fig); continue; }
      if (ans !== 'ris' && ans !== 'juice') return;
      const price = ans === 'ris' ? 20 : 15;
      if (!PR.spend(price)) { await modal({ title: 'Flytande marknaden', fig, text: `Det kostar ${price} mynt, och du har ${PR.wallet().coins}. Kom tillbaka senare!` }); continue; }
      AV.healAll();
      let up = [];
      if (ans === 'ris') {
        for (const m of state.team) {
          m.xp = (m.xp || 0) + 15;
          while (m.xp >= AV.xpNeed(m)) { m.xp -= AV.xpNeed(m); m.lvl += 1; up.push(AV.name(m)); m.hp = AV.maxHp(m); }
        }
      }
      save();
      if (window.Sfx) window.Sfx.play('coin');
      await modal({ title: ans === 'ris' ? 'Mmm, stekt ris!' : 'Mmm, drakfruktsjuice!',
        text: ans === 'ris' ? `Alla i laget äter och blir pigga.${up.length ? ` ${[...new Set(up)].join(' och ')} gick upp en nivå!` : ' De fick lite erfarenhet.'}` : 'Söt och rosa! Hela laget är piggt igen.' });
      await AV.evolveCheck();
      renderMap();
      return;
    }
  };

  // ---------- Lotte Mart: ett varuhus med tre våningar ----------
  const FLOORS = [
    ['Våning 1: Kläder', ['h-nonla', 's-siden-rod', 's-siden-gul']],
    ['Våning 2: Möbler', ['m-lykta', 'm-lyktslinga', 'm-rismatta']],
    ['Våning 3: Utrustning', ['u-ficklampa', 'b-ryggsack', 'u-cykel']]
  ];
  const visitLotte = async () => {
    let floor = 0;
    for (;;) {
      const [title, ids] = FLOORS[floor], w = PR.wallet();
      const list = ids.map((id) => PR.ITEM[id]).filter(Boolean);
      const ans = await modal({ title: `Lotte Mart · ${title}`,
        text: floor === 2 ? `Ficklampor, ryggsäckar och cyklar! Du har ${w.coins} mynt.` : `Välkommen till Lotte Mart! Du har ${w.coins} mynt.`,
        html: list.length ? `<div class="mo-shop">${list.map((it) => `<p><b>${esc(it.name)}</b> · ${PR.owns(it.id) ? 'Köpt' : `${it.price} mynt`}</p>`).join('')}</div>` : '',
        buttons: [['nej', 'Gå ut'], ['upp', floor < 2 ? 'Rulltrappan upp' : 'Rulltrappan ner'],
          ...list.filter((it) => !PR.owns(it.id)).map((it) => [it.id, `${esc(it.name)} (${it.price})`, 'yellow'])] });
      if (ans === 'nej') return;
      if (ans === 'upp') { floor = floor < 2 ? floor + 1 : 0; continue; }
      const it = PR.ITEM[ans];
      if (!it) return;
      if (!PR.buy(it.id)) { await modal({ title: 'Lotte Mart', text: `Den kostar ${it.price} mynt, och du har ${PR.wallet().coins}. Samla lite mer!` }); continue; }
      if (window.Sfx) window.Sfx.play('coin');
      await modal({ title: 'Tack för köpet!', fig: it.slot === 'hem' || it.slot === 'gear' ? '' : PR.avatar(PR.wear(ME.look, it), 120),
        text: it.slot === 'hem' ? `${it.name} finns nu i Mitt hus.` : it.slot === 'gear' ? (it.id === 'u-cykel' ? 'Du köpte en cykel! Prova cykelbanan i Färjestad.' : `Du köpte ${it.name}. Den lyser upp mörka ställen.`) : `Du köpte ${it.name}. Byt kläder i garderoben i Byn.` });
    }
  };

  // ---------- Lyktfesten och lyktmönstret ----------
  const LY = () => { const l = MO().lykt = MO().lykt || {}; l.n = +l.n || 0; return l; };
  const COLORS = ['#E8483B', '#F2C318', '#3D8BEA', '#5FAE48', '#E8679E', '#7B4FD6'];
  const saturday = () => new Date().getDay() === 6;
  // o = { rounds: [antal per omgång], title }. Används också av Lyktbron på stigen (aventyr-huvudvag.js).
  // Lyktorna har nummer, så att färg aldrig är enda ledtråden. "Visa igen" är gratis.
  // Efter två missar i samma omgång lyser nästa rätta lykta svagt.
  const playPattern = (o = {}) => new Promise((resolve) => {
    stopSpeaking();
    const lv = PR.textLevel(), rounds = o.rounds || (lv === 'latt' ? [3, 3, 4] : lv === 'mellan' ? [3, 4, 5] : [4, 5, 6]);
    let r = 0, seq = [], pos = 0, busy = true, misses = 0, roundMiss = 0;
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="lyBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel ly-box"><h1>${esc(o.title || 'Tänd lyktorna')}</h1>
        <p class="lead" id="lyMsg">Titta noga i vilken ordning lyktorna lyser!</p>
        <div class="ly-grid">${COLORS.map((c, i) => `<button type="button" class="ly-btn" data-i="${i}" style="--c:${c}" aria-label="Lykta ${i + 1}"><span><b class="ly-num">${i + 1}</b></span></button>`).join('')}</div>
        <p class="hint" id="lyRound"></p>
        <button type="button" class="btn" id="lyAgain">Visa igen</button>
      </section>`;
    // Om barnet lämnar skärmen mitt i spelet slutar allt tyst
    const alive = () => document.body.contains(btns[0]);
    const msg = (t) => { const el = $('#lyMsg', view); if (!el || !alive()) return; el.textContent = t; speak(t); };
    const btns = [...view.querySelectorAll('.ly-btn')];
    const flash = async (i, ms = 520) => { if (!alive()) return; btns[i].classList.add('on'); if (window.Sfx) window.Sfx.play('coin'); await AV.wait(AV.reduced() ? 250 : ms); btns[i].classList.remove('on'); await AV.wait(160); };
    const show = async () => {
      busy = true; pos = 0;
      btns.forEach((b) => b.classList.remove('ly-hint'));
      if (!alive()) return;
      $('#lyRound', view).textContent = `Omgång ${r + 1} av ${rounds.length}`;
      msg('Titta noga!');
      await AV.wait(700);
      for (const i of seq) await flash(i);
      busy = false; hintNext(); msg('Nu du! Tryck på lyktorna i samma ordning.');
    };
    const hintNext = () => { btns.forEach((b) => b.classList.remove('ly-hint')); if (roundMiss >= 2 && alive() && seq[pos] !== undefined) btns[seq[pos]].classList.add('ly-hint'); };
    $('#lyAgain', view).addEventListener('click', () => { if (!busy) show(); }); // börjar om följden från första lyktan
    const start = () => { roundMiss = 0; seq = Array.from({ length: rounds[r] }, () => rnd(COLORS.length)); if (window.Aventyr) window.Aventyr.lyseq = seq; show(); }; // lyseq används av testerna
    $('#lyBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
    btns.forEach((b) => b.addEventListener('click', async () => {
      if (busy) return;
      const i = +b.dataset.i;
      busy = true; await flash(i, 260);
      if (i !== seq[pos]) {
        misses++; roundMiss++;
        msg(roundMiss >= 2 ? 'Nästan! Vi tittar igen, och sedan lyser nästa lykta lite grann.' : 'Hoppsan! Titta en gång till.');
        await AV.wait(900); await show(); return; // show låser upp och visar ledtråden igen
      }
      busy = false;
      pos++; hintNext();
      if (pos === seq.length) {
        busy = true; r++;
        if (r === rounds.length) { resolve(true); return; }
        msg('Rätt! Nu blir det en lykta till.'); await AV.wait(900); start();
      }
    }));
    start();
  });
  const SAM_TEXT = 'Ur skuggan kommer en pojke i luvtröja. Han heter Sam. "Ni borde inte lägga er i det här", säger han tyst. "Den med de gula ögonen gillar inte ljus." Sedan springer han iväg mot Klocktornet.';
  AV.playPattern = playPattern;
  const visitLyktor = async () => {
    const e = MO(), l = LY();
    if (!e.beats.lykt) {
      const ans = await modal({ title: 'Lyktfesten', html: both(),
        text: 'Det har blivit kväll. Alla i Lyktstaden har tänt sina lyktor och det spelas musik. Vill du gå på lyktfesten?', buttons: [['nej', 'Sen'], ['ja', 'Ja!', 'yellow']] });
      if (ans !== 'ja') return;
      const o = document.createElement('div');
      o.className = 'mo-night ly-night';
      o.innerHTML = `<span class="ly-row">${COLORS.map((c, i) => `<i style="--c:${c};transition-delay:${i * 0.35}s"></i>`).join('')}</span><span class="mo-shadow"><i></i><i></i></span>`;
      view.appendChild(o);
      await AV.wait(AV.reduced() ? 100 : 700);
      o.classList.add('dark');
      await modal({ title: 'Lyktorna slocknar!', cls: 'mo-dark-card',
        text: 'Plötsligt slocknar lyktorna, en efter en. Musiken tystnar. Det blir alldeles mörkt. Bakom en vägg lyser två gula ögon …', buttons: [['ok', 'Hjälp!', 'yellow']] });
      await modal({ title: 'En röst i mörkret', cls: 'mo-dark-card', fig: PR.avatar(AV.SAM_LOOK, 110), text: SAM_TEXT, buttons: [['ok', 'Vänta, Sam!', 'yellow']] });
      o.remove();
      await modal({ title: 'Farmor Lotta', fig: PR.avatar(LOTTA_LOOK, 120), text: `Var inte rädd, ${ME.name}. Vi tänder lyktorna igen tillsammans! Titta i vilken ordning de lyser, och gör likadant.`, buttons: [['ok', 'Jag kan!', 'yellow']] });
      const ok = await playPattern();
      if (!ok) return;
      e.beats.lykt = true; l.day = today(); l.n += 1; state.balls += 5; save();
      const coins = AV.SD.earn(40, 'adv');
      if (window.Sfx) window.Sfx.play('catch');
      await modal({ title: 'Alla lyktor lyser!', big: true, html: both(),
        text: `Hurra! Hela Lyktstaden lyser igen och musiken börjar spela. Alla jublar! Du får ${coins} mynt och 5 stjärnbollar. Farfar Stefan säger: Sam vet något. Vi måste prata med honom.`, buttons: [['ok', 'Hurra!', 'yellow']] });
      renderMap(); return;
    }
    if (e.beats.slut && !e.beats.familj && AV.familyVisit) await AV.familyVisit();
    if (l.day === today()) { await modal({ title: 'Lyktfesten', text: `Lyktorna lyser fint i kväll. Du har tänt dem ${l.n} ${l.n === 1 ? 'gång' : 'gånger'}. Kom tillbaka i morgon!${saturday() ? '' : ' På lördagar är det stor lyktfest med dubbla mynt.'}` }); return; }
    const ans = await modal({ title: saturday() ? 'Stora lyktfesten!' : 'Lyktfesten',
      text: saturday() ? 'I dag är det lördag och stor lyktfest! Hjälp till att tända lyktorna, så får du dubbla mynt.' : 'Lykttändarna behöver hjälp att tända lyktorna i rätt ordning. Vill du hjälpa till?', buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    const ok = await playPattern();
    if (!ok) return;
    l.day = today(); l.n += 1; save();
    const coins = AV.SD.earn(saturday() ? 30 : 15, 'adv');
    await modal({ title: 'Alla lyktor lyser!', text: `Fint gjort! Du får ${coins} mynt.` });
    renderMap();
  };

  // ---------- Stationen: Tobias, tåget, tidtabellen och paketen ----------
  const ride = async (a) => {
    await AV.moTravel('Tåget tuffar iväg …', TRAIN, true);
    state.area = a.id; prog(); save(); renderMap();
  };
  const TRAIN = '<svg aria-hidden="true" width="80" height="80" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="13" rx="3" fill="#fff"/><rect x="6.5" y="6.5" width="11" height="4" rx="1" fill="#3D8BEA"/><circle cx="8.5" cy="14" r="1.3" fill="#3D8BEA"/><circle cx="15.5" cy="14" r="1.3" fill="#3D8BEA"/><path d="M7 20l2-3M17 20l-2-3" stroke="#fff" stroke-width="1.8"/></svg>';
  const timeQ = () => {
    const s = PR.step('math'), pad = (n) => String(n).padStart(2, '0');
    let q, r;
    if (s <= 1) { const now = 1 + rnd(6), add = 1 + rnd(4); q = `Tåget går klockan ${now + add}. Nu är klockan ${now}. Hur många timmar är det kvar?`; r = add; }
    else if (s <= 3) { const h = 8 + rnd(8), m = [0, 10, 20][rnd(3)], add = [10, 20, 30, 40][rnd(4)], t = m + add; q = `Tåget går ${h + Math.floor(t / 60)}.${pad(t % 60)}. Klockan är ${h}.${pad(m)}. Hur många minuter är det kvar?`; r = add; }
    else { const h = 8 + rnd(8), m = [30, 40, 45, 50][rnd(4)], add = [15, 20, 25, 30, 35][rnd(5)], t = m + add; q = `Tåget går ${t >= 60 ? h + 1 : h}.${pad(t % 60)}. Klockan är ${h}.${pad(m)}. Hur många minuter är det kvar?`; r = add; }
    const set = new Set([r]); while (set.size < 3) set.add(Math.max(1, r + (rnd(2) ? 1 : -1) * (s <= 1 ? 1 + rnd(2) : 5 * (1 + rnd(2)))));
    return { q, r, choices: AV.shuffle([...set]) };
  };
  const tidtabell = async (fig) => {
    for (let n = 0; n < 3; n++) {
      const Q = timeQ();
      for (let first = true; ; first = false) {
        const a = await modal({ title: `Tidtabellen (${n + 1} av 3)`, fig, text: Q.q, buttons: Q.choices.map((v) => [String(v), String(v), 'yellow']) });
        const ok = +a === Q.r;
        if (first) PR.skillResult('math', ok);
        if (ok) break;
        await modal({ title: 'Tobias', fig, text: 'Nästan! Titta på klockan en gång till.', buttons: [['ok', 'Okej', 'yellow']] });
      }
    }
    MO().tid = today(); state.balls += 2; save();
    const coins = AV.SD.earn(15, 'adv');
    await modal({ title: 'Tack för hjälpen!', fig, text: `Nu vet alla när tåget går. Tobias ger dig ${coins} mynt och 2 stjärnbollar.` });
  };
  // Paket att lämna på en plats i ett annat område
  // [plats-id, vem, var]
  const STOPS = [['farje-willys', 'Willys', 'i Färjestad'], ['farje-skola', 'fröken Anna', 'i Skolan i Färjestad'], ['farje-fyren', 'Fyrvaktaren Gösta', 'vid fyren i Färjestad'],
    ['bar-fritids', 'Adde och Per-Arne', 'på fritids i Bärskogen'], ['bar-loppis', 'Loppis', 'i Bärskogen'], ['ruin-unown', 'Arkeologen Elsa', 'vid Unown-väggen i Ruinerna']];
  const been = (a) => !!(a && unlocked(a) && MO().beats['arrive-' + a.id]);
  const paket = () => {
    const p = MO().paket || {};
    if (p.who === 'Abbe och Per-Arne') p.who = 'Adde och Per-Arne'; // felstavat i sparade paket före v114
    return p;
  };
  const newPaket = () => {
    const open = STOPS.filter(([sid]) => been(AREA[sid.split('-')[0]]));
    const [to, who, where] = open[rnd(open.length)];
    MO().paket = { day: today(), to, who, where, done: false }; save();
    return MO().paket;
  };
  MO_DELIVER.push(async (sd) => {
    const p = paket();
    if (p.day !== today() || p.done || p.to !== sd.id) return false;
    p.done = true; state.balls += 2; save();
    const coins = AV.SD.earn(20, 'adv');
    await modal({ title: 'Ett paket!', html: '<div class="ly-box-pkg"></div>', text: `Du lämnar Tobias paket till ${p.who}. "Tack, vad snällt!" Du får ${coins} mynt och 2 stjärnbollar.` });
    return false;
  });
  const visitTag = async () => {
    const fig = PR.avatar(TOBIAS, 120), first = !MO().beats.tobias;
    if (first) {
      MO().beats.tobias = true; save();
      await modal({ title: 'Tobias', fig, big: true,
        text: `Hej ${ME.name}! Jag heter Tobias och kör Morgontåget. Mina barn Judith och Siw åker ofta med och vinkar från fönstret. Tåget går mellan alla ställen du har varit på. Säg bara till om du vill åka! Och om du behöver hjälp med något, så hjälper jag gärna till.` });
    }
    for (;;) {
      const p = paket();
      const ans = await modal({ title: 'Stationen', fig, text: 'Tobias står vid tåget och ler. Vad vill du göra?',
        buttons: [['nej', 'Hejdå'], ['res', 'Åk tåg', 'yellow'], ...(MO().tid === today() ? [] : [['tid', 'Hjälp med tidtabellen', 'yellow']]),
          ...(p.day === today() ? [] : [['pkt', 'Ta ett paket', 'yellow']])] });
      if (ans === 'res') {
        const dests = MORGON.filter((a) => a.id !== state.area && been(a) && !a.island); // öarna når man bara med flyg
        if (!dests.length) { await modal({ title: 'Tobias', fig, text: 'Tåget går till ställen du redan har varit på. Du har inte varit någon annanstans än!' }); continue; }
        const d = await modal({ title: 'Vart vill du åka?', fig, buttons: [['nej', 'Stanna här'], ...dests.map((a) => [a.id, a.name, 'yellow'])] });
        const a = AREA[d];
        if (a) return ride(a);
        continue;
      }
      if (ans === 'tid') { await tidtabell(fig); continue; }
      if (ans === 'pkt') {
        const q = newPaket();
        await modal({ title: 'Tobias', fig, html: '<div class="ly-box-pkg"></div>', text: `Kan du lämna det här paketet till ${q.who} ${q.where}? Ta tåget dit, eller gå. Du får en present när det är framme!`, buttons: [['ok', 'Ja, jag fixar det!', 'yellow']] });
        continue;
      }
      return;
    }
  };

  // ---------- Lyktledaren Linh ----------
  MO_WIN.lykt = async () => {
    const e = MO();
    if (e.beats.linh) return;
    e.beats.linh = true; save();
    await modal({ title: 'Lyktledaren Linh', fig: PR.avatar(LINH, 120),
      text: `Du tände mina lyktor, ${ME.name}. Tack! Sam brukar komma hit och köpa stekt ris. I går sprang han mot Klocktornet tillsammans med en sömnig typ i nattmössa. Klocktornet … där har ju Morgonklockan tystnat.` });
  };

  // ---------- Kartan: ikoner, färger och uppdrag ----------
  Object.assign(MO_ICONS, {
    tag: TRAIN.replace('width="80" height="80"', 'width="34" height="34"'),
    marknad: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 14h18l-3 5H6z" fill="#fff"/><path d="M8 14V9M12 14V7M16 14v-4"/><circle cx="8" cy="7" r="1.6" fill="#fff"/><circle cx="16" cy="8" r="1.6" fill="#fff"/></svg>',
    lotte: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M4 9h16M4 15h16M10 21v-4h4v4"/></svg>',
    lyktor: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><path d="M12 2v3" stroke="#fff" stroke-width="2"/><ellipse cx="12" cy="12" rx="6.5" ry="7" fill="#fff"/><path d="M8 20h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>'
  });
  Object.assign(MO_COLOR, { tag: '#3D5A8A', marknad: '#2EC4B6', lotte: '#E8483B', lyktor: '#E8613B' });
  Object.assign(MO_SIDES, { tag: visitTag, marknad: visitMarknad, lotte: visitLotte, lyktor: visitLyktor });
  MO_QUESTS.push(() => {
    const e = MO();
    if (!e.beats['arrive-lykt']) return [];
    const p = paket(), out = [];
    out.push([!!e.beats.lykt && LY().day === today(), 'Lyktfesten', e.beats.lykt ? (LY().day === today() ? 'Lyktorna lyser i kväll!' : 'Hjälp till att tända lyktorna i Lyktstaden.') : 'Gå på lyktfesten i Lyktstaden.']);
    out.push([e.tid === today(), 'Tidtabellen', e.tid === today() ? 'Klar för i dag!' : 'Hjälp Tobias med tidtabellen på stationen.']);
    out.push([p.day === today() && p.done, 'Tobias paket', p.day === today() ? (p.done ? 'Paketet är framme!' : `Lämna paketet till ${p.who} ${p.where || ''}.`) : 'Hämta ett paket hos Tobias på stationen.']);
    return out;
  });
})();
