// Äventyret: akt 3, Åskstaden (PLAN.md Plan 24 steg 5). Hela havet hänger i ett moln över staden. Prylboden, Mellan blixtarna på
// stigen (räkna minuter och välj en väg man hinner), Kapten Solbritt bakom scenen med sin halva av brevet, Pokémon-showen
// (välj nummer som passar publiken och träffa strålkastaren), Spindas danskurs, Plus och minus (tänd lampan), fallet "Halva brevet",
// Blixtledaren Volta och molnet som spricker.
// Sparas i Väderlandets state.extra: show: { day, n, band: [id] }, dans: { day, n, best }, lampa: { day, n }, beats.halva, beats.volta.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, img, esc, speak, stopSpeaking, I, view, $, state, save, modal, ICON, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    MO_ARRIVE, MO_BLOCK, MO_SIDES, MO_ICONS, MO_COLOR, MO_EXTRA, VA, VA_CASES, VA_STORY, VA_QUESTS, VA_KECLEON, plufs, brevHtml, vaShop, vaDay: day, MALTE_LOOK, SOL_LOOK, REGN_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();

  const VOLTA = { skin: '#F1C7A8', hairStyle: 'spretigt', hair: '#F2C318', face: 'glasogon', shirt: '#6C63B8', pants: '#2B2B2B', neck: '#F2C318', tall: true };
  const PRYL = { skin: '#8D5A3B', hairStyle: 'knut', hair: '#2B2B2B', face: 'glasogon', shirt: '#F28C28', pants: '#4A4E69' };
  Object.assign(TRAINER_LOOK, {
    'Blixtledaren Volta': VOLTA,
    'Trummisen Ture': { skin: '#F6D2B8', hairStyle: 'lugg', hair: '#2B2B2B', shirt: '#2B2B2B', pants: '#5C5A8C', neck: '#E8483B' },
    'Regngängaren Plask': { skin: '#E3B08B', hairStyle: 'kort', hair: '#7A4E27', head: 'keps', headColor: '#3D8BEA', shirt: '#2F6FB5', pants: '#1D2342', feet: 'stovlar' }
  });
  AV.LEADER_TIPS.ask = 'Mina Pokémon är nästan alla elektriska. Då är Mark bäst! Barboach finns i Torrhavet och Nincada i Svampskogen. Men akta dina vatten-Pokémon och flygare för mina blixtar.';
  VA_KECLEON.ask = [88, 92];

  // ---------- Kartan: jättemolnet. Efter ledaren är det borta och en vattenpöl glittrar ----------
  MO_EXTRA.ask = (a, STOPS, mx, my) => `${VA().beats.volta ? '' : '<span class="va-jattemoln" aria-hidden="true"><i></i><i></i><i></i><b></b></span>'}${AV.kecleonHtml(a, mx, my)}`;

  MO_ARRIVE.ask = async () => {
    await modal({ title: 'Åskstaden', text: `KRASCH! Ett jättemoln täcker hela himlen. Det är Torrhavet som hänger där uppe! ${plufs()} dyker ner i mössan och vägrar titta ut.` });
    await modal({ title: 'Prylan i Prylboden', fig: PR.avatar(PRYL, 120), text: `Hej ${ME.name}! Bli inte rädd. Blixten slår ner precis varje kvart, så vi ställer klockan efter den. Alla här har håret rakt upp. Det är modernt!` });
  };

  // ---------- Mellan blixtarna: vilken väg hinner du? ----------
  const two = (n) => String(n).padStart(2, '0');
  const WAYS = ['Bron', 'Tunneln', 'Trappan'];
  const clock = (h, m) => { const a = (v, t, l) => { const r = (v / t) * 2 * Math.PI - Math.PI / 2; return `x2="${50 + l * Math.cos(r)}" y2="${50 + l * Math.sin(r)}"`; };
    return `<svg viewBox="0 0 100 100" width="120" height="120" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#1D2342" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => { const r = i * Math.PI / 6; return `<circle cx="${50 + 38 * Math.sin(r)}" cy="${50 - 38 * Math.cos(r)}" r="${i % 3 ? 1.8 : 3.4}" fill="${i % 3 ? '#1D2342' : '#F2A500'}"/>`; }).join('')}<g stroke="#1D2342" stroke-linecap="round"><line x1="50" y1="50" ${a((h % 12) * 60 + m, 720, 22)} stroke-width="6"/><line x1="50" y1="50" ${a(m, 60, 33)} stroke-width="4"/></g></svg>`; };
  // Tiden som är kvar är alltid mer än den rätta vägen och mindre än de andra två.
  const makeBlixt = (st) => {
    const h = 13 + rnd(5), q = rnd(4), left = st <= 1 ? 3 + rnd(6) : st <= 3 ? [5, 10][rnd(2)] : 4 + rnd(10);
    const now = q * 15 + 15 - left, next = q * 15 + 15, T = (m) => `${m >= 60 ? h + 1 : h}.${two(m % 60)}`;
    const right = 1 + rnd(left - 1), wrong = shuffle([1, 2, 3, 4, 5, 6]).slice(0, 2).map((x) => left + x), mins = shuffle([right, ...wrong]);
    const text = st <= 1 ? `Nästa blixt kommer om ${left} minuter. Vilken väg hinner du?`
      : st <= 3 ? `Klockan är ${T(now)}. Nästa blixt kommer klockan ${T(next)}. Vilken väg hinner du?`
        : `Klockan är ${T(now)}. Blixten slår ner varje kvart: hel, kvart över, halv och kvart i. Vilken väg hinner du?`;
    return { text, left, mins, right, h, now, next: T(next) };
  };
  const playBlixt = () => new Promise((resolve) => {
    stopSpeaking();
    const NEED = 4, st = PR.step('math');
    let n = 0, miss = 0, help = false, busy = false, zap = false, b = makeBlixt(st);
    const draw = () => {
      window.Aventyr.blixt = b; // används av testerna
      const easy = help || miss >= 2;
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Mellan blixtarna</h1>
          <div class="mo-say"><p class="ask-q">${esc(b.text)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-tid">${clock(b.h, b.now)}${PR.avatar(zap ? { ...ME.look, head: null, hairStyle: 'spretigt' } : ME.look, 110)}</div>
          <div class="va-dirs">${b.mins.map((m, i) => `<button type="button" class="btn yellow va-vag" data-m="${m}"><b>${WAYS[i]}</b><span>${m} ${m === 1 ? 'minut' : 'minuter'}</span></button>`).join('')}</div>
          <p class="hint" id="blMsg" aria-live="polite">${easy ? `Det är ${b.left} minuter kvar till blixten. Vägen måste ta mindre tid än så.` : `Du har sprungit ${n} av ${NEED} kvarter.`}</p>
          <button type="button" class="btn" id="blHelp">Hjälp mig räkna</button>
        </section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#vaRead', view).addEventListener('click', () => speak(`${b.text} ${b.mins.map((m, i) => `${WAYS[i]}: ${m} minuter`).join('. ')}.`));
      $('#blHelp', view).addEventListener('click', () => { if (busy) return; help = true; draw(); speak($('#blMsg', view).textContent); });
      view.querySelectorAll('.va-vag').forEach((x) => x.addEventListener('click', async () => {
        if (busy) return;
        busy = true;
        const ok = +x.dataset.m === b.right, msg = $('#blMsg', view);
        x.classList.add(ok ? 'right' : 'wrong');
        msg.textContent = ok ? `Du hann! Blixten slog ner klockan ${b.next}, men då var du i säkerhet.` : `ZAP! Du hade ${b.left} minuter på dig, men vägen tog ${x.dataset.m}. Nu står håret rakt upp!`;
        speak(msg.textContent);
        await AV.wait(AV.reduced() ? 200 : ok ? 2200 : 3000);
        if (!x.isConnected) return; // barnet har lämnat skärmen
        busy = false; zap = !ok;
        if (ok) { n++; miss = 0; help = false; if (n >= NEED) { resolve(true); return; } b = makeBlixt(st); } else miss++;
        draw(); if (ok) speak(b.text);
      }));
    };
    draw(); speak(b.text);
  });
  const bakomScenen = async () => {
    const e = VA(), sol = PR.avatar(SOL_LOOK, 120);
    await modal({ title: 'Bakom scenen', big: true, text: 'Du rusar in genom en liten dörr. Puh! Här är det mörkt och fullt av kostymer. Du är bakom scenen på stadens teater. Då hör du någon snyfta.' });
    await modal({ title: 'Kapten Solbritt', fig: sol, text: 'Kapten Solbritt sitter på en låda med ett gammalt papper i handen. Hon läser det högt för sig själv, om och om igen. När hon ser dig blir hon alldeles röd.' });
    await modal({ title: 'Kapten Solbritt', fig: sol, html: '<div class="va-brev"><span class="va-half">Jag vill aldrig mer</span><span class="va-half">Du är inte min vän,</span><span class="va-half">Kom inte till tornet</span></div>',
      text: '"Det här fick jag av den jag tyckte bäst om i hela världen. Jag vill aldrig mer. Du är inte min vän. Kom inte till tornet. Sedan dess vill jag ha sol. I solen syns inga tårar."' });
    e.beats.halva = true; save();
    await modal({ title: 'Titta på kanten!', html: brevHtml(), big: true, text: `Hon springer, men du hann skriva av orden. Pappret var avrivet på mitten! Precis som dina lappar. Kan de höra ihop? Titta i Detektivboken!`, buttons: [['ok', 'Jag måste veta!', 'yellow']] });
  };
  MO_BLOCK.ask = {
    at: 5, label: 'Spring över torget', hint: 'Blixten slår ner på torget varje kvart!',
    done: () => !!VA().beats.halva,
    run: async () => {
      const ans = await modal({ title: 'Blixttorget', text: `Skylten säger: "Här slår blixten ner varje kvart. Skynda långsamt!" På andra sidan ligger teatern. Du måste räkna ut vilken väg du hinner. ${plufs()} håller för öronen.`, buttons: [['nej', 'Inte nu'], ['ja', 'Jag springer!', 'yellow']] });
      if (ans !== 'ja') return;
      if (!(await playBlixt())) return;
      await bakomScenen();
      renderMap();
    }
  };

  // ---------- Pokémon-showen ----------
  // band: [id, namn, färg, [[publiken, rätt nummer, fel, fel]]]
  const SHOW = [
    ['rolig', 'Roliga bandet', '#F2A500', [
      ['Det är kalas! Alla har tårta i ansiktet och fnissar redan.', 'Halkar på ett bananskal', 'Läser en lång lista', 'Sover en stund'],
      ['En sur gubbe har inte skrattat på ett helt år. Hans barnbarn hoppas på er.', 'Härmar hans sura min', 'Står helt stilla', 'Visar en karta'],
      ['Skolan är här. Barnen älskar när vuxna gör bort sig.', 'Tar domarens peruk', 'Räknar till hundra', 'Städar scenen'],
      ['Tio clowner sitter längst fram. De kan redan alla vanliga skämt.', 'Gör något helt nytt', 'Kastar en vanlig tårta', 'Berättar ett gammalt skämt']]],
    ['stilla', 'Stilla bandet', '#7FB6E8', [
      ['Tio bebisar gäspar. Papporna viskar till varandra.', 'Nynnar en vaggvisa', 'Slår på trumma', 'Ryter högt'],
      ['Publiken kommer från biblioteket. Alla håller fingret för munnen.', 'Dansar på tå', 'Sjunger i megafon', 'Stampar takten'],
      ['Det har åskat hela dagen. De små är rädda för höga ljud.', 'Blåser såpbubblor', 'Smäller ballonger', 'Härmar åskan'],
      ['En Snorlax sover på första raden. Väcker ni den äter den upp scenen.', 'Smyger fram en ros', 'Blåser i trumpet', 'Hoppar jämfota']]],
    ['cool', 'Coola bandet', '#6C63B8', [
      ['Publiken har skinnjackor och spelar i ett rockband.', 'Spelar luftgitarr i rök', 'Viker servetter', 'Dricker en kopp te'],
      ['Skejtarna är här. De jublar åt allt som är högt upp i luften.', 'Gör en volt från taket', 'Rullar en boll på golvet', 'Kryper under mattan'],
      ['Strömmen har gått. Det är kolsvart i hela salongen.', 'Lyser upp scenen', 'Visar en liten teckning', 'Blinkar med ena ögat'],
      ['En regissör letar efter en hjälte till sin nya film.', 'Räddar en docka från taket', 'Äter upp popcornen', 'Gömmer sig för dockan']]],
    ['vacker', 'Vackra bandet', '#E8679E', [
      ['Ett brudpar sitter längst fram. De håller varandra i handen.', 'Strör blommor över dem', 'Rapar i mikrofonen', 'Brottas med en stol'],
      ['Konstnärerna har tagit med penslar. De vill måla av er.', 'Står stilla i en fin pose', 'Springer runt, runt', 'Gömmer sig bakom ridån'],
      ['Mormödrarna har tagit på sina finaste hattar. De längtar efter en vals.', 'Dansar runt i tretakt', 'Dansar som en robot', 'Spelar luftgitarr'],
      ['Alla i publiken fryser och drömmer om sommaren.', 'Får scenen att glittra av sol', 'Kastar ut isbitar', 'Öppnar alla fönster']]],
    ['smart', 'Smarta bandet', '#3FA34D', [
      ['Salongen är full av professorer. De gillar kluriga saker.', 'Löser en svår gåta', 'Snubblar över mattan', 'Skriker "bu"'],
      ['Vakten har tappat räkningen. Ingen vet hur många som har kommit in.', 'Räknar hela publiken', 'Släcker lampan', 'Äter upp biljetterna'],
      ['En trollkarl säger att ingen kan förstå hans trick.', 'Visar hur tricket går till', 'Applåderar längst', 'Tappar bort hans hatt'],
      ['Två lag tjafsar om vem som kom först i mål. Det finns ett foto.', 'Tittar noga på fotot', 'Skriker högst av alla', 'Singlar slant om det']]]
  ];
  const SH = () => { const s = day('show'); s.band = Array.isArray(s.band) ? s.band.filter((x) => SHOW.some(([id]) => id === x)) : []; return s; };
  const ROS = (c, on = true) => `<svg viewBox="0 0 60 70" width="56" height="64" aria-hidden="true"><path d="M20 34l-6 32 16-8 16 8-6-32z" fill="${on ? c : '#D9DCE8'}"/><circle cx="30" cy="25" r="20" fill="${on ? c : '#D9DCE8'}" stroke="#fff" stroke-width="4"/><circle cx="30" cy="25" r="10" fill="#fff"/></svg>`;
  const visitShow = () => {
    stopSpeaking();
    const s = SH(), say = 'Välj ett band att tävla om och vem som ska uppträda.';
    let who = state.team.find((m) => m.hp > 0) || state.team[0];
    const draw = () => {
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Pokémon-showen</h1>
          <div class="mo-say"><p class="ask-q">${say}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <h2>Vem uppträder?</h2><div class="va-stjarnor">${state.team.map((m, i) => `<button type="button" class="va-stjarna${m === who ? ' vald' : ''}" data-i="${i}" aria-pressed="${m === who}"><img src="${img(m.id)}" alt=""><b>${esc(BY_ID.get(m.id).name)}</b></button>`).join('')}</div>
          <h2>Vilket band?</h2><div class="va-band">${SHOW.map(([id, n, c]) => `<button type="button" class="va-bandet" data-b="${id}">${ROS(c, s.band.includes(id))}<b>${n}</b><small>${s.band.includes(id) ? 'Vunnet!' : 'Tävla'}</small></button>`).join('')}</div>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#vaRead', view).addEventListener('click', () => speak(say));
      view.querySelectorAll('.va-stjarna').forEach((b) => b.addEventListener('click', () => { who = state.team[+b.dataset.i]; speak(BY_ID.get(who.id).name); draw(); }));
      view.querySelectorAll('.va-bandet').forEach((b) => b.addEventListener('click', () => playShow(SHOW.find(([id]) => id === b.dataset.b), who)));
    };
    draw(); speak(say);
  };
  const playShow = ([id, namn, col, acts], who) => {
    stopSpeaking();
    const nm = BY_ID.get(who.id).name, list = shuffle(acts), hearts = () => `<span class="va-hjartan" aria-label="${pts} hjärtan av 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < pts ? 'on' : ''}">♥</i>`).join('')}</span>`;
    let n = 0, pts = 0, busy = false;
    const stage = (inner = '') => `<div class="va-scen" style="--c:${col}">${inner}<img id="shP" src="${img(who.id)}" alt="${esc(nm)}"></div>`;
    const draw = () => {
      const [pub, right, ...wrong] = list[n], opts = shuffle([right, ...wrong]);
      window.Aventyr.show = right; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Showen</button>${hearts()}</div>
        <section class="panel mo-box va-book"><h1>${namn}</h1>${stage()}
          <div class="mo-say"><p class="ask-q">${esc(pub)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="ask-opts">${opts.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
          <div class="feedback" id="fb" aria-live="polite">Vad ska ${esc(nm)} göra?</div>
        </section>`;
      $('#vaBack', view).addEventListener('click', visitShow);
      const read = () => speak(`${pub} Vad ska ${nm} göra? ${opts.join('. ')}.`);
      $('#vaRead', view).addEventListener('click', read); read();
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        busy = true;
        const ok = b.dataset.o === right, fb = $('#fb', view);
        b.classList.add(ok ? 'right' : 'wrong'); $('#shP', view).classList.add(ok ? 'hopp' : 'skak');
        if (ok) pts++;
        fb.className = `feedback${ok ? ' good' : ''}`; fb.textContent = ok ? 'Publiken jublar! Ett hjärta till er.' : `Det blir alldeles tyst. Bättre hade varit: ${right}.`;
        speak(fb.textContent);
        await AV.wait(AV.reduced() ? 200 : ok ? 1900 : 3200);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        busy = false; n++;
        if (n < list.length) draw(); else spot();
      }));
    };
    // Finalen: tryck när strålkastaren lyser på din Pokémon. Den som gör fel får ändå applåder.
    const spot = () => {
      const T = AV.reduced() ? 60 : 40, say = `Final! Tryck på NU när ljuset träffar ${nm}!`;
      let x = 0, dir = 1, over = false;
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Showen</button>${hearts()}</div>
        <section class="panel mo-box va-book"><h1>Finalen</h1><p class="ask-q">${esc(say)}</p>${stage('<span class="va-ljus" id="shL"></span>')}
          <div class="va-dirs"><button type="button" class="btn yellow va-nu" id="shNu">NU!</button></div>
          <div class="feedback" id="fb" aria-live="polite"></div></section>`;
      const light = $('#shL', view), stop = setInterval(() => {
        if (!light.isConnected) { clearInterval(stop); return; }
        if (over) return;
        x += dir * 2.2; if (x >= 100 || x <= 0) { dir = -dir; x = Math.max(0, Math.min(100, x)); }
        light.style.left = `${x}%`; window.Aventyr.ljus = x;
      }, T);
      $('#vaBack', view).addEventListener('click', () => { clearInterval(stop); visitShow(); });
      $('#shNu', view).addEventListener('click', async () => {
        if (over) return;
        over = true; clearInterval(stop);
        const ok = Math.abs(x - 50) <= 13, fb = $('#fb', view);
        if (ok) { pts++; $('#shP', view).classList.add('hopp'); }
        fb.className = `feedback${ok ? ' good' : ''}`; fb.textContent = ok ? 'PERFEKT! Hela salongen ställer sig upp.' : 'Ljuset träffade en städare. Han bugar och får applåder!';
        speak(fb.textContent);
        await AV.wait(AV.reduced() ? 200 : 2300);
        if (light.isConnected) done();
      });
      speak(say);
    };
    const done = async () => {
      const s = SH(), won = pts >= 4, first = s.day !== today(), fresh = won && !s.band.includes(id);
      s.n += 1; if (fresh) s.band.push(id); if (first) { s.day = today(); state.balls += 2; } save();
      const all = fresh && s.band.length === SHOW.length, coins = (first ? AV.SD.earn(won ? 25 : 15, 'adv') : 0) + (all ? AV.SD.earn(100, 'adv') : 0);
      const ans = await modal({ title: won ? `${namn}!` : 'Vilken show!', pic: won ? undefined : who.id, html: won ? `<div class="va-pris">${ROS(col)}<img src="${img(who.id)}" alt=""></div>` : '', big: won,
        text: `${nm} fick ${pts} av 5 hjärtan.${won ? (fresh ? ` ${namn} är ert!` : '') : ' Med fyra hjärtan vinner ni bandet.'}${coins ? ` Du får ${coins} mynt${first ? ' och 2 stjärnbollar' : ''}.` : ''}${all ? ' Ni har alla fem banden! Showens rosett finns nu i din koja.' : ''}`, buttons: [['nej', 'Till stigen'], ['ja', 'En show till', 'yellow']] });
      if (ans === 'ja') visitShow(); else renderMap();
    };
    draw();
  };

  // ---------- Spindas danskurs: kom ihåg stegen. Ibland är Spinda yr, och då gör man tvärtom ----------
  const STEG = { upp: ['Upp', 'M12 20V5M5 12l7-7 7 7', 'ner'], ner: ['Ner', 'M12 4v15M5 12l7 7 7-7', 'upp'], vanster: ['Vänster', 'M20 12H5M12 5l-7 7 7 7', 'hoger'], hoger: ['Höger', 'M4 12h15M12 5l7 7-7 7', 'vanster'] };
  const PIL = (k) => `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${STEG[k][1]}"/></svg>`;
  const makeSteps = (len) => { const ks = Object.keys(STEG), out = []; while (out.length < len) { const k = ks[rnd(4)]; if (k !== out[out.length - 1]) out.push(k); } return out; };
  const visitDans = async () => {
    const d = day('dans');
    const ans = await modal({ title: 'Spindas danskurs', pic: 327, text: `Spinda visar några steg, och du gör likadant. Men ibland snurrar Spinda så mycket att den blir yr. Då ska du göra tvärtom!${d.day === today() ? ' Du har redan fått dagens pris, men dansa gärna mer.' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Vi dansar!', 'yellow']] });
    if (ans === 'ja') playDans();
  };
  const playDans = () => {
    stopSpeaking();
    const lens = PR.textLevel() === 'latt' ? [2, 2, 3, 3] : PR.textLevel() === 'mellan' ? [3, 3, 4, 4] : [3, 4, 4, 5];
    let n = 0, miss = 0, at = 0, busy = false, less = 0, steps = makeSteps(lens[0]);
    const yr = () => n % 2 === 1, want = () => steps.map((k) => (yr() ? STEG[k][2] : k));
    const draw = () => {
      const say = yr() ? 'Spinda är YR! Gör tvärtom mot det den visar.' : 'Gör likadant som Spinda.';
      window.Aventyr.dans = want(); // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book${yr() ? ' va-yr' : ''}"><h1>Dans ${n + 1} av ${lens.length}</h1>
          <p class="ask-q">${say}</p>
          <div class="va-spinda"><img src="${img(327)}" alt="Spinda"><span class="va-visar" id="daV" aria-live="assertive"></span></div>
          <div class="va-golv">${Object.keys(STEG).map((k) => `<button type="button" class="va-steg s-${k}" data-s="${k}" aria-label="${STEG[k][0]}">${PIL(k)}</button>`).join('')}</div>
          <p class="hint" id="daMsg" aria-live="polite">Titta noga …</p>
          <button type="button" class="btn" id="daIgen">Visa igen</button>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#daIgen', view).addEventListener('click', () => { if (!busy) show(); });
      view.querySelectorAll('.va-steg').forEach((b) => b.addEventListener('click', () => press(b)));
      return say;
    };
    const show = async () => {
      busy = true; at = 0;
      const v = $('#daV', view), msg = $('#daMsg', view), stay = miss >= 2; // efter två missar ligger stegen kvar
      v.innerHTML = ''; msg.textContent = 'Titta noga …';
      await AV.wait(AV.reduced() ? 60 : 1500);
      for (const k of steps) {
        if (!v.isConnected) return; // barnet har lämnat skärmen
        if (!stay) v.innerHTML = '';
        await AV.wait(AV.reduced() ? 40 : 180);
        if (!v.isConnected) return;
        v.insertAdjacentHTML('beforeend', `<i>${PIL(k)}</i>`); speak(STEG[k][0]);
        await AV.wait(AV.reduced() ? 500 : 900);
      }
      if (!v.isConnected) return;
      if (!stay) v.innerHTML = '';
      msg.textContent = yr() ? 'Din tur! Kom ihåg: tvärtom.' : 'Din tur!'; busy = false;
    };
    const press = async (b) => {
      if (busy) return;
      const msg = $('#daMsg', view), ok = b.dataset.s === want()[at];
      b.classList.add(ok ? 'right' : 'wrong'); setTimeout(() => b.classList.remove('right', 'wrong'), 350);
      if (!ok) {
        busy = true; miss++;
        msg.textContent = `Hoppsan! ${yr() ? 'Tänk tvärtom.' : 'Ni krockade.'} Titta en gång till.`; speak(msg.textContent);
        if (miss === 3 && steps.length > 2) { steps = steps.slice(0, -1); less++; window.Aventyr.dans = want(); }
        await AV.wait(AV.reduced() ? 150 : 2000);
        if (b.isConnected) show();
        return;
      }
      if (++at < steps.length) { msg.textContent = `${at} av ${steps.length}`; return; }
      busy = true; msg.textContent = 'Snyggt dansat!'; speak('Snyggt dansat!');
      await AV.wait(AV.reduced() ? 150 : 1500);
      if (!b.isConnected) return;
      n++; miss = 0;
      if (n < lens.length) { steps = makeSteps(lens[n]); speak(draw()); show(); return; }
      const d = day('dans'), first = d.day !== today();
      d.day = today(); d.n += 1; d.best = Math.max(+d.best || 0, steps.length); if (first) state.balls += less ? 1 : 2; save();
      const coins = first ? AV.SD.earn(20, 'adv') : 0;
      await modal({ title: 'Danskungar!', pic: 327, big: true, text: `Spinda bugar åt fel håll och ramlar. Vilken avslutning!${first ? ` Du får ${coins} mynt och ${less ? 'en stjärnboll' : '2 stjärnbollar'}.` : ''}` });
      renderMap();
    };
    speak(draw()); show();
  };

  // ---------- Plus och minus: tänd lampan ----------
  // Plusle lägger till och Minun drar ifrån. Välj vilka som ska hålla i sladden så att lampan får precis rätt styrka.
  const makeLampa = (st) => {
    const plus = st <= 1 ? 3 : 4, minus = st <= 1 ? 0 : st <= 3 ? 1 : 2, top = st <= 1 ? 5 : st <= 3 ? 9 : 19;
    for (;;) {
      const c = shuffle([...shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, plus), ...shuffle(Array.from({ length: Math.min(9, top) }, (_, i) => -(i + 1))).slice(0, minus)]);
      const pick = shuffle(c.map((_, i) => i)).slice(0, st <= 1 ? 2 : 2 + rnd(2)), goal = pick.reduce((t, i) => t + c[i], 0);
      if (goal < 2 || c.includes(goal) || (minus && !pick.some((i) => c[i] < 0) && rnd(2))) continue;
      return { c, goal, sol: pick };
    }
  };
  const visitLampa = async () => {
    const l = day('lampa');
    const ans = await modal({ title: 'Plus och minus', html: `<div class="va-pris"><img src="${img(311)}" alt="Plusle"><img src="${img(312)}" alt="Minun"></div>`, text: `Gatlamporna har slocknat! Plusle ger mer ström. Minun tar bort ström. Tänd varje lampa med precis rätt styrka.${l.day === today() ? ' Dagens pris är redan ditt, men lamporna behöver alltid hjälp.' : ''}`, buttons: [['nej', 'Inte nu'], ['ja', 'Jag tänder!', 'yellow']] });
    if (ans === 'ja') playLampa();
  };
  const playLampa = () => {
    stopSpeaking();
    const NEED = 4, st = PR.step('math');
    let n = 0, miss = 0, busy = false, lit = [], b = makeLampa(st), on = [];
    const sum = () => on.reduce((t, i) => t + b.c[i], 0), say = () => `Lampan behöver ${b.goal}. Vilka ska hålla i sladden?`;
    const draw = (msg = '', glow = '') => {
      window.Aventyr.lampa = b.sol; // används av testerna
      const t = sum(), expr = on.map((i, k) => (k ? (b.c[i] < 0 ? ` − ${-b.c[i]}` : ` + ${b.c[i]}`) : (b.c[i] < 0 ? `−${-b.c[i]}` : b.c[i]))).join('');
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Plus och minus</h1>
          <div class="mo-say"><p class="ask-q">${say()}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-lampa ${glow}"><svg viewBox="0 0 60 80" width="96" height="128" aria-hidden="true"><path d="M30 6c-14 0-22 10-22 21 0 9 6 13 9 20h26c3-7 9-11 9-20C52 16 44 6 30 6z" fill="var(--l)" stroke="#1D2342" stroke-width="3"/><path d="M20 53h20M21 60h18M24 67h12" stroke="#1D2342" stroke-width="4" stroke-linecap="round"/></svg><b>${b.goal}</b></div>
          <p class="va-expr" aria-live="polite">${on.length ? `${expr}${st >= 4 && !glow ? '' : ` = ${t < 0 ? `−${-t}` : t}`}` : 'Ingen håller i sladden än'}</p>
          <div class="va-dirs">${b.c.map((v, i) => `<button type="button" class="va-ladd${on.includes(i) ? ' on' : ''}${lit.includes(i) ? ' lys' : ''}" data-i="${i}" aria-pressed="${on.includes(i)}"><img src="${img(v > 0 ? 311 : 312)}" alt="${v > 0 ? 'Plusle' : 'Minun'}"><b>${v > 0 ? '+' : '−'}${Math.abs(v)}</b></button>`).join('')}</div>
          <p class="hint" id="laMsg" aria-live="polite">${esc(msg) || `Lampor: ${n} av ${NEED}`}</p>
          <div class="va-dirs"><button type="button" class="btn" id="laHelp">Ge mig ett tips</button><button type="button" class="btn yellow" id="laGo" ${on.length ? '' : 'disabled'}>Tänd!</button></div>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#vaRead', view).addEventListener('click', () => speak(say()));
      // Tipset räknas från en känd lösning: börja om och visa en i taget
      $('#laHelp', view).addEventListener('click', () => { if (busy) return; lit = b.sol.slice(0, Math.min(b.sol.length, lit.length + 1)); on = [...lit]; draw(lit.length === b.sol.length ? 'Nu är alla på plats. Tryck på Tänd!' : 'Den som lyser ska vara med. Vem mer?'); });
      view.querySelectorAll('.va-ladd').forEach((x) => x.addEventListener('click', () => { if (busy) return; const i = +x.dataset.i; on = on.includes(i) ? on.filter((k) => k !== i) : [...on, i]; draw(); }));
      $('#laGo', view).addEventListener('click', go);
    };
    const go = async () => {
      if (busy || !on.length) return;
      busy = true;
      const t = sum(), ok = t === b.goal, say2 = ok ? 'PLING! Lampan lyser!' : t > b.goal ? `POFF! ${t} är för mycket. Lampan behöver ${b.goal}.` : `Den blinkar svagt. ${t < 0 ? `−${-t}` : t} är för lite. Lampan behöver ${b.goal}.`;
      draw(say2, ok ? 'tand' : t > b.goal ? 'poff' : 'svag'); speak(say2);
      const box = $('.va-lampa', view);
      await AV.wait(AV.reduced() ? 200 : ok ? 1500 : 2400);
      if (!box.isConnected) return; // barnet har lämnat skärmen
      busy = false;
      if (!ok) { miss++; draw(miss >= 2 ? 'Tryck på Ge mig ett tips om du vill.' : ''); return; }
      n++; on = []; lit = [];
      if (n < NEED) { b = makeLampa(st); draw(); speak(say()); return; }
      const l = day('lampa'), first = l.day !== today();
      l.day = today(); l.n += 1; if (first) state.balls += miss ? 1 : 3; save();
      const coins = first ? AV.SD.earn(20, 'adv') : 0;
      await modal({ title: 'Hela gatan lyser!', big: true, html: `<div class="va-pris"><img src="${img(311)}" alt=""><img src="${img(312)}" alt=""></div>`, text: `Plusle och Minun gör high five så att det gnistrar.${first ? ` Du får ${coins} mynt och ${miss ? 'en stjärnboll' : '3 stjärnbollar'}.` : ''}` });
      renderMap();
    };
    draw(); speak(say());
  };

  // ---------- Prylboden ----------
  const visitBod = () => vaShop({ who: 'Prylan', look: PRYL, hello: `Hej ${ME.name}! Allt här är laddat. Rör inte dörrhandtaget!`, food: 'Popcorn poppade av blixten', foodPrice: 15, foodText: 'POPP POPP POPP! Hela laget äter och blir piggt.',
    more: VA().beats.halva ? [['prat', 'Fråga om tornet', (fig) => modal({ title: 'Prylan', fig, text: '"Tornet? Du menar nog Himmelstornet, högst upp i landet. Min farmor sa att två barn brukade spela flöjt där, så att vädret blev snällt. Men det är bara en gammal saga. Tror jag."' })]] : [] });

  // ---------- Fallet: Halva brevet ----------
  VA_CASES.push({
    id: 'halva', after: 'halva', title: 'Halva brevet', intro: 'Två halvor blir ett helt. Lägg dem bredvid varandra och läs.',
    texts: [
      ['Solbritts papper', 'Jag vill aldrig mer … Du är inte min vän, … Kom inte till tornet …', 'Jag vill aldrig mer … Du är inte min vän, … Kom inte till tornet … Här tar pappret slut. Kanten är riven från topp till tå.'],
      ['Dina lappar', '… bråka med dig. … du är min bästa vän.', '… bråka med dig. … du är min bästa vän. Kanten är riven på vänster sida. En lapp till verkar fattas.'],
      ['Kapten Regnar', 'Jag skrev ett viktigt brev. Jag fick aldrig något svar.', 'Jag skrev det viktigaste brevet i mitt liv och lade det i brevlådan. Det blåste hårt den dagen. Jag väntade i flera år, men jag fick aldrig något svar.']
    ],
    qs: [
      { q: 'Vad trodde Solbritt att brevet betydde?', right: 'Att en vän var arg på henne', wrong: ['Att hon hade vunnit ett pris', 'Att någon ville bli sams', 'Att det skulle bli regn'], hint: 'Läs bara Solbritts papper. Hur låter det utan dina lappar?', why: 'Ja. Hennes halva låter jättearg. Inte konstigt att hon blev ledsen.' },
      { q: 'Vad kommer efter "Jag vill aldrig mer"?', right: 'bråka med dig', wrong: ['du är min bästa vän', 'komma till tornet', 'ha regn igen'], hint: 'Vilken av dina lappar passar så att det blir en hel mening?', why: 'Jag vill aldrig mer bråka med dig. Det är ju snällt!' },
      { q: 'Vad ville Regnar egentligen?', right: 'Att de skulle bli sams', wrong: ['Att Solbritt skulle flytta', 'Att de aldrig mer skulle ses', 'Att få ha brevet själv'], hint: 'Läs hela raden: Du är inte min vän, du är min bästa vän.', why: 'Precis! Hela brevet säger motsatsen till halva brevet.' }
    ],
    clue: 'Regnar ville bli sams, men brevet gick itu. Solbritt fick bara halva och trodde att han var arg. Men vem rev brevet?'
  });

  // ---------- Efter ledaren: molnet spricker ----------
  const molnet = async () => {
    const e = VA(), sol = PR.avatar(SOL_LOOK, 110), regn = PR.avatar(REGN_LOOK, 110);
    await modal({ title: 'KRASCH! SPLASCH!', big: true, text: 'Voltas sista blixt far rakt upp i jättemolnet. Det spricker! Hela havet forsar ner över taken, genom gatorna och hem till Torrhavet igen. En förvånad Wailmer åker förbi.' });
    await modal({ title: 'På taket', html: `<div class="mo-pair">${sol}${regn}</div>`, text: 'Solbritt och Regnar står genomblöta på varsitt tak. "Det var DITT fel!" ropar de båda på samma gång. Du håller upp lapparna och ropar: "VÄNTA! LÄS DET HÄR!" Men åskan är för högljudd. De hör inget.' });
    await modal({ title: `Var är ${plufs()}?`, pic: 351, text: `${plufs()} har krupit längst in i mössan. Du viskar: "Vet du vem som rev brevet?" Då börjar det regna. Inne i mössan. ${plufs()} gråter, men vill inte säga varför.` });
    e.beats.volta = true; save();
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `"De flyr mot Snövulkanen, båda två! Där finns bara EN skidlift." Sam flinar. "Det här kommer att bli hemskt. Eller jätteroligt. Kom, ${ME.name}!"`, buttons: [['ok', 'Till vulkanen!', 'yellow']] });
  };
  VA_STORY.ask = { win: molnet, winBeat: 'volta' };

  VA_QUESTS.push(() => {
    const e = VA(), out = [], s = SH(), d = day('dans'), l = day('lampa'), pos = state.areas.ask ? state.areas.ask.pos : 0;
    if (!e.beats['arrive-ask']) return out;
    if (pos >= 3 || d.n) out.push([d.day === today(), 'Spindas danskurs', d.day === today() ? 'Dansat för i dag!' : 'Kom ihåg stegen. Och gör tvärtom när Spinda är yr.']);
    if (pos >= 5 || l.n) out.push([l.day === today(), 'Plus och minus', l.day === today() ? 'Hela gatan lyser i dag!' : 'Tänd gatlamporna med Plusle och Minun.']);
    if (pos >= 6 || s.n) out.push([s.band.length >= SHOW.length, 'Pokémon-showen', s.band.length >= SHOW.length ? 'Du har alla fem banden!' : `Uppträd och vinn banden. Du har ${s.band.length} av ${SHOW.length}.`]);
    return out;
  });

  const ic = (d) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  Object.assign(MO_ICONS, {
    askbod: ic('<path d="M13 3L6 13h5l-1 8 8-11h-5z"/>'),
    spinda: ic('<path d="M12 12a2 2 0 1 0-2-2c0 4 7 4 7-1s-9-6-11 0 4 11 10 10"/>'),
    lampa: ic('<path d="M4 8h6M7 5v6M14 8h6M12 14v7M8 21h8"/>'),
    showen: ic('<path d="M12 3l2.500 5.500 6 .6-4.500 4 1.300 6L12 16l-5.300 3.100 1.300-6-4.500-4 6-.6z"/>')
  });
  Object.assign(MO_COLOR, { askbod: '#E0A21F', spinda: '#D9604A', lampa: '#3FA34D', showen: '#C2518B' });
  Object.assign(MO_SIDES, { askbod: visitBod, spinda: visitDans, lampa: visitLampa, showen: visitShow });
  AV.vaAsk = { makeBlixt, makeLampa, makeSteps, SHOW }; // används av testerna
})();
