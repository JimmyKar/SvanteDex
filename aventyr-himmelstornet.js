// Äventyret: akt 3, Himmelstornet (PLAN.md Plan 24 steg 8). Vägen till tornet, brevet som läses högt i stormen, flöjten som blir hel,
// striden mot jättarna och Rayquaza, den första regnbågen, Plufs, festen och slutet. Efteråt: Stjärnkikaren med gåtor
// som leder till de tio legendariska.
// Sparas i Väderlandets state.extra.beats: torn (framme), syskon (brevet är läst), flojt (flöjten är hel), regnbage, plufsfri
// (Castform är fångad), lon (bollarna givna), slut och fest (slutet har visats). Mynten och manteln sparas ihop i plånboken, och manteln
// r-regnbagsmantel är beviset. De legendariska räknas från state.caught, så inget eget fält behövs.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, img, esc, speak, stopSpeaking, I, view, $, state, save, prog, modal, make, markSeen, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    TORN, VADER, MO_ARRIVE, MO_BLOCK, MO_SIDES, MO_SHOW, MO_ICONS, MO_COLOR, MO_EXTRA, VA, VA_QUESTS, VA_CATCH, plufs, brevHtml, MALTE_LOOK, SOL_LOOK, REGN_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const B = () => VA().beats;
  const pair = (w = 100) => `<div class="mo-pair">${PR.avatar(SOL_LOOK, w)}${PR.avatar(REGN_LOOK, w)}</div>`;

  const KLANG = { skin: '#C98F62', hairStyle: 'kort', hair: '#F0F0F0', head: 'hjalm', headColor: '#A9ABB8', mustache: '#F0F0F0', shirt: '#7A62B3', pants: '#4A4E69', tall: true };
  const BLIXT = { skin: '#F1C7A8', hairStyle: 'spretigt', hair: '#FFC93C', shirt: '#FFC93C', pants: '#1D2342' };
  const DUNDER = { skin: '#8D5A3B', hairStyle: 'lockigt', hair: '#5C5A8C', shirt: '#5C5A8C', pants: '#2B2B2B' };
  Object.assign(TRAINER_LOOK, {
    'Tornväktaren Klang': KLANG, 'Blixt och Dunder': BLIXT,
    'Himlens väktare': { svg: (w) => `<img src="${img(384)}" width="${w}" height="${w}" alt="Rayquaza" style="object-fit:contain">` }
  });
  AV.PAIR_LOOK['Blixt och Dunder'] = [BLIXT, DUNDER];
  AV.LEADER_TIPS.torn = 'Först kommer Groudon, som inte tål vatten, gräs och is. Sedan Kyogre, som inte tål el och gräs. Sist kommer Rayquaza, och den är allra svagast mot is. Byt Pokémon när det kommer en ny!';

  // ---------- Vägen till tornet ----------
  const inTorn = () => !!AV.area().castle;
  const goTorn = async () => {
    if (inTorn()) { renderMap(); return; }
    if (!AV.unlocked(TORN)) return;
    await modal({ title: 'Stormen', text: B().torn ? 'Trappan av moln bär dig upp till tornet.' : `Ni springer över de sista molnen. Blixtarna slår ner på båda sidor. ${plufs()} sitter kvar på ditt huvud med brevet i famnen. Den blundar, men den släpper inte taget.`, buttons: [['ok', 'Framåt!', 'yellow']] });
    state.area = TORN.id; prog(); save(); renderMap();
  };
  AV.vaTorn = {
    ready: () => AV.unlocked(TORN),
    go: goTorn,
    card: () => AV.unlocked(TORN) ? `<button type="button" class="area safari-card" id="tornBtn" style="background:#D9CFF0">
        <span class="area-icon" style="background:#7A62B3">${MO_ICONS.torn}</span><span class="display">Himmelstornet</span>
        <span class="area-sub">${B().fest ? 'Här sover himlens väktare' : 'Hit måste du nu'}</span><span class="area-badge">${B().fest ? 'Titta i Stjärnkikaren' : 'Jättarna är vakna!'}</span></button>` : '',
    label: () => inTorn() ? (B().fest ? 'Regnbågen är här!' : 'Himlens väktare väntar') : AV.unlocked(TORN) ? 'Till Himmelstornet' : 'Vägen är stängd',
    hint: () => inTorn() ? 'Vädret är lagom i hela Väderlandet. Tack vare dig!' : B().fest ? 'Du räddade vädret! I tornet finns en stjärnkikare att titta i.' : 'Himmelstornet syns mellan molnen!',
    endReady: () => !inTorn() && AV.unlocked(TORN)
  };
  // Regnbågen syns på alla kartor i Väderlandet när vädret är lagom igen
  const RB = ['#E8483B', '#F28C28', '#F2C318', '#5FAE48', '#3D8BEA', '#8E5EA8'];
  const arcs = (n = 6, w = 9) => RB.slice(0, n).map((c, i) => `<path d="M${14 + i * w} 150A${136 - i * w} ${132 - i * w} 0 0 1 ${286 - i * w} 150" fill="none" stroke="${c}" stroke-width="${w + 0.6}"/>`).join('');
  AV.vaRainbow = () => B().regnbage ? `<svg class="va-regnb" viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true">${arcs()}</svg>` : '';

  MO_EXTRA.torn = () => `${AV.vaRainbow()}${B().fest ? '' : `<span class="va-jattar" aria-hidden="true"><img src="${img(383)}" alt=""><img src="${img(382)}" alt=""></span>`}`;

  MO_ARRIVE.torn = async () => {
    B().torn = true; save();
    await modal({ title: 'Himmelstornet', big: true, text: 'Dörren är öppen. Inne i tornet går en trappa runt, runt, ända upp till himlen. Väggarna är fulla av bilder: jättar som bråkar, två barn med en flöjt och en lång grön drake som sover.' });
    await modal({ title: 'Två röster i stormen', html: pair(), text: 'Genom fönstren ser du dem. Solbritt klänger på den ena balkongen. Regnar klänger på den andra. Stormen drar i dem båda. "HJÄLP!" ropar de. De kan inte se varandra.' });
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `"Jag håller i dörren!" ropar Sam. "Du måste upp till fönstret mellan dem, ${ME.name}. Och du vet vad du ska läsa!"`, buttons: [['ok', 'Jag vet!', 'yellow']] });
  };

  // ---------- Brevet läses högt ----------
  const RADER = ['Jag vill aldrig mer', 'bråka med dig.', 'Du är inte min vän,', 'du är min bästa vän.', 'Kom inte till tornet', 'utan vår flöjt.'];
  const FALSKA = ['ha en blöt strumpa.', 'för jag vill ha sol!', 'och ta med våfflor.', 'min stövel är tom.'];
  const SVAR = [null, 'Solbritt slutar ropa. Hon lyssnar.', null, 'Regnar tar av sig sydvästen. "Mitt brev …"', null, 'Det blir alldeles tyst. Till och med stormen håller andan.'];
  const playBrev = () => new Promise((resolve) => {
    stopSpeaking();
    let n = 0, miss = 0, busy = false, opts;
    const mix = () => { const rest = RADER.filter((r, i) => i > n && (i - n) % 2 === 1); opts = shuffle([RADER[n], rest.length ? rest[rnd(rest.length)] : RADER[(n + 3) % 6], FALSKA[rnd(FALSKA.length)]]); };
    const draw = (msg = '') => {
      window.Aventyr.brev = RADER[n]; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Trappan</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Läs brevet högt!</h1>
          <div class="va-storm"><span>${PR.avatar(SOL_LOOK, 84)}</span><div class="va-hogt">${RADER.slice(0, n).map((r, i) => `<b class="${i % 2 ? 'h' : 'v'}">${r}</b>`).join(' ')}${n < RADER.length ? '<i>…</i>' : ''}</div><span>${PR.avatar(REGN_LOOK, 84)}</span></div>
          <p class="ask-q">Stormen blandar orden. Vad kommer sedan?</p>
          <div class="ask-opts">${n < RADER.length ? opts.map((o) => `<button type="button" class="pick${miss >= 2 && o === RADER[n] ? ' va-tips' : ''}" data-o="${esc(o)}">${esc(o)}</button>`).join('') : ''}</div>
          <p class="hint" id="brMsg" aria-live="polite">${esc(msg)}</p><button type="button" class="btn" id="brSe">Titta på brevet</button></section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#brSe', view).addEventListener('click', () => { if (!busy) modal({ title: 'Brevet', html: brevHtml(), text: '' }); });
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        if (b.dataset.o !== RADER[n]) { miss++; b.classList.add('wrong'); b.disabled = true; $('#brMsg', view).textContent = 'Nej, det var stormen som ropade. Vad står det i brevet?'; speak('Nej, det var stormen som ropade.'); if (miss === 2) draw('Nej, det var stormen som ropade. Titta på raden som lyser.'); return; }
        busy = true; speak(RADER[n]); const say = SVAR[n]; n++; miss = 0;
        if (n < RADER.length) mix();
        draw(say || '');
        const box = $('.va-storm', view);
        await AV.wait(AV.reduced() ? 120 : say ? 2600 : 900);
        if (!box.isConnected) return; // barnet har lämnat skärmen
        busy = false;
        if (n >= RADER.length) resolve(true);
      }));
    };
    mix(); draw('Det dånar. Ropa allt vad du kan!'); speak('Läs brevet högt! Vad står det först?');
  });
  const syskonen = async () => {
    await modal({ title: 'Sista leveransen', pic: 351, big: true, text: `Då flyger ${plufs()}. Rakt ut i stormen. KRASCH! säger åskan. ${plufs()} skakar i hela kroppen, men den håller brevet med båda händerna. Den landar i Solbritts famn.` });
    await modal({ title: 'Kapten Solbritt', fig: PR.avatar(SOL_LOOK, 120), text: 'Solbritt läser brevet. En gång. Två gånger. Hon tar av sig solglasögonen. "Hela tiden", viskar hon. "Hela tiden var jag din bästa vän."' });
    await modal({ title: 'Kapten Regnar', fig: PR.avatar(REGN_LOOK, 120), text: '"Jag trodde att du inte ville svara", säger Regnar. "Och jag trodde att du var arg", säger Solbritt. De klättrar in genom varsitt fönster. Sedan kramas de så länge att Sam måste titta åt ett annat håll.' });
    B().syskon = true; save();
    await modal({ title: 'Kommer du ihåg?', html: pair(), text: 'Solbritt tar av sig sitt halsband. Regnar tar fram sin gamla kakaopinne. Klick! De två träbitarna passar ihop. Det är flöjten! "Men jag har glömt melodin", säger Regnar. "Den står på väggen högst upp", säger Solbritt.', buttons: [['ok', 'Upp för trappan!', 'yellow']] });
  };

  // ---------- Flöjten: lyssna, titta och härma melodin ----------
  const TON = [['Röd', '#E8483B', 392], ['Gul', '#F2C318', 440], ['Grön', '#5FAE48', 523], ['Blå', '#3D8BEA', 587], ['Lila', '#8E5EA8', 659]];
  let ac = null;
  const tona = (f, long) => {
    try {
      if (localStorage.getItem('svantedex-sound') === 'off') return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), d = long ? 1.1 : 0.55;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
    } catch (e) {}
  };
  const playFlojt = () => new Promise((resolve) => {
    stopSpeaking();
    const lens = { latt: [3, 4, 4], mellan: [3, 4, 5], svar: [4, 5, 6] }[PR.textLevel()], song = [];
    while (song.length < lens[2]) { const k = rnd(TON.length); if (k !== song[song.length - 1]) song.push(k); }
    let n = 0, at = 0, miss = 0, busy = true;
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Trappan</button>${stats()}</div>
      <section class="panel mo-box va-book"><h1>Flöjten</h1>
        <div class="va-storm"><span>${PR.avatar(SOL_LOOK, 80)}</span><div class="va-noter" id="flN"></div><span>${PR.avatar(REGN_LOOK, 80)}</span></div>
        <p class="ask-q" id="flS" aria-live="polite"></p>
        <div class="va-flojt">${TON.map(([name, c], i) => `<button type="button" data-t="${i}" style="--c:${c}" aria-label="${name} ton"></button>`).join('')}</div>
        <p class="hint" id="flMsg" aria-live="polite"></p><button type="button" class="btn" id="flIgen">Lyssna igen</button></section>`;
    const S = $('#flS', view), M = $('#flMsg', view), N = $('#flN', view), K = [...view.querySelectorAll('[data-t]')], live = () => S.isConnected;
    const noter = (show) => { N.innerHTML = song.slice(0, lens[n]).map((k, i) => `<i style="background:${show || i < at ? TON[k][1] : '#C9CEDB'}"></i>`).join(''); };
    const blink = async (k, long) => { K[k].classList.add('on'); tona(TON[k][2], long); await AV.wait(AV.reduced() ? 380 : 520); K[k].classList.remove('on'); };
    const play = async () => {
      busy = true; at = 0; S.textContent = 'Lyssna och titta …'; M.textContent = `Del ${n + 1} av 3`; noter(miss >= 2);
      await AV.wait(AV.reduced() ? 100 : 900);
      for (const k of song.slice(0, lens[n])) { if (!live()) return; await blink(k); await AV.wait(130); }
      if (!live()) return;
      window.Aventyr.flojt = song.slice(0, lens[n]); // används av testerna
      S.textContent = 'Nu spelar ni!'; busy = false;
    };
    $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
    $('#flIgen', view).addEventListener('click', () => { if (!busy) play(); });
    K.forEach((b, i) => b.addEventListener('click', async () => {
      if (busy) return;
      blink(i);
      if (i !== song[at]) { busy = true; miss++; S.textContent = 'Pfffft! Det kom en prutt ur flöjten.'; speak('Oj! Det kom en prutt ur flöjten.'); if (miss >= 2) M.textContent = 'Nu lyser tonerna på väggen. Följ färgerna!'; await AV.wait(AV.reduced() ? 150 : 2300); if (live()) play(); return; }
      at++; noter(miss >= 2);
      if (at < lens[n]) return;
      busy = true; S.textContent = 'Så vackert!'; n++; miss = 0;
      await AV.wait(AV.reduced() ? 150 : 1500);
      if (!live()) return;
      if (n < 3) { play(); return; }
      n = 2; at = lens[2]; noter(true);
      for (const k of song) { if (!live()) return; await blink(k, true); }
      if (live()) resolve(true);
    }));
    speak('Lyssna på melodin och spela likadant.'); play();
  });
  const vacker = async () => {
    B().flojt = true; save();
    await modal({ title: 'En gammal melodi', html: pair(), text: 'Solbritt blåser. Regnar håller för hålen. Tonerna klättrar ut genom fönstret och upp i molnen. Långt där nere stannar Groudon. Kyogre lyfter på huvudet. Och på tornets tak öppnas ett öga, stort som en dörr.' });
    await modal({ title: 'Rayquaza', pic: 384, big: true, text: 'En lång grön drake rullar ut sig, varv efter varv. Det är himlens väktare. Den tittar på dig. En röst hörs inne i ditt huvud: "Jättarna lyssnar bara på den som är modig. Visa mig att du vågar möta dem. Och mig."' });
    await modal({ title: `${plufs()} nickar`, pic: 351, text: `"Du klarar det", säger Solbritt. "Vi spelar åt dig", säger Regnar. ${plufs()} sätter sig på din axel. Den gömmer sig inte.`, buttons: [['ok', 'Jag är redo!', 'yellow']] });
    markSeen(384); markSeen(383); markSeen(382);
  };
  // Två moment på samma stig: brevet vid stopp 5 och flöjten precis före den sista striden.
  MO_BLOCK.torn = {
    get at() { return B().syskon ? 10 : 5; },
    get label() { return B().syskon ? 'Spela flöjten' : 'Läs brevet högt'; },
    get hint() { return B().syskon ? 'Högst upp är melodin målad på väggen.' : 'Här är fönstret mellan balkongerna. Nu gäller det!'; },
    done: () => !!B().syskon && !!B().flojt,
    run: async () => {
      if (!B().syskon) { if (!(await playBrev())) return; await syskonen(); } else { if (!(await playFlojt())) return; await vacker(); }
      renderMap();
    }
  };

  // ---------- Regnbågen ----------
  const FARG = ['röd', 'orange', 'gul', 'grön', 'blå', 'lila'];
  const playRegnbage = () => new Promise((resolve) => {
    stopSpeaking();
    const mix = shuffle(FARG.map((_, i) => i));
    let n = 0;
    const SAY = 'Regnbågen behöver din hjälp! Först röd, sedan orange, gul, grön, blå och sist lila.';
    const draw = (msg = '') => {
      view.innerHTML = `<div class="bar"><span></span><span></span></div><section class="panel mo-box va-book"><h1>Den första regnbågen</h1>
        <div class="mo-say"><p class="ask-q">${SAY}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
        <svg class="va-stor" viewBox="0 0 300 150" aria-label="${n} av 6 färger"><rect width="300" height="150" rx="14" fill="#BFE3F5"/><circle cx="262" cy="26" r="16" fill="#FFC93C"/>${arcs(n, 13)}<path d="M8 150c-6-22 18-34 30-20 8-14 34-8 32 20zM230 150c-6-22 18-34 30-20 8-14 34-8 32 20z" fill="#fff"/></svg>
        <div class="va-dirs">${mix.map((i) => `<button type="button" class="va-farg" data-f="${i}" style="--c:${RB[i]}" ${i < n ? 'disabled' : ''}>${FARG[i]}</button>`).join('')}</div>
        <p class="hint" aria-live="polite">${msg || `Nu ska det bli ${FARG[n] || 'klart'}.`}</p></section>`;
      $('#vaRead', view).addEventListener('click', () => speak(SAY));
      view.querySelectorAll('.va-farg').forEach((b) => b.addEventListener('click', async () => {
        if (n >= 6) return;
        if (+b.dataset.f !== n) { draw(`Nästan! Nu ska det bli ${FARG[n]}.`); speak(`Nu ska det bli ${FARG[n]}.`); return; }
        speak(FARG[n]); tona([392, 440, 494, 523, 587, 659][n], n === 5); n++; draw(n === 6 ? 'En hel regnbåge!' : '');
        if (n < 6) return;
        const box = $('.va-stor', view);
        await AV.wait(AV.reduced() ? 200 : 2200);
        if (box.isConnected) resolve(true);
      }));
    };
    draw(); speak(SAY);
  });

  // ---------- Finalen. Varje del vaktas av en flagga, så att den fortsätter på rätt ställe efter ett avbrott ----------
  const MANTEL = 'r-regnbagsmantel';
  const giveRewards = () => {
    // Mynt och mantel i en skrivning: manteln är beviset, så ett nytt försök ger inte mynten två gånger.
    const w = PR.wallet();
    if (!w.owned.includes(MANTEL)) { w.coins += 300; w.owned.push(MANTEL); if (!PR.saveWallet(w)) return false; }
    if (!B().lon) { state.balls += 10; B().lon = true; if (!save()) { state.balls -= 10; B().lon = false; return false; } }
    return true;
  };
  const wonFinal = () => { const p = state.areas && state.areas[TORN.id]; return !!(p && Array.isArray(p.beaten) && p.beaten.includes(TORN.layout.length - 1)); };
  const pending = () => wonFinal() && !B().fest;
  const run = async () => {
    if (!pending()) return;
    if (!B().regnbage) {
      await modal({ title: 'Rayquaza bugar', pic: 384, big: true, text: '"Du är modig", säger rösten. "Och du lyssnar. Det är ännu svårare." Rayquaza far upp i himlen och ryter en enda gång. Groudon gäspar. Kyogre blinkar. De går och lägger sig igen, var och en på sitt håll.' });
      await modal({ title: 'Vädret stannar', text: 'Halva himlen är sol. Halva är regn. De möts mitt över tornet, mitt över dig. Och där, precis där de möts, börjar något lysa.', buttons: [['ok', 'Vad är det?', 'yellow']] });
      if (!(await playRegnbage())) return;
      B().regnbage = true; save();
    }
    if (!B().plufsfri) {
      await modal({ title: 'Man behöver båda', html: pair(), text: '"Titta", säger Solbritt. "Den blir bara till när det är sol …" "… och regn på samma gång", säger Regnar. De stänger av sina maskiner. Den här gången går det bra.' });
      await modal({ title: 'Förlåt', pic: 351, text: `${plufs()} flyger fram till syskonen. Den tittar ner i golvet. "Lilla Molnet", säger Regnar. "Var det därför du försvann? För ett papper?" "Alla gör fel", säger Solbritt. "Man kan laga det. Titta på oss!"` });
      await modal({ title: 'Var ska du bo?', pic: 351, text: `De kramar ${plufs()} länge. Sedan tittar ${plufs()} på din mössa. Och på dem. Och på din mössa igen. "Vi förstår", skrattar Solbritt. "Du har en ny bästa vän. Men kom och hälsa på. Och ta med brev!"` });
      const m = make(351, 60), toTeam = state.team.length < 6;
      (toTeam ? state.team : state.box).push(m);
      if (!state.caught.includes(351)) state.caught.push(351);
      B().plufsfri = true; save();
      if (window.Sfx) window.Sfx.play('catch');
      await modal({ title: `${plufs()} är din!`, pic: 351, big: true, text: `${plufs()} hoppar rakt in i en stjärnboll, bara för att visa att den vill. ${toTeam ? 'Den är nu med i ditt lag på riktigt.' : 'Laget är fullt, så den vilar i lådan.'} Men mössan är fortfarande favoritplatsen.`, buttons: [['ok', 'Välkommen hem!', 'yellow']] });
    }
    if (!giveRewards()) { await modal({ title: 'Vi behöver spara', text: 'Allt gick inte att spara. Be en vuxen om hjälp. Tryck sedan på Fortsätt berättelsen.' }); return; }
    B().slut = true;
    await party();
    await theEnd();
    B().fest = true; save();
  };
  const GUESTS = () => [['Solbritt', SOL_LOOK], ['Regnar', REGN_LOOK], ['Sam', SAM_LOOK], ['Malte', MALTE_LOOK], ...['Torgledaren Tora', 'Svampledaren Frans', 'Kampledaren Ylva', 'Blixtledaren Volta', 'Lavaledaren Ingeborg', 'Drömledaren Mira', 'Pärlledaren Marina', 'Molnledaren Idun'].map((n) => [n.split(' ')[1], TRAINER_LOOK[n]])].filter(([, l]) => l);
  // En helskärm med text och en knapp. Klar när barnet trycker.
  const screen = (title, body, text, btn) => new Promise((resolve) => {
    stopSpeaking();
    view.innerHTML = `<div class="bar"><span></span><span></span></div><section class="panel ms-box nb-party"><h1>${title}</h1>${body}
      <div class="ms-say"><p class="read-text">${esc(text)}</p><button type="button" class="btn round" id="toRead" aria-label="Läs upp">${I.speaker}</button></div>
      <button type="button" class="btn yellow big" id="toNext">${btn}</button></section>`;
    if (!AV.reduced()) view.insertAdjacentHTML('afterbegin', `<div class="ms-confetti" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<span style="left:${(i * 31) % 100}%;background:${RB[i % 6]};animation-delay:${(i % 10) * 0.3}s"></span>`).join('')}</div>`);
    speak(text);
    $('#toRead', view).addEventListener('click', () => speak(text));
    $('#toNext', view).addEventListener('click', () => resolve());
  });
  const party = () => screen('Lagom-festen!', `<div class="va-hjalte"><svg viewBox="0 0 300 150" aria-hidden="true">${arcs(6, 13)}</svg>${PR.avatar({ ...ME.look, ...PR.ITEM[MANTEL].set }, 120)}</div>
      <div class="ms-guests">${GUESTS().map(([n, l]) => `<span>${PR.avatar(l, 54)}<b>${esc(n)}</b></span>`).join('')}</div>`,
    `Hurra för ${ME.name}! Hela Väderlandet firar på torget i Pölbyn. Det är lite sol och lite regn, helt lagom. Moln-Malte läser prognosen: "I dag blir det regnbåge!" Och för första gången har han rätt. Du får 300 mynt, 10 stjärnbollar och Regnbågens mantel.`, 'Vad händer nu?');
  const theEnd = () => screen('Slut på akt 3', `<div class="nb-legends">${[383, 384, 382].map((id) => `<img src="${img(id)}" alt="">`).join('')}</div>`,
    `Solbritt och Regnar leder nu Gänget Lagom tillsammans. De bor i samma hus och bråkar bara om vem som ska diska. Men i tornet står en gammal stjärnkikare. Genom den kan man se var de legendariska gömmer sig, om man klarar gåtorna. Vågar du titta, ${ME.name}?`, 'Tillbaka till Väderlandet');
  AV.vaFinal = { pending, run };

  // ---------- Stjärnkikaren: gåtor som leder till de legendariska ----------
  // [id, område, nivå, lätt gåta, längre gåta, vad som händer där, lås: [[fråga, rätt, fel, fel]]]
  const LEG = [
    [383, 'blom', 62, 'Landets jätte sover varmt. Runt den växer blommor ur sanden.', 'Den gick och lade sig där ingen trodde att något kunde växa. Nu har den en kudde av kronblad och nyser i sömnen.', 'Sanden rör sig upp och ner. Det är inte en kulle. Det är Groudon som snarkar!'],
    [382, 'korall', 62, 'Havets jätte vilar där fiskarna tittar in genom väggen.', 'Där paraplyer aldrig behövs, fast vattnet är överallt, glider en skugga runt en bubbla.', 'En enorm skugga lägger sig utanför bubblan. Kyogre blinkar vänligt med ett stort gult öga.'],
    [384, 'torn', 65, 'Himlens väktare sover högst upp, där en melodi är målad på väggen.', 'Du har redan klättrat dit en gång. Taket är dess säng och molnen är dess täcke.', 'Rayquaza öppnar ett öga. "Du igen", säger rösten i ditt huvud. Den låter glad.'],
    [377, 'torr', 60, 'En vän av sten står på botten av ett hav som en gång försvann.', 'Fråga skepparen som rodde i sanden. Under hans båt finns ett rum som bara syntes när vågorna var borta.', 'Du hittar en stendörr med sju prickar. Den kan prata!', [['Vad blir större ju mer man tar bort?', 'Ett hål', 'En sten', 'Ett berg'], ['Vad går alltid upp men aldrig ner?', 'Din ålder', 'En hiss', 'En boll']]],
    [378, 'snovul', 60, 'En vän av is fryser aldrig, fast den bor på ett berg med eld i.', 'Den ena halvan av berget kokar. Den andra halvan har hållit den här kylan hemlig i tusen år.', 'Bakom istappen finns en dörr av is med sju prickar. Den viskar en fråga.', [['Vad kan man bryta utan att röra det?', 'Ett löfte', 'En pinne', 'Ett glas'], ['Vad faller men slår sig aldrig?', 'Snö', 'Ett barn', 'En kopp']]],
    [379, 'ask', 60, 'En vän av stål gillar platsen där blixten slår ner varje kvart.', 'Metall drar till sig ljus från himlen. Här ställer man klockan efter smällarna, och under torget väntar någon blank.', 'Under Blixttorget finns en dörr av stål med sju prickar. Den brummar.', [['Vad har en hals men inget huvud?', 'En flaska', 'En giraff', 'En hund'], ['Vad måste man ta innan man kan ge bort det?', 'Ett foto', 'En kram', 'En viskning']]],
    [380, 'svamp', 62, 'Lillasyster drake leker kurragömma i trädet där S och R byggde.', 'Hon är röd och vit och osynlig när hon vill. Hon älskar platser där syskon har haft hemligheter för andra.', 'Något fnissar i din koja. Luften skimrar, och där är Latias!'],
    [381, 'moln', 62, 'Storebror drake flyger där marken är mjuk som en hoppborg.', 'Han är blå och snabbare än ett flygplan. Han väntar på sin syster där man måste väga lika på båda sidor för att komma in.', 'En blå blixt far genom molnen, vänder och landar mjukt framför dig. Latios!'],
    [385, 'moln', 60, 'Den har lyssnat på dina önskningar, en varje dag.', 'Den sover i tusen år och vaknar en vecka. Men den vaknar tidigare om någon önskar saker åt andra.', 'Stjärnan sjunker sakta ner. Inne i ljuset sitter en liten figur med gula lappar i håret. "Jag har hört dig", säger Jirachi. "Du önskade aldrig något åt dig själv."'],
    [386, 'pol', 65, 'Något har ramlat från rymden, rakt ner i en pöl på ett torg.', 'Den kom hit från en annan stjärna och landade där din resa började. Nu undrar den vad en våffla är.', 'Mitt på torget sitter någon som byter form hela tiden. Deoxys har provat solhatt, stövlar och ett par solglasögon.']
  ];
  const STEG = [[383, 382, 384], [377, 378, 379], [380, 381], [385], [386]], NEED_WISH = 3;
  const has = (id) => state.caught.includes(id);
  // Ett steg visas när det förra är klart. Jirachi väntar på önskningar, och Deoxys kommer allra sist.
  const shown = () => { const out = []; for (const s of STEG) { out.push(...s); if (!s.every(has)) break; } return out; };
  const kikaren = () => {
    stopSpeaking();
    const ids = shown(), all = LEG.filter(([id]) => has(id)).length, say = all === LEG.length ? 'Du har hittat alla tio! Stjärnkikaren kan vila nu.' : 'Tryck på en skugga. Kikaren berättar en gåta om var den finns.';
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Tornet</button>${stats()}</div>
      <section class="panel mo-box va-book"><h1>Stjärnkikaren</h1><div class="mo-say"><p class="ask-q">${say}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
        <div class="va-legend">${LEG.map(([id]) => { const got = has(id), open = ids.includes(id); return `<button type="button" data-l="${id}" class="${got ? 'har' : open ? '' : 'dold'}" ${open && !got ? '' : 'disabled'} aria-label="${got ? BY_ID.get(id).name : open ? 'En okänd skugga' : 'Dold'}">${open || got ? `<img src="${img(id)}" alt="">` : '<i>?</i>'}<b>${got ? BY_ID.get(id).name : open ? '???' : ''}</b></button>`; }).join('')}</div>
        <p class="hint">Hittade: ${all} av ${LEG.length}</p></section>`;
    speak(say);
    $('#vaBack', view).addEventListener('click', renderMap);
    $('#vaRead', view).addEventListener('click', () => speak(say));
    view.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => gata(LEG.find(([id]) => id === +b.dataset.l))));
  };
  const gata = async ([id, omr, lvl, latt, lang, scen, las]) => {
    if (id === 385) {
      const n = +((VA().onskan || {}).n) || 0;
      if (n < NEED_WISH) { await modal({ title: 'Stjärnan sover', text: `Den här skuggan rör sig bara när någon önskar. Önskestjärnan på Molntoppen vill höra ${NEED_WISH - n} ${NEED_WISH - n === 1 ? 'önskan' : 'önskningar'} till. En om dagen!` }); return; }
    }
    const text = PR.textLevel() === 'latt' ? latt : lang, name = (k) => k === TORN.id ? TORN.name : AV.AREA[k].name, opts = shuffle([omr, ...shuffle([...VADER.map((a) => a.id), TORN.id].filter((k) => k !== omr)).slice(0, 3)]);
    for (let hint = ''; ;) {
      const ans = await modal({ title: 'Kikarens gåta', html: `<div class="va-skugga"><img src="${img(id)}" alt=""></div>`, text: `${hint}${text} Var är den?`, buttons: [...opts.map((k) => [k, name(k), 'yellow']), ['nej', 'Tillbaka']] });
      if (ans === 'nej') return;
      if (ans === omr) break;
      hint = `Nej, i ${name(ans)} är det tomt. `;
    }
    await modal({ title: `Till ${name(omr)}!`, text: scen });
    for (const [q, right, ...wrong] of las || []) {
      for (let hint = ''; ;) {
        const ans = await modal({ title: 'Dörren frågar', cls: 'mo-dark-card', html: '<div class="va-prickar" aria-hidden="true">●<br>● ● ● ● ●<br>●</div>', text: `${hint}${q}`, buttons: [...shuffle([right, ...wrong]).map((o) => [o, o, 'yellow']), ['nej', 'Gå']] });
        if (ans === 'nej') return;
        if (ans === right) break;
        hint = 'Dörren skakar på sig. Tänk en gång till! ';
      }
    }
    if (las) await modal({ title: 'Dörren öppnas', pic: id, text: `Prickarna börjar lysa. Något stort reser sig i mörkret. Det är ${BY_ID.get(id).name}!`, buttons: [['ok', 'Hej!', 'yellow']] });
    AV.renderWild({ id, lvl, w: 1, sure: true, label: 'Legendarisk' });
  };
  MO_SHOW.kikaren = () => !!B().fest;
  MO_SIDES.kikaren = kikaren;
  VA_CATCH.push([[351], 'följer med dig när vädret är räddat'], [LEG.map(([id]) => id), 'Stjärnkikaren i Himmelstornet, efter slutet på akt 3']);

  VA_QUESTS.push(() => {
    const out = [];
    if (!B().idun) return out;
    out.push([!!B().fest, 'Himmelstornet', B().fest ? 'Du räddade vädret!' : 'Ta brevet till tornet och väck himlens väktare.']);
    if (B().fest) { const n = LEG.filter(([id]) => has(id)).length; out.push([n >= LEG.length, 'Stjärnkikaren', n >= LEG.length ? 'Du har hittat alla tio legendariska!' : `Lös gåtorna i tornet. Du har hittat ${n} av ${LEG.length} legendariska.`]); }
    return out;
  });

  const ic = (d) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  Object.assign(MO_ICONS, { torn: ic('<path d="M7 21l2-14 3-4 3 4 2 14zM12 9v2M4 21h16"/>'), kikaren: ic('<path d="M4 13l12-8 3 5-12 7zM10 15l-3 6M12 14l4 7M17 4l3 5"/>') });
  Object.assign(MO_COLOR, { torn: '#7A62B3', kikaren: '#2E2B52' });
  AV.vaHimmel = { LEG, RADER, shown }; // används av testerna
})();
