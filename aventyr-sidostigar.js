// Äventyret: sidostigar, hyddor, spår och Dagens spår.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const {
    SD, ME, PR, LV, BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, wordsHtml, shuffle, markSeen, view,
    toast, $, wait, reduced, make, healAll, state, save, area, isNight, caughtCount, pill, modal, TYPE_ROWS
  } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const renderWild = fwd('renderWild');

  // ---------- Sidostigar och hyddor (PLAN.md steg 1) ----------
  const EX = () => { state.extra = state.extra || {}; state.extra.quest = state.extra.quest || {}; return state.extra; };
  const LOTTA_LOOK = { skin: '#F6D2B8', hairStyle: 'knut', hair: '#D5D8E0', head: null, face: 'glasogon', shirt: '#E8679E', pants: '#6B4423', neck: '#5FAE48' };
  const HUT = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>';
  const HUGO_LOOK = { skin: '#F6D2B8', hairStyle: 'spretigt', hair: '#A86B3C', head: 'keps', headColor: '#5FAE48', shirt: '#FFC93C', pants: '#3D5A8A', pantsStyle: 'shorts' };
  const PAWS = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#7A5A00"><ellipse cx="8" cy="15" rx="3" ry="4"/><ellipse cx="16" cy="9" rx="3" ry="4"/><circle cx="5" cy="10" r="1.3"/><circle cx="8" cy="9" r="1.3"/><circle cx="13" cy="4" r="1.3"/><circle cx="16" cy="3.2" r="1.3"/></svg>';
  // Spår: tre steg med ledtrådar. Texten väljs efter läsnivån. Första svaret är rätt.
  const TRAILS = {
    'skog-pika': [
      { latt: 'Spåren går till ett träd.', mellan: 'De gula spåren går förbi en sten. Sedan går de fram till ett stort träd.', svar: 'De små gula fotspåren slingrar sig förbi en mossig sten. Sedan fortsätter de hela vägen fram till ett stort, gammalt träd.', opts: ['Trädet', 'Stenen', 'Bäcken'] },
      { latt: 'Nu går spåren till en bäck.', mellan: 'Vid trädet svänger spåren. De går ner till en liten bäck.', svar: 'Bakom trädet svänger spåren åt höger. Där hör du vatten porla, för spåren leder ner till en liten bäck.', opts: ['Bäcken', 'Huset', 'Berget'] },
      { latt: 'Spåren slutar vid en buske.', mellan: 'Över bäcken ligger en bro. Efter bron slutar spåren vid en buske.', svar: 'Du går över bäcken på en smal bro. På andra sidan slutar spåren vid en buske som prasslar och gnistrar.', opts: ['Busken', 'Bron', 'Stenen'] }
    ]
  };
  TRAILS['strand-lapras'] = [
    { latt: 'Båten åker till en fyr.', mellan: 'Kapten Sara styr båten ut på havet. Först åker ni till en röd och vit fyr.', svar: 'Kapten Sara vrider på ratten, och båten guppar ut på det blå havet. Först seglar ni fram till en hög fyr med röda och vita ränder.', opts: ['Fyren', 'Bron', 'Skogen'] },
    { latt: 'Sedan ser du en ö.', mellan: 'Efter fyren ser du en liten ö med palmer. Dit åker ni!', svar: 'När fyren är bakom er dyker en liten ö upp långt bort. Den har vit sand och tre gröna palmer, och dit styr Kapten Sara.', opts: ['Ön', 'Fyren', 'Molnet'] }
  ];
  TRAILS['grotta-clefairy'] = [
    { latt: 'Kristallerna lyser vid en sjö.', mellan: 'Det glittrar i mörkret. Kristallerna leder ner till en mörk sjö.', svar: 'I mörkret glittrar små lila kristaller. De bildar en stig som leder ner till en stilla, svart sjö.', opts: ['Sjön', 'Stegen', 'Tunneln'] },
    { latt: 'Nu går du in i en tunnel.', mellan: 'Vid sjön finns en smal tunnel. Kristallerna lyser där inne.', svar: 'Bredvid sjön öppnar sig en smal tunnel. Längst in lyser kristallerna starkare än någonsin.', opts: ['Tunneln', 'Sjön', 'Berget'] },
    { latt: 'I slutet finns en stor sten.', mellan: 'Tunneln slutar vid en stor rund sten som lyser som månen.', svar: 'Tunneln slutar i en rund grotta. Mitt i den ligger en stor sten som skimrar som månen.', opts: ['Stenen', 'Tunneln', 'Sjön'] }
  ];
  const SIXTEN_LOOK = { skin: '#FBE0CC', hairStyle: 'kort', hair: '#F3D27C', head: 'hjalm', headColor: '#F2C318', shirt: '#E8483B', pants: '#1D2342' };
  const CRYSTAL = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#C9B6FF" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2l5 6-5 14-5-14z"/><path d="M7 8h10" fill="none"/></svg>';
  TRAILS['himmel-ballong'] = [
    { latt: 'Ballongen flyger till ett moln.', mellan: 'Morfar tänder elden, och ballongen stiger. Den flyger mot ett stort, vitt moln.', svar: 'Morfar Anders tänder brännaren, och den randiga ballongen stiger mot himlen. Först flyger ni rakt mot ett stort, mjukt moln.', opts: ['Molnet', 'Berget', 'Sjön'] },
    { latt: 'Nu flyger ni till en regnbåge.', mellan: 'Efter molnet syns en regnbåge. Morfar styr ballongen dit.', svar: 'När ni kommer ut ur molnet glittrar en stor regnbåge framför er. Morfar ler och styr ballongen rakt mot den.', opts: ['Regnbågen', 'Molnet', 'Tornet'] },
    { latt: 'Sist kommer ni till ett torn.', mellan: 'Bakom regnbågen står ett högt torn av moln. Där landar ni.', svar: 'Bakom regnbågen reser sig ett högt torn av moln. Morfar sänker ballongen försiktigt och landar på toppen.', opts: ['Tornet', 'Regnbågen', 'Bron'] }
  ];
  const BALLOON = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M12 2a7 7 0 0 0-7 7c0 4 4 7 5 8h4c1-1 5-4 5-8a7 7 0 0 0-7-7z"/><path d="M10 17l.5 3h3l.5-3M9 3.5c-1 3-1 8 1 13.5M15 3.5c1 3 1 8-1 13.5"/></svg>';
  // Fågelholken: hjälp Pidgey-ungarna hem (PLAN.md steg C2)
  const NANNA_LOOK = { skin: '#FBE0CC', hairStyle: 'tvatofsar', hair: '#E0A43A', head: 'solhatt', headColor: '#F6E7B8', shirt: '#5FAE48', pants: '#6B4423' };
  const NEST = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13c2 6 16 6 18 0z"/><path d="M5 13c1-2 3-1 4-2M19 13c-1-2-3-1-4-2"/><circle cx="12" cy="9" r="3"/></svg>';
  const NEST_COLORS = [['röda', 'rött', '#E8483B'], ['blå', 'blått', '#3D8BEA'], ['gula', 'gult', '#F2C318'], ['gröna', 'grönt', '#5FAE48']];
  const visitNest = async (sd) => {
    const fig = PR.avatar(NANNA_LOOK, 120);
    const done = (EX().trail || {})[sd.id];
    const ans = await modal({ title: 'Kusin Nanna', fig, pic: 16, text: done ? `Hej ${ME.name}! Ungarna mår bra. Vill du hjälpa nya ungar hem?` : `Hej ${ME.name}! Tre små Pidgey-ungar har tappat bort sig. Kan du läsa var de bor och hjälpa dem hem?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag hjälper!', 'yellow']] });
    if (ans !== 'ja') return;
    for (let k = 0; k < 3; k++) {
      const cols = shuffle(NEST_COLORS.slice()).slice(0, LV() === 'latt' ? 2 : 3), [def, ind] = cols[0], other = cols[1][0];
      const clue = { latt: `Ungen bor i det ${def} boet.`, mellan: `Ungen bor i boet som är ${ind}. Det sitter högt upp i trädet.`, svar: `Ungen bor inte i det ${other} boet. Den bor i boet som är ${ind}, högst upp i trädet.` }[LV()] || '';
      for (;;) {
        const pick = await modal({ title: `Unge ${k + 1} av 3`, pic: 16, text: clue, buttons: shuffle(cols.slice()).map(([d, , c]) => [d, `<span class="nest-dot" style="background:${c}"></span>Det ${d} boet`, 'yellow']) });
        if (pick === def) break;
        await modal({ title: 'Pip?', text: 'Där bor inte ungen. Läs en gång till!', buttons: [['ok', 'Okej', 'yellow']] });
      }
      toast('Pip pip! Ungen är hemma.'); speak('Pip pip!');
    }
    if (!done) {
      EX().trail = EX().trail || {}; EX().trail[sd.id] = true;
      state.balls += 3;
      const c = SD.earn(30, 'adv'); save();
      await modal({ title: 'Alla ungar är hemma!', fig, big: true, text: `Tack, ${ME.name}! Pidgey-mamma ger dig 3 stjärnbollar och ${c} mynt.`, buttons: [['ok', 'Pip pip!', 'yellow']] });
    } else await modal({ title: 'Alla ungar är hemma!', fig, text: 'Du är en riktig fågelvän!', buttons: [['ok', 'Pip pip!', 'yellow']] });
    renderMap();
  };
  TRAILS['spok-lykta'] = [
    { latt: 'Tänd lyktan vid grinden.', mellan: 'Spöket Bu viskar: Den första lyktan hänger vid den gamla grinden.', svar: 'Spöket Bu svävar fram och viskar: Den första lyktan hänger vid den gamla, gnisslande grinden. Tänd den, så ser vi vägen!', opts: ['Grinden', 'Brunnen', 'Stubben'] },
    { latt: 'Nu går du till brunnen.', mellan: 'Nästa lykta står vid brunnen. Där plaskar det lite.', svar: 'Ljuset från grinden visar en stig till en gammal brunn. Där står nästa lykta, och nere i vattnet plaskar det lite.', opts: ['Brunnen', 'Grinden', 'Huset'] },
    { latt: 'Sist går du till stubben.', mellan: 'Den sista lyktan står på en stor stubbe. Där är det mörkast.', svar: 'Den sista lyktan står på en stor, mossig stubbe mitt i skogen. Där är det så mörkt att man knappt ser sina egna fötter.', opts: ['Stubben', 'Brunnen', 'Bron'] }
  ];
  const LANTERN = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M9 3h6M12 3v2M7 8a5 3 0 0 1 10 0v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M12 11c1 1.5 1.5 2.5 0 4-1.5-1.5-1-2.5 0-4z" fill="#FFE27A" stroke="none"/></svg>';
  const BU_LOOK = { skin: '#F4F2FA', hairStyle: 'kort', hair: '#F4F2FA', head: null, shirt: '#F4F2FA', pants: '#F4F2FA', back: '#F4F2FA', backType: 'cape' };
  // Det hemsökta huset: Gastly leker kurragömma (PLAN.md steg C3)
  const HOUSE = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-4h4v4M8 12h2M14 12h2"/></svg>';
  const ROOMS = [
    ['Köket', 'Gastly gömmer sig i köket.', 'Det skramlar med kastruller. Gastly gömmer sig där man lagar mat.', 'Det luktar nybakat bröd, och kastrullerna skramlar. Gastly gömmer sig i rummet där man lagar mat.'],
    ['Vinden', 'Gastly gömmer sig på vinden.', 'Golvet knarrar högst upp i huset. Gastly gömmer sig bland gamla lådor där.', 'Det är dammigt och golvet knarrar högst upp under taket. Där, bland gamla lådor, gömmer sig Gastly.'],
    ['Källaren', 'Gastly gömmer sig i källaren.', 'Det är kallt och mörkt längst ner i huset. Där gömmer sig Gastly.', 'Längst ner under huset är det kallt och fuktigt. Gastly gömmer sig där bland syltburkarna.'],
    ['Badrummet', 'Gastly gömmer sig i badrummet.', 'Det droppar från en kran. Gastly gömmer sig där man tvättar sig.', 'Det droppar från kranen och spegeln är immig. Gastly gömmer sig i rummet där man borstar tänderna.']
  ];
  const visitHouse = async (sd) => {
    const fig = PR.avatar(BU_LOOK, 120);
    const done = (EX().trail || {})[sd.id];
    const ans = await modal({ title: 'Det hemsökta huset', pic: 92, text: done ? 'Gastly vill leka kurragömma igen! Vill du leta?' : `Bu! Det är Gastly. Vill du leka kurragömma, ${ME.name}? Läs ledtråden och hitta mig!`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag letar!', 'yellow']] });
    if (ans !== 'ja') return;
    for (let k = 0; k < 3; k++) {
      const rooms = shuffle(ROOMS.slice()).slice(0, LV() === 'latt' ? 2 : 3), room = rooms[0];
      const clue = room[LV() === 'latt' ? 1 : LV() === 'svar' ? 3 : 2];
      for (;;) {
        const pick = await modal({ title: `Leta ${k + 1} av 3`, pic: 92, text: clue, buttons: shuffle(rooms.slice()).map((r) => [r[0], r[0], 'yellow']) });
        if (pick === room[0]) break;
        await modal({ title: 'Tomt!', text: 'Ingen Gastly här. Läs ledtråden igen!', buttons: [['ok', 'Okej', 'yellow']] });
      }
      toast('Hittad! Hihi!'); speak('Hittad! Hihi!');
    }
    if (!done) {
      EX().trail = EX().trail || {}; EX().trail[sd.id] = true; save();
      await modal({ title: 'Du hittade Gastly tre gånger!', pic: 93, big: true, text: 'Gastly ropar på sin stora bror Haunter. Haunter vill följa med dig!', buttons: [['ok', 'Fånga!', 'yellow']] });
      renderWild({ id: 93, lvl: 28, w: 1, sure: true });
      return;
    }
    await modal({ title: 'Hittad!', pic: 92, text: 'Du är bäst på kurragömma!', buttons: [['ok', 'Hihi!', 'yellow']] });
    renderMap();
  };
  TRAILS['skog-bikupa'] = [
    { latt: 'Gå förbi blommorna.', mellan: 'Beedrill vaktar bikupan. Smyg tyst förbi blommorna.', svar: 'Beedrill surrar argt kring bikupan. Smyg i stället tyst förbi de gula blommorna, så märker de ingenting.', opts: ['Blommorna', 'Bikupan', 'Stenen'] },
    { latt: 'Nu går du till trädet.', mellan: 'Bakom blommorna står ett gammalt träd. Gå dit och göm dig.', svar: 'Bakom blommorna står ett gammalt, ihåligt träd. Göm dig bakom stammen tills Beedrill har flugit förbi.', opts: ['Trädet', 'Bikupan', 'Bäcken'] },
    { latt: 'Titta i busken.', mellan: 'Nu hörs ett klickande ljud från busken. Där är något!', svar: 'Plötsligt hörs ett högt klickande ljud från en tät buske. Något med stora klor gömmer sig där.', opts: ['Busken', 'Bikupan', 'Trädet'] }
  ];
  TRAILS['vulkan-lava'] = [
    { latt: 'Hoppa på den platta stenen.', mellan: 'Lavan bubblar. Hoppa bara på stenar som är platta och svala.', svar: 'Lavan bubblar och fräser mellan stenarna. Hoppa bara på den platta stenen, för de andra är vassa eller glödheta.', opts: ['Den platta', 'Den vassa', 'Den heta'] },
    { latt: 'Nu hoppar du på den gråa stenen.', mellan: 'Nästa sten ska vara grå. De röda stenarna är för heta.', svar: 'Nästa hopp är långt. Sikta på den gråa stenen, för de röda glöder fortfarande av värme.', opts: ['Den gråa', 'Den röda', 'Den gula'] },
    { latt: 'Sist hoppar du till gräset.', mellan: 'På andra sidan lavan växer lite grönt gräs. Hoppa dit!', svar: 'På andra sidan lavafloden växer en liten fläck grönt gräs. Där står något och stampar med glödande hovar.', opts: ['Gräset', 'Lavan', 'Röken'] }
  ];
  TRAILS['himmel-bro'] = [
    { latt: 'Gå på den röda färgen.', mellan: 'Bron har sju färger. Börja på den röda färgen längst ut.', svar: 'Regnbågsbron lyser i sju färger. Kapten Sara säger att man alltid ska börja på den röda färgen längst ut.', opts: ['Röd', 'Blå', 'Grön'] },
    { latt: 'Nu går du på den gula.', mellan: 'Efter rött och orange kommer gult. Gå på den gula färgen.', svar: 'Efter röd och orange kommer en solgul rand. Gå försiktigt på den gula färgen, för den är lite hal.', opts: ['Gul', 'Lila', 'Röd'] },
    { latt: 'Sist går du på den lila.', mellan: 'Den sista färgen är lila. Där tar bron slut.', svar: 'Längst bort, där bron tar slut, lyser den lila färgen. Där blinkar något som ser ut som en liten dator.', opts: ['Lila', 'Gul', 'Grön'] }
  ];
  TRAILS['spok-glanta'] = [
    { latt: 'Gå mot månen.', mellan: 'Månen lyser mellan träden. Gå mot ljuset.', svar: 'Fullmånen lyser silvrigt mellan de svarta träden. Följ det mjuka ljuset in i skogen.', opts: ['Månen', 'Brunnen', 'Grinden'] },
    { latt: 'Nu hör du en sång.', mellan: 'Någon sjunger en fin sång. Gå dit där sången hörs.', svar: 'Plötsligt hörs en lågmäld, vacker sång. Gå tyst mot sången, så skräms ingen bort.', opts: ['Sången', 'Vinden', 'Ugglan'] },
    { latt: 'Titta i gläntan!', mellan: 'Framför dig ligger en rund glänta. Där dansar någon!', svar: 'Framför dig öppnar sig en rund glänta i månskenet. Där dansar några rosa Pokémon i en ring.', opts: ['Gläntan', 'Stubben', 'Grinden'] }
  ];
  const SARA_LOOK = { skin: '#B97C55', hairStyle: 'langt', hair: '#2B2B2B', head: 'keps', headColor: '#FFFFFF', headEmblem: 'stjarna', shirt: '#FFFFFF', shirtPattern: 'randbla', pants: '#1D2342' };
  const BOAT = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h18l-3 5H6z"/><path d="M12 3v12M12 4l6 9h-6"/></svg>';
  const renderTrail = (sd) => {
    stopSpeaking();
    const steps = sd.steps || TRAILS[sd.id];
    let k = 0, busy = false;
    const draw = () => {
      const st = steps[k], text = st[LV()] || st.mellan;
      const opts = shuffle(LV() === 'latt' ? st.opts.slice(0, 2) : st.opts.slice());
      view.innerHTML = `
        <div class="bar"><button type="button" class="btn" id="back">${I.back}Till stigen</button>${pill(`Steg ${k + 1} av ${steps.length}`)}</div>
        <div class="ask trail-ask">
          <h1>${sd.h1 || 'Följ de gula spåren!'}</h1>
          <div class="trail-paws">${(sd.guide ? STAR.replace('#fff', sd.color || '#E9A23B') : sd.lantern ? LANTERN.replace('#fff', '#9B7FE6') : sd.balloon ? BALLOON.replace('#fff', '#E8483B') : sd.boat ? BOAT.replace('#fff', '#3D8BEA') : sd.crystal ? CRYSTAL.replace('#fff', '#7B4FD6') : PAWS).repeat(k + 1)}</div>
          <div class="panel ask-card">
            <div class="ask-top"><span>Läs ledtråden.</span><button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
            <p class="read-text${LV() === 'latt' ? ' big-read' : ''}">${wordsHtml(text)}</p>
            <p class="ask-q">${sd.ask || 'Vart går du?'}</p>
          </div>
          <div class="ask-opts">${opts.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
          <div class="feedback" id="fb" aria-live="polite"></div>
        </div>`;
      const words = [...view.querySelectorAll('.w')];
      const clear = () => words.forEach((w) => w.classList.remove('hl'));
      $('#read', view).addEventListener('click', () => speak(`${text} ${sd.ask || 'Vart går du?'}`, {
        onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
      words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
      $('#back', view).addEventListener('click', renderMap);
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const fb = $('#fb', view);
        if (!st.rec) { st.rec = true; PR.skillResult('read', b.dataset.o === st.opts[0]); }
        if (b.dataset.o !== st.opts[0]) {
          b.classList.add('wrong'); b.disabled = true;
          fb.className = 'feedback'; const oops = sd.lantern ? 'Där finns ingen lykta. Läs igen!' : sd.boat || sd.balloon ? 'Hoppsan, dit ska vi inte. Läs igen!' : 'Hoppsan, spåren tar slut här. Försök igen!';
          fb.textContent = oops; speak(oops); return;
        }
        busy = true; b.classList.add('right');
        fb.className = 'feedback good'; fb.textContent = sd.lantern ? 'Rätt! Lyktan tänds.' : sd.balloon ? 'Rätt! Ballongen flyger vidare.' : sd.boat ? 'Rätt! Båten åker vidare.' : sd.crystal ? 'Rätt! Kristallerna lyser vidare.' : 'Rätt! Spåren fortsätter.'; speak('Rätt!');
        await wait(reduced() ? 200 : 1100); busy = false;
        if (++k < steps.length) { draw(); return; }
        const [id, lvl] = sd.prize;
        await modal({ title: sd.found || 'Det gnistrar i busken …', text: `Det är ${BY_ID.get(id).name}! Svara rätt, så kan du fånga den.`, pic: id, buttons: [['ok', 'Fånga!', 'yellow']] });
        renderWild({ id, lvl, w: 1, sure: true, done: () => { if (sd.onDone) { sd.onDone(); return; } EX().trail = EX().trail || {}; EX().trail[sd.id] = true; } });
      }));
    };
    draw();
  };
  // Snorlax sover på en sidostig (PLAN.md steg 3). Skogvaktare Olle varnar.
  const OLLE_LOOK = { skin: '#E3B08B', hairStyle: 'kort', hair: '#6B4423', head: 'solhatt', headColor: '#8E6C4A', shirt: '#2F6E22', pants: '#6B4423', back: '#8E6C4A', backType: 'pack' };
  const ZZZ = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h6l-6 7h6M13 4h5l-5 6h5"/></svg>';
  const WAKE = {
    latt: 'Snorlax gillar mat.',
    mellan: 'Snorlax sover nästan hela dagen. Men om någon säger ordet mat, vaknar den direkt!',
    svar: 'Snorlax kan sova i flera dagar, och inte ens åska väcker den. Men om någon viskar ordet mat, slår den upp ögonen direkt!'
  };
  const visitSleeper = async (sd) => {
    const fig = PR.avatar(OLLE_LOOK, 120), [id, lvl] = sd.prize;
    if ((EX().trail || {})[sd.id]) { await modal({ title: 'Skogvaktare Olle', fig, text: `Tack för hjälpen, ${ME.name}! Nu är stigen fri igen.` }); return; }
    const ans = await modal({ title: 'Skogvaktare Olle', fig, text: `Hej ${ME.name}! En jättestor Snorlax sover mitt på stigen. Ingen kommer förbi. Kan du väcka den?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag försöker!', 'yellow']] });
    if (ans !== 'ja') return;
    const opts = LV() === 'latt' ? ['Mat', 'Sång'] : ['Mat', 'Sång', 'Regn'];
    for (;;) {
      const pick = await modal({ title: 'Snorlax sover … Zzz', pic: id, text: WAKE[LV()] || WAKE.mellan, html: '<p class="ask-q">Vad ska du ropa?</p>', buttons: shuffle(opts.slice()).map((o) => [o, o, 'yellow']) });
      if (pick === 'Mat') break;
      await modal({ title: 'Snark …', text: 'Snorlax sover vidare. Läs en gång till och försök igen!', buttons: [['ok', 'Okej', 'yellow']] });
    }
    await modal({ title: 'Snorlax vaknar!', text: 'Den gäspar och sträcker på sig. Svara rätt, så kan du fånga den!', pic: id, buttons: [['ok', 'Fånga!', 'yellow']] });
    renderWild({ id, lvl, w: 1, sure: true, done: () => { EX().trail = EX().trail || {}; EX().trail[sd.id] = true; } });
  };

  // Fiskar-Fabbe och fiskespelet (PLAN.md steg 4)
  const FABBE_LOOK = { skin: '#E3B08B', hairStyle: 'kort', hair: '#D5D8E0', head: 'mossa', headColor: '#E8483B', shirt: '#FFC93C', pants: '#3D5A8A', neck: '#3D8BEA' };

  // Farfar Stefan och fossilerna (PLAN.md steg 6)
  const STEFAN_LOOK = { skin: '#F6D2B8', hairStyle: 'kort', hair: '#D5D8E0', head: 'hjalm', headColor: '#F2C318', face: 'glasogon', shirt: '#3D5A8A', shirtPattern: 'rand', pants: '#6B5A30' };
  const PICK = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L14 10"/><path d="M8 5c5-2 9 0 12 4-4-1-7-1-10 1z"/></svg>';
  const DIG_WORDS = { latt: ['skal', 'sol', 'bil', 'hus'], mellan: ['skal', 'sten', 'sand', 'snö', 'sjö', 'spik'], svar: ['skal', 'skall', 'stal', 'sal', 'skala', 'smal'] };
  const guide = (k) => ({ stefan: ['Farfar Stefan', STEFAN_LOOK], hedda: ['Hedda', HEDDA_LOOK], fabbe: ['Fiskar-Fabbe', FABBE_LOOK], lotta: ['Farmor Lotta', LOTTA_LOOK], hannes: ['Hannes', HANNES_LOOK], sara: ['Kapten Sara', SARA_LOOK], bu: ['Spöket Bu', BU_LOOK], olof: ['Morbror Olof', OLOF_LOOK] })[k];
  const renderDig = (sd) => {
    const D = Object.assign({ who: 'Farfar Stefan', thing: 'fossilet', title: 'Gräv efter fossiler', choices: [[138, 'Omanyte'], [140, 'Kabuto']], foundTitle: 'Du hittade ett fossil!', foundText: 'Farfar Stefan kan väcka det till liv. Vilken Pokémon vill du ha?', after: 'Farfar Stefan väckte fossilet.', lvl: 12 }, sd.dig || {});
    const Thing = D.thing[0].toUpperCase() + D.thing.slice(1);
    stopSpeaking();
    const words = shuffle(DIG_WORDS[LV()] || DIG_WORDS.mellan);
    const target = words[Math.floor(Math.random() * words.length)];
    const clue = { latt: `Gräv vid ordet ${target}.`, mellan: `${D.who} tror att ${D.thing} ligger under stenen där det står ${target}.`, svar: `${D.who} har läst i sin gamla karta. ${Thing} ska ligga under stenen där det står ${target}. Läs noga, för orden är lika!` }[LV()] || '';
    let busy = false;
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Till stigen</button></div>
      <div class="ask">
        <h1>${D.title}</h1>
        <div class="panel ask-card">
          <div class="ask-top"><span>Läs ledtråden.</span><button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
          <p class="read-text${LV() === 'latt' ? ' big-read' : ''}">${wordsHtml(clue)}</p>
        </div>
        <div class="dig-grid">${words.map((w) => `<button type="button" class="dig-rock" data-w="${esc(w)}"><span>${esc(w)}</span></button>`).join('')}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </div>`;
    const ws = [...view.querySelectorAll('.w')];
    const clear = () => ws.forEach((w) => w.classList.remove('hl'));
    $('#read', view).addEventListener('click', () => speak(clue, { onWord: (ci) => { clear(); let c = null; for (const w of ws) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
    ws.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
    $('#back', view).addEventListener('click', renderMap);
    view.querySelectorAll('.dig-rock').forEach((b) => b.addEventListener('click', async () => {
      if (busy || b.classList.contains('gone')) return;
      const fb = $('#fb', view);
      if (!b.closest('.dig-grid').dataset.rec) { b.closest('.dig-grid').dataset.rec = '1'; PR.skillResult('read', b.dataset.w === target); }
      if (b.dataset.w !== target) { b.classList.add('gone'); fb.className = 'feedback'; fb.textContent = 'Bara sten! Läs ledtråden igen.'; speak('Bara sten!'); return; }
      busy = true; b.classList.add('found'); fb.className = 'feedback good'; fb.textContent = 'Något hårt! Ett fossil!'; speak('Ett fossil!');
      await wait(reduced() ? 200 : 1000);
      const html = `<div class="dig-pick">${D.choices.map(([cid]) => `<img src="${img(cid)}" alt="">`).join('')}</div>`;
      const ans = await modal({ title: D.foundTitle, text: D.foundText, html, buttons: D.choices.map(([cid, cn]) => [String(cid), cn, 'yellow']) });
      const id = +ans, m = make(id, D.lvl), toTeam = state.team.length < 6;
      (toTeam ? state.team : state.box).push(m);
      if (!state.caught.includes(id)) state.caught.push(id);
      EX().trail = EX().trail || {}; EX().trail[sd.id] = true;
      markSeen(id); save();
      await modal({ title: `Du fick ${BY_ID.get(id).name}!`, pic: id, big: true, text: `${D.after} ${toTeam ? 'Den är nu med i ditt lag.' : 'Laget är fullt, så den vilar i lådan.'}`, buttons: [['ok', `Tack, ${D.who}!`, 'yellow']] });
      renderMap();
    }));
  };
  const visitDig = async (sd) => {
    if (sd.dig) {
      const [gn, gl] = guide(sd.dig.look), fig = PR.avatar(gl, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: gn, fig, text: sd.dig.done.replace('{namn}', ME.name) }); return; }
      const ans = await modal({ title: gn, fig, text: sd.dig.hello.replace('{namn}', ME.name), buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi gräver!', 'yellow']] });
      if (ans === 'ja') renderDig(sd);
      return;
    }
    const fig = PR.avatar(STEFAN_LOOK, 120);
    if ((EX().trail || {})[sd.id]) { await modal({ title: 'Farfar Stefan', fig, text: `Hej ${ME.name}! Tack för hjälpen med fossilet. Du är en riktig forskare!` }); return; }
    const ans = await modal({ title: 'Farfar Stefan', fig, text: `Hej ${ME.name}! Jag letar efter fossiler från förr i tiden. Vill du hjälpa mig gräva?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi gräver!', 'yellow']] });
    if (ans === 'ja') renderDig(sd);
  };

  // Moster Signe och Varma källan (PLAN.md steg 8)
  // Moster Signe: lång och smal, långt rakt ljust hår ända ner till rumpan.
  const SIGNE_LOOK = { skin: '#F6D2B8', hairStyle: 'rakt', hair: '#F3D27C', head: null, shirt: '#2EC4B6', pants: '#FFFFFF', pantsStyle: 'shorts', face: 'solglas', tall: true };
  const STEAM = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M8 3c-2 2 2 3 0 6M12 3c-2 2 2 3 0 6M16 3c-2 2 2 3 0 6"/><path d="M3 15c3 0 3 2 6 2s3-2 6-2 3 2 6 2M5 20h14"/></svg>';
  const visitSpring = async () => {
    const q = EX().quest.signe = EX().quest.signe || { visits: 0 };
    const fig = PR.avatar(SIGNE_LOOK, 120);
    q.visits++; healAll(); save();
    await modal({ title: 'Moster Signe', fig, text: q.visits === 1
      ? `Hej ${ME.name}! Välkommen till Varma källan. Här kan ditt lag bada och bli pigga, helt gratis!`
      : `Hej igen, ${ME.name}! Ditt lag har badat och är pigga nu.`, buttons: [['ok', 'Tack, Moster Signe!', 'yellow']] });
    if (q.visits > 1 && Math.random() < 0.25) {
      const ans = await modal({ title: 'Titta!', text: 'En Eevee badar i den varma källan!', pic: 133, big: true, buttons: [['nej', 'Låt den bada'], ['ja', 'Fånga!', 'yellow']] });
      if (ans === 'ja') { renderWild({ id: 133, lvl: 15, w: 2, sure: true }); return; }
    }
    renderMap();
  };

  // Hannes och typpusslet i Glödhyddan (PLAN.md steg 9)
  const HANNES_LOOK = { skin: '#E3B08B', hairStyle: 'spretigt', hair: '#2B2B2B', head: null, face: 'glasogon', shirt: '#E8613B', shirtPattern: 'flammor', pants: '#2B2B2B' };
  const FLAMEHUT = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 12l9-7 9 7"/><path d="M5 11v9h14v-9"/><path d="M12 19c-2 0-3-1.5-3-3 0-2 2-3 2-5 1 1 4 2 4 5 0 1.5-1 3-3 3z" fill="#FFE27A" stroke="none"/></svg>';
  const visitQuiz = async (sd) => {
    const fig = PR.avatar(HANNES_LOOK, 120);
    const solved = (EX().trail || {})[sd.id];
    const ans = await modal({ title: 'Hannes', fig, text: solved ? `Hej ${ME.name}! Vill du lösa typpusslet igen, bara för skojs skull?` : `Hej ${ME.name}! Jag heter Hannes. Kan du lösa mitt pussel om typer? Svara rätt tre gånger, så får du en present!`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag försöker!', 'yellow']] });
    if (ans !== 'ja') return;
    let right = 0, last = null;
    while (right < 3) {
      const rows = TYPE_ROWS.filter((r) => r !== last);
      const row = rows[Math.floor(Math.random() * rows.length)], [a, b] = row;
      last = row;
      const A = TYPES[a][0], B = TYPES[b][0];
      const others = shuffle([...new Set(TYPE_ROWS.map((r) => r[0]))].filter((t) => t !== a && t !== b)).slice(0, LV() === 'latt' ? 1 : 2);
      const hint = { latt: `${A} är bra mot ${B}.`, mellan: `Kom ihåg: ${A} är superbra mot ${B}.`, svar: '' }[LV()] || '';
      const pick = await modal({ title: `Fråga ${right + 1} av 3`, fig, text: `${hint ? hint + ' ' : ''}Vilken typ är superbra mot ${B}?`, buttons: shuffle([a, ...others]).map((t) => [t, TYPES[t][0], 'yellow']) });
      if (pick === a) { right++; toast('Rätt!'); speak('Rätt!'); }
      else await modal({ title: 'Inte riktigt', fig, text: `${A} är superbra mot ${B}. Vi tar en ny fråga!`, buttons: [['ok', 'Okej', 'yellow']] });
    }
    if (!solved) {
      EX().trail = EX().trail || {}; EX().trail[sd.id] = true;
      const c = SD.earn(30, 'adv'); save();
      PR.checkRewards();
      await modal({ title: 'Du löste pusslet!', fig: PR.avatar(PR.wear(ME.look, PR.ITEM['r-glodhatt']), 130), big: true, text: `Hannes ger dig en Glödhatt och ${c} mynt! Titta i garderoben i byn.`, buttons: [['ok', 'Tack, Hannes!', 'yellow']] });
    } else await modal({ title: 'Snyggt!', fig, text: 'Du kan typerna riktigt bra!', buttons: [['ok', 'Tack!', 'yellow']] });
    renderMap();
  };

  // Morfar Anders och Dagens spår (PLAN.md steg 10)
  const ANDERS_LOOK = { skin: '#F6D2B8', hairStyle: 'kort', hair: '#D5D8E0', head: 'keps', headColor: '#3D5A8A', face: 'glasogon', shirt: '#5FAE48', shirtPattern: 'rand', pants: '#6B4423' };
  const DAILY_PLACES = { skog: ['Trädet', 'Stubben', 'Bäcken', 'Busken'], strand: ['Fyren', 'Båten', 'Klippan', 'Snäckan'], grotta: ['Sjön', 'Tunneln', 'Stegen', 'Kristallen'], vulkan: ['Lavan', 'Stenen', 'Röken', 'Bron'], sno: ['Igloon', 'Granen', 'Isen', 'Pulkan'], himmel: ['Molnet', 'Regnbågen', 'Tornet', 'Bron'], spok: ['Lyktan', 'Grinden', 'Brunnen', 'Stubben'] };
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const dailyOpen = (a) => !a.deep && !!DAILY_PLACES[a.id] && !(EX().daily && EX().daily.day === todayStr() && EX().daily.done);
  const startDaily = async () => {
    const a = area(), fig = PR.avatar(ANDERS_LOOK, 120);
    const mew = caughtCount() >= 145 && !state.caught.includes(151);
    const ans = await modal({ title: 'Morfar Anders', fig, text: mew ? `Hej ${ME.name}! Morfar såg något rosa flyga förbi här i ${a.name}. Ska vi följa spåret?` : `Hej ${ME.name}! Det är morfar. Idag har jag gömt ett spår här i ${a.name}. Vill du följa det?`, buttons: [['nej', 'Sen, morfar'], ['ja', 'Ja, morfar!', 'yellow']] });
    if (ans !== 'ja') return;
    const places = shuffle(DAILY_PLACES[a.id].slice());
    const steps = [0, 1, 2].map((i) => {
      const w = places[i], o = places.filter((x) => x !== w), lw = w.toLowerCase(), lo = o[0].toLowerCase();
      return { latt: `Gå till ${lw}.`, mellan: `Morfar Anders har ritat en pil. Den pekar mot ${lw}.`, svar: `På en lapp har Morfar Anders skrivit: Gå inte till ${lo}. Gå till ${lw}!`, opts: [w, ...o.slice(0, 2)] };
    });
    const rare = a.wild.filter(([, w]) => w >= 3 && w <= 9), [id] = mew ? [151] : rare[Math.floor(Math.random() * rare.length)];
    renderTrail({ id: 'daily', steps, prize: [id, mew ? 30 : a.base + 3], h1: 'Morfars spår', found: mew ? 'Något rosa fnissar i luften …' : 'Morfar har gömt en överraskning …', onDone: () => {
      EX().daily = { day: todayStr(), done: true };
      const c = SD.earn(15, 'adv'); toast(`Morfar ger dig ${c} mynt!`);
    } });
  };

  // Snöberget: Igloon med Signe och Pulkabacken med Hedda (PLAN.md steg C1)
  const SIGNEK_LOOK = { skin: '#F6D2B8', hairStyle: 'langt', hair: '#6B4423', head: 'mossa', headColor: '#E8483B', shirt: '#FFFFFF', shirtPattern: 'rand', pants: '#3D5A8A', neck: '#E8483B' };
  const HEDDA_LOOK = { skin: '#FBE0CC', hairStyle: 'tofs', hair: '#C8553D', head: 'mossa', headColor: '#5FAE48', shirt: '#FFC93C', pants: '#1D2342', neck: '#5FAE48' };
  const IGLOO = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1D2342" stroke-width="2" stroke-linejoin="round"><path d="M2 19a10 10 0 0 1 20 0z" fill="#fff"/><path d="M9 19v-4a3 3 0 0 1 6 0v4M5 14h14M8 10h8"/></svg>';
  const SLED = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h15l3-3"/><path d="M6 15v-4h10v4M3 18h16a2 2 0 0 0 2-2"/></svg>';
  const visitCollect = async () => {
    const q = EX().quest.signe = EX().quest.signe || { got: [], done: false, started: false };
    const fig = PR.avatar(SIGNEK_LOOK, 120), n = q.got.length;
    if (q.done) { await modal({ title: 'Signe', fig, text: `Hej ${ME.name}! Kom in i värmen. Igloon är vår hemliga koja!` }); return; }
    if (!q.started) {
      q.started = true; save();
      await modal({ title: 'Signe', fig, text: `Hej ${ME.name}! Jag bygger en snögubbe men har för lite snö. Kan du hitta tre snöbollar längs stigen?`, buttons: [['ok', 'Ja, det gör jag!', 'yellow']] });
      renderMap(); return;
    }
    if (n < 3) { await modal({ title: 'Signe', fig, text: `Du har hittat ${n} av 3 snöbollar. Titta längs stigen!` }); return; }
    q.done = true; state.potions += 2;
    const c = SD.earn(30, 'adv'); save();
    await modal({ title: 'Tack så mycket!', fig, big: true, text: `Nu blir snögubben klar! Här får du varm choklad, alltså 2 drycker, och ${c} mynt.`, buttons: [['ok', 'Tack, Signe!', 'yellow']] });
    renderMap();
  };
  const renderRace = (sd = {}) => {
    const R = Object.assign({ title: 'Pulkarace med Hedda', key: 'hedda', look: 'hedda', verb: 'åkte' }, sd.race || {});
    stopSpeaking();
    const ROUNDS = 5, start = Date.now();
    const pool = PR.dexList().map((p) => p.id).filter((id) => LV() === 'latt' ? BY_ID.get(id).name.length <= 6 : true);
    let k = 0, busy = false;
    const draw = () => {
      const pick = shuffle(pool.slice()).slice(0, LV() === 'latt' ? 2 : 3), target = pick[0], opts = shuffle(pick.slice());
      view.innerHTML = `
        <div class="bar"><button type="button" class="btn" id="back">${I.back}Till stigen</button>${pill(`${k} av ${ROUNDS}`)}</div>
        <div class="ask">
          <h1>${R.title}</h1>
          <div class="race-track"><span class="race-sled" style="left:${4 + k / ROUNDS * 84}%">${SLED.replace('#fff', '#1D2342')}</span><span class="race-goal">Mål</span></div>
          <div class="panel ask-card"><div class="ask-top"><span>Läs namnet och tryck på rätt Pokémon!</span></div>
            <p class="race-word display">${esc(BY_ID.get(target).name)}</p></div>
          <div class="race-opts">${opts.map((id) => `<button type="button" class="race-opt" data-id="${id}" style="background:${tint(BY_ID.get(id).types[0], 30)}"><img src="${img(id)}" alt=""></button>`).join('')}</div>
          <div class="feedback" id="fb" aria-live="polite"></div>
        </div>`;
      $('#back', view).addEventListener('click', renderMap);
      view.querySelectorAll('.race-opt').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const fb = $('#fb', view);
        if (+b.dataset.id !== target) { b.classList.add('wrong'); fb.className = 'feedback'; fb.textContent = 'Inte den. Läs igen!'; speak('Inte den!'); return; }
        busy = true; b.classList.add('right'); markSeen(target); speak(BY_ID.get(target).name);
        await wait(reduced() ? 150 : 500); busy = false;
        if (++k < ROUNDS) { draw(); return; }
        const secs = Math.round((Date.now() - start) / 1000);
        const q = EX().quest[R.key] = EX().quest[R.key] || { best: 0 };
        const record = !q.best || secs < q.best;
        if (record) q.best = secs;
        const c = SD.earn(record ? 15 : 5, 'adv'); save();
        const again = await modal({ title: 'I mål!', fig: PR.avatar(guide(R.look)[1], 120), big: record, text: `Du ${R.verb} på ${secs} sekunder.${record ? ' Det är ditt nya rekord!' : ` Ditt rekord är ${q.best} sekunder.`} Du fick ${c} mynt.`, buttons: [['igen', 'Åk igen'], ['ok', 'Till stigen', 'yellow']] });
        if (again === 'igen') renderRace(sd); else renderMap();
      }));
    };
    draw();
  };
  const visitRace = async (sd) => {
    if (sd && sd.race) {
      const [gn, gl] = guide(sd.race.look), fig = PR.avatar(gl, 120), q = EX().quest[sd.race.key] || {};
      const ans = await modal({ title: gn, fig, text: q.best ? `Hej ${ME.name}! Ditt rekord är ${q.best} sekunder. Vill du försöka slå det?` : sd.race.hello.replace('{namn}', ME.name), buttons: [['nej', 'Inte nu'], ['ja', 'Ja, kör!', 'yellow']] });
      if (ans === 'ja') renderRace(sd);
      return;
    }
    const fig = PR.avatar(HEDDA_LOOK, 120), q = EX().quest.hedda || {};
    const ans = await modal({ title: 'Hedda', fig, text: q.best ? `Hej ${ME.name}! Ditt rekord i backen är ${q.best} sekunder. Vill du försöka slå det?` : `Hej ${ME.name}! Jag är Hedda. Vill du åka pulka? Läs namnen snabbt, så åker pulkan fortare!`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi åker!', 'yellow']] });
    if (ans === 'ja') renderRace();
  };

  const STAR = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17l-6 3.4 1.3-6.7-5-4.7 6.8-.8z"/></svg>';
  const visitTrail = async (sd) => {
    if (sd.guide) {
      const [gn, gl] = guide(sd.guide), fig = PR.avatar(gl, 120);
      if (sd.night && !isNight()) { await modal({ title: gn, fig, text: 'Gläntan är bara öppen på kvällen. Kom tillbaka efter klockan sex!' }); return; }
      if ((EX().trail || {})[sd.id]) { await modal({ title: gn, fig, text: sd.done.replace('{namn}', ME.name) }); return; }
      const ans = await modal({ title: gn, fig, text: sd.hello.replace('{namn}', ME.name), buttons: [['nej', 'Inte nu'], ['ja', 'Ja, kom!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    if (sd.lantern) {
      const fig = PR.avatar(BU_LOOK, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: 'Spöket Bu', fig, text: `Buuu! Tack för att du tände lyktorna, ${ME.name}. Nu är skogen mysig.` }); return; }
      const ans = await modal({ title: 'Spöket Bu', fig, text: `Buuu! Var inte rädd, jag är ett snällt spöke. Hjälper du mig att tända lyktorna i skogen?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, Bu!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    if (sd.balloon) {
      const fig = PR.avatar(ANDERS_LOOK, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: 'Morfar Anders', fig, text: `Vilken härlig ballongtur vi hade, ${ME.name}! Ta väl hand om din nya vän.` }); return; }
      const ans = await modal({ title: 'Morfar Anders', fig, text: `Hej ${ME.name}! Morfar har en luftballong. Ska vi flyga upp bland molnen? Du läser vägen!`, buttons: [['nej', 'Sen, morfar'], ['ja', 'Ja, morfar!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    if (sd.boat) {
      const fig = PR.avatar(SARA_LOOK, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: 'Kapten Sara', fig, text: `Ahoj, ${ME.name}! Vilken fin båttur vi hade. Ta väl hand om Lapras!` }); return; }
      const ans = await modal({ title: 'Kapten Sara', fig, text: `Ahoj, ${ME.name}! Jag är Kapten Sara. Vill du åka båt till den lilla ön? Läs vägen åt mig, så styr jag!`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi åker!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    if (sd.crystal) {
      const fig = PR.avatar(SIXTEN_LOOK, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: 'Kusin Sixten', fig, text: `Visst var det fint med kristallerna, ${ME.name}? Ta hand om Clefairy!` }); return; }
      const ans = await modal({ title: 'Kusin Sixten', fig, text: `Hej ${ME.name}! Det är jag, Sixten. Jag såg kristaller som glittrar i mörkret. Ska vi följa dem?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, kom!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    const fig = PR.avatar(HUGO_LOOK, 120);
    if ((EX().trail || {})[sd.id]) { await modal({ title: 'Kusin Hugo', fig, text: `Snyggt jobbat med spåret, ${ME.name}! Du är en riktig spårare.` }); return; }
    const ans = await modal({ title: 'Kusin Hugo', fig, text: `Hej ${ME.name}! Jag såg små gula fotspår här. Vill du följa dem?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, kom igen!', 'yellow']] });
    if (ans === 'ja') renderTrail(sd);
  };

  const visitLotta = async () => {
    const q = EX().quest.lotta = EX().quest.lotta || { got: [], done: false, started: false };
    const fig = PR.avatar(LOTTA_LOOK, 120), n = q.got.length;
    if (q.done) { await modal({ title: 'Farmor Lotta', fig, text: `Hej igen, ${ME.name}! Vill du ha en kaka? Kom och hälsa på snart igen!` }); return; }
    if (!q.started) {
      q.started = true; save();
      await modal({ title: 'Farmor Lotta', fig, text: `Hej ${ME.name}! Jag ska baka en paj. Kan du hitta tre bär åt mig? De ligger längs stigen.`, buttons: [['ok', 'Ja, det gör jag!', 'yellow']] });
      renderMap(); return;
    }
    if (n < 3) { await modal({ title: 'Farmor Lotta', fig, text: `Du har hittat ${n} av 3 bär. Titta längs stigen!` }); return; }
    q.done = true; state.potions += 2;
    const c = SD.earn(20, 'adv'); save();
    await modal({ title: 'Tack så mycket!', fig, big: true, text: `Nu kan jag baka min paj! Här får du 2 drycker och ${c} mynt.`, buttons: [['ok', 'Tack, Farmor Lotta!', 'yellow']] });
    renderMap();
  };
  // Motståndarnas utseende
  // Drakfjället: Morbror Olof har kort brunt hår (nästan inget) och mustasch.
  const OLOF_LOOK = { skin: '#F1C7A8', hairStyle: 'snagg', hair: '#6B4423', head: null, mustache: '#6B4423', shirt: '#4E7A3D', pants: '#5A4632' };
  const TRAINER_LOOK = {
    // Mästaren på Mästarön: lång, kort brunt hår och svarta glasögon
    'Farbror Danne': { skin: '#F6D2B8', hairStyle: 'kort', hair: '#6B4423', head: null, face: 'glasogon', shirt: '#2B2B2B', pants: '#1D2342', back: '#C9A227', backType: 'cape', tall: true },
    'Drakledaren Embla': { skin: '#F6D2B8', hairStyle: 'flator', hair: '#3B2A1E', head: 'krona', headColor: '#5BB8A0', shirt: '#3A7D6B', shirtPattern: 'stjarna', pants: '#1D2342', back: '#5A6FB0', backType: 'cape' },
    'Klättraren Måns': { skin: '#E3B08B', hairStyle: 'kort', hair: '#2B2B2B', head: 'mossa', headColor: '#E8613B', shirt: '#F28C28', pants: '#5A6180' },
    'Drakvännen Kim': { skin: '#FBE0CC', hairStyle: 'tofs', hair: '#C8553D', head: null, shirt: '#5A6FB0', pants: '#1D2342', neck: '#FFC93C' },
    'Tränare Ella': { skin: '#F6D2B8', hairStyle: 'langt', hair: '#E0A43A', head: 'mossa', headColor: '#E8679E', shirt: '#E8679E', pants: '#3D5A8A' },
    'Tränare Max': { skin: '#E3B08B', hairStyle: 'kort', hair: '#6B4423', head: 'keps', headColor: '#3D8BEA', shirt: '#5FAE48', pants: '#1D2342' },
    'Skogsledaren Ida': { skin: '#B97C55', hairStyle: 'langt', hair: '#2B2B2B', head: 'keps', headColor: '#2F6E22', headEmblem: 'blad', shirt: '#5FAE48', shirtPattern: 'stjarna', pants: '#6B4423', back: '#2F6E22', backType: 'cape' },
    'Tränare Lo': { skin: '#FBE0CC', hairStyle: 'tofs', hair: '#C8553D', head: 'solhatt', headColor: '#F6E7B8', shirt: '#2EC4B6', pants: '#2EC4B6', pantsStyle: 'shorts' },
    'Tränare Sam': { skin: '#7A4A2C', hairStyle: 'kort', hair: '#2B2B2B', head: null, face: 'solglas', shirt: '#FFFFFF', shirtPattern: 'randbla', pants: '#3D5A8A', pantsStyle: 'shorts' },
    'Strandledaren Mira': { skin: '#E3B08B', hairStyle: 'lockigt', hair: '#2B2B2B', head: 'harband', headColor: '#2EC4B6', shirt: '#3D8BEA', shirtPattern: 'stjarna', pants: '#1D2342', back: '#3D8BEA', backType: 'cape' },
    'Tränare Bo': { skin: '#F6D2B8', hairStyle: 'kort', hair: '#A86B3C', head: 'hjalm', headColor: '#F2C318', shirt: '#8E6C4A', shirtPattern: 'zigzag', pants: '#6B5A30' },
    'Tränare Nils': { skin: '#E3B08B', hairStyle: 'kort', hair: '#E0A43A', head: 'mossa', headColor: '#7B4FD6', shirt: '#3D8BEA', pants: '#2B2B2B', neck: '#E8483B' },
    'Grottledaren Sten': { skin: '#B97C55', hairStyle: 'kort', hair: '#6B4423', head: 'hjalm', headColor: '#9B7FE6', shirt: '#9B7FE6', shirtPattern: 'stjarna', pants: '#2B2B2B', back: '#7B4FD6', backType: 'cape', face: 'glasogon' },
    'Tränare Kim': { skin: '#FBE0CC', hairStyle: 'kort', hair: '#2B2B2B', head: 'keps', headColor: '#E8613B', headEmblem: 'stjarna', shirt: '#2B2B2B', pants: '#2B2B2B' },
    'Tränare Alva': { skin: '#F6D2B8', hairStyle: 'flator', hair: '#6B4423', head: 'mossa', headColor: '#C0392B', shirt: '#E8483B', shirtPattern: 'flammor', pants: '#1D2342' },
    'Grottforskaren Gry': { skin: '#F6D2B8', hairStyle: 'flator', hair: '#C8553D', head: 'hjalm', headColor: '#F2C318', shirt: '#E9A23B', pants: '#6B5A30', back: '#8E6C4A', backType: 'pack' },
    'Skuggtränaren': { skin: '#E3B08B', hairStyle: 'kort', hair: '#2B2B2B', head: 'mossa', headColor: '#2B2240', face: 'solglas', shirt: '#3B2A5C', shirtPattern: 'stjarna', pants: '#1D1830', back: '#5B3E99', backType: 'cape' },
    'Kusin Nanna': { skin: '#FBE0CC', hairStyle: 'tvatofsar', hair: '#E0A43A', head: 'mossa', headColor: '#E8679E', shirt: '#7B4FD6', pants: '#1D2342', neck: '#E8679E' },
    'Tränare Ville': { skin: '#E3B08B', hairStyle: 'spretigt', hair: '#6B4423', head: 'mossa', headColor: '#3D8BEA', shirt: '#E8483B', shirtPattern: 'zigzag', pants: '#1D2342', neck: '#FFFFFF' },
    'Snöledaren Alicia': { skin: '#F6D2B8', hairStyle: 'langt', hair: '#F3D27C', head: 'krona', headColor: '#BFE3F5', shirt: '#5BA8D9', shirtPattern: 'stjarna', pants: '#FFFFFF', back: '#BFE3F5', backType: 'cape' },
    'Tränare Signe': { skin: '#F6D2B8', hairStyle: 'langt', hair: '#6B4423', head: 'harband', headColor: '#E8679E', shirt: '#FFFFFF', shirtPattern: 'stjarna', pants: '#7B4FD6' },
    'Tränare Hedda': { skin: '#FBE0CC', hairStyle: 'tofs', hair: '#C8553D', head: 'keps', headColor: '#5FAE48', shirt: '#FFC93C', pants: '#1D2342' },
    'Himlaledaren Sam': { skin: '#7A4A2C', hairStyle: 'kort', hair: '#2B2B2B', head: 'keps', headColor: '#FFFFFF', headEmblem: 'stjarna', face: 'solglas', shirt: '#7F9BE0', shirtPattern: 'stjarna', pants: '#FFFFFF', back: '#FFFFFF', backType: 'vingar' },
    'Kusin Hugo': { skin: '#F6D2B8', hairStyle: 'spretigt', hair: '#A86B3C', head: 'keps', headColor: '#5FAE48', shirt: '#2B2B2B', shirtPattern: 'stjarna', pants: '#3D5A8A' },
    'Kusin Sixten': { skin: '#FBE0CC', hairStyle: 'kort', hair: '#F3D27C', head: 'mossa', headColor: '#2B2B2B', shirt: '#E8483B', pants: '#1D2342', neck: '#9B7FE6' },
    'Spökledaren Luna': { skin: '#E8E4F5', hairStyle: 'langt', hair: '#2B2240', head: 'krona', headColor: '#C9B6FF', shirt: '#3B2A5C', shirtPattern: 'stjarna', pants: '#2B2240', back: '#C9B6FF', backType: 'lyscape' },
    'Vulkanledaren Saga': { skin: '#E3B08B', hairStyle: 'langt', hair: '#C8553D', head: 'krona', headColor: '#E5B53A', shirt: '#E8483B', shirtPattern: 'flammor', pants: '#2B2B2B', back: '#C0392B', backType: 'cape' }
  };

  // ---------- Mankey i palmen på Stranden: ger ett bananfrö (state.extra.palm = { done }) ----------
  const PALM = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><path d="M12 22V10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M12 10C9 5 4 5 2 8c4-1 7 0 10 2zM12 10c3-5 8-5 10-2-4-1-7 0-10 2zM12 10c-1-5 1-8 3-9-1 3-1 6-3 9z" fill="#fff"/><path d="M13 12c2 1 3 3 3 5-1-2-2-3-3-4z" fill="#F7D33C"/></svg>';
  const BANANA = '<svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24"><path d="M4 7c0 8 6 13 15 12 1 0 1-1 0-1-7 0-11-5-12-11 0-1-3-1-3 0z" fill="#F7D33C" stroke="#C9A227" stroke-width="1"/><path d="M4 7l-1-2" stroke="#6B4423" stroke-width="2" stroke-linecap="round"/></svg>';
  const palmQuestion = () => {
    const s = PR.step('math'), r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    let text, ans, spread = 1, html = '';
    if (s === 0) { ans = r(2, 6); text = 'Hur många bananer har Mankey i palmen?'; html = `<div class="palm-bananas">${BANANA.repeat(ans)}</div>`; }
    else if (s === 1) { const n = r(5, 10), k = r(1, n - 2); ans = n - k; text = `Mankey har ${n} bananer. Den äter upp ${k}. Hur många bananer är kvar?`; }
    else if (s === 2) { const k = r(2, 5), per = pick([2, 5, 10]); ans = k * per; spread = per; text = `Mankey har ${k} klasar med ${per} bananer i varje. Hur många bananer är det?`; }
    else if (s === 3) { const n = r(20, 60), k = r(11, 19); ans = n + k; spread = 10; text = `Mankey har ${n} bananer och hittar ${k} till. Hur många bananer har Mankey nu?`; }
    else if (s === 4) { const k = r(3, 9), per = r(3, 9); ans = k * per; spread = per; text = `Mankey har ${k} klasar med ${per} bananer i varje. Hur många bananer är det?`; }
    else { const fr = r(3, 8), per = r(4, 9); ans = per; text = `Mankey har ${fr * per} bananer och delar lika med ${fr} vänner. Hur många får varje vän?`; }
    const set = new Set([ans]);
    for (const d of shuffle([1, -1, 2, -2, spread, -spread, 3])) { if (set.size >= (s === 0 ? 3 : 4)) break; if (ans + d > 0) set.add(ans + d); }
    return { text, ans, html, opts: shuffle([...set]) };
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const visitPalm = async () => {
    const P = EX().palm = EX().palm || {};
    if (P.done) {
      await modal({ title: 'Mankey i palmen', pic: 56, text: 'Mankey sover gott i palmen med en banan i famnen. Bananfröet har du redan fått. Har du planterat det hos Lillemor?' });
      return;
    }
    const go = await modal({ title: 'En busig Mankey!', pic: 56, text: 'Plopp! Ett bananskal landar framför dig. Uppe i palmen sitter en Mankey och skrattar. Den vill att du räknar dess bananer.', buttons: [['go', 'Okej, jag räknar!', 'yellow'], ['x', 'Inte nu']] });
    if (go !== 'go') return;
    const Q = palmQuestion();
    let first = true;
    for (;;) {
      const a = await modal({ title: 'Mankeys bananer', pic: 56, text: Q.text, html: Q.html, buttons: Q.opts.map((o) => [`n${o}`, String(o), 'carl-opt']) });
      const ok = a === `n${Q.ans}`;
      if (first) PR.skillResult('math', ok);
      first = false;
      if (ok) break;
      await modal({ title: 'Hi hi hi!', pic: 56, text: 'Mankey skrattar och kastar ett bananskal till. Räkna en gång till!', buttons: [['ok', 'Jag försöker igen', 'yellow']] });
    }
    P.done = true; save();
    if (window.Tradgard) window.Tradgard.addSeed('banan');
    await modal({ title: 'Ett bananfrö!', pic: 56, text: 'Rätt! Mankey blir så glad att den släpper ner ett bananfrö till dig. Ta med det till Lillemors trädgård i Skogen, så kan du odla bananer.', buttons: [['ok', 'Tack, Mankey!', 'yellow']] });
    renderMap();
  };

  Object.assign(AV, {
    PALM, visitPalm, OLOF_LOOK, SARA_LOOK, SIGNE_LOOK, LOTTA_LOOK, STEFAN_LOOK, EX, HUT, PAWS, CRYSTAL, BALLOON, NEST, visitNest, LANTERN, HOUSE, visitHouse, BOAT, ZZZ, visitSleeper,
    FABBE_LOOK, PICK, visitDig, STEAM, visitSpring, FLAMEHUT, visitQuiz, ANDERS_LOOK, todayStr, dailyOpen,
    startDaily, IGLOO, SLED, visitCollect, visitRace, STAR, visitTrail, visitLotta, TRAINER_LOOK
  });
})();
