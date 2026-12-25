// Äventyret: akt 3, Torrhavet (PLAN.md Plan 24 steg 5). Havet är borta. Skepparens båt på sanden, Wailmer-rullen på stigen
// (vänd plankorna så att Wailmer rullar till vattnet), Krabbornas kö (logik), Fula fisken (ta hand om Feebas i fyra dagar),
// fallet "Vem stal havet?", Rivalen Sam, Kampledaren Ylva och Kapten Regnar vid den tomma brevlådan.
// Sparas i Väderlandets state.extra: rulle: { day, n }, ko: { day, n }, fula: { day, n, klar }, bitar 'b2',
// beats.wailmer, beats.samTorr, beats.ylva.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, img, esc, speak, stopSpeaking, I, view, $, state, save, modal, make, markSeen, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    MO_ARRIVE, MO_BLOCK, MO_SIDES, MO_ICONS, MO_COLOR, MO_EXTRA, MO_TRAINER, VA, VA_CASES, VA_MISS, VA_STORY, VA_QUESTS, VA_KECLEON, VA_CATCH, plufs, bitHtml, vaShop, MALTE_LOOK, REGN_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  // Ett sparat fält med dag och antal. Saknas det eller är trasigt börjar det från noll.
  const day = (k) => { const e = VA(), o = e[k] = e[k] && typeof e[k] === 'object' && !Array.isArray(e[k]) ? e[k] : {}; o.n = +o.n || 0; return o; };
  AV.vaDay = day;

  const KETTIL = { skin: '#E3B08B', hairStyle: 'kort', hair: '#F0F0F0', head: 'keps', headColor: '#2B4C8C', mustache: '#F0F0F0', shirt: '#2B4C8C', pants: '#F4F4F4', feet: 'stovlar' };
  Object.assign(TRAINER_LOOK, {
    'Kampledaren Ylva': { skin: '#C98F62', hairStyle: 'tofs', hair: '#2B2B2B', head: 'harband', headColor: '#E8483B', shirt: '#F4F4F4', pants: '#F4F4F4', neck: '#2B2B2B', tall: true },
    'Dykaren Doris': { skin: '#F6D2B8', hairStyle: 'kort', hair: '#C8553D', face: 'dykmask', shirt: '#2F93A8', pants: '#1D2342' }
  });
  AV.LEADER_TIPS.torr = 'Mina Pokémon är av typen Kamp. Flygande och psykiska Pokémon är bra mot dem. Wingull finns här i sanden, och Ralts kanske du redan har mött. Och solen skiner: vatten blir svagare!';
  VA_KECLEON.torr = [50, 44];

  // ---------- Kartan: havsbotten utan hav. När molnet har spruckit i Åskstaden kommer vågorna tillbaka ----------
  const STAR = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.400 4.800 1.700 7.600-6.300-4-6.300 4 1.700-7.600L2 9.600 9 9z" fill="#E07A4F"/></svg>';
  MO_EXTRA.torr = (a, STOPS, mx, my) => `<span class="va-strand${VA().beats.volta ? ' hav' : ''}" aria-hidden="true">${[[30, 90], [64, 6], [92, 42], [12, 8]].map(([x, y]) => `<i style="left:${x}%;top:${y}%">${STAR}</i>`).join('')}</span>${AV.kecleonHtml(a, mx, my)}`;

  MO_ARRIVE.torr = async () => {
    await modal({ title: 'Torrhavet', text: `Du springer ut på bryggan för att bada. Men … det finns inget hav! Bara sand, snäckor och en förvånad krabba. ${plufs()} tar ändå på sig en liten badring.` });
    await modal({ title: 'Skepparen Kettil', fig: PR.avatar(KETTIL, 120), text: `Ohoj, ${ME.name}! Jag ror och ror, men båten rör sig inte. I går fanns det hav här. I dag är det slut. Och ute i sanden ligger någon stor och ropar!` });
  };

  // ---------- Wailmer-rullen: vänd plankorna ----------
  // En rutt genom ROWS rader. Varje ruta: 'p' = planka som går att vända, 'f' = fast sten som lutar, 'e' = tomt. d = -1 vänster, 1 höger.
  // Wailmer faller en rad i taget. En planka flyttar den ett steg åt sidan. Vid kanten faller den rakt ner. v = vatten i rutan.
  const COLS = 5;
  const roll = (cells, dirs) => {
    let c = 2, sum = 0;
    const path = [];
    cells.forEach((row, r) => {
      const x = row[c], d = x.t === 'e' ? 0 : x.t === 'f' ? x.d : dirs[r][c];
      path.push([r, c]); sum += x.v;
      if (d) c = Math.max(0, Math.min(COLS - 1, c + d));
    });
    return { end: c, sum, path };
  };
  const ways = (cells) => {
    const out = [];
    const walk = (r, c, sum, turns) => {
      if (r === cells.length) { out.push({ end: c, sum, turns }); return; }
      const x = cells[r][c];
      for (const d of x.t === 'e' ? [0] : x.t === 'f' ? [x.d] : [-1, 1]) walk(r + 1, Math.max(0, Math.min(COLS - 1, c + d)), sum + x.v, x.t === 'p' ? [...turns, [r, c, d]] : turns);
    };
    walk(0, 2, 0, []);
    return out;
  };
  // need: null = det räcker att nå vattnet. Annars ska rutorna på vägen bli precis så många hinkar.
  const makeBoard = (st, round = 0) => {
    const rows = st <= 1 ? 3 + Math.min(1, round) : 4 + (st >= 4 && round === 2 ? 1 : 0), top = st <= 1 ? 0 : st <= 3 ? 5 : 9;
    for (;;) {
      const cells = Array.from({ length: rows }, () => Array.from({ length: COLS }, () => { const k = rnd(10); return { t: k < 6 ? 'p' : k < 8 ? 'f' : 'e', d: rnd(2) ? 1 : -1, v: top ? 1 + rnd(top) : 0 }; }));
      const dirs = cells.map((r) => r.map((x) => x.d)), all = ways(cells);
      if (all.length < 4) continue;
      const pick = all[rnd(all.length)], need = top ? pick.sum : null, good = all.filter((w) => w.end === pick.end && (need === null || w.sum === need)), now = roll(cells, dirs);
      if (now.end === pick.end && (need === null || now.sum === need)) continue; // redan löst
      if (good.length > Math.max(1, all.length / 3)) continue; // för lätt
      if (top && !all.some((w) => w.end === pick.end && w.sum !== need)) continue; // talen måste spela roll
      return { cells, dirs, goal: pick.end, need, sol: pick.turns };
    }
  };
  const PLANK = (d, stone) => `<svg viewBox="0 0 60 44" aria-hidden="true"><path d="${d > 0 ? 'M8 10L52 34' : 'M52 10L8 34'}" stroke="${stone ? '#7C7F92' : '#8E5A2B'}" stroke-width="${stone ? 13 : 9}" stroke-linecap="round"/><path d="${d > 0 ? 'M10 9L50 31' : 'M50 9L10 31'}" stroke="${stone ? '#A9ABB8' : '#C98B4B'}" stroke-width="4" stroke-linecap="round"/></svg>`;
  const playRulle = (rounds = 3) => new Promise((resolve) => {
    stopSpeaking();
    const st = PR.step('math');
    let n = 0, miss = 0, help = false, busy = false, b = makeBoard(st, 0);
    const say = () => (b.need === null ? 'Vänd plankorna så att Wailmer rullar ner i vattnet!' : `Wailmer behöver precis ${b.need} hinkar vatten på vägen ner till poolen.`);
    const draw = (msg = '') => {
      window.Aventyr.rulle = b; // används av testerna
      const lit = help ? b.sol.map(([r, c]) => `${r}-${c}`) : [];
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Wailmer-rullen</h1>
          <div class="mo-say"><p class="ask-q">${esc(say())}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-rulle" style="--r:${b.cells.length}"><img class="va-wail" id="ruW" src="${img(320)}" alt="Wailmer" style="left:50%;top:0">${Array.from({ length: COLS }, () => '<span class="va-start"></span>').join('')}
            ${b.cells.map((row, r) => row.map((x, c) => { const inner = `${x.t === 'e' ? '' : PLANK(x.t === 'f' ? x.d : b.dirs[r][c], x.t === 'f')}${x.v ? `<b>${x.v}</b>` : ''}`; return x.t === 'p'
              ? `<button type="button" class="va-planka${lit.includes(`${r}-${c}`) ? ' lys' : ''}" data-r="${r}" data-c="${c}" aria-label="Planka som lutar åt ${b.dirs[r][c] > 0 ? 'höger' : 'vänster'}${x.v ? `, ${x.v} hinkar` : ''}">${inner}</button>`
              : `<span class="va-planka fast">${inner}</span>`; }).join('')).join('')}
            ${Array.from({ length: COLS }, (_, c) => `<span class="va-pool${c === b.goal ? ' vatten' : ''}">${c === b.goal ? 'Vatten' : ''}</span>`).join('')}</div>
          <p class="hint" id="ruMsg" aria-live="polite">${esc(msg) || `Bana ${n + 1} av ${rounds}. Tryck på en planka för att vända den.`}</p>
          <div class="va-dirs"><button type="button" class="btn" id="ruHelp">Visa vägen</button><button type="button" class="btn yellow" id="ruGo">Rulla!</button></div>
        </section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#vaRead', view).addEventListener('click', () => speak(say()));
      $('#ruHelp', view).addEventListener('click', () => { if (busy) return; help = true; draw('De gula plankorna ligger på rätt väg. Åt vilket håll ska de luta?'); });
      view.querySelectorAll('button.va-planka').forEach((x) => x.addEventListener('click', () => { if (busy) return; const r = +x.dataset.r, c = +x.dataset.c; b.dirs[r][c] *= -1; draw(); }));
      $('#ruGo', view).addEventListener('click', go);
    };
    const go = async () => {
      if (busy) return;
      busy = true;
      const res = roll(b.cells, b.dirs), w = $('#ruW', view), rows = b.cells.length + 2;
      let sum = 0;
      for (const [r, c] of [...res.path, [rows - 2, res.end]]) {
        w.style.left = `${(c + 0.5) * 100 / COLS}%`; w.style.top = `${(r + 1) * 100 / rows}%`; w.classList.toggle('snurr');
        if (r < rows - 2 && b.need !== null) { sum += b.cells[r][c].v; $('#ruMsg', view).textContent = `${sum} hinkar`; }
        await AV.wait(AV.reduced() ? 60 : 520);
        if (!w.isConnected) return; // barnet har lämnat skärmen
      }
      const inPool = res.end === b.goal, won = inPool && (b.need === null || res.sum === b.need), msg = $('#ruMsg', view);
      msg.textContent = won ? 'PLASK! Rätt i vattnet!' : !inPool ? 'Duns! Wailmer landade i sanden. Vänd en planka till!' : `Plask! Men det blev ${res.sum} hinkar, och Wailmer behöver ${b.need}.`;
      speak(msg.textContent);
      if (won && window.Sfx) window.Sfx.play('splash');
      await AV.wait(AV.reduced() ? 200 : 1900);
      if (!w.isConnected) return;
      busy = false;
      if (won) { n++; if (n >= rounds) { resolve(true); return; } miss = 0; help = false; b = makeBoard(st, n); draw(); speak(say()); return; }
      miss++; if (miss >= 2) help = true;
      draw(help ? 'De gula plankorna ligger på rätt väg. Åt vilket håll ska de luta?' : msg.textContent);
    };
    draw(); speak(say());
  });
  const wailmerHome = async () => {
    const e = VA();
    if (!e.bitar.includes('b2')) e.bitar.push('b2');
    e.beats.wailmer = true; save(); markSeen(320);
    await modal({ title: 'Wailmer är i vattnet!', pic: 320, big: true, text: 'Wailmer dyker ner i den sista poolen, stor som en fotbollsplan. Den gör en volt och sprutar en fontän av glädje. Något vitt flyger ut med vattnet!' });
    await modal({ title: 'En lapp till!', html: bitHtml(['b1', 'b2']), big: true, text: 'Wailmer hade svalt en bit papper. Det står: du är min bästa vän. Samma handstil, samma blå penna!' });
    await modal({ title: 'Hur kan det höra ihop?', pic: 351, text: `Bråka med dig. Du är min bästa vän. Det låter ju helt tvärtemot! ${plufs()} tittar på lappen och suckar så djupt att den blåser bort sin badring.` });
    await modal({ title: 'Ett nytt fall', text: 'Och vem har egentligen stulit havet? Läs fallet i Detektivboken!', buttons: [['ok', 'Jag är på det!', 'yellow']] });
  };
  MO_BLOCK.torr = {
    at: 5, label: 'Hjälp Wailmer', hint: 'En Wailmer ligger strandad i sanden!',
    done: () => !!VA().beats.wailmer,
    run: async () => {
      const ans = await modal({ title: 'En strandad Wailmer', pic: 320, text: 'Wailmer är rund som en boll och tung som en bil. "Waaail", säger den ynkligt. Långt nere finns en sista pool. Sam har byggt en bana av gamla plankor. Kan ni rulla ner Wailmer?', buttons: [['nej', 'Inte nu'], ['ja', 'Vi rullar!', 'yellow']] });
      if (ans !== 'ja') return;
      if (!(await playRulle(3))) return;
      await wailmerHome();
      renderMap();
    }
  };
  const visitRulle = async () => {
    const r = day('rulle'), again = r.day === today();
    const ans = await modal({ title: 'Wailmer-rullen', pic: 320, text: again ? 'Alla är hemma för i dag, men Wailmer vill åka en gång till. Bara för att det är så kul!' : 'En ny Wailmer har fastnat i sanden. Tre banor till, så är den hemma!', buttons: [['nej', 'Inte nu'], ['ja', 'Rulla!', 'yellow']] });
    if (ans !== 'ja' || !(await playRulle(3))) return;
    const first = day('rulle').day !== today();
    r.day = today(); r.n += 1; if (first) state.balls += 2; save();
    const coins = first ? AV.SD.earn(25, 'adv') : 0;
    await modal({ title: 'Hemma igen!', pic: 320, big: true, text: `Wailmer sprutar en fontän rakt upp i luften. Alla blir blöta.${first ? ` Du får ${coins} mynt och 2 stjärnbollar.` : ''}` });
    renderMap();
  };

  // ---------- Krabbornas kö: ställ dem rätt efter ledtrådarna ----------
  const CRABS = [['Röd', '#E8483B'], ['Blå', '#3D8BEA'], ['Gul', '#F2C318'], ['Grön', '#5FAE48'], ['Rosa', '#F08CB8']];
  const perms = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
  const makeQueue = (lv) => {
    const names = shuffle(CRABS.map(([n]) => n)).slice(0, lv === 'latt' ? 3 : 4), order = shuffle(names), low = (s) => s.toLowerCase(), last = order.length - 1, clues = [];
    const at = (o, x) => o.indexOf(x);
    if (lv !== 'svar') clues.push([`${order[0]} står först i kön.`, (o) => o[0] === order[0]], [`${order[last]} står sist i kön.`, (o) => o[last] === order[last]]);
    order.forEach((x, i) => {
      if (i > 0) clues.push([`${x} står precis bakom ${low(order[i - 1])}.`, (o) => at(o, x) === at(o, order[i - 1]) + 1]);
      if (lv === 'latt') return;
      for (let j = i + 1; j <= last; j++) if (j > i + 1) clues.push([`${x} står någonstans framför ${low(order[j])}.`, (o) => at(o, x) < at(o, order[j])]);
      if (i > 0) clues.push([`${x} är inte först.`, (o) => o[0] !== x]);
      if (i < last) clues.push([`${x} är inte sist.`, (o) => o[last] !== x]);
      if (i > 0 && i < last) clues.push([`${x} står mellan ${low(order[i - 1])} och ${low(order[i + 1])}.`, (o) => Math.abs(at(o, order[i - 1]) - at(o, order[i + 1])) === 2 && (at(o, x) - at(o, order[i - 1])) * (at(o, x) - at(o, order[i + 1])) === -1]);
    });
    // Lägg till ledtrådar tills bara en ordning stämmer, och ta sedan bort dem som inte behövs
    const all = perms(names), ok = (cs) => all.filter((o) => cs.every(([, t]) => t(o)));
    let use = [];
    for (const c of shuffle(clues)) { if (ok(use).length === 1) break; if (ok([...use, c]).length < ok(use).length) use.push(c); }
    for (const c of [...use]) { const less = use.filter((x) => x !== c); if (ok(less).length === 1) use = less; }
    return { names, order, clues: use };
  };
  const HAT = (c) => `<svg viewBox="0 0 60 30" width="60" height="30" aria-hidden="true"><path d="M8 24C8 4 52 4 52 24z" fill="${c}" stroke="#1D2342" stroke-width="2.500"/><rect x="2" y="22" width="56" height="7" rx="3.500" fill="${c}" stroke="#1D2342" stroke-width="2.500"/></svg>`;
  const KO_TEMA = ['Kön till glassen', 'Kön till hopptornet', 'Kön till toaletten'];
  const visitKo = async () => {
    const k = day('ko');
    if (k.day === today()) { await modal({ title: 'Krabbornas kö', pic: 341, text: 'Alla krabbor står rätt i dag. De är jättestolta. I morgon har de glömt allt igen.' }); return; }
    const ans = await modal({ title: 'Krabbornas kö', pic: 341, text: 'Corphish älskar att stå i kö. Men de har glömt i vilken ordning de stod! Kan du läsa vad de minns och ställa dem rätt?', buttons: [['nej', 'Inte nu'], ['ja', 'Ställ er på led!', 'yellow']] });
    if (ans === 'ja') playKo();
  };
  const playKo = () => {
    stopSpeaking();
    const lv = PR.textLevel();
    let n = 0, miss = 0, busy = false, q = makeQueue(lv), set = [];
    const col = (x) => CRABS.find(([c]) => c === x)[1];
    const crab = (x) => `${HAT(col(x))}<img src="${img(341)}" alt=""><b>${x}</b>`;
    const read = () => speak(q.clues.map(([t]) => t).join(' '));
    const draw = (msg = '', bad = -1) => {
      window.Aventyr.ko = q.order; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>${KO_TEMA[n]}</h1>
          <div class="va-minns"><ul>${q.clues.map(([t], i) => `<li class="${i === bad ? 'bad' : ''}">${esc(t)}</li>`).join('')}</ul><button type="button" class="btn round" id="vaRead" aria-label="Läs upp ledtrådarna">${I.speaker}</button></div>
          <div class="va-ko">${q.names.map((_, i) => (set[i] ? `<button type="button" class="va-krabba" data-ut="${i}" aria-label="Ta bort ${set[i]}">${crab(set[i])}</button>` : `<span class="va-krabba tom">${i === 0 ? 'Först' : i === q.names.length - 1 ? 'Sist' : ''}</span>`)).join('')}</div>
          <p class="hint" id="koMsg" aria-live="polite">${esc(msg) || (set.length ? 'Tryck på en krabba i kön för att ta bort den.' : 'Tryck på den som ska stå först.')}</p>
          <div class="va-ko va-vantar">${q.names.filter((x) => !set.includes(x)).map((x) => `<button type="button" class="va-krabba" data-in="${x}">${crab(x)}</button>`).join('')}</div>
          <div class="va-dirs"><button type="button" class="btn" id="koHelp">Hjälp mig</button></div>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#vaRead', view).addEventListener('click', read);
      // Hjälpen räknas från barnets kö: behåll dem som står rätt från början och ställ dit nästa
      $('#koHelp', view).addEventListener('click', () => { if (busy) return; let i = 0; while (set[i] && set[i] === q.order[i]) i++; set = q.order.slice(0, i + 1); if (set.length === q.order.length) check(); else draw(`${q.order[i]} ska stå ${i === 0 ? 'först' : `efter ${set[i - 1].toLowerCase()}`}.`); });
      view.querySelectorAll('[data-ut]').forEach((b) => b.addEventListener('click', () => { if (busy) return; set.splice(+b.dataset.ut, 1); draw(); }));
      view.querySelectorAll('[data-in]').forEach((b) => b.addEventListener('click', () => { if (busy) return; set.push(b.dataset.in); if (set.length === q.order.length) check(); else draw(); }));
    };
    const check = async () => {
      const bad = q.clues.findIndex(([, t]) => !t(set));
      if (bad >= 0) { miss++; const m = 'Nej, någon knuffas! Läs den gula ledtråden igen.'; draw(m, bad); speak(`Nej, någon knuffas! ${q.clues[bad][0]}`); return; }
      busy = true; draw('Precis så! Alla klapprar med klorna.');
      speak('Precis så!');
      const box = $('.va-ko', view);
      await AV.wait(AV.reduced() ? 150 : 1700);
      if (!box.isConnected) return; // barnet har lämnat skärmen
      busy = false; n++; set = [];
      if (n < KO_TEMA.length) { q = makeQueue(lv); draw(); read(); return; }
      const k = day('ko'); k.day = today(); k.n += 1; state.balls += miss ? 1 : 3; save();
      const coins = AV.SD.earn(20, 'adv');
      await modal({ title: 'Vilken fin kö!', pic: 341, big: true, text: `Tre köer utan bråk! Krabborna ger dig ${coins} mynt och ${miss ? 'en stjärnboll' : '3 stjärnbollar'}. Sedan ställer de sig i kö för att säga hejdå.` });
      renderMap();
    };
    draw(); read();
  };

  // ---------- Fula fisken: ta hand om Feebas en gång om dagen i fyra dagar ----------
  const FULA = [
    ['I en gammal hink sitter en brun och fläckig fisk. Fenorna är trasiga. Alla som går förbi pekar och skrattar. Feebas tittar ner i botten på hinken.', 'Vad skulle göra den glad?', 'Att någon är snäll', ['Att någon pekar', 'Att bli lämnad ensam'], 'Du sätter dig bredvid hinken och säger hej. Feebas tittar upp. Ingen har sagt hej till den förut.'],
    ['Feebas simmar runt, runt, runt i hinken. Den slår i kanten hela tiden och får inte plats att vända.', 'Vad behöver den?', 'En stor balja', ['En mindre hink', 'En varm mössa'], 'Skepparen lånar ut sin största balja. Feebas simmar rakt fram, för första gången på länge. Den plaskar till av glädje!'],
    ['När folk kommer nära gömmer sig Feebas under en sten. Men när allt är tyst kikar den fram, lite i taget.', 'Hur blir ni vänner?', 'Sitt still och vänta', ['Ropa högt på den', 'Lyft bort stenen'], 'Du väntar länge, länge. Till slut simmar Feebas fram och puffar med nosen på ditt finger.'],
    ['I dag glittrar det lite om fenorna. Feebas tittar på sin spegelbild i vattnet. Sedan tittar den på dig, som om den undrar något.', 'Vad säger du?', 'Du duger som du är', ['Du borde bli finare', 'Titta inte på dig själv'], 'Feebas blir alldeles varm. Det börjar lysa i baljan …']
  ];
  const visitFula = async () => {
    const f = day('fula');
    if (f.klar) { await modal({ title: 'Den gamla hinken', pic: 350, text: 'Hinken är tom. Ibland kommer någon hit och berättar om den fula fisken som blev Milotic. Den var fin hela tiden, säger du.' }); return; }
    if (f.day === today()) { await modal({ title: 'Feebas', pic: 349, text: `Feebas sover gott. Kom tillbaka i morgon! Ni har träffats ${f.n} av ${FULA.length} dagar.` }); return; }
    const [t, q, right, wrong, after] = FULA[Math.min(f.n, FULA.length - 1)];
    for (let hint = ''; ;) {
      const ans = await modal({ title: f.n ? 'Feebas' : 'Den fula fisken', pic: 349, text: `${hint}${t} ${q}`, buttons: [...shuffle([right, ...wrong]).map((o) => [o, o, 'yellow']), ['nej', 'Gå']] });
      if (ans === 'nej') return;
      if (ans === right) break;
      hint = 'Feebas skakar på huvudet. Tänk på hur den känner sig. ';
    }
    f.day = today(); f.n += 1; markSeen(349);
    if (f.n < FULA.length) {
      save();
      const coins = AV.SD.earn(10, 'adv');
      await modal({ title: 'Feebas', pic: 349, text: `${after} Du får ${coins} mynt av skepparen. Kom tillbaka i morgon!` });
      renderMap(); return;
    }
    // Sista dagen: Milotic följer med. Allt sparas på en gång.
    const m = make(350, 24), toTeam = state.team.length < 6;
    (toTeam ? state.team : state.box).push(m);
    for (const id of [349, 350]) if (!state.caught.includes(id)) state.caught.push(id);
    f.klar = true; save(); markSeen(350);
    await modal({ title: 'Vad händer?', pic: 349, text: after, buttons: [['ok', 'Oj!', 'yellow']] });
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: 'Milotic!', pic: 350, big: true, text: `Feebas har blivit Milotic! Alla på stranden tappar hakan. Men Milotic bryr sig bara om dig, för du var snäll när ingen annan var det. ${toTeam ? 'Den är nu med i ditt lag!' : 'Laget är fullt, så den vilar i lådan.'}`, buttons: [['ok', 'Hej, Milotic!', 'yellow']] });
    renderMap();
  };
  VA_CATCH.push([[349, 350], 'Torrhavet: ta hand om den fula fisken i fyra dagar']);

  // ---------- Skepparens båt ----------
  const visitBod = () => vaShop({ who: 'Skepparen Kettil', look: KETTIL, hello: `Välkommen ombord, ${ME.name}! Akta dig för vågorna. Nej just det.`, food: 'Fisksoppa utan fisk', foodPrice: 15, foodText: 'Den är mest soppa. Men hela laget blir piggt igen!',
    more: VA().beats.wailmer ? [['prat', 'Fråga om havet', (fig) => modal({ title: 'Skepparen Kettil', fig, text: VA().beats.volta ? '"Havet är tillbaka! Nu ror jag åt rätt håll också. Nästan."' : '"Solgänget hade en maskin här på stranden. Det blev så hett att vattnet ångade som en tekittel!"' })]] : [] });

  // ---------- Fallet: Vem stal havet? ----------
  VA_CASES.push({
    id: 'torr', after: 'wailmer', title: 'Vem stal havet?', intro: 'Ett helt hav kan inte bara försvinna. Läs och jämför.',
    texts: [
      ['Skepparen Kettil', 'Gänget Sol hade en maskin på stranden. Det blev så hett att havet ångade.', 'I förrgår ställde Gänget Sol en maskin på stranden. Det blev så hett att vattnet ångade som en tekittel. På kvällen satt min båt fast i sanden.'],
      ['Dykaren Doris', 'Gänget Regn stod på klippan. Deras maskin sög in ånga och gjorde ett moln.', 'Jag såg Gänget Regn uppe på klippan samma dag. Deras maskin sög in all ånga och blåste ut ett moln. Det växte och växte tills det var större än hela stranden.'],
      ['Moln-Malte', 'Ett jättemoln hänger över Åskstaden. Det regnar inte. Det bara mullrar.', 'Det tyngsta moln jag har sett har stannat över Åskstaden. Inte en droppe har fallit, men det mullrar dygnet runt. Jag sa förstås att det skulle bli klart väder.']
    ],
    qs: [
      { q: 'Vad hände med vattnet först?', right: 'Det blev till ånga', wrong: ['Det rann ner i ett hål', 'Någon drack upp det', 'Det frös till is'], hint: 'Vad händer med vatten som blir jättehett? Läs vad skepparen säger.', why: 'Ja! När vatten blir riktigt varmt stiger det upp som ånga.' },
      { q: 'Vem stal havet?', right: 'Båda gängen tillsammans', wrong: ['Bara Gänget Sol', 'Bara Gänget Regn', 'Skepparen Kettil'], hint: 'Ena gänget gjorde ångan. Vad gjorde det andra gänget?', why: 'Just det! De visste det inte själva, men de gjorde det tillsammans.' },
      { q: 'Var är havet nu?', right: 'I ett jättestort moln', wrong: ['Nere under sanden', 'I skepparens balja', 'Hemma i Pölbyn'], hint: 'Vad blev det av ångan? Läs vad Doris och Malte säger.', why: 'Precis! Hela havet hänger i luften. Stackars Åskstaden!' }
    ],
    clue: 'Gänget Sol värmde havet och Gänget Regn samlade ångan. Nu hänger hela havet i ett moln över Åskstaden.'
  });
  VA_MISS.push(['Wailmer', 320, 'Hade en lapp i magen.', () => !!VA().beats.wailmer, () => VA().bok.solved.includes('torr')]);

  // ---------- Sam, och Regnar vid brevlådan ----------
  const samPol = MO_TRAINER['Rivalen Sam'];
  MO_TRAINER['Rivalen Sam'] = async (cfg) => {
    if (AV.area().id !== 'torr') { if (samPol) await samPol(cfg); return; }
    const e = VA();
    if (e.beats.samTorr) return;
    e.beats.samTorr = true; save();
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `"Igen?!" Sam slänger sig i sanden och skrattar. "Du, ${ME.name}. Jag gjorde dumma saker förut, i Morgonlandet. Du blev min vän ändå. Tror du att Solbritt och Regnar också kan bli sams?"` });
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: '"Kampledaren Ylva tränar längst ut på havsbottnen. Hon slår sönder stenar med pannan. Lycka till!"', buttons: [['ok', 'Med pannan?!', 'yellow']] });
  };
  const brevladan = async () => {
    const e = VA(), regn = PR.avatar(REGN_LOOK, 120);
    await modal({ title: 'Längst ut på bryggan', fig: regn, big: true, text: 'Kapten Regnar sitter ensam på bryggan. Bredvid honom står en gammal brevlåda. Han öppnar luckan, tittar in och stänger den igen. Den är tom.' });
    await modal({ title: 'Kapten Regnar', fig: regn, text: '"Jag skrev ett brev en gång", säger han tyst. "Det viktigaste brevet i hela mitt liv. Jag väntade i flera år på ett svar. Det kom aldrig. Då blev jag arg i stället. Det gjorde mindre ont."' });
    await modal({ title: 'BRRRUMMM!', fig: regn, text: 'Det mullrar långt borta. Regnar hoppar upp. "Mitt moln! Det har blivit alldeles för stort!" Han springer mot Åskstaden så att stövlarna klafsar.' });
    e.beats.ylva = true; save();
    await modal({ title: 'Moln-Malte i radion', fig: PR.avatar(MALTE_LOOK, 120), text: '"Och nu vädret i Åskstaden: lugnt och skönt! KRASCH! Det där var ingenting. KRASCH! Någon bowlar nog. Hej från Malte, under bordet!"', buttons: [['ok', 'Till Åskstaden!', 'yellow']] });
  };
  VA_STORY.torr = { win: brevladan, winBeat: 'ylva', more: [[() => { const p = state.areas && state.areas.torr; return !!(p && (p.beaten || []).includes(8) && !VA().beats.samTorr && AV.area().id === 'torr'); }, () => MO_TRAINER['Rivalen Sam']()]] };

  VA_QUESTS.push(() => {
    const e = VA(), out = [], r = day('rulle'), k = day('ko'), f = day('fula'), pos = state.areas.torr ? state.areas.torr.pos : 0;
    if (!e.beats['arrive-torr']) return out;
    if (pos >= 1 || k.n) out.push([k.day === today(), 'Krabbornas kö', k.day === today() ? 'Alla står rätt för i dag!' : 'Läs ledtrådarna och ställ krabborna i rätt ordning.']);
    if (pos >= 6 || r.n) out.push([r.day === today(), 'Wailmer-rullen', r.day === today() ? 'Alla är hemma för i dag!' : 'Rulla en Wailmer till vattnet.']);
    if (pos >= 7 || f.n) out.push([!!f.klar || f.day === today(), 'Fula fisken', f.klar ? 'Feebas blev Milotic!' : f.day === today() ? `Feebas sover. Ni har träffats ${f.n} av ${FULA.length} dagar.` : `Var snäll mot fisken i hinken. Dag ${f.n + 1} av ${FULA.length}.`]);
    return out;
  });

  const ic = (d) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  Object.assign(MO_ICONS, {
    torrbod: ic('<path d="M3 15h18l-3 5H6zM12 15V4l6 8h-6"/>'),
    krabbko: ic('<circle cx="5" cy="9" r="2.500"/><circle cx="12" cy="9" r="2.500"/><circle cx="19" cy="9" r="2.500"/><path d="M5 12v6M12 12v6M19 12v6"/>'),
    rulle: ic('<circle cx="8" cy="6" r="3.500"/><path d="M4 13l12 5M20 21H4"/>'),
    feebas: ic('<path d="M5 9h14l-2 11H7zM5 9a7 5 0 0 1 14 0M9 14c2-2 4-2 6 0-2 2-4 2-6 0z"/>')
  });
  Object.assign(MO_COLOR, { torrbod: '#2B4C8C', krabbko: '#D9604A', rulle: '#3D8BEA', feebas: '#8E6C4A' });
  Object.assign(MO_SIDES, { torrbod: visitBod, krabbko: visitKo, rulle: visitRulle, feebas: visitFula });
  AV.vaTorr = { makeBoard, roll, ways, makeQueue, perms, FULA }; // används av testerna
})();
