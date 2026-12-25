// Äventyret: korta moment på huvudvägen i Morgonlandet (GRANSKNING-AKT-2.md del 4).
// Varje område får något bara det kan göra, direkt på stigen. Momenten är korta, har en gratis hjälpknapp
// och blir lättare efter två missar. De långa spelen vid sidan av stigen finns kvar som frivilliga.
// - Bärskogen (stopp 5): Bärspåret. Hitta bären som Kapten Dimma tappade. Spåret leder till hans gömma.
// - Lyktstaden (stopp 3): Lyktbron. Tänd lyktorna på bron i rätt ordning (lyktmönstret i aventyr-lyktstaden.js).
// - Isgrottan (stopp 5): Isbron. Glid över isen till flaggan med Topis lånade skridskor (isglidet i aventyr-isgrottan.js).
// (Virvelöarna har Överfarten i aventyr-virvel.js.)
// - Ledartips: efter två förluster mot samma ledare ger ledaren ett konkret tips om vilken Pokémon som hjälper.
// - Motståndare som passar laget: extra.niva (se AV.matched).
// Sparas i Morgonlandets state.extra.beats: barspar, lyktbro, isbro (klara), och extra.forlust = { <område-id>: antal förluster } (standard tomt).
// Den som redan har gått förbi stoppet märker ingenting (MO_BLOCK gäller bara just det stoppet).
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, esc, speak, stopSpeaking, I, view, $, state, save, modal, stats, MO, MO_BLOCK, rnd } = AV;
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const B = () => MO().beats;

  // ---------- Bärskogen: Bärspåret ----------
  const playBerries = () => new Promise((resolve) => {
    stopSpeaking();
    const lv = PR.textLevel(), n = lv === 'latt' ? 5 : lv === 'mellan' ? 6 : 7, decoys = lv === 'latt' ? 0 : lv === 'mellan' ? 2 : 4;
    // Bären ligger i ett spår från vänster till höger, lite huller om buller. Blommor (på mellan och svår) är inte bär.
    const spots = Array.from({ length: n }, (_, i) => ({ x: 8 + i * (84 / (n - 1)), y: 30 + rnd(45), berry: true, got: false }));
    for (let i = 0; i < decoys; i++) spots.push({ x: 10 + rnd(80), y: 15 + rnd(70), berry: false, got: false });
    let help = false;
    const say = `Kapten Dimma har tappat bär från sin korg. Hitta alla ${n} bären! Tryck på dem.`;
    const draw = () => {
      const found = spots.filter((s) => s.berry && s.got).length;
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="hvBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel hv-box"><h1>Bärspåret</h1>
          <p class="lead">${esc(say)}</p>
          <div class="hv-forest">${spots.map((s, i) => s.got ? '' : `<button type="button" class="hv-spot ${s.berry ? 'hv-berry' : 'hv-flower'}${help && s.berry ? ' hv-glow' : ''}" data-i="${i}" style="left:${s.x}%;top:${s.y}%" aria-label="${s.berry ? 'Bär' : 'Blomma'}"><span></span></button>`).join('')}
            <span class="hv-leaf" style="left:20%;top:20%"></span><span class="hv-leaf" style="left:55%;top:60%"></span><span class="hv-leaf" style="left:78%;top:25%"></span></div>
          <p class="hint">${found} av ${n} bär</p>
          <div class="vv-btns"><button type="button" class="btn" id="hvHear">Hör igen</button>${help ? '' : '<button type="button" class="btn" id="hvHelp">Visa mig</button>'}</div>
        </section>`;
      $('#hvBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#hvHear', view).addEventListener('click', () => speak(say));
      if ($('#hvHelp', view)) $('#hvHelp', view).addEventListener('click', () => { help = true; draw(); speak('Titta på bären med en gul ring!'); });
      view.querySelectorAll('.hv-spot').forEach((b) => b.addEventListener('click', () => {
        const s = spots[+b.dataset.i];
        if (!s.berry) { AV.toast('Det där är en blomma, inte ett bär!'); return; }
        s.got = true;
        if (window.Sfx) window.Sfx.play('coin');
        if (spots.every((x) => !x.berry || x.got)) { resolve(true); return; }
        draw();
      }));
    };
    if (window.Aventyr) window.Aventyr.berries = spots; // används av testerna
    draw();
    speak(say);
  });
  MO_BLOCK.bar = {
    at: 5, label: 'Hitta bären', hint: 'Någon har tappat bär på stigen.',
    done: () => !!B().barspar,
    run: async () => {
      const ans = await modal({ title: 'Små röda prickar', text: 'På stigen ligger små röda bär, ett här och ett där. Någon har tappat dem! Kanske leder de någonstans?', buttons: [['nej', 'Inte nu'], ['ja', 'Följ bären!', 'yellow']] });
      if (ans !== 'ja') return;
      if (!await playBerries()) return;
      B().barspar = true; state.potions = (+state.potions || 0) + 2; save();
      await modal({ title: 'En gömma!', html: `<div class="mo-pair">${PR.avatar(AV.DIMMA_LOOK, 100)}</div>`,
        text: 'Bärspåret slutar vid en ihålig stubbe. Där inne ligger Kapten Dimmas kudde och en halväten bärpaj. Han sover här på dagen! Du hittar också 2 drycker som han har glömt.' });
      renderMap();
    }
  };

  // ---------- Lyktstaden: Lyktbron ----------
  MO_BLOCK.lykt = {
    at: 3, label: 'Tänd bron', hint: 'Bron över kanalen är mörk.',
    done: () => !!B().lyktbro,
    run: async () => {
      const ans = await modal({ title: 'Den mörka bron', text: 'En bro går över kanalen, men den är alldeles mörk. Lyktorna på bron måste tändas i rätt ordning, annars är det för mörkt att gå över. Titta noga när de blinkar!', buttons: [['nej', 'Inte nu'], ['ja', 'Jag provar!', 'yellow']] });
      if (ans !== 'ja') return;
      const lv = PR.textLevel();
      const ok = await AV.playPattern({ rounds: lv === 'latt' ? [3] : lv === 'mellan' ? [3, 4] : [4, 5], title: 'Lyktbron' });
      if (!ok) return;
      B().lyktbro = true; save();
      await modal({ title: 'Bron lyser!', text: 'Alla lyktor på bron lyser i rött, gult och blått. Nu kan du gå över kanalen. På andra sidan luktar det stekt ris!' });
      renderMap();
    }
  };

  // ---------- Ledartips efter två förluster ----------
  const TIPS = {
    farje: 'Leta efter Mareep i gräset här i Färjestad. Prova Blixt! Elektriska Pokémon är bra mot mina flygande vänner.',
    bar: 'Mina insekter och gräs-Pokémon tål inte eld eller flygande Pokémon. Ta med en sådan och träna i gräset först!',
    ruin: 'Vatten och gräs är bra mot mina sten-Pokémon. Träna en sådan Pokémon i gräset först.',
    lykt: 'Vatten, mark och sten är bra mot eld! Fiska i hamnen i Färjestad, eller ta med en sten-Pokémon från Ruinerna.',
    klock: 'Mina Pokémon har ingen stor svaghet. Mörker och Spöke är bra mot Hypno och Girafarig. Träna laget i trapporna och sätt din starkaste Pokémon först.',
    virvel: 'Blixt och gräs är bra mot vatten. Mareep och Chikorita är fina val!',
    is: 'Kamp och stål är bäst mot min is. Eld och sten fungerar också!',
    stal: 'Eld och mark biter på stål. Prova en eld-Pokémon!',
    natt: 'Psst! Kamp, mark och vatten är bra mot Nattskuggans mörker. Psykisk är bra mot Gengar. Sätt din starkaste först!'
  };
  AV.LEADER_TIPS = TIPS; // Väderlandet lägger till sina
  AV.leaderLoss = async (a) => {
    if (!TIPS[a.id]) return;
    const f = MO().forlust = MO().forlust && typeof MO().forlust === 'object' ? MO().forlust : {};
    f[a.id] = (+f[a.id] || 0) + 1; save();
    if (f[a.id] < 2) return;
    // I Nattborgen är det Sam som viskar tipset (Nattskuggan ger inga tips).
    const sam = !!a.castle, who = sam ? 'Sam' : a.leader[0], look = sam ? AV.SAM_LOOK : AV.TRAINER_LOOK[who];
    await modal({ title: sam ? 'Sam viskar ett tips' : `${who} ger dig ett tips`, fig: look ? PR.avatar(look, 120) : '', text: `Bra kämpat, ${ME.name}! ${TIPS[a.id]} ${a.id === 'torn' ? 'Himlens väktare vilar inte ens. Men du blir starkare varje gång!' : sam ? 'Nattskuggan har ingen dryck kvar nu.' : 'Nästa gång använder jag ingen dryck.'} Glöm inte att vila på Center.`, buttons: [['ok', 'Tack!', 'yellow']] });
  };

  // ---------- Motståndare som passar laget (v115) ----------
  // Höjningen låses första gången man möter någon och sparas i extra.niva = { <område-id>: { <stopp>: nivåer } } (standard {}).
  // Därför lönar det sig att träna efter en förlust. Den som redan hade förlorat mot ledaren före v115 får ingen höjning.
  // lock = false visar bara vad som skulle gälla nu (Professor Carls tips).
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  AV.matched = (a, i, s, lock) => {
    if (!a.land || !['trainer', 'leader'].includes(s.kind)) return { team: s.team, lift: 0, locked: true };
    const ex = MO(), all = isObj(ex.niva) ? ex.niva : {}, mine = isObj(all[a.id]) ? all[a.id] : {};
    const boss = s.kind === 'leader', losses = boss && isObj(ex.forlust) ? +ex.forlust[a.id] || 0 : 0;
    const locked = Number.isFinite(mine[i]);
    const lift = locked ? mine[i] : losses ? 0 : AV.RULES.matchLift(s.team, state.team, s.kind);
    if (lock && !locked) { ex.niva = { ...all, [a.id]: { ...mine, [i]: lift } }; save(); }
    const now = AV.RULES.easedLift(lift, losses);
    return { team: s.team.map(([id, l]) => [id, l + now]), lift: now, locked };
  };

  // ---------- Isgrottan: Isbron ----------
  // En fast, kort bana (minst tre drag). Topi lånar ut skridskor, så man behöver inte köpa några.
  const ISBRO = { N: 5, rocks: new Set([2, 3, 10, 19]), start: [4, 0], goal: [1, 3], min: 3 };
  MO_BLOCK.is = {
    at: 5, label: 'Glid över isen', hint: 'Stigen går över en frusen sjö.',
    done: () => !!B().isbro,
    run: async () => {
      const ans = await modal({ title: 'En frusen sjö', text: `Stigen går över en blank, frusen sjö. Topi kommer springande: "Låna mina gamla skridskor, ${ME.name}! På isen glider man tills man stöter i en sten. Stanna på flaggan!"`, buttons: [['nej', 'Inte nu'], ['ja', 'Ta på skridskorna', 'yellow']] });
      if (ans !== 'ja') return;
      const moves = await AV.playGlid({ ...ISBRO, rocks: new Set(ISBRO.rocks) }, { title: 'Isbron' });
      if (!moves) return;
      B().isbro = true; save();
      await modal({ title: 'Över sjön!', text: `Du kom över på ${moves} drag! Topi jublar och tar tillbaka skridskorna. "Vill du ha egna finns de i min bastubod. Då kan du åka på det stora Isglidet också!"` });
      renderMap();
    }
  };
})();
