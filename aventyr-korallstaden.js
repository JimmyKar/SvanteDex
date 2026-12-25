// Äventyret: akt 3, Korallstaden (PLAN.md Plan 24 steg 7). En stad i en luftbubbla på havets botten. Bubbelbaren, fallet
// "Vem rev brevet?" i den gamla posten på stigen, letandet efter Plufs, Göm pärlan (följ snäckan), Bubbelord (bygg meningar),
// Ubåten (väderstreck), striden två mot två, Pärlledaren Marina och Plufs sista leverans.
// Sparas i Väderlandets state.extra: parla: { day, n, best }, bubbel: { day, n }, ubat: { day, n },
// beats.loggbok, beats.plufsborta, beats.erkant, beats.marina, plufsspar = antal hittade spår (0–4).
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, img, esc, speak, stopSpeaking, I, view, $, state, save, modal, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    MO_ARRIVE, MO_BLOCK, MO_SIDES, MO_ICONS, MO_COLOR, MO_EXTRA, VA, VA_CASES, VA_STORY, VA_QUESTS, VA_KECLEON, plufs, brevHtml, vaShop, vaDay: day, MALTE_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const pos = () => (state.areas.korall ? +state.areas.korall.pos || 0 : 0);

  const VALFRID = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#F0F0F0', head: 'keps', headColor: '#C8453B', face: 'glasogon', mustache: '#F0F0F0', shirt: '#C8453B', pants: '#1D2342' };
  const BARBRO = { skin: '#8D5A3B', hairStyle: 'knut', hair: '#2F93A8', shirt: '#F27FB2', pants: '#2F93A8', neck: '#FFFFFF' };
  const BUBBLAN = { skin: '#F6D2B8', hairStyle: 'tvatofsar', hair: '#F27FB2', face: 'dykmask', shirt: '#A5DCEB', pants: '#2F93A8' };
  const FENAN = { skin: '#C98F62', hairStyle: 'spretigt', hair: '#2B4C8C', face: 'dykmask', shirt: '#2B4C8C', pants: '#1D2342' };
  Object.assign(TRAINER_LOOK, {
    'Pärlledaren Marina': { skin: '#E3B08B', hairStyle: 'langlockigt', hair: '#1F5F73', shirt: '#4FB3BF', pants: '#1F5F73', neck: '#FFFFFF', tall: true },
    'Ubåtskapten Sten': { skin: '#F1C7A8', hairStyle: 'kort', hair: '#C8553D', head: 'keps', headColor: '#F2C318', mustache: '#C8553D', shirt: '#F2C318', pants: '#2B4C8C' },
    'Bubblan och Fenan': BUBBLAN
  });
  AV.PAIR_LOOK['Bubblan och Fenan'] = [BUBBLAN, FENAN];
  AV.LEADER_TIPS.korall = 'Mina Pokémon är av typen Vatten, och det regnar när jag kämpar. El och Gräs är bäst! Electrike och Plusle finns i Åskstaden. Lämna eld hemma i dag.';
  VA_KECLEON.korall = [50, 46];

  // ---------- Kartan: bubblor som stiger ----------
  MO_EXTRA.korall = (a, STOPS, mx, my) => `<span class="va-bubblor" aria-hidden="true">${Array.from({ length: 13 }, (_, i) => `<i style="left:${(i * 43 + 5) % 97}%;--s:${10 + (i * 7) % 20}px;--t:${(i * 31) % 88}%;animation-delay:${-i * 0.8}s"></i>`).join('')}</span>${AV.kecleonHtml(a, mx, my)}`;

  MO_ARRIVE.korall = async () => {
    await modal({ title: 'Korallstaden', text: `Ubåten sjunker … och sjunker … och PLOPP! Den glider in i en jättestor luftbubbla. Här inne finns hus, gator och en bagare. Utanför står en fisk och tittar på dig genom väggen. ${plufs()} vinkar till fisken.` });
    await modal({ title: 'Barbro i Bubbelbaren', fig: PR.avatar(BARBRO, 120), text: `Välkommen till havets botten, ${ME.name}! Här är vädret alltid likadant: ett dropp i nacken. Letar du efter något gammalt? Då ska du till posten. Postmästare Valfrid slänger aldrig ett papper.` });
  };

  // ---------- Posten: fallet "Vem rev brevet?" ----------
  const FALL = {
    id: 'korall', after: 'loggbok', title: 'Vem rev brevet?', intro: 'Nu har du alla ledtrådar. Läs, tänk efter och våga svara.', html: () => brevHtml(),
    texts: [
      ['Postmästarens loggbok', 'Klockan tre. Storm och åska. Lilla Molnet hämtade brevet från Regnar.', 'Klockan tre: storm, blixtar och hårda åskknallar. Lilla Molnet kom ändå och hämtade ett brev hos Regnar. Det var det största brevet den någonsin hade burit. Jag såg den aldrig mer efter den dagen.'],
      ['Kapten Solbritts papper', 'Halva brevet låg på trappan. Bredvid var det en liten pöl.', 'Halva brevet låg på min trappa på kvällen. Bredvid låg en liten pöl, men taket var helt. Ingen ringde på dörren. Jag trodde att han hade skickat bara det.'],
      ['Det du har sett själv', 'Någon har varit rädd för åska och blivit tyst varje gång vi hittade en lapp.', 'Någon gömde sig varje gång det åskade. Någon drog ner mössan när vi hittade en lapp. Någon visste precis vilken istapp vi skulle leta i.']
    ],
    get qs() {
      return [
        { q: 'Vem skulle lämna brevet den dagen?', right: 'Lilla Molnet', wrong: ['Regnar själv', 'Postmästaren', 'En Wingull'], hint: 'Läs loggboken. Vem hämtade brevet?', why: 'Ja. Lilla Molnet hämtade brevet klockan tre.' },
        { q: 'Varför gick brevet nog sönder?', right: 'Den blev rädd för åskan', wrong: ['Den ville vara elak', 'Den var hungrig', 'Den ville skoja'], hint: 'Hur var vädret? Och hur stort var brevet?', why: 'Ja. En liten rädd figur, ett stort brev och en jätteknall. Det var en olycka.' },
        { q: 'Vem är Lilla Molnet?', right: plufs(), wrong: ['Kecleon', 'Sam', 'Moln-Malte'], hint: 'Vem är liten och grå, är rädd för åska och bor i din mössa?', why: `Det var ${plufs()}. Hela tiden var det ${plufs()}.` }
      ];
    },
    clue: 'Det blev en olycka i stormen. Den som rev brevet ville bara lämna det, men blev rädd för åskan. Sedan vågade den inte berätta.',
    done: async () => { await borta(); renderMap(); return 'keep'; }
  };
  VA_CASES.push(FALL);
  const borta = async () => {
    const e = VA();
    if (e.beats.plufsborta) return;
    e.beats.plufsborta = true; save();
    await modal({ title: 'Mössan är tom', fig: PR.avatar({ ...ME.look, head: 'mossa', headColor: '#8A90A8' }, 120), text: `Du lyfter på mössan för att prata med ${plufs()}. Den är tom. Där ligger bara en blöt liten lapp. Bokstäverna är sneda och har runnit ut.` });
    await modal({ title: 'Lappen', big: true, html: '<div class="va-brev"><span class="va-bit">förlåt. det var jag.</span></div>', text: `Förlåt. Det var jag. ${plufs()} har smugit iväg, ensam i den stora staden. Den tror nog att du är arg.` });
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `"Vi måste hitta den, ${ME.name}!" säger Sam. "Den droppar när den är ledsen. Vi följer pölarna!"`, buttons: [['ok', `Vi letar efter ${plufs()}!`, 'yellow']] });
  };

  // ---------- Leta efter Plufs: läs spåret och räkna ut var det finns ----------
  const STALLEN = [['Bageriet', '#E8B36B'], ['Biblioteket', '#B58AD6'], ['Badhuset', '#7FB6E8'], ['Skolan', '#F2A541'], ['Ubåtsstationen', '#F2C318'], ['Teatern', '#D8688C'], ['Sjukhuset', '#F4F4F4'], ['Posten', '#D9604A']];
  const SPAR = [
    ['Bageriet', 'Det ligger en pöl mellan bullarna. Någon har tagit en liten tugga av en kanelsnäcka.', 'Här luktar det kanel. En pöl leder in bakom disken, och på plåten fattas ett hörn av en nybakad snäcka. Bagaren säger att en liten grå kund såg för ledsen ut för att betala.'],
    ['Biblioteket', 'Schhh! En hel hylla är blöt. Någon grät över en bok om vänner.', 'Här måste man viska. Någon har läst sista sidan om och om igen, för just den är alldeles skrynklig av tårar. Boken handlade om två vänner som blev sams.'],
    ['Ubåtsstationen', 'En biljett flyter i en pöl. Någon ville resa bort, men missade avgången.', 'Klockan på väggen visar när nästa tur går. Under den flyter en biljett utan retur. Någon ville resa långt bort, men stod kvar när dörrarna stängdes.'],
    ['Posten', 'Pölen tar slut vid den minsta luckan. Där inne ligger brev som väntar på att bli lämnade.', 'Spåret leder tillbaka till början. Bland allt som aldrig kom fram finns en liten lucka på glänt. Det droppar från den.']
  ];
  const playSpar = () => new Promise((resolve) => {
    stopSpeaking();
    const e = VA(), easy = PR.textLevel() === 'latt';
    let n = Math.max(0, Math.min(SPAR.length - 1, +e.plufsspar || 0)), miss = 0, busy = false, tom = [];
    const draw = (msg = '') => {
      const [right, latt, long] = SPAR[n], text = easy ? latt : long, half = miss >= 2 ? STALLEN.filter(([x]) => x !== right && !tom.includes(x)).slice(2).map(([x]) => x) : [];
      window.Aventyr.spar = right; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Var är ${esc(plufs())}?</h1>
          <div class="mo-say"><p class="read-text">${AV.wordsHtml(text)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-stad">${STALLEN.map(([x, c]) => `<button type="button" data-o="${x}" style="--c:${c}" ${tom.includes(x) || half.includes(x) ? 'disabled' : ''}><svg viewBox="0 0 60 44" width="66" height="48" aria-hidden="true"><path d="M8 42V20L30 6l22 14v22z" fill="${c}" stroke="#1D2342" stroke-width="2.500"/><rect x="25" y="27" width="10" height="15" fill="#1D2342"/><circle cx="17" cy="26" r="3.500" fill="#CFEAF0" stroke="#1D2342"/><circle cx="43" cy="26" r="3.500" fill="#CFEAF0" stroke="#1D2342"/></svg><b>${x}</b></button>`).join('')}</div>
          <p class="hint" id="spMsg" aria-live="polite">${esc(msg) || `Spår ${n + 1} av ${SPAR.length}. Vart ska ni gå?`}</p>
          <button type="button" class="btn" id="spHelp">Hjälp mig</button></section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#vaRead', view).addEventListener('click', () => speak(text));
      $('#spHelp', view).addEventListener('click', () => { if (busy) return; miss = 2; draw('Bara några ställen är kvar att välja på.'); });
      view.querySelectorAll('.read-text .w').forEach((w) => w.addEventListener('click', () => speak(w.dataset.word, { rate: 0.75 })));
      view.querySelectorAll('.va-stad button').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        if (b.dataset.o !== right) { miss++; tom.push(b.dataset.o); draw(`Ingen pöl i ${b.dataset.o.toLowerCase()}. Läs spåret en gång till.`); speak('Ingen pöl här.'); return; }
        busy = true; b.classList.add('right'); $('#spMsg', view).textContent = 'Här är en pöl!'; speak('Här är en pöl!');
        await AV.wait(AV.reduced() ? 150 : 1400);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        n++; e.plufsspar = n; save(); busy = false; miss = 0; tom = [];
        if (n >= SPAR.length) { resolve(true); return; }
        draw(); speak(easy ? SPAR[n][1] : SPAR[n][2]);
      }));
    };
    draw(); speak(easy ? SPAR[n][1] : SPAR[n][2]);
  });
  const hittad = async () => {
    const P = plufs();
    await modal({ title: 'I den minsta luckan', pic: 351, big: true, text: `Du öppnar luckan. Där inne, bakom en hög gamla brev, sitter ${P} och skakar. Den vågar inte titta på dig.` });
    const ans = await modal({ title: 'Vad säger du?', pic: 351, text: `${P} väntar på att du ska bli arg.`, buttons: [['a', 'Jag är inte arg på dig', 'yellow'], ['b', 'Berätta vad som hände', 'yellow'], ['c', 'Jag har saknat dig', 'yellow']] });
    await modal({ title: P, pic: 351, text: `${ans === 'b' ? `Du sätter dig ner och väntar. Efter en stund börjar ${P} berätta.` : ans === 'c' ? `${P} tittar upp. En liten solstråle syns i kinden. Sedan börjar den berätta.` : `${P} blinkar. Inte arg? Den torkar ögonen med ett brev och börjar berätta.`} Den visar med händerna, och Sam gissar.` });
    await modal({ title: 'Det som hände', pic: 351, text: '"Brevet var jättestort. Det stormade. KRASCH! Du blev så rädd att du kramade brevet allt vad du kunde. Då gick det itu. Ena halvan blåste bort i bitar. Den andra lämnade du på trappan. Sedan vågade du aldrig berätta."' });
    await modal({ title: 'Alla gör fel', pic: 351, text: `Du lyfter upp ${P} i famnen. "Alla gör fel ibland", säger du. "Det går att laga. Vi har ju alla bitar!" ${P} blir varm och gul som en liten sol.`, buttons: [['ok', 'Kom hem till mössan!', 'yellow']] });
    const e = VA(); e.beats.erkant = true; save();
    const coins = AV.SD.earn(40, 'adv');
    await modal({ title: 'Postmästare Valfrid', fig: PR.avatar(VALFRID, 120), text: `"Ett försenat brev är också ett brev", säger Valfrid och stämplar det: SISTA LEVERANSEN. "Den här gången flyger ni tillsammans." Du får ${coins} mynt.` });
  };
  MO_BLOCK.korall = {
    at: 5,
    get label() { return VA().beats.plufsborta ? `Leta efter ${plufs()}` : 'Till gamla posten'; },
    get hint() { return VA().beats.plufsborta ? `${plufs()} är försvunnen! Följ de blöta spåren.` : 'Här ligger den gamla posten. Ledtrådarna är nästan klara!'; },
    done: () => !!VA().beats.erkant,
    run: async () => {
      const e = VA();
      if (!e.beats.plufsborta) {
        const ans = await modal({ title: 'Postmästare Valfrid', fig: PR.avatar(VALFRID, 120), text: '"Ett brev som gick itu, säger du? Vänta …" Valfrid blåser dammet av en tjock loggbok. "Allt som hämtas och lämnas skriver jag upp. Vågar du läsa?"', buttons: [['nej', 'Inte nu'], ['ja', 'Jag vill veta!', 'yellow']] });
        if (ans !== 'ja') return;
        if (!e.beats.loggbok) { e.beats.loggbok = true; save(); }
        if (!e.bok.solved.includes('korall')) { AV.vaPlayCase(FALL); return; }
        await borta();
      }
      if (!(await playSpar())) return;
      await hittad();
      renderMap();
    }
  };

  // ---------- Göm pärlan: följ snäckan med blicken ----------
  const SNACKA = '<svg viewBox="0 0 100 80" width="112" height="90" aria-hidden="true"><path d="M50 74C14 74 4 44 12 26 22 6 78 6 88 26c8 18-2 48-38 48z" fill="#F6B8C8" stroke="#1D2342" stroke-width="3"/><path d="M50 74L22 22M50 74L38 14M50 74V12M50 74L62 14M50 74L78 22" stroke="#C8708A" stroke-width="2.500"/></svg>';
  const visitParla = async () => {
    const p = day('parla');
    const ans = await modal({ title: 'Göm pärlan', pic: 366, text: `Clamperl gömmer sin pärla under en snäcka och flyttar runt dem. Kan du följa med blicken? Det går fortare och fortare!${p.day === today() ? ` Ditt rekord är ${+p.best || 0} i rad.` : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Jag blinkar inte!', 'yellow']] });
    if (ans === 'ja') playParla();
  };
  const playParla = () => {
    stopSpeaking();
    let n = 0, lives = 2, busy = true, at = rnd(3), spots = [0, 1, 2]; // spots[snäcka] = plats
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box va-book"><h1>Göm pärlan</h1>
        <div class="va-snackor" id="paB">${[0, 1, 2].map((i) => `<button type="button" class="va-snacka" data-i="${i}" aria-label="Snäcka ${i + 1}"><span class="va-parla"></span>${SNACKA}</button>`).join('')}</div>
        <p class="va-expr" id="paMsg" aria-live="polite"></p><p class="hint" id="paN"></p></section>`;
    const S = [...view.querySelectorAll('.va-snacka')], msg = $('#paMsg', view), live = () => msg.isConnected;
    const place = (ms) => S.forEach((b, i) => { b.style.transitionDuration = `${ms}ms`; b.style.left = `${[17, 50, 83][spots[i]]}%`; });
    const peek = async (i, ms) => { S[i].classList.add('opp'); await AV.wait(ms); S[i].classList.remove('opp'); };
    $('#vaBack', view).addEventListener('click', renderMap);
    const round = async () => {
      busy = true; at = rnd(3);
      S.forEach((b, i) => { b.classList.toggle('har', i === at); b.classList.remove('right', 'wrong'); });
      window.Aventyr.parla = at; // används av testerna
      $('#paN', view).textContent = `${n} i rad · ${'♥'.repeat(lives)}`;
      msg.textContent = 'Titta var pärlan ligger!'; if (!n) speak('Titta var pärlan ligger!');
      place(0); await AV.wait(300); if (!live()) return;
      await peek(at, 1200); if (!live()) return;
      msg.textContent = 'Följ snäckan …';
      const swaps = 3 + Math.min(7, n), ms = Math.max(230, 620 - n * 55);
      for (let k = 0; k < swaps; k++) {
        const [a, b] = shuffle([0, 1, 2]);
        [spots[a], spots[b]] = [spots[b], spots[a]]; S[a].style.zIndex = 2; S[b].style.zIndex = 1; place(ms);
        await AV.wait(ms + 70); if (!live()) return;
      }
      msg.textContent = 'Var är pärlan?'; busy = false;
    };
    S.forEach((b, i) => b.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      const ok = i === at; b.classList.add(ok ? 'right' : 'wrong'); if (ok) n++; else lives--;
      msg.textContent = ok ? 'JA! Där var den!' : 'Nej! Titta, den låg där.'; speak(msg.textContent);
      await peek(at, 1400); if (!live()) return;
      if (lives > 0 && n < 15) round(); else done();
    }));
    const done = async () => {
      const p = day('parla'), first = p.day !== today() && n >= 4, rec = n > (+p.best || 0);
      p.n += 1; p.best = Math.max(+p.best || 0, n); if (first) { p.day = today(); state.balls += 2; } save();
      const coins = first ? AV.SD.earn(20, 'adv') : 0;
      const ans = await modal({ title: rec && n ? 'Nytt rekord!' : 'Bra tittat!', pic: 366, big: rec, text: `Du hittade pärlan ${n} ${n === 1 ? 'gång' : 'gånger'}.${coins ? ` Du får ${coins} mynt och 2 stjärnbollar.` : p.day === today() ? '' : ' Fyra gånger ger dagens pris!'}`, buttons: [['nej', 'Till stigen'], ['ja', 'En gång till', 'yellow']] });
      if (ans === 'ja') playParla(); else renderMap();
    };
    round();
  };

  // ---------- Bubbelord: bygg meningen ----------
  // Varje mening går bara att bygga på ett sätt: första ordet har stor bokstav och sista har punkt.
  const MENING = {
    latt: ['Fisken har en hatt.', 'Jag ser en val.', 'Krabban dansar med mig.', 'Min katt kan simma.', 'Vi äter gul tång.', 'Hajen har tappat tanden.', 'Bubblan flyger till ytan.', 'Du får en pärla.', 'Sälen klappar sina fenor.', 'Mamma dricker salt kaffe.'],
    mellan: ['Bläckfisken har åtta strumpor på sig.', 'En sjöhäst får inte bo i stall.', 'Hajen är rädd för sin tandläkare.', 'Postmästaren skickar brev med en snigel.', 'Barnen bygger ett slott av tång.', 'Den gamla ubåten luktar som ost.', 'Kaptenen har glömt sina torra byxor.', 'Fisken tittar in genom vårt fönster.', 'Valen sjunger så att huset skakar.'],
    svar: ['Bagaren blev arg när hajen åt upp hela tårtan.', 'Om du viskar i en snäcka svarar havet dig.', 'Krabban går åt sidan eftersom den är så artig.', 'Bläckfisken skriver åtta brev samtidigt utan att bli trött.', 'Fisken som bor ovanför oss tappar alltid sina nycklar.', 'Kaptenen sover med stövlarna på för säkerhets skull.', 'När lampan slocknar tänder djuphavsfisken sin egen.', 'Snigeln kom fram till festen två veckor för sent.']
  };
  const visitOrd = async () => {
    const b = day('bubbel');
    const ans = await modal({ title: 'Bubbelord', fig: PR.avatar(BARBRO, 120), text: `Fiskarna försöker prata med oss, men orden kommer i bubblor, i fel ordning. Kan du sätta ihop vad de säger?${b.day === today() ? ' Du har redan fått dagens pris, men fiskarna pratar gärna mer.' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Blubb!', 'yellow']] });
    if (ans === 'ja') playOrd();
  };
  const playOrd = () => {
    stopSpeaking();
    const list = shuffle(MENING[PR.textLevel()]).slice(0, 4);
    let n = 0, miss = 0, busy = false, words, mix, got;
    const setup = () => { words = list[n].split(' '); do { mix = shuffle(words.map((w, i) => i)); } while (mix.every((x, i) => x === i)); got = []; };
    const draw = (msg = '', bad = -1) => {
      window.Aventyr.bubbel = words; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Bubbelord</h1>
          <div class="va-mening">${got.map((i) => `<b>${esc(words[i])}</b>`).join(' ') || '<span>Tryck på orden i rätt ordning</span>'}</div>
          <div class="va-bubb">${mix.map((i, k) => `<button type="button" data-i="${i}" class="${bad === i ? 'fel' : ''}" style="--d:${(k * 37) % 26}px;animation-delay:${-k * 0.4}s" ${got.includes(i) ? 'disabled' : ''}>${esc(words[i])}</button>`).join('')}</div>
          <p class="hint" id="boMsg" aria-live="polite">${esc(msg) || `Mening ${n + 1} av 4. Första ordet har stor bokstav.`}</p>
          <div class="va-dirs"><button type="button" class="btn" id="boUt" ${got.length ? '' : 'disabled'}>Ångra</button><button type="button" class="btn" id="boHelp">Hjälp mig</button></div></section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#boUt', view).addEventListener('click', () => { if (busy) return; got.pop(); draw(); });
      $('#boHelp', view).addEventListener('click', () => { if (busy) return; put(got.length); });
      view.querySelectorAll('.va-bubb button').forEach((b) => b.addEventListener('click', () => { if (!busy) put(+b.dataset.i); }));
    };
    const put = async (i) => {
      if (words[i] !== words[got.length]) { miss++; draw(got.length ? 'Blubb? Det låter konstigt. Prova ett annat ord.' : 'Börja med ordet som har stor bokstav.', i); speak(`${got.map((x) => words[x]).join(' ')} ${words[i]}?`); return; }
      got.push(i); speak(words[i]);
      if (got.length < words.length) { draw(); return; }
      busy = true; draw('Fisken nickar. Du förstår fiskspråk!'); speak(list[n]);
      const box = $('.va-mening', view);
      await AV.wait(AV.reduced() ? 150 : 2600);
      if (!box.isConnected) return; // barnet har lämnat skärmen
      busy = false; n++;
      if (n < list.length) { setup(); draw(); return; }
      const d = day('bubbel'), first = d.day !== today();
      d.day = today(); d.n += 1; if (first) state.balls += miss > 3 ? 1 : 3; save();
      const coins = first ? AV.SD.earn(20, 'adv') : 0;
      await modal({ title: 'Blubb blubb!', fig: PR.avatar(BARBRO, 120), big: true, text: `Det betyder "tack" på fiskspråk.${first ? ` Du får ${coins} mynt och ${miss > 3 ? 'en stjärnboll' : '3 stjärnbollar'}.` : ''}` });
      renderMap();
    };
    setup(); draw(); speak('Tryck på orden i rätt ordning.');
  };

  // ---------- Ubåten: styr med väderstreck ----------
  const N = 6, DIR = { N: [0, -1, 'norrut'], S: [0, 1, 'söderut'], O: [1, 0, 'österut'], V: [-1, 0, 'västerut'] };
  const MARK = [['ankaret', '⚓'], ['vraket', '⛵'], ['tornet', '🗼'], ['stjärnan', '⭐']];
  const SKATT = ['en stövel utan tår', 'en guldgaffel', 'en flaska med en påse i', 'en riktig pärla', 'ett par badbyxor från förr', 'en kista full med knappar', 'kaptenens borttappade löständer', 'en tuta som låter som en ko'];
  const makeKurs = (lv, sub, marks) => {
    // Målet är alltid en tom ruta på kartan, inte där ubåten står.
    for (;;) {
      const g = [rnd(N), rnd(N)], from = lv === 'svar' ? marks[rnd(marks.length)] : null, [fx, fy] = from ? from.at : sub, dx = g[0] - fx, dy = g[1] - fy;
      if ((g[0] === sub[0] && g[1] === sub[1]) || marks.some((m) => m.at[0] === g[0] && m.at[1] === g[1])) continue;
      if (lv === 'latt' ? (dx && dy) || Math.abs(dx + dy) > 4 : !dx || !dy) continue;
      const part = [dy && [Math.abs(dy), DIR[dy < 0 ? 'N' : 'S'][2]], dx && [Math.abs(dx), DIR[dx > 0 ? 'O' : 'V'][2]]].filter(Boolean), t = shuffle(part).map(([n, d]) => `${n} ${n === 1 ? 'ruta' : 'rutor'} ${d}`);
      return { goal: g, text: from ? `Skatten ligger ${t.join(' och ')} från ${from.name}.` : `Kör ${t.join(' och sedan ')}.` };
    }
  };
  const visitUbat = async () => {
    const u = day('ubat');
    const ans = await modal({ title: 'Ubåten', fig: PR.avatar(TRAINER_LOOK['Ubåtskapten Sten'], 120), text: `Jag styr och du läser av kompassen! Eller tvärtom. Jag har nämligen tappat glasögonen. Hittar vi fyra skatter?${u.day === today() ? ' Dagens lön är redan betald, men skatter finns det gott om.' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Dyk! Dyk! Dyk!', 'yellow']] });
    if (ans === 'ja') playUbat();
  };
  const playUbat = () => {
    stopSpeaking();
    const lv = PR.textLevel(), cells = shuffle(Array.from({ length: N * N }, (_, i) => [i % N, Math.floor(i / N)])), marks = MARK.map(([name, ic], i) => ({ name, ic, at: cells[i] })), loot = shuffle(SKATT);
    let sub = cells[5], n = 0, miss = 0, help = false, busy = false, k = makeKurs(lv, sub, marks), start = sub;
    const draw = (msg = '') => {
      window.Aventyr.ubat = { sub, goal: k.goal }; // används av testerna
      const row = help ? k.goal[1] : -1;
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Ubåten</h1>
          <div class="mo-say"><p class="ask-q">${k.text}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-djup"><div class="va-sjo">${Array.from({ length: N * N }, (_, i) => { const x = i % N, y = Math.floor(i / N), m = marks.find((q) => q.at[0] === x && q.at[1] === y), me = sub[0] === x && sub[1] === y, st = start[0] === x && start[1] === y; return `<span class="${y === row ? 'lys' : ''}${st && !me ? ' start' : ''}">${m ? `<i>${m.ic}</i>` : ''}${me ? '<svg class="va-sub" viewBox="0 0 60 40" aria-label="Ubåten"><path d="M30 12V4h8" fill="none" stroke="#1D2342" stroke-width="3"/><ellipse cx="29" cy="24" rx="23" ry="12" fill="#F2C318" stroke="#1D2342" stroke-width="2.500"/><path d="M50 24l8-7v14z" fill="#F2C318" stroke="#1D2342" stroke-width="2"/><circle cx="19" cy="23" r="4" fill="#CFEAF0" stroke="#1D2342" stroke-width="2"/><circle cx="32" cy="23" r="4" fill="#CFEAF0" stroke="#1D2342" stroke-width="2"/></svg>' : ''}</span>`; }).join('')}</div>
            <div class="va-kompass">${Object.keys(DIR).map((d) => `<button type="button" class="btn k-${d}" data-d="${d}" aria-label="Åk ${DIR[d][2]}">${d === 'O' ? 'Ö' : d}</button>`).join('')}<button type="button" class="btn yellow k-dyk" id="ubDyk">Dyk!</button></div></div>
          ${lv === 'svar' ? `<p class="hint">${marks.map((m) => `${m.ic} ${m.name}`).join(' · ')}</p>` : ''}
          <p class="hint" id="ubMsg" aria-live="polite">${esc(msg) || `Skatt ${n + 1} av 4. N är norr, S är söder, Ö är öster och V är väster.`}</p>
          <button type="button" class="btn" id="ubHelp">Hjälp mig</button></section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#vaRead', view).addEventListener('click', () => speak(k.text));
      $('#ubHelp', view).addEventListener('click', () => { if (busy) return; help = true; const [dx, dy] = [k.goal[0] - sub[0], k.goal[1] - sub[1]], t = !dx && !dy ? 'Du är framme. Tryck på Dyk!' : `Raden som lyser är rätt. Härifrån ska du åka ${dy ? DIR[dy < 0 ? 'N' : 'S'][2] : DIR[dx > 0 ? 'O' : 'V'][2]}.`; draw(t); speak(t); });
      view.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { if (busy) return; const [dx, dy] = DIR[b.dataset.d], x = sub[0] + dx, y = sub[1] + dy; if (x < 0 || y < 0 || x >= N || y >= N) { draw('BONK! Där är bubblans vägg.'); return; } sub = [x, y]; draw(); }));
      $('#ubDyk', view).addEventListener('click', dyk);
    };
    const dyk = async () => {
      if (busy) return;
      if (sub[0] !== k.goal[0] || sub[1] !== k.goal[1]) { miss++; if (miss >= 2) help = true; const t = 'Bara sand här. Ubåten åker tillbaka till start. Läs kursen igen!'; sub = start; draw(t); speak(t); return; }
      busy = true; const t = `Du hittade ${loot[n]}!`; draw(t); speak(t);
      const box = $('.va-sjo', view);
      await AV.wait(AV.reduced() ? 150 : 2100);
      if (!box.isConnected) return; // barnet har lämnat skärmen
      busy = false; n++; miss = 0; help = false; start = sub;
      if (n < 4) { k = makeKurs(lv, sub, marks); draw(); speak(k.text); return; }
      const u = day('ubat'), first = u.day !== today();
      u.day = today(); u.n += 1; if (first) state.balls += 3; save();
      const coins = first ? AV.SD.earn(25, 'adv') : 0;
      await modal({ title: 'Upp till ytan!', fig: PR.avatar(TRAINER_LOOK['Ubåtskapten Sten'], 120), big: true, text: `Ni hittade ${loot.slice(0, 3).join(', ')} och ${loot[3]}. Kaptenen är rörd till tårar.${first ? ` Du får ${coins} mynt och 3 stjärnbollar.` : ''}` });
      renderMap();
    };
    draw(); speak(k.text);
  };

  // ---------- Bubbelbaren ----------
  const visitBar = () => vaShop({ who: 'Barbro', look: BARBRO, hello: `Hej ${ME.name}! Allt här är bubbligt. Även stolarna.`, food: 'Bubbelsaft', foodPrice: 15, foodText: 'BLUPP! Hela laget rapar bubblor och blir piggt igen.',
    more: VA().beats.erkant ? [['prat', 'Fråga om kaptenerna', (fig) => modal({ title: 'Barbro', fig, text: '"Båda två var här! De satt i varsin ände av baren och ritade på varsin jättemaskin. Sedan for de uppåt, mot Molntoppen. De beställde precis samma sak: varm choklad med två skedar."' })]] : [] });

  // ---------- Efter ledaren: skuggan utanför bubblan ----------
  const skuggan = async () => {
    const e = VA();
    await modal({ title: 'Det blir mörkt', big: true, text: 'Du och Marina skakar hand. Då skakar hela staden. Något enormt simmar förbi utanför bubblan. Det är större än tio valar, och två gula ögon öppnas en kort stund. Sedan är det borta.' });
    await modal({ title: 'Pärlledaren Marina', fig: PR.avatar(TRAINER_LOOK['Pärlledaren Marina'], 120), text: '"Kyogre", viskar Marina. "Havets jätte har sovit i tusen år. Någon stör den. Någon med en alldeles för stor regnmaskin! Och om havets jätte vaknar, vaknar kanske landets jätte också …"' });
    await modal({ title: `${plufs()} har bestämt sig`, pic: 351, html: brevHtml(), text: `${plufs()} klättrar upp på ditt huvud. Inte i mössan, utan ovanpå. Den håller brevet i famnen, försiktigt den här gången. Den ska lämna det. Hela vägen fram.` });
    e.beats.marina = true; save();
    await modal({ title: 'Moln-Malte i radion', fig: PR.avatar(MALTE_LOOK, 120), text: '"Prognosen för Molntoppen: molnigt. Det var lätt! Vänta, står det … två jättemaskiner där uppe? Kära lyssnare, ta in tvätten. Nu på en gång!"', buttons: [['ok', 'Upp till molnen!', 'yellow']] });
  };
  VA_STORY.korall = { win: skuggan, winBeat: 'marina' };

  VA_QUESTS.push(() => {
    const out = [], p = day('parla'), b = day('bubbel'), u = day('ubat'), n = pos();
    if (!VA().beats['arrive-korall']) return out;
    if (n >= 1 || p.n) out.push([p.day === today(), 'Göm pärlan', p.day === today() ? `Klart för i dag! Ditt rekord är ${+p.best || 0} i rad.` : 'Följ snäckan med pärlan. Fyra gånger ger pris.']);
    if (n >= 3 || b.n) out.push([b.day === today(), 'Bubbelord', b.day === today() ? 'Fiskarna är nöjda för i dag!' : 'Sätt ihop orden till meningar.']);
    if (n >= 6 || u.n) out.push([u.day === today(), 'Ubåten', u.day === today() ? 'Skattkistan är full för i dag!' : 'Styr med väderstreck och hitta fyra skatter.']);
    return out;
  });

  const ic = (d) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  Object.assign(MO_ICONS, {
    korbod: ic('<path d="M6 8h12l-2 13H8zM12 8l3-6M9 13h.01M13 16h.01"/>'),
    parlan: ic('<path d="M12 20C4 20 2 12 4 8c3-5 13-5 16 0 2 4 0 12-8 12zM12 20L7 6M12 20l5-14M12 20V4"/>'),
    bubbelord: ic('<circle cx="8" cy="14" r="5"/><circle cx="17" cy="8" r="4"/><circle cx="18" cy="18" r="2.500"/>'),
    ubat: ic('<ellipse cx="11" cy="14" rx="8" ry="4.500"/><path d="M19 14l3-3v6zM11 9V5h4M8 14h.01M13 14h.01"/>')
  });
  Object.assign(MO_COLOR, { korbod: '#D8688C', parlan: '#C2518B', bubbelord: '#3D8BEA', ubat: '#D19A12' });
  Object.assign(MO_SIDES, { korbod: visitBar, parlan: visitParla, bubbelord: visitOrd, ubat: visitUbat });
  AV.vaKorall = { makeKurs, MENING, SPAR, STALLEN, MARK, N }; // används av testerna
})();
