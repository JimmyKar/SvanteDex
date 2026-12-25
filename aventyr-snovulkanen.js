// Äventyret: akt 3, Snövulkanen (PLAN.md Plan 24 steg 6). En vulkan med snö på. Värmestugan, Skidliften på stigen (vem kan åka
// med vem?), striden två mot två mot Glöd och Droppen, Lavaskidor (kör genom rätt port), Kakaoköket (gör om receptet till rätt
// antal gäster), Parstriden varje dag, fallet "Vantarna", Lavaledaren Ingeborg och den sista brevbiten i istappen.
// Sparas i Väderlandets state.extra: skidor: { day, n, best }, kakao: { day, n }, par: { day, n, wins }, bitar 'b3',
// beats.lift, beats.lagom, beats.ingeborg, beats.parInfo.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, img, esc, speak, stopSpeaking, I, view, $, state, save, modal, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    MO_ARRIVE, MO_BLOCK, MO_SIDES, MO_ICONS, MO_COLOR, MO_EXTRA, MO_TRAINER, VA, VA_CASES, VA_MISS, VA_STORY, VA_QUESTS, VA_KECLEON, plufs, brevHtml, vaShop, vaDay: day, MALTE_LOOK, SOL_LOOK, REGN_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const pos = () => (state.areas.snovul ? +state.areas.snovul.pos || 0 : 0);

  const FREJ = { skin: '#F1C7A8', hairStyle: 'lockigt', hair: '#C8553D', head: 'mossa', headColor: '#C8453B', shirt: '#8E5A35', pants: '#4A4E69', neck: '#F4F4F4' };
  const GLOD = { skin: '#E3B08B', hairStyle: 'spretigt', hair: '#F28C28', face: 'solglas', shirt: '#F2A500', pants: '#C0392B' };
  const DROPPEN = { skin: '#8D5A3B', hairStyle: 'kort', hair: '#2B2B2B', head: 'keps', headColor: '#3D8BEA', shirt: '#2F6FB5', pants: '#1D2342', feet: 'stovlar' };
  Object.assign(TRAINER_LOOK, {
    'Lavaledaren Ingeborg': { skin: '#F6D2B8', hairStyle: 'langlockigt', hair: '#C8453B', shirt: '#2B2B2B', pants: '#C65A3E', neck: '#FFC93C', tall: true },
    'Skidläraren Svea': { skin: '#F1C7A8', hairStyle: 'flator', hair: '#E8C66A', head: 'mossa', headColor: '#3D8BEA', shirt: '#E8483B', pants: '#1D2342' },
    'Glöd och Droppen': GLOD
  });
  AV.PAIR_LOOK['Glöd och Droppen'] = [GLOD, DROPPEN];
  AV.LEADER_TIPS.snovul = 'Mina Pokémon är av typerna Eld, Mark och Sten. Vatten är bäst mot nästan alla! Spheal finns här i snön. Lämna gräs-Pokémon hemma, för de blir varma om fötterna.';
  VA_KECLEON.snovul = [30, 90];

  // ---------- Kartan: snöflingor som faller och lava som bubblar ----------
  MO_EXTRA.snovul = (a, STOPS, mx, my) => `<span class="va-snovul" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 37 + 4) % 98}%;--t:${(i * 29) % 88}%;animation-delay:${-i * 0.9}s">❄</i>`).join('')}<b></b></span>${AV.kecleonHtml(a, mx, my)}`;

  MO_ARRIVE.snovul = async () => {
    await modal({ title: 'Snövulkanen', text: `Högst upp bubblar lavan. Längst ner ligger djup snö. Mitt emellan står en glassbil och vet inte vad den ska göra. ${plufs()} blir varm på ryggen och kall om nosen.` });
    await modal({ title: 'Stugvärden Frej', fig: PR.avatar(FREJ, 120), text: `Välkommen till Värmestugan, ${ME.name}! Eller Kylstugan. Det beror på vilken sida du sitter på. Vill du upp finns det bara EN skidlift. Och två kaptener som båda säger att de var först.` });
  };

  // ---------- Skidliften: vem kan åka med vem? ----------
  // Liften tar barnet och en till. Lämnas Solbritt och Regnar ensamma bråkar de. Lämnas Regnar ensam med våfflorna äter han upp dem.
  const WHO = { s: ['Solbritt', () => PR.avatar(SOL_LOOK, 58)], r: ['Regnar', () => PR.avatar(REGN_LOOK, 58)], v: ['Våfflorna', () => '<svg viewBox="0 0 80 80" width="58" height="62" aria-hidden="true"><path d="M10 40h60l-8 34H18z" fill="#B5793F" stroke="#1D2342" stroke-width="3"/><path d="M14 40a26 26 0 0 1 52 0z" fill="#F2C36B" stroke="#1D2342" stroke-width="3"/><path d="M28 18v22M40 14v26M52 18v22M20 28h40" stroke="#B5793F" stroke-width="3"/></svg>'] };
  // Läge: { me, s, r, v } där 0 är nere och 1 är uppe.
  const trouble = (p) => (p.s === p.r && p.s !== p.me ? 'sr' : p.r === p.v && p.r !== p.me ? 'rv' : null);
  const ride = (p, k) => { const n = { ...p, me: 1 - p.me }; if (k) n[k] = n.me; return n; };
  // Nästa bästa drag från barnets läge: { k: vem som ska med eller null }
  const nextRide = (p) => {
    const id = (x) => `${x.me}${x.s}${x.r}${x.v}`, seen = new Set([id(p)]), q = [[p, undefined]];
    while (q.length) {
      const [x, first] = q.shift();
      if (x.s && x.r && x.v) return first;
      for (const k of [null, 's', 'r', 'v']) { if (k && x[k] !== x.me) continue; const n = ride(x, k); if (trouble(n) || seen.has(id(n))) continue; seen.add(id(n)); q.push([n, first === undefined ? { k } : first]); }
    }
    return undefined;
  };
  const playLift = () => new Promise((resolve) => {
    stopSpeaking();
    let p = { me: 0, s: 0, r: 0, v: 0 }, seat = null, trips = 0, miss = 0, busy = false;
    const RULE = 'Få upp alla! Liften tar dig och en till. Solbritt och Regnar bråkar om de blir ensamma. Regnar äter upp våfflorna om han blir ensam med dem.';
    const draw = (msg = '', tip = false) => {
      const t = nextRide(p); window.Aventyr.lift = t ? t.k || 'ensam' : null; // används av testerna
      const bank = (b) => `<div class="va-bank b${b}"><b>${b ? 'Uppe' : 'Nere'}</b><div>${Object.keys(WHO).filter((k) => p[k] === b && k !== seat).map((k) => `<button type="button" class="va-pass${tip && t && t.k === k ? ' lys' : ''}" data-k="${k}" ${b !== p.me ? 'disabled' : ''}>${WHO[k][1]()}<span>${WHO[k][0]}</span></button>`).join('')}</div></div>`;
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Skidliften</h1>
          <div class="mo-say"><p class="ask-q va-regel">${RULE}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-lift">${bank(1)}
            <div class="va-korg k${p.me}"><span>${PR.avatar(ME.look, 58)}</span>${seat ? `<button type="button" class="va-pass" data-ut="1">${WHO[seat][1]()}<span>${WHO[seat][0]}</span></button>` : '<span class="va-tomt">Tom plats</span>'}
              <button type="button" class="btn yellow" id="liGo">${p.me ? 'Åk ner' : 'Åk upp'}</button></div>
            ${bank(0)}</div>
          <p class="hint" id="liMsg" aria-live="polite">${esc(msg) || 'Tryck på den som ska åka med. Du kan också åka ensam.'}</p>
          <button type="button" class="btn" id="liHelp">Vad ska jag göra nu?</button>
        </section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#vaRead', view).addEventListener('click', () => speak(RULE));
      view.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { if (busy) return; seat = b.dataset.k; draw(); }));
      view.querySelectorAll('[data-ut]').forEach((b) => b.addEventListener('click', () => { if (busy) return; seat = null; draw(); }));
      $('#liHelp', view).addEventListener('click', () => { if (busy) return; seat = null; help(); });
      $('#liGo', view).addEventListener('click', go);
    };
    const help = () => { const t = nextRide(p), s = !t ? 'Alla är uppe!' : t.k ? `Ta med ${WHO[t.k][0]} i liften.` : `Åk ${p.me ? 'ner' : 'upp'} ensam den här gången.`; draw(s, true); speak(s); };
    const go = async () => {
      if (busy) return;
      busy = true;
      const n = ride(p, seat), bad = trouble(n), msg = $('#liMsg', view);
      $('.va-korg', view).classList.add('aker');
      await AV.wait(AV.reduced() ? 80 : 900);
      if (!msg.isConnected) return; // barnet har lämnat skärmen
      if (bad) {
        miss++;
        const t = bad === 'sr' ? '"DIN stövel!" "DIN hatt!" Solbritt och Regnar bråkar så att det hörs i hela berget. Du åker tillbaka.' : 'Mums, mums! Regnar har redan en våffla i munnen. Du åker snabbt tillbaka.';
        msg.textContent = t; speak(t);
        await AV.wait(AV.reduced() ? 200 : 3200);
        if (!msg.isConnected) return;
        busy = false; seat = null;
        if (miss >= 2) help(); else draw('Vem kan stå kvar utan att det blir bråk?');
        return;
      }
      p = n; seat = null; trips++; busy = false;
      if (p.s && p.r && p.v) { speak('Alla är uppe!'); resolve(true); return; }
      draw(trips === 1 ? 'Bra! Nu behöver liften ner igen.' : '');
    };
    draw(); speak(RULE);
  });
  const iLiften = async () => {
    const pair = `<div class="mo-pair">${PR.avatar(SOL_LOOK, 100)}${PR.avatar(REGN_LOOK, 100)}</div>`;
    await modal({ title: 'KLONK! Liften stannar', html: pair, big: true, text: 'Den sista biten till toppen måste Solbritt och Regnar dela korg. Mitt i luften stannar liften. De sitter tysta. Det blåser kallt. Du och Sam hör allt från korgen bakom.' });
    await modal({ title: 'I korgen framför', html: pair, text: '"Ta mina vantar", muttrar Regnar till slut. "Du fryser ju alltid om tummarna." Solbritt stirrar på honom. "Du kommer ihåg det?" Sedan startar liften, och ingen säger något mer.' });
    const e = VA(); e.beats.lift = true; save();
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `"Hörde du, ${ME.name}?" viskar Sam. "De känner varandra jätteväl! Och såg du vantarna? Vi måste titta i Detektivboken!"`, buttons: [['ok', 'Ett nytt fall!', 'yellow']] });
  };
  MO_BLOCK.snovul = {
    at: 5, label: 'Till skidliften', hint: 'Solbritt och Regnar bråkar om den enda liften!',
    done: () => !!VA().beats.lift,
    run: async () => {
      const ans = await modal({ title: 'Den enda liften', html: `<div class="mo-pair">${PR.avatar(SOL_LOOK, 100)}${PR.avatar(REGN_LOOK, 100)}</div>`, text: '"Jag var först!" "Nej, JAG!" Stugvärden Frej suckar. "Kan inte du köra upp dem? Och ta med våfflorna till toppen. Men akta: Regnar är hungrig."', buttons: [['nej', 'Inte nu'], ['ja', 'Jag kör liften!', 'yellow']] });
      if (ans !== 'ja') return;
      if (!(await playLift())) return;
      await iLiften();
      renderMap();
    }
  };

  // ---------- Lavaskidor: kör genom rätt port ----------
  const CAT = {
    djur: ['ett djur', ['katt', 'hund', 'ko', 'häst', 'räv', 'älg', 'björn', 'mus', 'gris']], farg: ['en färg', ['röd', 'blå', 'gul', 'grön', 'svart', 'lila', 'rosa']],
    mat: ['mat', ['gröt', 'ost', 'soppa', 'bröd', 'pannkaka', 'korv', 'äpple']], klader: ['ett klädesplagg', ['mössa', 'vante', 'jacka', 'tröja', 'strumpa', 'halsduk', 'byxor']],
    vader: ['väder', ['regn', 'snö', 'hagel', 'dimma', 'åska', 'storm', 'solsken']], fordon: ['något man åker', ['bil', 'buss', 'cykel', 'tåg', 'båt', 'flygplan', 'traktor']]
  };
  const GATOR = [
    ['Den är hård på vintern, men om den blir varm rinner den bort.', 'is', 'sten', 'glas'], ['Den har fyra ben men kan inte gå.', 'stol', 'hund', 'häst'], ['Ju mer den torkar, desto blötare blir den.', 'handduk', 'sol', 'öken'],
    ['Alla barn har en, men andra använder den oftast.', 'namn', 'cykel', 'mössa'], ['Den blir kortare varje gång den gör sitt jobb.', 'penna', 'sax', 'bok'],
    ['Den är full av hål, men håller ändå vatten.', 'tvättsvamp', 'hink', 'sil'], ['Den springer hela dagen utan att bli andfådd.', 'klocka', 'hund', 'skidor'], ['Den bär sitt hus på ryggen.', 'snigel', 'häst', 'spindel'],
    ['Den syns bäst när det är mörkt, men den är jättevarm.', 'stjärna', 'snögubbe', 'skugga'], ['Den har många sidor och kan berätta saker utan mun.', 'bok', 'låda', 'radio'], ['Man går in genom ett hål och ut genom två.', 'byxor', 'dörr', 'tunnel']
  ];
  const wordGates = (lv, n) => {
    const ks = Object.keys(CAT), one = (k, not = []) => { const l = CAT[k][1].filter((w) => !not.includes(w)); return l[rnd(l.length)]; };
    if (lv === 'svar') return shuffle(GATOR).slice(0, n).map(([q, right, a, b]) => ({ q, right, wrong: [a, b] }));
    return Array.from({ length: n }, () => {
      const [a, b, c] = shuffle(ks);
      if (lv === 'latt') return { q: `Kör genom ordet som är ${CAT[a][0]}!`, right: one(a), wrong: [one(b), one(c)] };
      const x = one(b), y = one(b, [x]);
      return { q: 'Två hör ihop. Kör genom det tredje ordet!', right: one(a), wrong: [x, y] };
    });
  };
  const numGates = (st, n) => Array.from({ length: n }, () => {
    let q, v;
    if (st <= 1) { const a = 1 + rnd(5), b = 1 + rnd(5); if (rnd(2)) { q = `${a} + ${b}`; v = a + b; } else { q = `${a + b} − ${b}`; v = a; } } else if (st <= 3) { const a = 5 + rnd(10), b = 2 + rnd(7); if (rnd(2)) { q = `${a} + ${b}`; v = a + b; } else { q = `${a + b} − ${b}`; v = a; } } else { const a = 3 + rnd(7), b = 3 + rnd(7); if (rnd(2)) { q = `${a} · ${b}`; v = a * b; } else { q = `Hälften av ${a * b * 2}`; v = a * b; } }
    const w = shuffle([v + 1, v - 1, v + 2, v + 10, v - 2].filter((x) => x >= 0 && x !== v)).slice(0, 2);
    return { q: `Kör genom svaret: ${q}`, right: String(v), wrong: w.map(String) };
  });
  const GATES = 8;
  const visitSkidor = async () => {
    const s = day('skidor');
    const ans = await modal({ title: 'Lavaskidor', fig: PR.avatar({ ...ME.look, face: 'dykmask' }, 120), text: `Åk ner för berget och kör genom rätt port! Fel port har en snöhög bakom sig.${s.day === today() ? ' Dagens pris är redan ditt, men du kan åka ändå.' : ''} Vill du åka på ord eller tal?`, buttons: [['nej', 'Inte nu'], ['ord', 'Ord', 'yellow'], ['tal', 'Tal', 'yellow']] });
    if (ans === 'ord' || ans === 'tal') playSkidor(ans);
  };
  const playSkidor = (kind) => {
    stopSpeaking();
    const lv = PR.textLevel(), list = (kind === 'ord' ? wordGates(lv, GATES) : numGates(PR.step('math'), GATES)).map((g) => ({ ...g, opts: shuffle([g.right, ...g.wrong]) }));
    const secs = kind === 'ord' ? { latt: 11, mellan: 11, svar: 13 }[lv] : 11, TICK = 50;
    let n = 0, ok = 0, lane = 1, y = 0, fast = false, paused = false;
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box va-book"><h1>Lavaskidor</h1>
        <div class="mo-say"><p class="ask-q" id="skQ"></p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
        <div class="va-backe" id="skB"><div class="va-portar" id="skP"></div><span class="va-akare" id="skA">${PR.avatar({ ...ME.look, face: 'dykmask' }, 76)}<i></i></span></div>
        <p class="hint" id="skM" aria-live="polite">Tryck på porten du vill åka genom.</p>
        <div class="va-dirs"><button type="button" class="btn yellow" id="skF">Susa!</button></div>
      </section>`;
    const P = $('#skP', view), A = $('#skA', view), M = $('#skM', view), Q = $('#skQ', view);
    const read = () => speak(`${list[n].q} ${list[n].opts.join(', ')}.`);
    const move = (i) => { lane = i; A.style.left = `${[17, 50, 83][i]}%`; P.querySelectorAll('.va-port').forEach((b, k) => b.classList.toggle('vald', k === i)); };
    const gate = () => {
      const g = list[n]; window.Aventyr.skidor = g.right; // används av testerna
      y = 0; fast = false; paused = false; Q.textContent = g.q;
      P.innerHTML = g.opts.map((o, i) => `<button type="button" class="va-port" data-i="${i}" data-o="${esc(o)}">${esc(o)}</button>`).join('');
      P.style.top = '0%';
      P.querySelectorAll('.va-port').forEach((b) => b.addEventListener('click', () => { if (!paused) move(+b.dataset.i); }));
      move(lane); read();
    };
    const timer = setInterval(async () => {
      if (!P.isConnected) { clearInterval(timer); return; }
      if (paused) return;
      y += fast ? 6 : 100 / (secs * 1000 / TICK);
      P.style.top = `${Math.min(y, 100) * 0.52}%`;
      if (y < 100) return;
      paused = true;
      const g = list[n], b = P.children[lane], good = g.opts[lane] === g.right;
      b.classList.add(good ? 'right' : 'wrong'); if (good) ok++; else A.classList.add('poff');
      M.textContent = good ? 'Swisch! Rätt port!' : `POFF! Rakt in i en snöhög. Rätt port var ${g.right}.`; speak(M.textContent);
      await AV.wait(AV.reduced() ? 150 : good ? 1000 : 2600);
      if (!P.isConnected) return; // barnet har lämnat skärmen
      A.classList.remove('poff'); n++;
      M.textContent = `Port ${Math.min(n + 1, GATES)} av ${GATES} · ${ok} rätt`;
      if (n < GATES) gate(); else { clearInterval(timer); done(); }
    }, TICK);
    $('#vaBack', view).addEventListener('click', () => { clearInterval(timer); renderMap(); });
    $('#vaRead', view).addEventListener('click', read);
    $('#skF', view).addEventListener('click', () => { fast = true; });
    const done = async () => {
      const s = day('skidor'), first = s.day !== today(), win = ok >= 5;
      s.n += 1; s.best = Math.max(+s.best || 0, ok); if (win && first) { s.day = today(); state.balls += 2; } save();
      const coins = win && first ? AV.SD.earn(ok === GATES ? 30 : 20, 'adv') : 0;
      const ans = await modal({ title: ok === GATES ? 'Helt perfekt!' : win ? 'I mål!' : 'Snögubbe i mål!', fig: PR.avatar(ME.look, 120), big: win, text: `Du åkte genom ${ok} av ${GATES} rätta portar.${coins ? ` Du får ${coins} mynt och 2 stjärnbollar.` : win ? '' : ' Du har snö i öronen, men det var kul. Fem rätt ger dagens pris!'}`, buttons: [['nej', 'Till stigen'], ['ja', 'Ett åk till', 'yellow']] });
      if (ans === 'ja') playSkidor(kind); else renderMap();
    };
    gate();
  };

  // ---------- Kakaoköket: gör om receptet ----------
  const VAROR = [['Mjölk', 'dl', '#EAF3FB'], ['Kakao', 'skedar', '#C99A6B'], ['Marshmallows', 'stycken', '#F9D5E3']];
  const makeRecept = (st, n) => {
    const [per, f] = st <= 1 ? [[1, n === 0 ? 1 : 2], [2, 1], [1, 2], [2, 2]][n === 0 ? 0 : 2 + rnd(2)] : st <= 3 ? [2, [2, 3][rnd(2)]] : [[2, 3], [4, 0.5], [4, 1.5], [2, 4]][rnd(4)];
    const base = VAROR.map(() => (st <= 1 ? 1 + rnd(4) : st <= 3 ? 1 + rnd(5) : 2 * (1 + rnd(5))));
    return { per, guests: per * f, base, want: base.map((x) => x * f) };
  };
  const visitKakao = async () => {
    const k = day('kakao');
    const ans = await modal({ title: 'Kakaoköket', fig: PR.avatar(FREJ, 120), text: `Hjälp! Receptet är för några få, men gästerna är fler. Eller färre. Kan du räkna ut hur mycket som ska i grytan?${k.day === today() ? ' Du har redan fått dagens pris, men jag bjuder på kakao.' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Jag kokar!', 'yellow']] });
    if (ans === 'ja') playKakao();
  };
  const playKakao = () => {
    stopSpeaking();
    const NEED = 3, st = PR.step('math'), folk = (x) => `${x} ${x === 1 ? 'person' : 'personer'}`;
    let n = 0, miss = 0, busy = false, r = makeRecept(st, 0), pot = [0, 0, 0];
    const say = () => `Receptet är för ${folk(r.per)}. I dag kommer ${r.guests}. Hur mycket behövs?`;
    const draw = (msg = '', bad = -1) => {
      window.Aventyr.kakao = r.want; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Kakaoköket</h1>
          <div class="mo-say"><p class="ask-q">${say()}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-kok">${VAROR.map(([v, e, c], i) => `<div class="${i === bad ? 'bad' : ''}" style="--c:${c}"><b>${v}</b><small>Recept för ${r.per}: ${r.base[i]} ${e}</small><div><button type="button" class="btn round" data-m="${i}" aria-label="Mindre ${v}">−</button><strong>${pot[i]}</strong><button type="button" class="btn round" data-p="${i}" aria-label="Mer ${v}">+</button></div></div>`).join('')}</div>
          <p class="hint" id="kaMsg" aria-live="polite">${esc(msg) || `Gryta ${n + 1} av ${NEED}`}</p>
          <div class="va-dirs"><button type="button" class="btn" id="kaHelp">Hjälp mig</button><button type="button" class="btn yellow" id="kaGo">Smaka!</button></div>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#vaRead', view).addEventListener('click', () => speak(`${say()} ${VAROR.map(([v, e], i) => `${v}: ${r.base[i]} ${e}`).join('. ')}.`));
      const step = (i, d) => { if (busy) return; pot[i] = Math.max(0, Math.min(99, pot[i] + d)); draw(); };
      view.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.m, -1)));
      view.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.p, 1)));
      $('#kaHelp', view).addEventListener('click', () => { if (busy) return; const f = r.guests / r.per, t = f === 1 ? 'Det är lika många som i receptet. Ta precis samma!' : f === 2 ? 'Det är dubbelt så många. Ta receptet två gånger!' : f === 0.5 ? 'Det är hälften så många. Ta hälften av allt!' : f === 1.5 ? 'Ta receptet en gång, och sedan hälften till!' : `Ta receptet ${f} gånger!`; const i = pot.findIndex((x, k) => x !== r.want[k]); if (i >= 0) pot[i] = r.want[i]; draw(t); speak(t); });
      $('#kaGo', view).addEventListener('click', go);
    };
    const go = async () => {
      if (busy) return;
      const i = pot.findIndex((x, k) => x !== r.want[k]);
      if (i >= 0) { miss++; const t = `Blä! Det är för ${pot[i] < r.want[i] ? 'lite' : 'mycket'} ${VAROR[i][0].toLowerCase()} för ${folk(r.guests)}.`; draw(t, i); speak(t); return; }
      busy = true; draw('Mmmm! Precis lagom!'); speak('Mmmm! Precis lagom!');
      const box = $('.va-kok', view);
      await AV.wait(AV.reduced() ? 150 : 1700);
      if (!box.isConnected) return; // barnet har lämnat skärmen
      busy = false; n++; pot = [0, 0, 0];
      if (n < NEED) { r = makeRecept(st, n); draw(); speak(say()); return; }
      const k = day('kakao'), first = k.day !== today();
      k.day = today(); k.n += 1; if (first) state.potions += 1; AV.healAll(); save();
      const coins = first ? AV.SD.earn(miss ? 15 : 25, 'adv') : 0;
      await modal({ title: 'Kakao åt alla!', fig: PR.avatar(FREJ, 120), big: true, text: `Hela stugan har mustasch av kakao. Ditt lag dricker också och blir piggt!${first ? ` Du får ${coins} mynt och en dryck.` : ''}` });
      renderMap();
    };
    draw(); speak(say());
  };

  // ---------- Parstriden: två mot två varje dag ----------
  const PAR = [
    ['Kall och Varm', [[362, 40], [323, 40], [364, 41], [324, 41]], { skin: '#F6D2B8', hairStyle: 'kort', hair: '#F4F4F4', head: 'mossa', headColor: '#7FB6E8', shirt: '#7FB6E8', pants: '#2B4C8C' }, { skin: '#C98F62', hairStyle: 'spretigt', hair: '#C8453B', shirt: '#E8483B', pants: '#2B2B2B' }],
    ['Lill och Stor', [[311, 40], [297, 40], [312, 41], [289, 41]], { skin: '#F1C7A8', hairStyle: 'tvatofsar', hair: '#7A4E27', shirt: '#F08CB8', pants: '#5C5A8C' }, { skin: '#8D5A3B', hairStyle: 'snagg', hair: '#2B2B2B', shirt: '#5FAE48', pants: '#4A4E69', tall: true }],
    ['Dag och Natt', [[338, 40], [337, 40], [282, 41], [354, 41]], { skin: '#E3B08B', hairStyle: 'lockigt', hair: '#F2C318', shirt: '#FFC93C', pants: '#F28C28' }, { skin: '#C98F62', hairStyle: 'rakt', hair: '#2B2B2B', shirt: '#2E2B52', pants: '#1D2342' }]
  ];
  for (const [who, , a, b] of PAR) AV.PAIR_LOOK[who] = [a, b];
  const visitPar = async () => {
    const p = day('par'), [who, team, a, b] = PAR[p.n % PAR.length], fig = `<div class="mo-pair">${PR.avatar(a, 100)}${PR.avatar(b, 100)}</div>`;
    if (p.day === today()) { await modal({ title: 'Parstriden', fig: PR.avatar(SAM_LOOK, 120), text: `"Puh, jag måste vila", säger Sam. "I morgon kommer ett nytt par. Vi har vunnit ${+p.wins || 0} gånger ihop!"` }); return; }
    const ans = await modal({ title: `${who} utmanar er!`, html: fig, text: `Två mot två, du och Sam! ${who} är dagens par.`, buttons: [['nej', 'Inte nu'], ['ja', 'Vi kör!', 'yellow']] });
    if (ans !== 'ja') return;
    const lift = AV.RULES.matchLift(team, state.team, 'trainer'), up = (l) => l.map(([id, x]) => [id, x + lift]), st = AV.SAM_START[VA().start] || 252;
    AV.startBattle({ kind: 'trainer', who, team: up(team), look: a, double: { sam: up([[277, 39], [st + 2, 40]]) },
      onWin: async () => {
        const q = day('par'); q.day = today(); q.n += 1; q.wins = (+q.wins || 0) + 1; state.balls += 3; save();
        const coins = AV.SD.earn(30, 'adv');
        await modal({ title: 'Ni vann!', fig: PR.avatar(SAM_LOOK, 120), big: true, text: `"High five, ${ME.name}!" ropar Sam. Ni får ${coins} mynt och 3 stjärnbollar.`, buttons: [['ok', 'High five!', 'yellow']] });
        renderMap();
      },
      onLose: async () => { await modal({ title: 'Nästan!', fig: PR.avatar(SAM_LOOK, 120), text: '"De var ju superbra", säger Sam. "Vi vilar lite och försöker igen. Sikta på samma motståndare tills den är trött!"' }); renderMap(); } });
  };

  // ---------- Värmestugan ----------
  const visitBod = () => vaShop({ who: 'Stugvärden Frej', look: FREJ, hello: `Hej ${ME.name}! Sätt dig på den varma sidan.`, food: 'Lavavåfflor', foodPrice: 15, foodText: 'Gräddade rakt på vulkanen! Hela laget blir piggt och lite sotigt.',
    more: VA().beats.lift ? [['prat', 'Fråga om vantarna', (fig) => modal({ title: 'Stugvärden Frej', fig, text: '"Vantar med ett moln på tummen? Dem känner jag igen! Mormor Molly satt här och stickade varje vinter. Hon hade två barnbarn som åkte pulka hela dagarna."' })]] : [] });

  // ---------- Fallet: Vantarna ----------
  VA_CASES.push({
    id: 'sno', after: 'lift', title: 'Vantarna', intro: 'Tre personer har sett samma vantar. Vad betyder det?',
    texts: [
      ['Det Sam såg', 'Regnars vantar har ett litet moln på tummen.', 'Jag såg Regnars vantar när han gav bort dem. De var blå och hade ett litet stickat moln på varje tumme. De såg jättegamla ut.'],
      ['Skidläraren Svea', 'Solbritt har gula vantar i fickan. Det är ett moln på tummen.', 'Kapten Solbritt har ett par gula vantar i fickan, men tar aldrig på sig dem. På tummen sitter ett litet moln. När jag frågade sa hon att de var för små.'],
      ['Stugvärden Frej', 'Mormor Molly stickade bara två par sådana. Ett till varje barnbarn.', 'Mormor Molly stickade bara två par vantar med moln på tummen i hela sitt liv. Ett par till varje barnbarn. De barnen satt alltid i samma pulka.']
    ],
    qs: [
      { q: 'Vad är lika på alla vantarna?', right: 'Molnet på tummen', wrong: ['Den blåa färgen', 'De är helt nya', 'De har hål'], hint: 'Läs hur vantarna ser ut hos både Regnar och Solbritt.', why: 'Ja! Färgen är olika, men molnet är likadant.' },
      { q: 'Vem stickade vantarna?', right: 'Mormor Molly', wrong: ['Skidläraren Svea', 'Kapten Solbritt', 'Stugvärden Frej'], hint: 'Vem gjorde bara två par i hela sitt liv?', why: 'Rätt! Och hon gav dem bara till sina barnbarn.' },
      { q: 'Vad kan Solbritt och Regnar vara?', right: 'Syskon', wrong: ['Grannar', 'Mormor och barnbarn', 'Lärare och elev'], hint: 'De fick varsitt par av samma mormor och satt i samma pulka.', why: 'Syskon! Som du kanske själv har, eller en kompis har.' }
    ],
    clue: 'Solbritt och Regnar har samma mormor och satt i samma pulka. De är nog syskon! Men har vi något bevis?'
  });
  VA_MISS.push(['Vinden', 278, 'Blåste hårt den dagen. Men kan vind riva papper?', () => VA().bok.solved.includes('halva'), () => false]);

  // ---------- Glöd och Droppen blir vänner ----------
  MO_TRAINER['Glöd och Droppen'] = async () => {
    const e = VA();
    if (e.beats.lagom) return;
    e.beats.lagom = true; save();
    const fig = `<div class="mo-pair">${PR.avatar(GLOD, 100)}${PR.avatar(DROPPEN, 100)}</div>`;
    await modal({ title: 'Glöd och Droppen', html: fig, text: '"Vi förlorade", säger Glöd från Gänget Sol. "Men vi kämpade ihop. Det var … kul?" Droppen från Gänget Regn nickar. "Lite sol och lite regn. Det var riktigt lagom."' });
    await modal({ title: 'Gänget Lagom', html: fig, big: true, text: 'De skakar hand och startar ett nytt gäng: Gänget Lagom! De har solglasögon OCH stövlar. "Men våra kaptener lär sig aldrig", suckar de.', buttons: [['ok', 'Vi får väl se!', 'yellow']] });
  };

  // ---------- Efter ledaren: den sista biten i istappen ----------
  const istappen = async () => {
    const e = VA();
    await modal({ title: `${plufs()} drar i dig`, pic: 351, big: true, text: `${plufs()} har hoppat ur mössan för första gången på hela resan! Den drar i din ärm, bort från Ingeborg och in i en grotta av is. Där stannar den och pekar uppåt.` });
    if (!e.bitar.includes('b3')) { e.bitar.push('b3'); save(); }
    await modal({ title: 'I en istapp', html: brevHtml(), big: true, text: 'Inne i en jättestor istapp sitter något vitt. Ingeborg värmer isen med en droppe lava. Plopp! Den sista biten av brevet. Nu går det att läsa allt.' });
    await modal({ title: 'Hela brevet', html: brevHtml(), text: 'Jag vill aldrig mer bråka med dig. Du är inte min vän, du är min bästa vän. Kom inte till tornet utan vår flöjt.' });
    await modal({ title: 'Hur visste du det?', pic: 351, text: `"Hur visste du att den satt här, ${plufs()}?" frågar du. ${plufs()} blir alldeles blek. Den kryper in i mössan igen och drar för med en vante.` });
    e.beats.ingeborg = true; save();
    await modal({ title: 'Lavaledaren Ingeborg', fig: PR.avatar(TRAINER_LOOK['Lavaledaren Ingeborg'], 120), text: '"Kaptenerna är redan på väg ner på andra sidan, mot Blomöknen. Skynda dig med brevet! Men vad är det för flöjt de skriver om?"', buttons: [['ok', 'Vi måste hinna ifatt dem!', 'yellow']] });
  };
  const after8 = () => { const p = state.areas && state.areas.snovul; return !!(p && (p.beaten || []).includes(8) && !VA().beats.lagom && AV.area().id === 'snovul'); };
  VA_STORY.snovul = { win: istappen, winBeat: 'ingeborg', more: [[after8, () => MO_TRAINER['Glöd och Droppen']()]] };

  VA_QUESTS.push(() => {
    const out = [], s = day('skidor'), k = day('kakao'), p = day('par'), n = pos();
    if (!VA().beats['arrive-snovul']) return out;
    if (n >= 1 || k.n) out.push([k.day === today(), 'Kakaoköket', k.day === today() ? 'Alla har fått kakao i dag!' : 'Gör om receptet så att det räcker till gästerna.']);
    if (n >= 6 || s.n) out.push([s.day === today(), 'Lavaskidor', s.day === today() ? `Klart för i dag! Ditt bästa är ${+s.best || 0} av ${GATES}.` : 'Åk ner för berget genom rätt portar.']);
    if (n >= 8 || p.n) out.push([p.day === today(), 'Parstriden', p.day === today() ? 'Ni vann i dag!' : 'Kämpa två mot två med Sam. Ett nytt par varje dag.']);
    return out;
  });

  const ic = (d) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  Object.assign(MO_ICONS, {
    snobod: ic('<path d="M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6"/>'),
    kakao: ic('<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h2a2.500 2.500 0 0 1 0 5h-2M8 3v3M12 3v3"/>'),
    skidor: ic('<path d="M4 20L18 6M9 21L21 9M18 6c1-1 2-1 3 0M4 4l4 4"/>'),
    parstrid: ic('<circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2 19c0-6 10-6 10 0M12 19c0-6 10-6 10 0"/>')
  });
  Object.assign(MO_COLOR, { snobod: '#8E5A35', kakao: '#A9743F', skidor: '#3D8BEA', parstrid: '#3FA34D' });
  Object.assign(MO_SIDES, { snobod: visitBod, kakao: visitKakao, skidor: visitSkidor, parstrid: visitPar });
  AV.vaSno = { nextRide, ride, trouble, wordGates, numGates, makeRecept, GATOR }; // används av testerna
})();
