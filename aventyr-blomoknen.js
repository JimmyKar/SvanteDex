// Äventyret: akt 3, Blomöknen (PLAN.md Plan 24 steg 6). Öknen svämmar över av blommor. Blomboden, Fotot på stigen (lägg pusslet),
// Blomskrift (lös ett hemligt meddelande), Fotosafari (läs och hitta rätt Pokémon), Fossilverkstaden (gräv fram Lileep och Anorith),
// fallet "Fotot", Rivalen Sam, Drömledaren Mira och vem som sitter i hörnet på fotot.
// Sparas i Väderlandets state.extra: kod: { day, n }, foto: { day, n }, fossil: { day, n, got: [id] }, beats.foto, beats.samBlom, beats.mira.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, img, esc, speak, stopSpeaking, I, view, $, state, save, modal, make, markSeen, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    MO_ARRIVE, MO_BLOCK, MO_SIDES, MO_ICONS, MO_COLOR, MO_EXTRA, MO_TRAINER, VA, VA_CASES, VA_MISS, VA_STORY, VA_QUESTS, VA_KECLEON, VA_CATCH, plufs, vaShop, vaDay: day, MALTE_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const pos = () => (state.areas.blom ? +state.areas.blom.pos || 0 : 0);

  const VIOLA = { skin: '#8D5A3B', hairStyle: 'lockigt', hair: '#2B2B2B', head: 'krans', headColor: '#F08CB8', shirt: '#F2C318', pants: '#5FAE48' };
  Object.assign(TRAINER_LOOK, {
    'Drömledaren Mira': { skin: '#E3B08B', hairStyle: 'rakt', hair: '#5C3A6E', shirt: '#B58AD6', pants: '#6E4A8E', neck: '#F4E27A', tall: true },
    'Blomsterflickan Linnea': { skin: '#F6D2B8', hairStyle: 'flator', hair: '#E8C66A', head: 'solhatt', headColor: '#F08CB8', shirt: '#A5D487', pants: '#5B8C46' }
  });
  AV.LEADER_TIPS.blom = 'Mina Pokémon är nästan alla av typen Psykisk. Mörker, Spöke och Insekt är bra mot dem. Mightyena från Pölbyn eller Shuppet på natten är smarta val!';
  VA_KECLEON.blom = [90, 88];

  // ---------- Blommor: färg och form. Används på kartan och i Blomskriften ----------
  const COL = ['#E8483B', '#3D8BEA', '#F2B90F', '#B15BC4', '#F27FB2'];
  const flower = (i, size = 40) => {
    const c = COL[i % 5], star = i >= 5;
    return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">${star
      ? `<path d="M20 2l5 12 13 1-10 8 4 13-12-8-12 8 4-13L2 15l13-1z" fill="${c}" stroke="#1D2342" stroke-width="1.600" stroke-linejoin="round"/>`
      : Array.from({ length: 5 }, (_, k) => { const a = k * 1.2566 - 1.57; return `<circle cx="${(20 + 11 * Math.cos(a)).toFixed(1)}" cy="${(20 + 11 * Math.sin(a)).toFixed(1)}" r="7.500" fill="${c}" stroke="#1D2342" stroke-width="1.400"/>`; }).join('')}<circle cx="20" cy="20" r="6" fill="${star ? '#fff' : '#FFE27A'}" stroke="#1D2342" stroke-width="1.400"/></svg>`;
  };
  MO_EXTRA.blom = (a, STOPS, mx, my) => `<span class="va-blommor" aria-hidden="true">${[[4, 80], [12, 6], [48, 58], [55, 92], [66, 6], [84, 40], [96, 8], [22, 94], [94, 74], [2, 46]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%">${flower(i, 26)}</i>`).join('')}</span>${AV.kecleonHtml(a, mx, my)}`;

  MO_ARRIVE.blom = async () => {
    await modal({ title: 'Blomöknen', text: `Du tar på dig solhatten och väntar dig sand. Men … AATCHO! Hela öknen är full av blommor! De växer ur sanden, ur kaktusarna och ur ${plufs()}s öra.` });
    await modal({ title: 'Viola i Blomboden', fig: PR.avatar(VIOLA, 120), text: `Välkommen, ${ME.name}! Här har det inte regnat på hundra år. Men i går kom ett helt moln på besök, och POFF! Kaptenerna? De for vidare åt varsitt håll. Men Cacnea hittade något i sanden som du borde se.` });
  };

  // ---------- Fotot: lägg pusslet ----------
  const BARN = [{ skin: '#C98F62', hairStyle: 'langt', hair: '#F2C318', head: 'solhatt', headColor: '#FFC93C', shirt: '#F28C28', pants: '#C0392B' }, { skin: '#E3B08B', hairStyle: 'kort', hair: '#7A4E27', head: null, shirt: '#3D8BEA', pants: '#1D2342', feet: 'stovlar' }];
  const at = (svg, x, y, w, h) => svg.replace(/<svg([^>]*?)>/, (_, a) => `<svg x="${x}" y="${y}"${a.replace(/\s(width|height|x|y)="[^"]*"/g, '')} width="${w}" height="${h}">`);
  const FOTO = () => `<rect width="360" height="240" fill="#F6E3BC"/><rect y="168" width="360" height="72" fill="#A9BF7E"/><circle cx="60" cy="48" r="24" fill="#F7C95C"/>
    <path d="M232 168l12-140 14-16 14 16 12 140z" fill="#C9AE8A" stroke="#8E7450" stroke-width="3"/><rect x="249" y="52" width="16" height="24" rx="8" fill="#8E7450"/><path d="M130 28c8-14 30-12 34 2 14-2 18 16 4 20h-44c-12-4-8-20 6-22z" fill="#fff"/>
    ${at(PR.avatar(BARN[0], 100), 44, 88, 110, 136)}${at(PR.avatar(BARN[1], 100), 126, 88, 110, 136)}
    <path d="M96 166L184 154" stroke="#7A4E27" stroke-width="9" stroke-linecap="round"/><g fill="#2E1C0C"><circle cx="118" cy="163" r="2.600"/><circle cx="134" cy="161" r="2.600"/><circle cx="150" cy="159" r="2.600"/><circle cx="166" cy="156.500" r="2.600"/></g>
    <g transform="translate(306 190)"><path d="M-22 14c-14 0-14-20 0-20 2-16 28-18 32-2 16-2 18 20 2 22z" fill="#C4C8D4" stroke="#7C8296" stroke-width="2.500"/><circle cx="-7" cy="0" r="2.800" fill="#1D2342"/><circle cx="7" cy="0" r="2.800" fill="#1D2342"/><path d="M-4 7q4 3 8 0" fill="none" stroke="#1D2342" stroke-width="2"/></g>
    <rect x="3" y="3" width="354" height="234" fill="none" stroke="#fff" stroke-width="7"/>`;
  const fotoHtml = () => `<svg class="va-foto" viewBox="0 0 360 240" role="img" aria-label="Ett gammalt foto. Två barn håller i en flöjt framför ett torn. I hörnet svävar ett litet grått moln.">${FOTO()}</svg>`;
  const playPussel = () => new Promise((resolve) => {
    stopSpeaking();
    const [C, R] = { latt: [3, 2], mellan: [4, 2], svar: [4, 3] }[PR.textLevel()], N = C * R, all = FOTO();
    let ord, sel = -1, busy = false;
    do { ord = shuffle(Array.from({ length: N }, (_, i) => i)); } while (ord.filter((x, i) => x === i).length > 1);
    const tile = (n) => `<svg viewBox="${(n % C) * 360 / C} ${Math.floor(n / C) * 240 / R} ${360 / C} ${240 / R}" aria-hidden="true">${all}</svg>`;
    const swap = (a, b) => { [ord[a], ord[b]] = [ord[b], ord[a]]; };
    const draw = (msg = 'Tryck på två bitar som ska byta plats.') => {
      window.Aventyr.pussel = ord; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Ett trasigt foto</h1>
          <div class="va-pussel" style="--c:${C};--a:${(360 / C) / (240 / R)}">${ord.map((n, i) => `<button type="button" class="va-pbit${n === i ? ' ratt' : ''}${sel === i ? ' vald' : ''}" data-i="${i}" ${n === i ? 'disabled' : ''} aria-label="Bit ${i + 1}">${tile(n)}</button>`).join('')}</div>
          <p class="hint" id="puMsg" aria-live="polite">${msg}</p><button type="button" class="btn" id="puHelp">Lägg en bit åt mig</button></section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#puHelp', view).addEventListener('click', () => { if (busy) return; const i = ord.findIndex((n, k) => n !== k); swap(i, ord.indexOf(i)); sel = -1; after('Där hör den hemma!'); });
      view.querySelectorAll('.va-pbit').forEach((b) => b.addEventListener('click', () => {
        if (busy) return;
        const i = +b.dataset.i;
        if (sel < 0) { sel = i; draw('Och vilken ska den byta med?'); return; }
        if (sel === i) { sel = -1; draw(); return; }
        swap(sel, i); const hit = ord[i] === i || ord[sel] === sel; sel = -1; after(hit ? 'Klick! Den passar!' : undefined);
      }));
    };
    const after = async (msg) => {
      draw(msg);
      if (ord.some((n, i) => n !== i)) return;
      busy = true; speak('Fotot är helt!');
      const box = $('.va-pussel', view);
      await AV.wait(AV.reduced() ? 150 : 1200);
      if (box.isConnected) resolve(true);
    };
    draw(); speak('Fotot har gått i bitar. Tryck på två bitar som ska byta plats.');
  });
  const seFoto = async () => {
    await modal({ title: 'Ett gammalt foto', html: fotoHtml(), big: true, text: 'Två barn står framför ett högt torn. De håller i en lång flöjt tillsammans. Flickan har solhatt. Pojken har gula stövlar!' });
    const e = VA(); e.beats.foto = true; save();
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: '"Det är ju DE!" skriker Sam så att Cacnea hoppar. "Solbritt och Regnar! De ÄR syskon! Och titta, det står något på baksidan …"' });
    await modal({ title: 'Titta noga på fotot', html: fotoHtml(), text: 'Du lägger in fotot i Detektivboken. Det finns fler saker att upptäcka på det. Har du tittat i hörnet?', buttons: [['ok', 'Jag tittar i boken!', 'yellow']] });
  };
  MO_BLOCK.blom = {
    at: 5, label: 'Se vad Cacnea har', hint: 'En Cacnea står och viftar med något!',
    done: () => !!VA().beats.foto,
    run: async () => {
      const ans = await modal({ title: 'Cacneas skatt', pic: 331, text: 'Cacnea samlar på gamla saker: en sko, en gaffel och bitar av ett foto. Den har råkat sticka hål i fotot med sina taggar. Kan du laga det?', buttons: [['nej', 'Inte nu'], ['ja', 'Jag lagar fotot!', 'yellow']] });
      if (ans !== 'ja') return;
      if (!(await playPussel())) return;
      await seFoto();
      renderMap();
    }
  };

  // ---------- Blomskrift: varje blomma är en bokstav ----------
  const ORD = {
    latt: ['SOL', 'REGN', 'MOLN', 'ROS', 'VIND', 'BLAD', 'SAND', 'VÄN', 'GRÖN', 'FRÖ', 'TORN', 'HATT'],
    mellan: ['FLÖJT', 'BLOMMA', 'SOLROS', 'KAKTUS', 'SYSKON', 'VÄNNER', 'MORMOR', 'REGNBÅGE', 'STÖVEL', 'HEMLIG', 'SKATTEN', 'FJÄRIL'],
    svar: ['VI ÄR VÄNNER', 'LETA I TORNET', 'KOM HEM SNART', 'HITTA FLÖJTEN', 'FÖLJ SOLROSEN', 'MOLNET VET ALLT', 'GRÄV I SANDEN', 'LITA PÅ SAM', 'SAMLA MODET']
  };
  const makeKod = (lv, w) => {
    const need = [...new Set(w.replace(/ /g, ''))], fill = shuffle([...'AEIOSTRNLMK'].filter((c) => !need.includes(c))), set = shuffle([...need, ...fill.slice(0, Math.max(0, (lv === 'latt' ? 6 : 8) - need.length))]).slice(0, 10);
    // På svår nivå är en bokstav bortblåst ur nyckeln. Den går att lista ut av resten av ordet.
    return { w, set, gone: lv === 'svar' ? need[rnd(need.length)] : null };
  };
  const visitKod = async () => {
    const k = day('kod');
    const ans = await modal({ title: 'Blomskrift', fig: PR.avatar(VIOLA, 120), text: `Någon har planterat blommor i hemliga rader! Varje blomma är en bokstav. Kan du läsa vad det står?${k.day === today() ? ' Du har redan fått dagens pris, men det finns fler meddelanden.' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Jag löser koden!', 'yellow']] });
    if (ans === 'ja') playKod();
  };
  const playKod = () => {
    stopSpeaking();
    const lv = PR.textLevel(), words = shuffle(ORD[lv]).slice(0, 3);
    let n = 0, miss = 0, busy = false, k = makeKod(lv, words[0]), got = '';
    const chars = () => k.w.replace(/ /g, '');
    const draw = (msg = '') => {
      window.Aventyr.kod = chars(); // används av testerna
      let i = -1;
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Blomskrift</h1>
          <div class="va-kod">${k.w.split(' ').map((w) => `<span>${[...w].map((c) => { i++; return `<i class="${i === got.length ? 'nu' : ''}">${flower(k.set.indexOf(c), 46)}<b>${got[i] || ''}</b></i>`; }).join('')}</span>`).join('')}</div>
          <h2>Nyckeln${k.gone ? '. En bokstav har blåst bort!' : ''}</h2>
          <div class="va-nyckel">${k.set.map((c, j) => `<button type="button" data-c="${c}" aria-label="${c === k.gone ? 'Okänd bokstav' : c}">${flower(j, 40)}<b>${c === k.gone ? '?' : c}</b></button>`).join('')}</div>
          <p class="hint" id="koMsg" aria-live="polite">${esc(msg) || `Meddelande ${n + 1} av 3. Hitta samma blomma i nyckeln.`}</p>
          <div class="va-dirs"><button type="button" class="btn" id="kdUt" ${got ? '' : 'disabled'}>Sudda</button><button type="button" class="btn" id="kdHelp">Hjälp mig</button></div>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#kdUt', view).addEventListener('click', () => { if (busy) return; got = got.slice(0, -1); draw(); });
      $('#kdHelp', view).addEventListener('click', () => { if (busy) return; type(chars()[got.length]); });
      view.querySelectorAll('.va-nyckel [data-c]').forEach((b) => b.addEventListener('click', () => { if (!busy) type(b.dataset.c); }));
    };
    const type = async (c) => {
      if (c !== chars()[got.length]) { miss++; draw('Inte samma blomma. Titta på färgen OCH formen!'); speak('Inte samma blomma.'); return; }
      got += c;
      if (got.length < chars().length) { draw(); return; }
      busy = true; draw(`Det står: ${k.w}!`); speak(`Det står: ${k.w.toLowerCase()}`);
      const box = $('.va-kod', view);
      await AV.wait(AV.reduced() ? 150 : 2300);
      if (!box.isConnected) return; // barnet har lämnat skärmen
      busy = false; n++; got = '';
      if (n < 3) { k = makeKod(lv, words[n]); draw(); return; }
      const d = day('kod'), first = d.day !== today();
      d.day = today(); d.n += 1; if (first) state.balls += miss > 3 ? 1 : 3; save();
      const coins = first ? AV.SD.earn(20, 'adv') : 0;
      await modal({ title: 'Koden är knäckt!', fig: PR.avatar(VIOLA, 120), big: true, text: `Du läser blomma som andra läser böcker!${first ? ` Du får ${coins} mynt och ${miss > 3 ? 'en stjärnboll' : '3 stjärnbollar'}.` : ''}` });
      renderMap();
    };
    draw(); speak('Varje blomma är en bokstav. Hitta samma blomma i nyckeln.');
  };

  // ---------- Fotosafari: läs beskrivningen och ta kort på rätt Pokémon ----------
  // Texten kommer från SvanteDex, men namnet är bytt mot "den här". Bara texter där det går att läsa rent används.
  const safariText = (p) => p.text.split(p.name).map((t, i, l) => (i === l.length - 1 ? t : t + (!t.trim() || /[.!?]\s*$/.test(t) ? 'Den här' : 'den här'))).join('');
  // Bara Pokémon där de två första meningarna beskriver något som syns på bilden. Kontrollera listan om texterna i data.js ändras.
  const SYNS = [254, 257, 267, 270, 273, 275, 278, 283, 295, 297, 298, 299, 303, 309, 313, 315, 316, 318, 320, 322, 323, 324, 325, 333, 334, 336, 337, 338, 343, 357];
  const safariPool = () => SYNS.map((id) => BY_ID.get(id));
  const visitFoto = async () => {
    const f = day('foto');
    const ans = await modal({ title: 'Fotosafari', fig: PR.avatar(MALTE_LOOK, 120), text: `Radion ska få en egen tidning! Jag har skrivit texterna, men glömde vem de handlar om. Kan du ta kort på rätt Pokémon?${f.day === today() ? ' Dagens tidning är klar, men ta gärna fler kort.' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Klick!', 'yellow']] });
    if (ans === 'ja') playFoto();
  };
  const playFoto = () => {
    stopSpeaking();
    const lv = PR.textLevel(), NEED = 5, pool = shuffle(safariPool()), cut = (t) => (lv === 'latt' ? t.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : t);
    let n = 0, ok = 0, busy = false;
    const draw = () => {
      const p = pool[n], fam = p.evo.flat(), opts = shuffle([p, ...shuffle(pool.filter((x) => x !== p && !fam.includes(x.id) && x.types[0] !== p.types[0])).slice(0, lv === 'latt' ? 2 : 3)]), text = cut(safariText(p));
      window.Aventyr.foto = p.id; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Fotosafari</h1>
          <div class="mo-say"><p class="read-text">${AV.wordsHtml(text)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-safari">${opts.map((x) => `<button type="button" data-id="${x.id}" aria-label="${esc(x.name)}"><img src="${img(x.id)}" alt="${esc(x.name)}"></button>`).join('')}</div>
          <div class="feedback" id="fb" aria-live="polite">Vem handlar texten om? Kort ${n + 1} av ${NEED}</div>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#vaRead', view).addEventListener('click', () => speak(text));
      view.querySelectorAll('.read-text .w').forEach((w) => w.addEventListener('click', () => speak(w.dataset.word, { rate: 0.75 })));
      view.querySelectorAll('.va-safari button').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        busy = true;
        const good = +b.dataset.id === p.id, fb = $('#fb', view), all = [...view.querySelectorAll('.va-safari button')];
        b.classList.add(good ? 'right' : 'wrong'); all.find((x) => +x.dataset.id === p.id).classList.add('right');
        fb.className = `feedback${good ? ' good' : ''}`; fb.textContent = good ? `KLICK! Det är ${p.name}!` : `Suddigt! Texten handlar om ${p.name}.`; speak(fb.textContent);
        if (good) ok++; markSeen(p.id);
        await AV.wait(AV.reduced() ? 150 : good ? 1500 : 2800);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        busy = false; n++;
        if (n < NEED) draw(); else done();
      }));
      speak(text);
    };
    const done = async () => {
      const f = day('foto'), first = f.day !== today();
      f.day = today(); f.n += 1; if (first) state.balls += ok >= 4 ? 3 : 1; save();
      const coins = first ? AV.SD.earn(ok >= 4 ? 25 : 15, 'adv') : 0;
      await modal({ title: 'Tidningen är klar!', fig: PR.avatar(MALTE_LOOK, 120), big: true, text: `${ok} av ${NEED} kort blev skarpa. Tidningen heter "Ingen vind i dag". Den blåser genast bort.${first ? ` Du får ${coins} mynt och ${ok >= 4 ? '3 stjärnbollar' : 'en stjärnboll'}.` : ''}` });
      renderMap();
    };
    draw();
  };

  // ---------- Fossilverkstaden: gräv fram benen ----------
  // Fem ben som sitter ihop ligger gömda i sanden. En tom ruta visar hur många steg det är till närmaste ben.
  const FOSSIL = { 345: ['Rotfossilen', 'Ser ut som en blomma av sten. Hör ihop med en Pokémon som bodde på havets botten.'], 347: ['Klofossilen', 'Har två vassa klor. Hör ihop med en Pokémon som simmade fort i varma hav.'] };
  const makeDig = (C, R) => {
    const near = (i) => [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([a, b]) => [i % C + a, Math.floor(i / C) + b]).filter(([x, y]) => x >= 0 && x < C && y >= 0 && y < R).map(([x, y]) => y * C + x);
    const bones = [rnd(C * R)];
    while (bones.length < 5) { const o = bones.flatMap(near).filter((x) => !bones.includes(x)); bones.push(o[rnd(o.length)]); }
    return { bones, steps: (i) => Math.min(...bones.map((b) => Math.abs(b % C - i % C) + Math.abs(Math.floor(b / C) - Math.floor(i / C)))) };
  };
  const FO = () => { const f = day('fossil'); f.got = Array.isArray(f.got) ? f.got.filter((x) => FOSSIL[x]) : []; return f; };
  const visitFossil = async () => {
    const f = FO();
    if (f.day === today()) { await modal({ title: 'Fossilverkstaden', fig: PR.avatar(VIOLA, 120), text: 'Sanden måste torka till i morgon. Då finns det nya ben att hitta!' }); return; }
    const ans = await modal({ title: 'Fossilverkstaden', fig: PR.avatar(VIOLA, 120), text: `Under blommorna ligger urgamla ben! Borsta försiktigt. En siffra betyder hur många steg det är till närmaste ben.${f.got.length < 2 ? ' Hittar du alla fem kan vi väcka en Pokémon från urtiden!' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Jag gräver!', 'yellow']] });
    if (ans === 'ja') playFossil();
  };
  const playFossil = () => {
    stopSpeaking();
    const [C, R, MAX] = { latt: [5, 4, 13], mellan: [6, 4, 13], svar: [6, 5, 14] }[PR.textLevel()], dig = makeDig(C, R), open = new Set();
    let left = MAX, lit = [], busy = false;
    const found = () => dig.bones.filter((b) => open.has(b)).length;
    const draw = (msg = 'Tryck på sanden för att borsta.') => {
      window.Aventyr.ben = dig.bones; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Fossilverkstaden</h1><p class="ask-q">Ben: ${found()} av 5 · Borsttag kvar: ${left}</p>
          <div class="va-sand" style="--c:${C}">${Array.from({ length: C * R }, (_, i) => { const bone = dig.bones.includes(i), o = open.has(i), s = dig.steps(i); return `<button type="button" data-i="${i}" class="${o ? (bone ? 'ben' : 'tom') : ''}${lit.includes(i) && !o ? ' lys' : ''}" ${o ? 'disabled' : ''} aria-label="${o ? (bone ? 'Ett ben' : `${s} steg till närmaste ben`) : 'Sand'}">${o ? (bone ? '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path d="M9 13a5 5 0 1 1 6-5l15 17a5 5 0 1 1-5 6L10 14z" fill="#FFF8E6" stroke="#6B5A3C" stroke-width="2.500"/></svg>' : s) : ''}</button>`; }).join('')}</div>
          <p class="hint" id="foMsg" aria-live="polite">${msg}</p><button type="button" class="btn" id="foHelp">Fråga Cacnea</button></section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      // Cacnea pekar på tre rutor. En av dem är ett ben som inte är hittat.
      $('#foHelp', view).addEventListener('click', () => { if (busy) return; const b = shuffle(dig.bones.filter((x) => !open.has(x)))[0], o = shuffle(Array.from({ length: C * R }, (_, i) => i).filter((i) => !open.has(i) && !dig.bones.includes(i))).slice(0, 2); lit = [b, ...o]; draw('Cacnea pekar på tre rutor. Det finns ett ben i en av dem!'); });
      view.querySelectorAll('.va-sand button:not(:disabled)').forEach((b) => b.addEventListener('click', () => hit(+b.dataset.i)));
    };
    const hit = async (i) => {
      if (busy) return;
      open.add(i); left--; if (lit.includes(i) && dig.bones.includes(i)) lit = [];
      const bone = dig.bones.includes(i), s = dig.steps(i);
      if (found() === 5) {
        busy = true; draw('Alla fem benen!'); speak('Alla fem benen!');
        const box = $('.va-sand', view);
        await AV.wait(AV.reduced() ? 150 : 1300);
        if (box.isConnected) wake();
        return;
      }
      if (left <= 0) {
        busy = true; draw('Sanden rinner tillbaka …');
        const ans = await modal({ title: 'Sanden rann tillbaka', pic: 331, text: `Du hittade ${found()} av 5 ben. Tips: när du har hittat ett ben ligger nästa alltid precis bredvid!`, buttons: [['nej', 'Till stigen'], ['ja', 'Gräv igen', 'yellow']] });
        if (ans === 'ja') playFossil(); else renderMap();
        return;
      }
      draw(bone ? 'Ett ben! Nästa sitter ihop med det.' : `${s} steg till närmaste ben.`); speak(bone ? 'Ett ben!' : `${s} steg.`);
    };
    draw(); speak('Borsta fram fem ben. Siffran visar hur många steg det är till närmaste ben.');
  };
  const wake = async () => {
    const f = FO(), left = Object.keys(FOSSIL).map(Number).filter((id) => !f.got.includes(id));
    if (!left.length) {
      f.day = today(); f.n += 1; state.balls += 3; save();
      const coins = AV.SD.earn(25, 'adv');
      await modal({ title: 'Ett fint fossil!', fig: PR.avatar(VIOLA, 120), big: true, text: `Det här får stå på museet, med ditt namn på skylten! Du får ${coins} mynt och 3 stjärnbollar.` });
      renderMap(); return;
    }
    const id = left.length === 1 ? left[0] : +(await modal({ title: 'Vilket fossil är det?', fig: PR.avatar(VIOLA, 120), text: `Benen passar till två fossil. ${left.map((x) => `${FOSSIL[x][0]}: ${FOSSIL[x][1]}`).join(' ')} Du kan väcka den andra en annan dag.`, buttons: left.map((x) => [String(x), FOSSIL[x][0], 'yellow']) }));
    const m = make(id, 38), toTeam = state.team.length < 6, n = BY_ID.get(id).name;
    (toTeam ? state.team : state.box).push(m);
    if (!state.caught.includes(id)) state.caught.push(id);
    f.day = today(); f.n += 1; f.got.push(id); save(); markSeen(id);
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: `${n}!`, pic: id, big: true, text: `Violas maskin surrar och blinkar. ${n} vaknar efter hundra miljoner år och gäspar stort! ${toTeam ? 'Den är nu med i ditt lag.' : 'Laget är fullt, så den vilar i lådan. Igen.'}`, buttons: [['ok', `Hej, ${n}!`, 'yellow']] });
    renderMap();
  };
  VA_CATCH.push([[345, 347], 'Blomöknen: Fossilverkstaden']);

  // ---------- Blomboden ----------
  const visitBod = () => vaShop({ who: 'Viola', look: VIOLA, hello: `Hej ${ME.name}! Nys inte på varorna.`, food: 'Honungskaka', foodPrice: 15, foodText: 'Den är så söt att hela laget får energi. Och lite klibbiga tassar.',
    more: VA().beats.foto ? [['prat', 'Fråga om fotot', (fig) => modal({ title: 'Viola', fig, text: '"Himmelstornet! Det står längst bort, ovanför molnen. Förr hördes flöjtmusik därifrån när det stormade. Och ett litet moln kom flygande med brev till alla i landet. Så gulligt!"' })]] : [] });

  // ---------- Fallet: Fotot ----------
  VA_CASES.push({
    id: 'blom', after: 'foto', title: 'Fotot', intro: 'Titta noga på fotot och läs vad som står på baksidan.', html: fotoHtml,
    texts: [
      ['Baksidan av fotot', 'Vi spelade flöjten i tornet. Nu är vädret lagom. Lilla Molnet är med. Den bär våra brev.', 'S och R, 7 och 9 år. Vi har spelat flöjten i Himmelstornet, och nu är vädret lagom igen! Lilla Molnet är också med. Den bär alla våra brev. Kram från mormor Molly, som tog kortet.'],
      ['Blomsterflickan Linnea', 'Solbritt har en träbit med hål i runt halsen.', 'Kapten Solbritt har en träbit med hål i som halsband. Den ser avbruten ut i ena änden. Hon håller i den när hon tror att ingen ser.'],
      ['Droppen i Gänget Lagom', 'Regnar rör om i sin kakao med en avbruten pinne med hål i.', 'Kapten Regnar rör alltid om i kakaon med samma gamla pinne. Den är avbruten och har små hål i en rad. Ingen annan får låna den.']
    ],
    qs: [
      { q: 'Vad hände när barnen spelade?', right: 'Vädret blev lagom', wrong: ['Det började storma', 'Tornet föll ihop', 'Alla somnade'], hint: 'Läs vad mormor har skrivit på baksidan.', why: 'Ja! Flöjten kan göra vädret lagom igen. Det är precis vad landet behöver!' },
      { q: 'Var är flöjten nu?', right: 'De har varsin halva', wrong: ['Den ligger i tornet', 'Mormor har den', 'Den är i brevlådan'], hint: 'Vad har Solbritt runt halsen? Och vad rör Regnar i kakaon med?', why: 'Precis! Den gick av på mitten. De måste spela tillsammans.' },
      { q: 'Vem är det grå molnet i hörnet?', right: 'Deras lilla brevbärare', wrong: ['En fläck på fotot', 'Ett vanligt regnmoln', 'Mormors hatt'], hint: 'Titta på fotot. Molnet har ögon! Läs sedan baksidan igen.', why: 'Ja! Lilla Molnet var deras vän och bar alla deras brev.' }
    ],
    clue: 'Syskonens flöjt gör vädret lagom, men den är i två delar. Och de hade en liten molnvän som bar alla deras brev. Var är den nu?'
  });
  VA_MISS.push(['Lilla Molnet', 351, 'Bar syskonens brev. Var den med den dagen?', () => !!VA().beats.mira, () => false]);

  // ---------- Sam, och vem som är med på fotot ----------
  const before = MO_TRAINER['Rivalen Sam'];
  MO_TRAINER['Rivalen Sam'] = async (cfg) => {
    if (AV.area().id !== 'blom') { if (before) await before(cfg); return; }
    const e = VA();
    if (e.beats.samBlom) return;
    e.beats.samBlom = true; save();
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `"Du blir bara bättre och bättre!" Sam nyser ut en blomma. "Jag har tänkt på en sak, ${ME.name}. När man har gjort något dumt är det svårast att berätta det. Jag vet. Men sen känns det så mycket lättare."` });
    await modal({ title: `${plufs()} lyssnar`, pic: 351, text: `${plufs()} tittar länge på Sam. Sedan tittar den på dig. Den öppnar munnen … och stänger den igen.` });
  };
  const hornet = async () => {
    const e = VA(), fig = PR.avatar(TRAINER_LOOK['Drömledaren Mira'], 120);
    await modal({ title: 'Drömledaren Mira', fig, big: true, text: '"Jag drömde om dig i natt", säger Mira. "Jag såg ett brev, en storm och ett litet moln som grät. Du letar långt borta. Men svaret bor mycket nära dig. Nästan på ditt huvud."' });
    await modal({ title: 'På ditt huvud?', html: fotoHtml(), text: `Du tar fram fotot och tittar i hörnet. Ett litet grått moln med två ögon. Du lyfter sakta på mössan. Där sitter ${plufs()}. Ett litet grått moln med två ögon.` });
    await modal({ title: `Är det du, ${plufs()}?`, pic: 351, text: `${plufs()} nickar. Det var Solbritts och Regnars Pokémon! Den lägger en liten hand på fotot och ler. Men när du tar fram brevet gömmer den ansiktet. En droppe faller på din näsa.` });
    e.beats.mira = true; save();
    await modal({ title: 'Moln-Malte i radion', fig: PR.avatar(MALTE_LOOK, 120), text: '"Här är sjörapporten! I Korallstaden är det i dag … vått. Det är också på botten av havet. Paraply rekommenderas!"', buttons: [['ok', 'Till havets botten!', 'yellow']] });
  };
  const sam8 = () => { const p = state.areas && state.areas.blom; return !!(p && (p.beaten || []).includes(8) && !VA().beats.samBlom && AV.area().id === 'blom'); };
  VA_STORY.blom = { win: hornet, winBeat: 'mira', more: [[sam8, () => MO_TRAINER['Rivalen Sam']()]] };

  VA_QUESTS.push(() => {
    const out = [], k = day('kod'), f = day('foto'), g = FO(), n = pos();
    if (!VA().beats['arrive-blom']) return out;
    if (n >= 3 || k.n) out.push([k.day === today(), 'Blomskrift', k.day === today() ? 'Koden är knäckt för i dag!' : 'Läs de hemliga meddelandena i blommorna.']);
    if (n >= 5 || f.n) out.push([f.day === today(), 'Fotosafari', f.day === today() ? 'Dagens tidning är klar!' : 'Läs och ta kort på rätt Pokémon.']);
    if (n >= 6 || g.n) out.push([g.day === today(), 'Fossilverkstaden', g.day === today() ? 'Sanden vilar till i morgon.' : g.got.length < 2 ? `Gräv fram ben från urtiden. Du har väckt ${g.got.length} av 2.` : 'Gräv fram ett fossil till museet.']);
    return out;
  });

  const ic = (d) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  Object.assign(MO_ICONS, {
    blombod: ic('<circle cx="12" cy="8" r="2"/><circle cx="8" cy="7" r="2.500"/><circle cx="16" cy="7" r="2.500"/><circle cx="12" cy="4" r="2"/><path d="M12 10v6M7 16h10l-2 5H9z"/>'),
    blomkod: ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2"/>'),
    safari: ic('<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.500" r="3.500"/><path d="M8 7l2-3h4l2 3"/>'),
    fossil: ic('<path d="M12 12a2 2 0 1 0-2-2c0 4 7 4 7-1s-9-6-11 0 4 11 10 10M4 21h16"/>')
  });
  Object.assign(MO_COLOR, { blombod: '#D8688C', blomkod: '#8E5EA8', safari: '#3D8BEA', fossil: '#9C7A5B' });
  Object.assign(MO_SIDES, { blombod: visitBod, blomkod: visitKod, safari: visitFoto, fossil: visitFossil });
  AV.vaBlom = { makeKod, makeDig, safariPool, safariText, ORD, FOSSIL }; // används av testerna
})();
