// Äventyret: akt 2, Stålberget (PLAN.md Plan 23 steg 12). Den långa natten: när man kommer hit blir det natt i hela
// Morgonlandet (beats.natt, se longNight i aventyr.js) tills Morgonklockan ringer igen. Stigen är beckmörk tills något lyser
// (en elektrisk eller eld-Pokémon, en sådan hjälpare eller en ficklampa). Verkstaden (ficklampa, ryggsäck), Stationen där tåget
// står still (tågväxlarna), Gruvan (gräva, Onix och Steelix), Stålledaren Rune och den hela kartan.
// Sparas i Morgonlandets state.extra: beats.natt, beats.ljus, beats.tagstal, beats.rune, beats.kartahel, vaxel: { day, n }, gruva: day.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, esc, speak, stopSpeaking, I, view, $, state, save, modal, TRAINER_LOOK, LOTTA_LOOK, STEFAN_LOOK, stats,
    MORGON, MO, MO_SIDES, MO_ARRIVE, MO_WIN, MO_BLOCK, MO_EXTRA, MO_ICONS, MO_COLOR, MO_QUESTS, helperWith, rnd } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const both = (h = 100) => `<div class="mo-pair">${PR.avatar(LOTTA_LOOK, h)}${PR.avatar(STEFAN_LOOK, h)}</div>`;

  const RUNE = { skin: '#E3B08B', hairStyle: 'kort', hair: '#2B2B2B', mustache: '#2B2B2B', head: 'hjalm', headColor: '#9A9AB8', shirt: '#5A6180', pants: '#2B2B2B', tall: true };
  // Tobias har tillfälligt utseende tills föräldern har beskrivit honom (samma som i Lyktstaden).
  const TOBIAS = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#A86B3C', head: 'keps', headColor: '#1D2342', shirt: '#3D5A8A', pants: '#1D2342', tall: true };
  const SMITH = { skin: '#B97C55', hairStyle: 'knut', hair: '#2B2B2B', head: null, face: 'glasogon', shirt: '#E9A23B', pants: '#5A4632', tall: true };
  Object.assign(TRAINER_LOOK, {
    'Stålledaren Rune': RUNE,
    'Gruvarbetaren Ylva': { skin: '#F6D2B8', hairStyle: 'flator', hair: '#C8553D', head: 'hjalm', headColor: '#F2C318', shirt: '#E9A23B', pants: '#5A4632' },
    'Mekanikern Arvid': { skin: '#E3B08B', hairStyle: 'kort', hair: '#6B4423', head: 'keps', headColor: '#5A6180', shirt: '#3D5A8A', pants: '#2B2B2B' }
  });

  // ---------- Ankomst: den långa natten börjar ----------
  MO_ARRIVE.stal = async () => {
    const e = MO();
    await modal({ title: 'Stålberget', html: both(),
      text: 'Ett högt berg av grå sten och glänsande metall. Men när ni kommer fram händer något konstigt. Solen försvinner mitt på dagen …' });
    e.beats.natt = true; save();
    renderMap();
    await modal({ title: 'Det blir natt!', cls: 'mo-dark-card',
      text: 'Allt blir mörkt. Inte bara här, utan i hela Morgonlandet. Nattskuggan har gjort det natt överallt! Långt borta hörs ett skratt som ekar mellan bergen.' });
    await modal({ title: 'Farmor Lotta och Farfar Stefan', html: both(),
      text: `Var inte rädd, ${ME.name}. Vi är här. Natten varar tills Morgonklockan ringer igen. Nu behöver vi något som lyser, så att vi hittar stigen.` });
  };

  // ---------- Mörkret: stigen syns inte förrän något lyser ----------
  const lightSource = () => {
    const m = [...state.team, ...state.box].find((x) => BY_ID.get(x.id).types.some((t) => t === 'electric' || t === 'fire')) || helperWith(['electric', 'fire']);
    if (m) return { name: BY_ID.get(m.id).name, id: m.id };
    if (PR.owns('u-ficklampa')) return { name: 'Ficklampan', id: null };
    return null;
  };
  MO_EXTRA.stal = (a, STOPS, mx, my) => MO().beats.ljus ? `<span class="sb-glow" style="left:${mx(STOPS[0].x)}%;top:${my(STOPS[0].y)}%" aria-hidden="true"></span>`
    : `<span class="sb-dark" aria-hidden="true"></span>`;
  MO_BLOCK.stal = {
    at: 0, label: 'Tänd ett ljus', hint: 'Det är beckmörkt här.',
    done: () => !!MO().beats.ljus,
    run: async () => {
      const l = lightSource();
      if (!l) {
        await modal({ title: 'Beckmörkt!', cls: 'mo-dark-card',
          text: 'Det är så mörkt att du inte ser stigen. Du behöver något som lyser: en Pokémon av typen Elektrisk eller Eld, en sådan hjälpare, eller en ficklampa. Ficklampor finns i Verkstaden här bredvid och på Lotte Mart.' });
        return;
      }
      MO().beats.ljus = true; save();
      if (window.Sfx) window.Sfx.play('catch');
      await modal({ title: 'Ljus!', pic: l.id || undefined, big: true,
        text: `${l.name} lyser upp stigen. Nu ser ni vägen uppför berget! Farfar Stefan säger: Bra, ${ME.name}. Ljuset är starkare än mörkret.` });
      renderMap();
    }
  };

  // ---------- Verkstaden ----------
  const WARES = ['u-ficklampa', 'b-ryggsack'];
  const visitVerkstad = async () => {
    const fig = PR.avatar(SMITH, 120);
    for (;;) {
      const list = WARES.map((id) => PR.ITEM[id]).filter(Boolean), w = PR.wallet();
      const b = await modal({ title: 'Verkstaden', fig, text: `Smeden Hedvig torkar händerna: Ficklampor och ryggsäckar! Cyklar finns på Lotte Mart i Lyktstaden. Du har ${w.coins} mynt.`,
        html: `<div class="mo-shop">${list.map((it) => `<p><b>${esc(it.name)}</b> · ${PR.owns(it.id) ? 'Köpt' : `${it.price} mynt`}${it.id === 'u-ficklampa' ? '<br><span>Lyser upp mörka ställen.</span>' : ''}</p>`).join('')}</div>`,
        buttons: [['nej', 'Hejdå'], ...list.filter((it) => !PR.owns(it.id)).map((it) => [it.id, `${esc(it.name)} (${it.price})`, 'yellow'])] });
      const it = PR.ITEM[b];
      if (!it) return;
      if (!PR.buy(it.id)) { await modal({ title: 'Verkstaden', fig, text: `Den kostar ${it.price} mynt, och du har ${PR.wallet().coins}. Samla lite mer!` }); continue; }
      if (window.Sfx) window.Sfx.play('coin');
      await modal({ title: 'Tack för köpet!', fig: it.slot === 'gear' ? fig : PR.avatar(PR.wear(ME.look, it), 120),
        text: it.slot === 'gear' ? 'Klick! Ficklampan lyser starkt. Nu kan du gå i mörkret.' : `Du köpte ${it.name}. Byt kläder i garderoben i Byn.` });
    }
  };

  // ---------- Stationen: tåget står still, tågväxlarna ----------
  const STATIONS = ['Färjestad', 'Bärskogen', 'Ruinerna', 'Lyktstaden', 'Klocktornet', 'Isgrottan', 'Gruvan', 'Verkstaden'];
  const VX = () => { const v = MO().vaxel = MO().vaxel || {}; v.n = +v.n || 0; return v; };
  const playVaxel = () => new Promise((resolve) => {
    stopSpeaking();
    const depth = PR.textLevel() === 'latt' ? 2 : 3, leaves = 2 ** depth;
    const names = AV.shuffle([...STATIONS]).slice(0, leaves);
    const target = rnd(leaves);
    // sw[level][index] = 0 (vänster) eller 1 (höger)
    const sw = Array.from({ length: depth }, (_, k) => Array.from({ length: 2 ** k }, () => rnd(2)));
    const end = () => { let i = 0; const path = [0]; for (let k = 0; k < depth; k++) { i = i * 2 + sw[k][i]; path.push(i); } return { leaf: i, path }; };
    if (end().leaf === target) sw[0][0] = 1 - sw[0][0];
    if (window.Aventyr) window.Aventyr.vaxel = { sw, depth, target }; // används av testerna
    const draw = (run) => {
      const p = end();
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vxBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel sb-box"><h1>Tågväxlarna</h1>
          <p class="lead">Tobias ska köra tåget till <b>${esc(names[target])}</b>. Tryck på växlarna så att spåret leder dit!</p>
          <div class="sb-tree" style="--leaves:${leaves}">
            <div class="sb-row"><span class="sb-train">${TRAIN}</span></div>
            ${sw.map((row, k) => `<div class="sb-row">${row.map((d, i) => {
              const on = p.path[k] === i;
              return `<button type="button" class="sb-sw${on ? ' on' : ''}" data-k="${k}" data-i="${i}" style="flex:${2 ** (depth - k)}" aria-label="Växel"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="${d ? 'M12 4v6l6 9' : 'M12 4v6l-6 9'}"/><path d="${d ? 'M12 10l-6 9' : 'M12 10l6 9'}" opacity=".25"/></svg></button>`;
            }).join('')}</div>`).join('')}
            <div class="sb-row">${names.map((n, i) => `<span class="sb-stn${i === target ? ' goal' : ''}${run && p.leaf === i ? ' here' : ''}">${esc(n)}</span>`).join('')}</div>
          </div>
          <button type="button" class="btn yellow big" id="vxGo">Kör tåget!</button>
        </section>`;
      $('#vxBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      view.querySelectorAll('.sb-sw').forEach((b) => b.addEventListener('click', () => { const k = +b.dataset.k, i = +b.dataset.i; sw[k][i] = 1 - sw[k][i]; draw(); }));
      $('#vxGo', view).addEventListener('click', async () => {
        draw(true);
        await AV.wait(AV.reduced() ? 100 : 800);
        if (end().leaf === target) { resolve(true); return; }
        await modal({ title: 'Fel station!', text: `Tåget kom till ${names[end().leaf]}. Följ spåret med fingret och vänd växlarna. Försök igen!`, buttons: [['ok', 'Okej', 'yellow']] });
        draw();
      });
    };
    draw();
    speak(`Tobias ska köra tåget till ${names[target]}. Tryck på växlarna så att spåret leder dit.`);
  });
  const TRAIN = '<svg aria-hidden="true" width="56" height="56" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="13" rx="3" fill="#3D5A8A"/><rect x="6.5" y="6.5" width="11" height="4" rx="1" fill="#BFE3F5"/><circle cx="8.5" cy="14" r="1.3" fill="#FFE27A"/><circle cx="15.5" cy="14" r="1.3" fill="#FFE27A"/></svg>';
  const visitVaxlar = async () => {
    const e = MO(), v = VX(), fig = PR.avatar(TOBIAS, 120);
    if (!e.beats.tagstal) {
      await modal({ title: 'Tobias', fig, big: true,
        text: `${ME.name}! Vad bra att du kom. När det blev natt slocknade alla signaler, och nu vet ingen hur växlarna står. Tåget står still! Judith och Siw sitter och väntar därinne. Kan du hjälpa mig att lägga om växlarna?`,
        buttons: [['ok', 'Jag hjälper dig!', 'yellow']] });
    } else if (v.day === today()) { await modal({ title: 'Tobias', fig, text: 'Tåget går som det ska i dag. Tack för hjälpen! Kom tillbaka i morgon.' }); return; }
    else {
      const ans = await modal({ title: 'Tobias', fig, text: 'Vill du hjälpa mig med växlarna i dag igen?', buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
      if (ans !== 'ja') return;
    }
    const ok = await playVaxel();
    if (!ok) return;
    const first = !e.beats.tagstal;
    e.beats.tagstal = true; v.day = today(); v.n += 1; state.balls += first ? 5 : 2; save();
    const coins = AV.SD.earn(first ? 40 : 15, 'adv');
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: 'Tuut tuut!', fig, big: first,
      text: first ? `Tåget rullar igen! Judith och Siw vinkar och jublar från fönstret. Tobias kramar dig: Tack, ${ME.name}! Här får du ${coins} mynt och 5 stjärnbollar.` : `Tåget kom fram! Du får ${coins} mynt och 2 stjärnbollar.` });
    renderMap();
  };

  // ---------- Gruvan: gräv efter skatter, Onix och Steelix ----------
  const visitGruva = async () => {
    const e = MO();
    if (e.gruva === today()) { await modal({ title: 'Gruvan', text: 'Du har redan grävt i dag. Gruvan behöver vila. Kom tillbaka i morgon!' }); return; }
    const pick = await modal({ title: 'Gruvan', text: 'En gammal gruva går in i berget. Det dånar längst in, som om något stort rör sig. Var vill du gräva?',
      buttons: [['nej', 'Inte nu'], ['0', 'Vid den blanka väggen', 'yellow'], ['1', 'Under de gamla rälsen', 'yellow'], ['2', 'Längst in i mörkret', 'yellow']] });
    if (pick === 'nej') return;
    e.gruva = today(); save();
    const r = rnd(10);
    if (r < 4 || pick === '2') {
      const id = rnd(8) === 0 ? 208 : 95;
      await modal({ title: 'Det mullrar!', pic: id, text: `Berget skakar och en ${BY_ID.get(id).name} slingrar sig fram ur väggen!`, buttons: [['ok', 'Fånga den!', 'yellow']] });
      AV.renderWild({ id, w: id === 208 ? 2 : 8, lvl: 44 + rnd(4), chance: id === 208 ? 0.55 : 0.75, label: 'Gruvans Pokémon' });
      return;
    }
    if (r < 7) { state.balls += 4; save(); await modal({ title: 'En gammal låda!', text: 'Bakom en sten ligger en låda med 4 stjärnbollar.' }); }
    else { const coins = AV.SD.earn(35, 'adv'); await modal({ title: 'Det glittrar!', text: `Du hittar en bit glänsande metall. Smeden Hedvig köper den för ${coins} mynt.` }); }
    renderMap();
  };

  // ---------- Stålledaren Rune och den hela kartan ----------
  MO_WIN.stal = async () => {
    const e = MO();
    if (e.beats.rune) return;
    e.beats.rune = true; save();
    await modal({ title: 'Stålledaren Rune', fig: PR.avatar(RUNE, 120),
      text: `Du är starkare än stål, ${ME.name}! Du har vunnit alla åtta märken i Morgonlandet.` });
    await kartaHel();
  };
  // Kartan blir hel: när alla bitar finns och ingen är stulen. Kollas oberoende av om Rune redan har pratat,
  // så att den också kan visas när berättelsen fortsätter efter ett avbrott (aventyr-fortsatt.js).
  const kartaHelReady = () => { const e = MO(); return e.karta.got.length >= MORGON.length && !e.karta.stolen && !e.beats.kartahel; };
  const kartaHel = async () => {
    const e = MO();
    if (kartaHelReady()) {
      e.beats.kartahel = true; save();
      await modal({ title: 'Kartan är hel!', big: true, html: `<div class="sb-map"></div>`,
        text: 'Du lägger den sista biten på plats. Kartan börjar lysa svagt. Mitt i havet, där det alltid är natt, syns en borg som ingen har sett förut: Nattborgen!' });
      await modal({ title: 'Farmor Lotta och Farfar Stefan', html: both(),
        text: `Där gömmer sig Nattskuggan, ${ME.name}. Där finns klockkläppen. Sam, Kapten Dimma och alla vi andra hjälper dig. Kapten Sara kan köra dig dit med båten. Gå till slutet av stigen när du är redo.` });
    }
  };
  // Vad som händer i slutet av stigen efter alla märken: se aventyr-nattborgen.js (morgonEndLabel, morgonEndHint, morgonEndReady, morgonEndGo)

  // ---------- Kartan: ikoner, färger och uppdrag ----------
  Object.assign(MO_ICONS, {
    verkstad: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M14 7l3-3 3 3-3 3M4 20l9-9M15 13l5 5-2 2-5-5"/></svg>',
    vaxlar: TRAIN.replace('width="56" height="56"', 'width="34" height="34"').replace('#3D5A8A', '#fff').replace('#BFE3F5', '#3D5A8A'),
    gruva: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 20V12a9 9 0 0 1 18 0v8"/><path d="M8 20v-6h8v6"/></svg>'
  });
  Object.assign(MO_COLOR, { verkstad: '#E9A23B', vaxlar: '#3D5A8A', gruva: '#5A4632' });
  Object.assign(MO_SIDES, { verkstad: visitVerkstad, vaxlar: visitVaxlar, gruva: visitGruva });
  AV.MO_CATCH.push([[95, 208], 'Stålberget: gruvan']);
  MO_QUESTS.push(() => {
    const e = MO();
    if (!e.beats['arrive-stal']) return [];
    const out = [];
    out.push([!!e.beats.ljus, 'Lys upp stigen', e.beats.ljus ? 'Stigen på Stålberget är upplyst.' : 'Du behöver något som lyser: en elektrisk Pokémon, en eld-Pokémon eller en ficklampa.']);
    out.push([!!e.beats.tagstal && VX().day === today(), 'Tågväxlarna', e.beats.tagstal ? (VX().day === today() ? 'Klar för i dag!' : 'Hjälp Tobias med växlarna.') : 'Tåget står still på Stålberget. Hjälp Tobias!']);
    out.push([e.gruva === today(), 'Gruvan', e.gruva === today() ? 'Du har grävt i dag.' : 'Gräv i gruvan på Stålberget.']);
    return out;
  });

  Object.assign(AV, { kartaHel, kartaHelReady });
})();
