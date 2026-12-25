// Äventyret: akt 3, Pölbyn (PLAN.md Plan 24 steg 3). Det regnar bara på torget. Rolles regnbod, Pölhoppet (ord eller tal),
// Sicksackjakten på stigen (Zigzagoon med den första brevbiten på ryggen), fallet "Lappen från ingenstans",
// Paraplytanten Ulla, Sam som rival, Torgledaren Tora och de två gängen som bråkar på torget.
// Sparas i Väderlandets state.extra: hopp: { day, n, best }, bitar: ['b1'], beats.zigzag, beats.samPol, beats.tora.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, img, esc, speak, stopSpeaking, I, view, $, state, save, modal, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    MO_ARRIVE, MO_BLOCK, MO_TRAINER, MO_SIDES, MO_ICONS, MO_COLOR, MO_EXTRA, VA, VA_CASES, VA_MISS, VA_STORY, VA_QUESTS, VA_KECLEON, bitHtml, plufs, MALTE_LOOK, SOL_LOOK, REGN_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();

  const ULLA = { skin: '#F6D2B8', hairStyle: 'knut', hair: '#D5D8E0', head: 'solhatt', headColor: '#7B4FD6', shirt: '#E8679E', pants: '#5A6180' };
  const TORA = { skin: '#E3B08B', hairStyle: 'tofs', hair: '#6B4423', head: 'mossa', headColor: '#4C9A6A', shirt: '#4C9A6A', pants: '#3D5A8A', tall: true };
  const ROLLE = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#2B2B2B', mustache: '#2B2B2B', head: 'solhatt', headColor: '#FFC93C', shirt: '#FFC93C', pants: '#3D5A8A', tall: true };
  Object.assign(TRAINER_LOOK, { 'Paraplytanten Ulla': ULLA, 'Torgledaren Tora': TORA });
  AV.LEADER_TIPS.pol = 'Mina Pokémon är nästan alla av typen Normal. Kamp är bra mot dem, men sådana finns inte här än. Träna hela laget jämnt, och spara din starkaste till Linoone.';
  VA_KECLEON.pol = [33, 12];

  // ---------- Kartan: regnet över torget ----------
  // Före ledaren regnar det nedåt på torget. Efteråt har maskinerna gjort att det regnar uppåt.
  MO_EXTRA.pol = (a, STOPS, mx, my) => VA().beats.regnbage ? AV.kecleonHtml(a, mx, my) : `<span class="va-regn${VA().beats.tora ? ' up' : ''}" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--t:${(i * 29) % 80}%;animation-delay:${(i * 0.23) % 1.4}s"></i>`).join('')}</span>${AV.kecleonHtml(a, mx, my)}`;

  MO_ARRIVE.pol = async () => {
    await modal({ title: 'Pölbyn', text: 'Titta på torget! Där öser regnet ner. Men bara där. Bredvid torget skiner solen, och en tant solar sig med stövlar på.' });
    await modal({ title: 'Moln-Malte', fig: PR.avatar(MALTE_LOOK, 120), text: `Så har det varit i flera veckor, ${ME.name}. Torgledaren Tora säljer simringar i stället för grönsaker. Gå dit och prata med henne!` });
  };

  // ---------- Rolles regnbod ----------
  const WARES = [['bollar', 'Fem stjärnbollar', 20, 'Att fånga Pokémon med.'], ['dryck', 'En dryck', 8, 'Gör en Pokémon pigg.'], ['vaffla', 'Våffla med pölsylt', 15, 'Hela laget äter och blir pigga direkt.']];
  const CLOTHES = ['h-sydvast', 's-regnrock', 'ft-stovlar', 'h-molnmossa'];
  const visitBod = async () => {
    const fig = PR.avatar(ROLLE, 120);
    for (;;) {
      const w = PR.wallet(), left = CLOTHES.map((id) => PR.ITEM[id]).filter((it) => it && !PR.owns(it.id));
      let cl = [], ans = await modal({ title: 'Rolles regnbod', fig, text: `Välkommen in i torkan! Du har ${w.coins} mynt. Vad får det lov att vara?`,
        html: `<div class="mo-shop">${WARES.map(([, n, p, t]) => `<p><b>${n}</b> · ${p} mynt<br><span>${t}</span></p>`).join('')}</div>`,
        buttons: [['nej', 'Hejdå!'], ...WARES.map(([k, n, p]) => [k, `${n} (${p})`, 'yellow']), ...(left.length ? [['klader', 'Regnkläder', 'yellow']] : [])] });
      if (ans === 'klader') {
        cl = left;
        ans = await modal({ title: 'Regnkläder', fig, text: `Torr från topp till tå! Du har ${w.coins} mynt.`, buttons: [['x', 'Tillbaka'], ...cl.map((it) => [it.id, `${esc(it.name)} (${it.price})`, 'yellow'])] });
        if (ans === 'x') continue;
      }
      const it = WARES.find(([k]) => k === ans), c = cl.find((x) => x.id === ans);
      if (!it && !c) { renderMap(); return; }
      const price = it ? it[2] : c.price;
      if (!(it ? PR.spend(price) : PR.buy(c.id))) { await modal({ title: 'Rolle', fig, text: `Det kostar ${price} mynt, och du har ${PR.wallet().coins}. Kom tillbaka när du har samlat lite mer!` }); continue; }
      if (window.Sfx) window.Sfx.play('coin');
      if (it) {
        if (ans === 'bollar') state.balls += 5; else if (ans === 'dryck') state.potions += 1; else AV.healAll();
        save();
        await modal({ title: 'Tack för köpet!', fig, text: ans === 'vaffla' ? 'Mums! Pölsylt är blåbär, men säg inget till någon. Hela laget är piggt igen.' : `Du köpte ${it[1].toLowerCase()}.` });
      } else await modal({ title: 'Så fin du blev!', fig: PR.avatar(PR.wear(ME.look, c), 130), text: `Du köpte ${c.name}. Byt kläder i garderoben i Byn.` });
    }
  };

  // ---------- Sicksackjakten: vart springer Zigzagoon nu? ----------
  // Ett mönster av V (vänster), R (rakt fram) och H (höger) som upprepas. Barnet räknar ut nästa steg. Fyra rätt räcker.
  const DIR = { V: ['Vänster', 'M15 5l-7 7 7 7'], R: ['Rakt fram', 'M5 15l7-7 7 7'], H: ['Höger', 'M9 5l7 7-7 7'] };
  const PATTERNS = { latt: ['VH', 'VRH', 'VVH'], mellan: ['VRH', 'VVH', 'VHRH', 'RVVH'], svar: ['VVHR', 'VHRH', 'VRRH', 'VHVRH'] };
  const playZigzag = () => new Promise((resolve) => {
    stopSpeaking();
    const lv = PR.textLevel(), pool = shuffle(PATTERNS[lv] || PATTERNS.mellan);
    let round = 0, miss = 0, busy = false, help = false;
    const need = 3, arrow = (d) => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${DIR[d][1]}"/></svg>`;
    const say = 'Zigzagoon springer i ett mönster. Titta på spåren. Vart springer den sedan?';
    const draw = () => {
      const p = pool[round % pool.length], shown = p.length * 2 + (round % p.length || 1) % p.length, next = p[shown % p.length];
      window.Aventyr.zigzag = next; // används av testerna
      const show = help || miss >= 2;
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Sicksackjakten</h1>
          <div class="mo-say"><p class="read-text">${esc(say)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-spar">${Array.from({ length: shown }, (_, i) => `<span class="${show && Math.floor(i / p.length) % 2 ? 'alt' : ''}" aria-label="${DIR[p[i % p.length]][0]}">${arrow(p[i % p.length])}</span>`).join('')}<span class="va-q">?</span><img src="${img(263)}" alt="Zigzagoon"></div>
          <p class="hint" id="zzMsg" aria-live="polite">${show ? 'Mönstret börjar om där färgen byts.' : `Du har kommit närmare ${round} av ${need} gånger.`}</p>
          <div class="va-dirs">${['V', 'R', 'H'].map((d) => `<button type="button" class="btn yellow big" data-d="${d}">${arrow(d)}${DIR[d][0]}</button>`).join('')}</div>
          <button type="button" class="btn" id="zzHelp">Visa mönstret</button>
        </section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#vaRead', view).addEventListener('click', () => speak(say));
      $('#zzHelp', view).addEventListener('click', () => { if (busy) return; help = true; draw(); speak('Mönstret börjar om där färgen byts.'); });
      view.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const ok = b.dataset.d === next, msg = $('#zzMsg', view);
        busy = true; b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) miss++;
        msg.textContent = ok ? ['Bra! Du är nästan ikapp!', 'Där! Den kom runt hörnet!', 'Nu har du den!'][round] : 'Hoppsan, den sprang åt andra hållet. Titta på spåren igen!';
        speak(msg.textContent);
        await AV.wait(AV.reduced() ? 300 : 1500);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        busy = false;
        if (ok) { round++; miss = 0; help = false; }
        if (round >= need) { resolve(true); return; }
        draw();
      }));
    };
    draw(); speak(say);
  });
  const findBit = async () => {
    const e = VA();
    if (!e.bitar.includes('b1')) e.bitar.push('b1');
    e.beats.zigzag = true; save();
    await modal({ title: 'En lapp!', html: bitHtml(['b1']), big: true, text: 'På Zigzagoons rygg sitter en blöt lapp fast. Någon har rivit av den från ett större papper. Det står: bråka med dig.' });
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `Sam kikar fram bakom en buske. "Bråka med dig? Någon vill bråka med oss, ${ME.name}! Vi måste ta reda på vem."` });
    await modal({ title: `Vad är det med ${plufs()}?`, pic: 351, text: `När du håller upp lappen drar ${plufs()} mössan över ögonen och blir alldeles tyst. Kanske fryser den bara.` });
    await modal({ title: 'Detektivboken', text: 'Du skriver upp lappen i din nya Detektivbok. Där finns också ditt första fall. Knappen Detektivboken finns på kartan.', buttons: [['ok', 'Jag är detektiv!', 'yellow']] });
  };
  MO_BLOCK.pol = {
    at: 5, label: 'Följ sicksackspåren', hint: 'En Zigzagoon springer förbi med något vitt på ryggen!',
    done: () => !!VA().beats.zigzag,
    run: async () => {
      const ans = await modal({ title: 'Något vitt!', pic: 263, text: 'En Zigzagoon springer förbi. Något vitt fladdrar på ryggen. Den springer i ett mönster. Kan du räkna ut vart den ska?', buttons: [['nej', 'Inte nu'], ['ja', 'Efter den!', 'yellow']] });
      if (ans !== 'ja') return;
      if (!(await playZigzag())) return;
      await findBit();
      renderMap();
    }
  };

  // ---------- Fallet: Lappen från ingenstans ----------
  VA_CASES.push({
    id: 'pol', after: 'zigzag', title: 'Lappen från ingenstans', intro: 'Tre personer berättar vad de såg. Jämför det de säger.',
    texts: [
      ['Moln-Malte', 'Zigzagoon kom springande från stranden. Den var full av sand.', 'Jag satt i radiobilen när Zigzagoon rusade förbi. Den hade sand i hela pälsen, så den måste ha kommit från stranden. Lappen satt redan på ryggen.'],
      ['Paraplytanten Ulla', 'Jag solade på stranden i går. Det blåste mycket, men ingen annan var där.', 'I går solade jag på stranden. Plötsligt blåste det så hårt att min hatt flög. Strax efteråt kom vita papper flygande från havet. Någon människa såg jag inte.'],
      ['Rolle i regnboden', 'Mannen i gula stövlar köper alltid papper och pennor av mig.', 'En lång man i gula stövlar köper alltid brevpapper här. Han skriver och skriver, men han suckar och säger att han aldrig får något svar.']
    ],
    qs: [
      { q: 'Var fick Zigzagoon lappen på sig?', right: 'På stranden', wrong: ['På torget', 'I regnboden', 'I radiobilen'], hint: 'Vad hade Zigzagoon i pälsen? Läs vad Malte säger.', why: 'Ja! Sanden i pälsen avslöjar den.' },
      { q: 'Hur kom lappen nog till stranden?', right: 'Den blåste dit', wrong: ['Ulla lade den där', 'Malte tappade den', 'Rolle sålde den där'], hint: 'Hur var vädret på stranden i går? Läs vad Ulla säger.', why: 'Precis! Det blåste hårt, och ingen var där.' },
      { q: 'Vem kan ha skrivit på lappen?', right: 'Mannen i gula stövlar', wrong: ['Paraplytanten Ulla', 'Moln-Malte', 'Zigzagoon'], hint: 'Vem brukar skriva mycket? Läs vad Rolle säger.', why: 'Det verkar troligt! Han skriver hela tiden.' }
    ],
    clue: 'Lappen blåste in från havet. En man i gula stövlar skriver många brev, men får aldrig svar.'
  });
  VA_MISS.push(
    ['Zigzagoon', 263, 'Hade lappen på ryggen.', () => !!VA().beats.zigzag, () => VA().bok.solved.includes('pol')],
    ['Moln-Malte', MALTE_LOOK, 'Har fel om allt. Ljuger han?', () => !!VA().beats.zigzag, () => false],
    ['Mannen i gula stövlar', REGN_LOOK, 'Skriver brev men får inget svar.', () => VA().bok.solved.includes('pol') && !VA().bok.solved.includes('svamp'), () => false],
    ['Kvinnan i solglasögon', SOL_LOOK, 'Blev arg när hon hörde om lappen.', () => !!VA().beats.tora, () => VA().bok.solved.includes('halva')]
  );

  // ---------- Pölhoppet: hoppa i rätt pölar ----------
  // Varje rad har tre pölar. Ord: rim, motsats eller ord som betyder nästan samma. Tal: hoppa i en tabell.
  const RIM = [['katt', 'hatt', 'natt', 'skatt'], ['hus', 'mus', 'ljus', 'grus'], ['sol', 'stol', 'kjol', 'skol'], ['bil', 'pil', 'fil', 'sil'], ['båt', 'gråt', 'våt', 'låt'], ['hand', 'sand', 'land', 'brand'], ['boll', 'troll', 'noll', 'koll'], ['bok', 'krok', 'klok', 'tok'], ['ring', 'ving', 'sving', 'spring']];
  const MOTS = [['stor', 'liten'], ['varm', 'kall'], ['snabb', 'långsam'], ['ljus', 'mörk'], ['blöt', 'torr'], ['glad', 'ledsen'], ['hård', 'mjuk'], ['tung', 'lätt'], ['ung', 'gammal'], ['modig', 'rädd'], ['full', 'tom'], ['öppen', 'stängd']];
  const SAMMA = [['glad', 'lycklig'], ['snabb', 'kvick'], ['arg', 'ilsken'], ['trött', 'sömnig'], ['rädd', 'skraj'], ['jättestor', 'enorm'], ['fin', 'vacker'], ['börja', 'starta'], ['sluta', 'upphöra'], ['hoppa', 'skutta'], ['titta', 'kika'], ['tyst', 'ljudlös']];
  const HOPS = 8;
  const wordRows = (lv) => {
    if (lv === 'latt') return shuffle(RIM).slice(0, HOPS).map(([w, ...r]) => { const o = shuffle(RIM.filter(([x]) => x !== w)); return { q: `Vad rimmar på ${w}?`, right: r[rnd(r.length)], wrong: [o[0][1 + rnd(3)], o[1][1 + rnd(3)]] }; });
    const list = lv === 'mellan' ? MOTS : SAMMA, ask = lv === 'mellan' ? (w) => `Vad är motsatsen till ${w}?` : (w) => `Vad betyder nästan samma som ${w}?`;
    return shuffle(list).slice(0, HOPS).map(([w, r]) => { const o = shuffle(list.filter(([x]) => x !== w)); return { q: ask(w), right: r, wrong: [o[0][1], o[1][1]] }; });
  };
  const numRows = () => {
    const st = PR.step('math'), ks = st <= 1 ? [1, 2, 10] : st <= 3 ? [2, 5, 10, 3] : [3, 4, 6, 7, 8, 9], k = ks[rnd(ks.length)], from = st <= 1 && k === 1 ? 3 + rnd(8) : 0;
    return Array.from({ length: HOPS }, (_, i) => { const v = from + k * (i + 1), w = shuffle([v + 1, v - 1, v + k + (k === 1 ? 1 : -1), v + 2].filter((x) => x > 0 && x !== v)); return { q: `Hoppa ${k} i taget! ${v - k} + ${k} = ?`, right: String(v), wrong: [...new Set(w)].slice(0, 2).map(String) }; });
  };
  const HO = () => { const h = VA().hopp = VA().hopp && typeof VA().hopp === 'object' ? VA().hopp : {}; h.n = +h.n || 0; h.best = +h.best || 0; return h; };
  const visitHopp = async () => {
    const h = HO(), again = h.day === today();
    const ans = await modal({ title: 'Pölhoppet', text: `Hoppa över hela torget genom att välja rätt pöl! Tre plask och du blir genomblöt.${again ? ' Du har redan fått dagens pris, men du kan hoppa för skojs skull.' : ''} Vill du hoppa på ord eller tal?`, buttons: [['nej', 'Inte nu'], ['ord', 'Ord', 'yellow'], ['tal', 'Tal', 'yellow']] });
    if (ans !== 'ord' && ans !== 'tal') return;
    playHopp(ans);
  };
  const playHopp = (kind) => {
    stopSpeaking();
    const rows = (kind === 'ord' ? wordRows(PR.textLevel()) : numRows()).map((r) => ({ ...r, opts: shuffle([r.right, ...r.wrong]) }));
    let at = 0, wet = 0, busy = false, side = 1;
    const draw = () => {
      const r = rows[at];
      window.Aventyr.hopp = r.right; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Pölhoppet</h1>
          <div class="mo-say"><p class="ask-q">${esc(r.q)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-torg"><div class="va-row">${r.opts.map((o) => `<button type="button" class="va-pol" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
            <span class="va-jump" id="vaJump" style="left:${[17, 50, 83][side]}%">${PR.avatar(ME.look, 84)}</span></div>
          <p class="hint">Hopp ${at} av ${HOPS} · Plask ${wet} av 3</p>
          <div class="feedback" id="fb" aria-live="polite"></div>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      const read = () => speak(`${r.q} ${r.opts.join(', ')}.`);
      $('#vaRead', view).addEventListener('click', read);
      if (at === 0 && !wet) read();
      view.querySelectorAll('.va-pol').forEach((b, i) => b.addEventListener('click', async () => {
        if (busy) return;
        busy = true;
        const ok = b.dataset.o === r.right, j = $('#vaJump', view), fb = $('#fb', view);
        j.style.left = `${[17, 50, 83][i]}%`; j.classList.add('go');
        await AV.wait(AV.reduced() ? 50 : 420);
        if (!b.isConnected) return;
        b.classList.add(ok ? 'right' : 'splash');
        if (!ok) { wet++; if (window.Sfx) window.Sfx.play('splash'); }
        fb.className = `feedback${ok ? ' good' : ''}`; fb.textContent = ok ? 'Hopp!' : `PLASK! Rätt pöl var ${r.right}.`;
        if (!ok) speak(fb.textContent);
        await AV.wait(AV.reduced() ? 150 : ok ? 500 : 2000);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        side = i; busy = false;
        if (wet >= 3) { await modal({ title: 'Genomblöt!', pic: 351, text: `Du kom ${at} hopp. Vattnet rinner ur stövlarna, och ${plufs()} skrattar så att den kiknar. Försök igen!`, buttons: [['ok', 'En gång till', 'yellow']] }); playHopp(kind); return; }
        at++;
        if (at >= HOPS) { done(); return; }
        draw();
      }));
    };
    const done = async () => {
      const h = HO(), first = h.day !== today(), dry = HOPS - wet;
      h.n += 1; h.best = Math.max(h.best, dry);
      if (first) { h.day = today(); state.balls += 2; }
      save();
      const coins = first ? AV.SD.earn(wet ? 15 : 25, 'adv') : 0;
      await modal({ title: wet ? 'Över torget!' : 'Helt torr!', fig: PR.avatar(ME.look, 120), big: !wet, text: `${wet ? 'Du kom över hela torget, bara lite blöt om tårna.' : 'Du kom över hela torget utan ett enda plask! Folk klappar händerna.'}${first ? ` Du får ${coins} mynt och 2 stjärnbollar.` : ''}`, buttons: [['ok', 'Hurra!', 'yellow']] });
      renderMap();
    };
    draw();
  };

  // ---------- Sam och torget ----------
  MO_TRAINER['Rivalen Sam'] = async () => {
    const e = VA();
    if (AV.area().id !== 'pol' || e.beats.samPol) return;
    e.beats.samPol = true; save();
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: '"Okej, du vann. Den här gången!" Sam skrattar. "Vet du vad? Jag såg två gäng på väg till torget. Ena gänget hade solglasögon i regnet. Andra gänget hade stövlar i solen. Skumt, va?"' });
  };
  const torget = async () => {
    const e = VA(), sol = PR.avatar(SOL_LOOK, 110), regn = PR.avatar(REGN_LOOK, 110);
    await modal({ title: 'Bråk på torget!', html: `<div class="mo-pair">${sol}${regn}</div>`, big: true, text: '"SOL!" ropar en kvinna i solhatt. "REGN!" ropar en man i gula stövlar. Bakom dem står två hela gäng och ropar likadant.' });
    await modal({ title: 'Kapten Solbritt', fig: sol, text: '"Jag är Kapten Solbritt i Gänget Sol! Alla mår bra av sol. Hela dagen. Hela natten också!"' });
    await modal({ title: 'Kapten Regnar', fig: regn, text: '"Och jag är Kapten Regnar i Gänget Regn! Blommor behöver regn. Grodor behöver regn. Jag behöver regn!"' });
    await modal({ title: 'KLONK! BRRR! PLING!', text: 'De drar i varsin spak på varsin stor maskin. Det skakar och pyser. Regnet på torget stannar i luften. Sedan börjar det falla … uppåt!', buttons: [['ok', 'Uppåt?!', 'yellow']] });
    await modal({ title: 'Kapten Regnar', fig: regn, html: bitHtml(['b1']), text: 'Regnar får syn på lappen i din hand. Han blir alldeles vit i ansiktet. "Var … var har du hittat den där?" Innan du hinner svara springer han iväg så att det skvätter om stövlarna.' });
    e.beats.tora = true; save();
    await modal({ title: 'Torgledaren Tora', fig: PR.avatar(TORA, 120), text: `Det där var konstigt, ${ME.name}. Han såg inte arg ut. Han såg ledsen ut. Gängen är på väg mot Svampskogen. Jag tror att du behöver följa efter dem.`, buttons: [['ok', 'Det gör jag!', 'yellow']] });
  };
  VA_STORY.pol = { win: torget, winBeat: 'tora', more: [[() => { const p = state.areas && state.areas.pol; return !!(p && (p.beaten || []).includes(8) && !VA().beats.samPol && AV.area().id === 'pol'); }, () => MO_TRAINER['Rivalen Sam']()]] };

  VA_QUESTS.push(() => {
    const e = VA(), h = HO(), out = [];
    if (e.beats['arrive-pol']) out.push([h.day === today(), 'Pölhoppet', h.day === today() ? `Klart för i dag! Ditt bästa är ${h.best} av ${HOPS} torra hopp.` : 'Hoppa över torget i Pölbyn utan att bli blöt.']);
    return out;
  });

  Object.assign(MO_ICONS, {
    polbod: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6a2 2 0 0 0 4 0M12 3v-1"/></svg>',
    polhopp: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><ellipse cx="7" cy="18" rx="4.5" ry="2"/><ellipse cx="18" cy="15" rx="4" ry="1.8"/><path d="M7 13c1-6 8-7 10-2"/></svg>'
  });
  Object.assign(MO_COLOR, { polbod: '#E0A21F', polhopp: '#3D8BEA' });
  Object.assign(MO_SIDES, { polbod: visitBod, polhopp: visitHopp });
})();
