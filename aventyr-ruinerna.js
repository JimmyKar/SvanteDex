// Äventyret: akt 2, Ruinerna (PLAN.md Plan 23 steg 7). Jättestenen och Store starke Macke, Unown-väggen med ord att lägga,
// kammaren under Ruinerna (öppnas med 12 olika Unown-bokstäver) och Stenledaren Greta.
// Sparas i Morgonlandets state.extra: unown: { got: [bokstäver], day, words }, beats.macke, beats.akta, beats.larvitar, beats.greta.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, esc, speak, stopSpeaking, I, view, $, state, save, modal, ICON, TRAINER_LOOK, STEFAN_LOOK, stats,
    MO, MO_SIDES, MO_SHOW, MO_EXTRA, MO_BLOCK, MO_ARRIVE, MO_WIN, MO_ICONS, MO_COLOR, MO_QUESTS, helperIs, rnd } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();

  const MACKE = { skin: '#E3B08B', hairStyle: 'kort', hair: '#6B4423', head: null, shirt: '#E8483B', pants: '#3D5A8A', tall: true };
  const GRETA = { skin: '#F6D2B8', hairStyle: 'flator', hair: '#A86B3C', head: 'hjalm', headColor: '#B6A136', shirt: '#8E6C4A', pants: '#5A4632' };
  Object.assign(TRAINER_LOOK, {
    'Stenledaren Greta': GRETA,
    'Arkeologen Elsa': { skin: '#F1C7A8', hairStyle: 'knut', hair: '#2B2B2B', head: 'solhatt', headColor: '#C89B3C', face: 'glasogon', shirt: '#E9D9B0', pants: '#6B5A30' },
    'Grottkillen Oskar': { skin: '#B97C55', hairStyle: 'kort', hair: '#2B2B2B', head: 'hjalm', headColor: '#F2C318', shirt: '#5A6180', pants: '#2B2B2B' }
  });

  // Unown-bilder: A är 201.png, B–Z är 201-b.png … 201-z.png i PokéAPI:s sprites.
  const unownImg = (ch) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/201${ch.toLowerCase() === 'a' ? '' : '-' + ch.toLowerCase()}.png`;
  const tile = (ch, showLetter) => `<span class="ru-tile"><img src="${unownImg(ch)}" alt="${ch}">${showLetter ? `<b>${ch}</b>` : ''}</span>`;
  AV.unownTiles = (word, show = true) => `<div class="ru-slots">${[...word].map((c) => tile(c, show)).join('')}</div>`;
  const U = () => { const u = MO().unown = MO().unown || {}; u.got = Array.isArray(u.got) ? u.got : []; u.words = +u.words || 0; return u; };
  const OPEN_AT = 12;

  // ---------- Ankomst ----------
  MO_ARRIVE.ruin = async () => {
    await modal({ title: 'Ruinerna', text: 'Här står gamla stenhus som är tusentals år gamla. På väggarna finns konstiga tecken som ser ut som små Pokémon med ett öga.' });
  };

  // ---------- Jättestenen och Store starke Macke ----------
  const BOULDER_AT = 2;
  MO_EXTRA.ruin = (a, STOPS, mx, my) => {
    if (MO().beats.macke) return '';
    const p = STOPS[BOULDER_AT], q = STOPS[BOULDER_AT + 1];
    return `<span class="ru-boulder" style="left:${mx((p.x + q.x) / 2)}%;top:${my((p.y + q.y) / 2)}%" aria-hidden="true"></span>`;
  };
  const STRONG = [68, 67, 143, 76, 95, 208, 112, 248, 214, 217];
  MO_BLOCK.ruin = {
    at: BOULDER_AT, label: 'Flytta stenen', hint: 'En jättesten spärrar stigen.',
    done: () => !!MO().beats.macke,
    run: async () => {
      const fig = PR.avatar(MACKE, 130);
      await modal({ title: 'En jättesten!', text: 'En enorm sten har rullat ner och spärrar stigen. Den går inte att rubba! Vem kan ha rullat dit den?' });
      const helper = helperIs(STRONG);
      await modal({ title: 'Store starke Macke', fig, big: true,
        text: `Hej ${ME.name}! Jag är Store starke Macke. Jag lyfter tunga saker varje dag. Men den här stenen är tung även för mig! ${helper ? `Ser jag rätt? Du har ju ${BY_ID.get(helper.id).name} med dig! Kom, vi lyfter tillsammans.` : 'Om du räknar med mig, så klarar vi det tillsammans.'}`,
        buttons: [['ok', 'Vi kör!', 'yellow']] });
      if (!helper) {
        // Två räknefrågor: Macke räknar sina lyft
        for (let n = 0; n < 2; n++) {
          const s = PR.step('math');
          const x = s <= 1 ? 2 + rnd(4) : s <= 3 ? 10 + rnd(20) : 3 + rnd(7), y = s <= 1 ? 1 + rnd(4) : s <= 3 ? 5 + rnd(15) : 2 + rnd(8);
          const mult = s >= 4, right = mult ? x * y : x + y;
          const q = mult ? `Macke lyfter stenen ${x} gånger och varje gång räknar han till ${y}. Hur mycket räknar han sammanlagt?` : `Macke lyfter ${x} gånger, vilar och lyfter ${y} gånger till. Hur många lyft blev det?`;
          const set = new Set([right]); while (set.size < 3) set.add(Math.max(0, right + (rnd(2) ? 1 : -1) * (1 + rnd(mult ? 6 : 3))));
          for (let first = true; ; first = false) {
            const a = await modal({ title: `Räkna med Macke (${n + 1} av 2)`, fig, text: q, buttons: AV.shuffle([...set]).map((v) => [String(v), String(v), 'yellow']) });
            const ok = +a === right;
            if (first) PR.skillResult('math', ok);
            if (ok) break;
            await modal({ title: 'Store starke Macke', fig, text: 'Hoppsan, nästan! Räkna en gång till.', buttons: [['ok', 'Okej', 'yellow']] });
          }
        }
      }
      MO().beats.macke = true; save();
      if (window.Sfx) window.Sfx.play('catch');
      await modal({ title: 'Heeej … hopp!', fig, big: true,
        text: `${helper ? `Macke och ${BY_ID.get(helper.id).name}` : 'Macke'} lyfter stenen högt över huvudet och rullar bort den. Vägen är fri! "Tack för hjälpen, ${ME.name}. Men jag undrar vem som rullade dit den … Jag såg en sömnig typ i nattmössa här i går."` });
      renderMap();
    }
  };

  // ---------- Unown-väggen ----------
  // Ord att lägga med Unown-bokstäver (inga å, ä, ö: Unown har bara A–Z). [ord, ledtråd]
  const WORDS = {
    latt: [['SOL', 'Den lyser på himlen på dagen.'], ['HAV', 'Där simmar fiskar och valar.'], ['BOK', 'Den läser man i.'], ['MUS', 'Ett litet djur som piper.'],
      ['BIL', 'Den kör på vägen.'], ['TAK', 'Det sitter högst upp på ett hus.'], ['KO', 'Den säger mu.'], ['IS', 'Fruset vatten.'], ['UGGLA', 'En fågel som är vaken på natten.'],
      ['APA', 'Ett djur som klättrar i träd.'], ['FOT', 'Den har man skor på.'], ['NOS', 'Den luktar man med.'], ['REGN', 'Vatten som faller från himlen.'], ['ROS', 'En blomma som kan ha taggar.'], ['EK', 'Ett stort träd med ekollon.'],
      ['ZOO', 'Där bor många djur.'], ['WOK', 'En stor panna för stekt ris.'], ['TAXI', 'En bil som man betalar för att åka i.'], ['QUIZ', 'Ett spel med frågor.'],
      ['CYKEL', 'Den har två hjul och trampor.'], ['DAG', 'När solen lyser.'], ['JUL', 'Då kommer tomten.']],
    mellan: [['NATT', 'När det är mörkt ute och alla sover.'], ['LJUS', 'Det motsatta till mörker.'], ['KARTA', 'Den visar vägen.'], ['KLOCKA', 'Den visar vad tiden är.'],
      ['BUSKE', 'En liten växt där Pokémon gömmer sig.'], ['STEN', 'Hård och grå. Här finns det massor av dem.'], ['DRAKE', 'Ett stort djur som kan spruta eld.'], ['FJUN', 'Mjukt som Jumpluff.'],
      ['PIZZA', 'Mat med ost och tomat.'], ['HIMMEL', 'Där flyger fåglarna.'], ['VAGN', 'Den rullar efter tåget.'], ['WOK', 'En stor panna för stekt ris.'], ['QUIZ', 'Ett spel med frågor.'], ['YXA', 'Med den hugger man ved.']],
    svar: [['MORGON', 'När solen går upp och dagen börjar.'], ['DRAKFRUKT', 'En rosa frukt med svarta prickar inuti.'], ['KLOCKTORN', 'Där ringer Morgonklockan.'],
      ['LYKTA', 'Den lyser i mörkret när man bär den.'], ['SKUGGA', 'Den mörka formen som följer dig i solen.'], ['RUINER', 'Gamla stenhus, som här.'], ['NATTUGGLA', 'En fågel som är vaken när alla sover.'],
      ['BLIXT', 'Ett ljus som kommer med åskan.'], ['HJUL', 'Det rullar under tåget och cykeln.'], ['PIZZA', 'Mat med ost och tomat.'], ['WOKPANNA', 'I den steker man ris.'], ['QUIZ', 'Ett spel med frågor.'], ['VULKAN', 'Ett berg som kan spruta eld.']]
  };
  const WALL_LOOK = { skin: '#F1C7A8', hairStyle: 'knut', hair: '#2B2B2B', head: 'solhatt', headColor: '#C89B3C', face: 'glasogon', shirt: '#E9D9B0', pants: '#6B5A30' };
  const visitUnown = async () => {
    const u = U(), fig = PR.avatar(WALL_LOOK, 120);
    if (u.day === today()) {
      await modal({ title: 'Unown-väggen', fig, text: `Du har redan lagt orden i dag, ${ME.name}. Du har hittat ${u.got.length} olika Unown-bokstäver. Kom tillbaka i morgon, så har fler Unown ramlat ner!` });
      return;
    }
    const ans = await modal({ title: 'Unown-väggen', fig,
      text: `Arkeologen Elsa: Titta, ${ME.name}! Unown på väggen har ramlat ner. De ska sitta så att de bildar ord. Kan du sätta tillbaka dem? Läs ledtråden och tryck på bokstäverna i rätt ordning.`,
      buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    // Helst ord med bokstäver man inte har hittat än, så att samlingen växer varje dag
    const lvl = PR.textLevel(), got = U().got, fresh = (w) => new Set([...w].filter((ch) => !got.includes(ch))).size;
    const list = AV.shuffle([...WORDS[lvl]]).sort((x, y) => fresh(y[0]) - fresh(x[0])).slice(0, 3);
    let i = 0;
    const next = () => { if (i < list.length) renderWord(list[i++], next); else finish(); };
    next();
  };
  const renderWord = ([word, clue], next) => {
    stopSpeaking();
    const lvl = PR.textLevel(), show = lvl !== 'svar';
    const letters = AV.shuffle([...word].map((ch, k) => ({ ch, k })));
    let typed = 0;
    if (window.Aventyr) window.Aventyr.word = word; // används av testerna
    const draw = () => {
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="ruBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel ru-box"><h1>Unown-väggen</h1>
          <div class="mo-say"><p class="read-text">${esc(clue)}</p><button type="button" class="btn round" id="ruRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="ru-slots">${[...word].map((ch, k) => k < typed ? tile(ch, true) : '<span class="ru-tile empty"></span>').join('')}</div>
          <div class="ru-pool">${letters.map((l, k) => l.used ? '<span class="ru-tile gone"></span>' : `<button type="button" class="ru-pick" data-k="${k}">${tile(l.ch, show)}</button>`).join('')}</div>
          <p class="hint">${show ? 'Tryck på bokstäverna i rätt ordning.' : 'Svårt läge: titta noga på Unown. Varje Unown ser ut som en bokstav.'}</p>
        </section>`;
      $('#ruBack', view).addEventListener('click', renderMap);
      $('#ruRead', view).addEventListener('click', () => speak(clue));
      view.querySelectorAll('.ru-pick').forEach((b) => b.addEventListener('click', async () => {
        const l = letters[+b.dataset.k];
        if (l.ch === word[typed]) {
          l.used = true; typed++;
          if (typed === word.length) {
            draw();
            const u = U();
            for (const ch of word) if (!u.got.includes(ch)) u.got.push(ch);
            u.words += 1; save();
            if (window.Sfx) window.Sfx.play('coin');
            speak(`Rätt! ${word}`);
            await modal({ title: `${word}!`, text: 'Rätt ord! Unown blinkar glatt och klättrar upp på väggen igen.', buttons: [['ok', 'Nästa!', 'yellow']] });
            next(); return;
          }
          draw();
        } else {
          b.classList.add('ru-wrong'); speak('Inte den. Försök igen!');
          setTimeout(() => b.classList.remove('ru-wrong'), 600);
        }
      }));
    };
    draw();
    speak(clue);
  };
  const finish = async () => {
    const u = U(), e = MO();
    u.day = today(); state.balls += 2; save();
    const coins = AV.SD.earn(15, 'adv');
    await modal({ title: 'Alla ord är klara!', text: `Du fick ${coins} mynt och 2 stjärnbollar. Du har hittat ${u.got.length} olika Unown-bokstäver.${u.got.length >= OPEN_AT ? '' : ` När du har ${OPEN_AT} händer något …`}`, buttons: [['ok', 'Bra!', 'yellow']] });
    if (!e.beats.akta) {
      e.beats.akta = true; save();
      await modal({ title: 'Väggen lyser!', cls: 'mo-dark-card', html: `<div class="ru-slots ru-glow">${[...'AKTA'].map((c) => tile(c, true)).join('')}</div><div class="ru-slots ru-glow">${[...'NATTEN'].map((c) => tile(c, true)).join('')}</div>`,
        text: 'Plötsligt blir det mörkt i ruinen. Unown på väggen börjar lysa och flyttar sig av sig själva. De bildar två ord …', buttons: [['ok', 'Akta natten?', 'yellow']] });
      await modal({ title: 'Farfar Stefan', fig: PR.avatar(STEFAN_LOOK, 120), text: `Akta natten … Det låter inte bra, ${ME.name}. Fyren som slocknade, ögonen i skogen, och nu det här. Vi måste ta reda på vad som händer i Morgonlandet.` });
    }
    if (u.got.length >= OPEN_AT && !e.beats.kammare) {
      e.beats.kammare = true; save();
      await modal({ title: 'Det mullrar!', text: 'Golvet skakar. En gammal stendörr glider upp i marken, och en trappa leder ner i mörkret. Kammaren under Ruinerna har öppnats!' });
    }
    renderMap();
  };

  // ---------- Kammaren under Ruinerna (hemlighet mitt i spelet) ----------
  MO_SHOW.kammare = () => U().got.length >= OPEN_AT;
  const visitKammare = async () => {
    const e = MO();
    await modal({ title: 'Kammaren', cls: 'mo-dark-card',
      text: 'Du går nerför trappan. Det är kallt och tyst. På väggen finns en gammal målning: en man med en lykta som vaktar natten. Under står det NATTVÄKTAREN. Han ser väldigt ensam ut.' });
    if (!e.beats.larvitar) {
      const ans = await modal({ title: 'Något rör sig …', pic: 246, text: 'Längst in i kammaren sover en liten grön Pokémon. Den vaknar och tittar på dig. Det är Larvitar! Vill du försöka fånga den?',
        buttons: [['nej', 'Låt den sova'], ['ja', 'Ja!', 'yellow']] });
      if (ans !== 'ja') return;
      AV.renderWild({ id: 246, w: 1, lvl: 18, sure: true, label: 'Kammarens Pokémon', done: () => { e.beats.larvitar = true; save(); } });
      return;
    }
    await modal({ title: 'Kammaren', text: 'Målningen av nattväktaren tittar ner på dig. Vem var han? Och varför var han så ensam?' });
  };

  // ---------- Stenledaren Greta ----------
  MO_WIN.ruin = async () => {
    const e = MO();
    if (e.beats.greta) return;
    e.beats.greta = true; save();
    await modal({ title: 'Stenledaren Greta', fig: PR.avatar(GRETA, 120),
      text: `Du är stark, ${ME.name}! Har du sett väggen som säger AKTA NATTEN? Det sägs att för hundra år sedan fanns en nattväktare här. När han försvann blev nätterna längre och mörkare. Nu händer det igen …` });
  };

  // ---------- Kartan: ikoner, färger och uppdrag ----------
  Object.assign(MO_ICONS, {
    unown: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><circle cx="12" cy="11" r="5"/><circle cx="12" cy="11" r="1.8" fill="#fff"/><path d="M12 16v5M7 7L4 4M17 7l3-3"/></svg>',
    kammare: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M4 20h16M6 20v-4h4v-4h4v-4h4"/></svg>'
  });
  Object.assign(MO_COLOR, { unown: '#4C5A6E', kammare: '#120E1F' });
  Object.assign(MO_SIDES, { unown: visitUnown, kammare: visitKammare });
  AV.MO_CATCH.push([[246], 'Ruinerna: kammaren (tolv Unown-bokstäver)']);
  MO_QUESTS.push(() => {
    const e = MO();
    if (!e.beats['arrive-ruin']) return [];
    const u = U(), out = [];
    if (!e.beats.macke) out.push([false, 'Jättestenen', 'En sten spärrar stigen i Ruinerna. Kanske kan någon stark hjälpa till?']);
    out.push([u.day === today(), 'Unown-väggen', u.day === today() ? 'Klar för i dag!' : `Lägg tre ord med Unown. Du har ${u.got.length} av 26 bokstäver.`]);
    out.push([!!e.beats.larvitar, 'Kammaren', u.got.length >= OPEN_AT ? (e.beats.larvitar ? 'Du har varit i kammaren.' : 'Kammaren under Ruinerna är öppen!') : `Öppnas när du har ${OPEN_AT} olika Unown-bokstäver.`]);
    return out;
  });
})();
