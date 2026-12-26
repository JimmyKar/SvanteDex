// Äventyret: akt 3, Väderlandet (PLAN.md Plan 24). Det som gäller hela landet: vykortet och flyget dit, startvalet, Plufs i mössan,
// områdeslistan, Detektivboken med brevbitarna, Uppdragsboken, Moln-Maltes prognos (dagens uppdrag) och Kecleon som gömmer sig.
// Varje område har en egen fil (aventyr-polbyn.js och så vidare) som lägger till sina platser, scener och fall.
// Sparas i svantedex-p<id>-vader, i state.extra: intro (välkomsten är visad), start (första Pokémon), plufs: { namn },
// bitar: [id] för brevbitarna, bok: { solved: [fall-id] }, prognos: { day, n }, kecleon: [område-id], beats: { <händelse>: true }.
// Platserna på kartan, momenten på stigen och ankomsten använder samma tabeller som Morgonlandet (MO_SIDES, MO_BLOCK …).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, view, $, markSeen, state, save, prog, make, modal, ICON,
    VADER, AREA, inVader, goLand, unlocked, TRAINER_LOOK, SAM_LOOK, stats, MO, MO_ARRIVE, MO_WIN, MO_BLOCK, MO_SIDES, MO_ICONS, MO_COLOR, shuffle, rnd } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();

  const MALTE = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#C8553D', mustache: '#C8553D', head: 'keps', headColor: '#7FB6E8', shirt: '#FFFFFF', shirtPattern: 'randbla', pants: '#5A6180' };
  const SOL = { skin: '#C98F62', hairStyle: 'langt', hair: '#F3B33C', head: 'solhatt', headColor: '#FFC93C', face: 'solglas', shirt: '#F28C28', shirtPattern: 'stjarna', pants: '#C0392B', tall: true };
  const REGN = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#F3B33C', head: 'mossa', headColor: '#3D5A8A', shirt: '#3D8BEA', pants: '#1D2342', back: '#5A6FB0', backType: 'cape', feet: 'stovlar', tall: true };
  Object.assign(TRAINER_LOOK, { 'Moln-Malte': MALTE, 'Kapten Solbritt': SOL, 'Kapten Regnar': REGN, 'Rivalen Sam': SAM_LOOK });

  // Fält med standardvärden. Trasiga fält ersätts bara i minnet och påverkar inget annat.
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  const arr = (o, k) => (o[k] = Array.isArray(o[k]) ? o[k] : []);
  const VA = () => {
    const e = MO();
    arr(e, 'bitar'); arr(e, 'kecleon');
    if (!isObj(e.bok)) e.bok = {};
    arr(e.bok, 'solved');
    if (!isObj(e.prognos)) e.prognos = {};
    if (!isObj(e.plufs)) e.plufs = {};
    return e;
  };
  const plufs = () => VA().plufs.namn || 'Plufs';
  const plufsImg = () => VA().plufs.namn && !(VA().beats.plufsborta && !VA().beats.erkant) ? `<img class="me-pet va-plufs" src="${img(351)}" alt="${esc(plufs())}">` : '';
  // Samma knapp eller händelse i två länder: i Väderlandet körs fn, annars det som fanns förut.
  const inVaderDo = (n, fn) => { const old = AV[n]; AV[n] = (...x) => inVader() ? fn(...x) : old ? old(...x) : undefined; };

  // ---------- Resan ----------
  const PLANE = MO_ICONS.flyg.replace('width="34" height="34"', 'width="80" height="80"');
  const KIM = AV.KIM_LOOK;
  const postcard = `<div class="va-card" aria-hidden="true"><span class="va-card-wet"></span><span class="va-card-dry"></span><b>Hjälp!</b><i>Här regnar det uppåt!</i></div>`;
  const goVader = async () => {
    const v = AV.readVader(), first = !v || !v.extra || !v.extra.intro;
    if (first) {
      await modal({ title: 'Ett vykort!', html: postcard, big: true, text: `Till ${ME.name}. Hjälp! Här regnar det uppåt! Kom fort. Ta med paraply. Och solhatt. Hälsningar från Väderlandet.` });
      await modal({ title: 'Vad konstigt …', html: postcard, text: 'Halva vykortet är genomblött. Andra halvan är alldeles blekt av solen. Hur kan det vara två väder på samma kort?', buttons: [['ok', 'Det måste vi ta reda på!', 'yellow']] });
    }
    const ans = await modal({ title: 'Piloten Kim', fig: KIM ? PR.avatar(KIM, 120) : '',
      text: first ? `Hej ${ME.name}! Väderlandet? Dit har jag inte kunnat flyga på länge. Kompassen snurrar och molnen byter plats. Men med dig ombord vågar jag försöka!` : 'Ska vi flyga till Väderlandet igen? Spänn fast bältet!',
      buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi flyger!', 'yellow']] });
    if (ans !== 'ja') return;
    if (first) await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `Vänta på mig! Sam kommer springande med en ryggsäck. "Jag följer med. Och den här gången börjar vi båda från början. Då är det jag som vinner!"`, buttons: [['ok', 'Det får vi se!', 'yellow']] });
    await AV.moTravel('Planet flyger genom sol och regn …', PLANE, false);
    if (!goLand('vader')) return;
    if (!state.team.length) return renderStart();
    renderMap();
  };
  const goHome = async () => {
    const mo = AV.readMorgon();
    const ans = await modal({ title: 'Piloten Kim', fig: KIM ? PR.avatar(KIM, 120) : '', text: 'Vart ska vi flyga? Allt här i Väderlandet väntar tills du kommer tillbaka.',
      buttons: [['nej', 'Stanna här'], ...(mo ? [['morgon', 'Morgonlandet', 'yellow']] : []), ['kanto', 'Hem till Kanto', 'yellow']] });
    if (ans === 'nej') return;
    await AV.moTravel('Planet flyger över havet …', PLANE, false);
    if (!goLand(ans)) return;
    window.Aventyr.render();
  };
  const vaderCard = () => PR.vaderOpen() ? `<button type="button" class="area safari-card" id="vaderBtn" style="background:linear-gradient(100deg,#CFE3F5 50%,#FFE9B0 50%)">
      <span class="area-icon" style="background:#3D8BEA">${MO_ICONS.flyg}</span>
      <span class="display">Väderlandet</span>
      <span class="area-sub">Akt 3 · Här har vädret blivit tokigt</span>
      <span class="area-badge">${AV.readVader() ? 'Flyg tillbaka med Piloten Kim' : 'Ett vykort har kommit till dig!'}</span>
    </button>` : '';
  const bindVaderCard = () => { const b = $('#vaderBtn', view); if (b) b.addEventListener('click', goVader); };

  // ---------- Välkommen, start-Pokémon och Plufs ----------
  const STARTERS = [[252, 'Lugn och cool. Klättrar på väggar.'], [255, 'Varm och mjuk. Springer i cirklar när den är glad.'], [258, 'Modig och lerig. Känner allt med sin fena.']];
  const NAMES = ['Plufs', 'Droppe', 'Tuss', 'Molnis'];
  const renderStart = async () => {
    if (AV.locked()) { renderMap(); return; } // visar rutan för en låst sparning
    stopSpeaking();
    const e = VA();
    if (!e.intro) {
      view.innerHTML = '<div class="bar"><span></span><span></span></div>';
      await modal({ title: 'Moln-Malte', fig: PR.avatar(MALTE, 120), big: true,
        text: `Hej och välkommen till Pölbyn, ${ME.name}! Jag är Moln-Malte och läser väderprognosen i radion. I dag blir det strålande sol hela dagen! PLASK! Oj. Det började visst regna. Igen.` });
      await modal({ title: 'Moln-Malte', fig: PR.avatar(MALTE, 120),
        text: 'Det var jag som skickade vykortet. Vädret är alldeles tokigt här, och ingen vet varför. Tre små Pokémon har gömt sig för ovädret i min radiobil. En av dem vill nog följa med dig.' });
      e.intro = true; save();
    }
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Spel</a><button type="button" class="btn" id="vaHome">Flyg hem</button></div>
      <div class="quiz">
        <h1>Väderlandet</h1>
        <p class="lead">Vem ska följa med dig, ${esc(ME.name)}? <button type="button" class="btn round" id="sayStart" aria-label="Läs upp">${I.speaker}</button></p>
        <div class="starters">
          ${STARTERS.map(([id, txt]) => { const p = BY_ID.get(id); return `
            <button type="button" class="starter" data-id="${id}">
              <span class="starter-pic" style="background:${tint(p.types[0], 30)}"><img src="${img(id)}" alt=""></span>
              <span class="display">${esc(p.name)}</span>
              <span class="badge" style="background:${tint(p.types[0], 26)}"><span class="dot" style="background:${TYPES[p.types[0]][1]}"></span>${TYPES[p.types[0]][0]}</span>
              <span class="starter-txt">${txt}</span>
            </button>`; }).join('')}
        </div>
      </div>`;
    $('#sayStart', view).addEventListener('click', () => speak('Vem ska följa med dig? Treecko, Torchic eller Mudkip?'));
    $('#vaHome', view).addEventListener('click', goHome);
    view.querySelectorAll('.starter').forEach((b) => b.addEventListener('click', async () => {
      const id = +b.dataset.id, n = BY_ID.get(id).name;
      speak(n);
      const ans = await modal({ title: `Vill du välja ${n}?`, pic: id, buttons: [['nej', 'Nej, vänta'], ['ja', `Ja, ${n}!`, 'yellow']], say: false });
      if (ans !== 'ja' || state.team.length) return;
      state.team.push(make(id, 5));
      if (!state.caught.includes(id)) state.caught.push(id);
      e.start = id; state.area = VADER[0].id; prog();
      save(); markSeen(id);
      await modal({ title: `Du valde ${n}!`, pic: id, text: `${n} skuttar fram till dig. Ni ska bli bästa vänner!`, buttons: [['ok', 'Hurra!', 'yellow']] });
      const sam = AV.SAM_START[id], sn = BY_ID.get(sam).name;
      await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `"Då tar jag ${sn}!" säger Sam och ler. "Den är bra mot din. Vi ses längre fram på stigen, så får du se!"`, buttons: [['ok', 'Vi ses!', 'yellow']] });
      await meetPlufs();
      renderMap();
    }));
  };
  // Går att köra igen om iPaden stängs mitt i (vaderPending)
  const meetPlufs = async () => {
    const e = VA();
    if (e.plufs.namn) return;
    await modal({ title: 'Din mössa rör på sig!', fig: PR.avatar(PR.wear ? { ...ME.look, head: 'mossa', headColor: '#8A90A8' } : ME.look, 120),
      text: 'Något kryper runt på ditt huvud. Du lyfter försiktigt på mössan. Där sitter någon liten och grå och darrar.' });
    await modal({ title: 'En Castform!', pic: 351, big: true,
      text: 'Den är inte större än ett äpple. När solen tittar fram blir den varm och gul. När en droppe träffar den blir den blå. Den vill visst gärna bo i din mössa.' });
    const ans = await modal({ title: 'Vad ska den heta?', pic: 351, text: 'Den lilla tittar på dig med stora ögon och väntar.', buttons: NAMES.map((n) => [n, n, 'yellow']) });
    e.plufs.namn = NAMES.includes(ans) ? ans : 'Plufs'; save(); markSeen(351);
    await modal({ title: `Hej, ${plufs()}!`, pic: 351, text: `${plufs()} kryper ner i mössan igen. Den följer med dig på resan. Men varför var den så ensam? Och vad är den rädd för?`, buttons: [['ok', `Kom, ${plufs()}!`, 'yellow']] });
  };

  // ---------- Områden ----------
  const renderWorld = () => {
    stopSpeaking();
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toMap">${I.back}Stigen</button>${stats()}</div>
      <div class="adv-head"><h1>Väderlandet</h1><span>Vinn märket för att öppna nästa</span></div>
      <div class="world">
        ${VADER.map((a, i) => {
          const open = unlocked(a), has = state.badges.includes(a.id), here = a.id === state.area;
          return `<button type="button" class="area${open ? '' : ' locked'}${here ? ' here' : ''}" data-a="${a.id}" style="background:${a.bg}">
            <span class="area-icon" style="background:${open ? a.wildColor : '#8A90A8'}">${open ? ICON[a.wildIcon]('#fff') : ICON.lock}</span>
            <span class="display">${a.name}</span>
            <span class="area-sub">Område ${i + 1} · Nivå ${a.base}–${a.base + 6}</span>
            <span class="area-badge">${has ? `${ICON.crown('#C9A227', 22)} ${a.badge}` : open ? 'Inget märke än' : a.soon ? 'Vägen byggs, kommer snart' : 'Låst'}</span>
            ${here ? '<span class="area-here">Du är här</span>' : ''}
          </button>`;
        }).join('')}
      </div>
      ${AV.vaTorn.card()}
      <button type="button" class="area safari-card" id="homeBtn" style="background:#D6EEF7">
        <span class="area-icon" style="background:#3D8BEA">${MO_ICONS.flyg}</span>
        <span class="display">Flyget hem</span>
        <span class="area-sub">Piloten Kim flyger dig till Kanto eller Morgonlandet</span>
        <span class="area-badge">Allt här väntar tills du kommer tillbaka</span>
      </button>`;
    $('#toMap', view).addEventListener('click', renderMap);
    $('#homeBtn', view).addEventListener('click', goHome);
    if ($('#tornBtn', view)) $('#tornBtn', view).addEventListener('click', () => AV.vaTorn.go());
    view.querySelectorAll('.area[data-a]').forEach((b) => b.addEventListener('click', () => {
      const a = AREA[b.dataset.a], prev = VADER[VADER.indexOf(a) - 1];
      const msg = a.soon ? `Vägen till ${a.name} byggs. Den blir klar snart!` : !unlocked(a) ? `Vinn ${prev.badge} i ${prev.name} först!` : '';
      if (msg) { AV.toast(msg); speak(msg); return; }
      state.area = a.id; prog(); save(); renderMap();
    }));
  };

  // ---------- Brevbitarna ----------
  // Högra halvan av brevet, en rad i taget. Vänstra halvan har Kapten Solbritt (visas i Åskstaden).
  const BITAR = { b1: 'bråka med dig.', b2: 'du är min bästa vän.', b3: 'utan vår flöjt.' };
  // Vänstra halvan visas i Åskstaden (beats.halva). Då läggs raderna bredvid varandra i Detektivboken.
  const HALVA = [['Jag vill aldrig mer', 'b1'], ['Du är inte min vän,', 'b2'], ['Kom inte till tornet', 'b3']];
  const brevHtml = () => `<div class="va-hela">${HALVA.map(([l, id]) => `<span class="va-left">${esc(l)}</span><span class="va-bit${VA().bitar.includes(id) ? '' : ' va-none'}">${VA().bitar.includes(id) ? esc(BITAR[id]) : '?'}</span>`).join('')}</div>`;
  const bitHtml = (ids = VA().bitar) => `<div class="va-brev">${ids.map((id) => `<span class="va-bit">${esc(BITAR[id])}</span>`).join('') || '<span class="va-bit va-none">Inga lappar än</span>'}</div>`;

  // ---------- Gissa hur brevet slutar (det hemliga klistermärket) ----------
  // Sparas i gissa: { day: dagen för senaste gissningen, ok }. Innan sista biten är hittad gissar man slutet, en gång om dagen.
  // Den som redan har hela brevet får i stället visa att hon eller han kan det utantill, hur många gånger som helst.
  const GI = () => { const e = VA(); if (!isObj(e.gissa)) e.gissa = {}; return e.gissa; };
  const gissaBtn = () => !VA().beats.halva || GI().ok ? '' : `<button type="button" class="btn yellow va-gissa" id="vaGissa">${VA().bitar.includes('b3') ? 'Kan du brevet utantill?' : 'Gissa hur brevet slutar'}</button>`;
  const gissa = async () => {
    const g = GI(), hela = VA().bitar.includes('b3'), klar = async (text) => { g.ok = true; save(); const coins = AV.SD.earn(30, 'adv'); await modal({ title: 'Mästerdetektiven!', big: true, text: `${text} Du får ${coins} mynt och ett hemligt klistermärke i albumet.`, buttons: [['ok', 'Jag visste det!', 'yellow']] }); };
    if (hela) {
      for (const [l, id] of HALVA) {
        const ans = await modal({ title: 'Brevet utantill', html: `<div class="va-brev"><span class="va-half">${esc(l)}</span></div>`, text: 'Hur fortsätter raden?', buttons: [...shuffle(HALVA.map(([, b]) => b)).map((b) => [b, esc(BITAR[b]), 'yellow']), ['nej', 'Sluta']] });
        if (ans === 'nej') { renderBook(); return; }
        if (ans !== id) { await modal({ title: 'Inte riktigt', text: 'Läs brevet en gång till i Detektivboken och försök igen.' }); renderBook(); return; }
      }
      await klar('Du kan hela brevet utantill! Det är viktiga ord att komma ihåg.');
    } else {
      if (g.day === today()) { await modal({ title: 'En gissning om dagen', text: 'En riktig detektiv tänker en natt till. Gissa igen i morgon!' }); return; }
      const ans = await modal({ title: 'Hur slutar brevet?', html: `<div class="va-brev"><span class="va-half">Kom inte till tornet</span></div>`, text: 'Den sista lappen fattas. Tänk på hur de andra raderna blev när de fick sin andra halva. Och tänk på vad folk har berättat om tornet.',
        buttons: [...shuffle(['utan vår flöjt.', 'för jag är arg.', 'när det regnar.', 'någonsin mer.']).map((x) => [x, x, 'yellow']), ['nej', 'Jag tänker mer']] });
      if (ans === 'nej') return;
      g.day = today();
      if (ans === 'utan vår flöjt.') await klar('Kom inte till tornet utan vår flöjt. Det låter precis som resten av brevet! Nu gäller det bara att hitta lappen och se om du har rätt.');
      else { save(); await modal({ title: 'Hmm …', text: `Kom inte till tornet ${ans} Nej, det låter inte snällt. Och de andra raderna blev ju snälla! Gissa igen i morgon.` }); }
    }
    renderBook();
  };

  // ---------- Detektivboken ----------
  // html: en funktion som ger en bild över texterna (till exempel ett foto).
  // CASES: { id, after: händelsen (beats) som öppnar fallet, title, intro, texts: [[vem, lätt text, längre text]], qs: [{ q, right, wrong, why }], clue }
  // Frågorna går inte att svara på med en enda text: man måste jämföra. Fel svar kostar inget, men man får läsa igen.
  const CASES = [];
  // MISS: [namn, bild-id eller utseende, text, () => syns, () => struken]
  const MISS = [];
  const caseOpen = (c) => !!VA().beats[c.after];
  const solved = (c) => VA().bok.solved.includes(c.id);
  const openCases = () => CASES.filter((c) => caseOpen(c) && !solved(c));
  const renderBook = () => {
    stopSpeaking();
    const e = VA(), list = CASES.filter(caseOpen), miss = MISS.filter((m) => m[3]());
    const lead = list.length ? 'Vem skrev lapparna? Och hur kom de hit? Läs noga och jämför.' : 'Boken är tom. Håll ögonen öppna, för snart händer det nog något mystiskt …';
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box va-book"><h1>Detektivboken</h1>
        <div class="mo-say"><p class="read-text">${esc(lead)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
        ${e.bitar.length ? `<h2>${e.beats.halva ? 'Brevet' : 'Lappar'}</h2>${e.beats.halva ? brevHtml() : bitHtml()}${gissaBtn()}` : ''}
        ${list.length ? `<h2>Fall</h2><div class="va-cases">${list.map((c) => `<button type="button" class="btn va-case${solved(c) ? ' done' : ' yellow'}" data-c="${c.id}"><b>${esc(c.title)}</b><span>${solved(c) ? 'Löst!' : 'Lös fallet'}</span></button>`).join('')}</div>` : ''}
        ${list.some(solved) ? `<h2>Ledtrådar</h2><ul class="mo-quests">${list.filter(solved).map((c) => `<li class="ok"><span class="mo-q-mark">${ICON.check}</span><span>${esc(c.clue)}</span></li>`).join('')}</ul>` : ''}
        ${miss.length ? `<h2>Misstänkta</h2><div class="va-miss">${miss.map(([n, pic, t, , cleared]) => [n, pic, t, 0, () => cleared() || (e.bok.solved.includes('korall') && n !== 'Lilla Molnet')]).map(([n, pic, t, , out]) => `<div class="${out() ? 'out' : ''}">${typeof pic === 'number' ? `<img src="${img(pic)}" alt="">` : PR.avatar(pic, 64)}<b>${esc(n)}</b><small>${out() ? 'Struken' : esc(t)}</small></div>`).join('')}</div>` : ''}
      </section>`;
    speak(lead);
    $('#vaBack', view).addEventListener('click', renderMap);
    $('#vaRead', view).addEventListener('click', () => speak(lead));
    if ($('#vaGissa', view)) $('#vaGissa', view).addEventListener('click', gissa);
    view.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { const c = CASES.find((x) => x.id === b.dataset.c); if (solved(c)) speak(c.clue); else playCase(c); }));
  };
  const playCase = (c) => {
    const easy = PR.textLevel() === 'latt';
    let qi = 0, busy = false, opts = null;
    const draw = () => {
      const q = c.qs[qi];
      opts = opts || shuffle([q.right, ...(easy ? q.wrong.slice(0, 2) : q.wrong)]);
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Boken</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>${esc(c.title)}</h1>${c.html ? c.html() : ''}
          <div class="va-fall"><div class="va-wit">${c.texts.map(([who, latt, long], i) => `<div><b>${esc(who)}</b><p class="read-text">${AV.wordsHtml(easy ? latt : long)}</p><button type="button" class="btn round" data-r="${i}" aria-label="Läs upp ${esc(who)}">${I.speaker}</button></div>`).join('')}</div>
          <div><div class="mo-say"><p class="ask-q">${esc(q.q)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp frågan">${I.speaker}</button></div>
          <div class="ask-opts">${opts.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
          <div class="feedback" id="fb" aria-live="polite"></div></div></div>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderBook);
      $('#vaRead', view).addEventListener('click', () => speak(`${q.q} ${opts.join('. ')}.`));
      view.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { const [who, latt, long] = c.texts[+b.dataset.r]; speak(`${who}. ${easy ? latt : long}`); }));
      view.querySelectorAll('.va-wit .w').forEach((w) => w.addEventListener('click', () => speak(w.dataset.word, { rate: 0.75 })));
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const fb = $('#fb', view);
        if (b.dataset.o !== q.right) { b.classList.add('wrong'); b.disabled = true; fb.className = 'feedback'; fb.textContent = q.hint; speak(q.hint); return; }
        busy = true; b.classList.add('right'); fb.className = 'feedback good'; fb.textContent = q.why; speak(q.why);
        await AV.wait(AV.reduced() ? 500 : 2600);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        busy = false; opts = null; qi++;
        if (qi < c.qs.length) { draw(); return; }
        if (!solved(c)) { VA().bok.solved.push(c.id); save(); }
        const coins = AV.SD.earn(25, 'adv');
        await modal({ title: 'Fallet är löst!', big: true, text: `${c.clue} Du får ${coins} mynt.`, buttons: [['ok', 'Smart!', 'yellow']] });
        if (c.done && await c.done() === 'keep') return; // fallet går över i en scen på kartan
        renderBook();
      }));
    };
    draw(); speak(`${c.title}. ${c.intro}`);
  };

  // ---------- Moln-Maltes prognos: dagens uppdrag, syns i hela Väderlandet ----------
  // [numret på meningen som är tokig, varför, ...meningar]. En mening som börjar med * visas inte på Lätt.
  const PROGNOS = [
    [3, 'Solen lyser inte mitt i natten!', 'I natt blir det klart och stjärnorna syns.', 'Det blir kallt, så ta på dig vantar.', 'Passa på att sola runt midnatt.', '*Vinden är svag.'],
    [4, 'Snön smälter om det är trettio grader varmt!', 'Det snöar hela dagen.', 'Vägarna är hala.', '*Barnen kan åka pulka.', 'Det blir trettio grader varmt.'],
    [2, 'Ett korthus rasar när det blåser!', 'Det blåser så hårt att träden böjer sig.', 'Det är en perfekt dag för att bygga korthus ute.', '*Fiskarna stannar i hamnen.', 'Håll i mössan!'],
    [3, 'Floden kan inte vara full när det aldrig regnar!', 'Det har inte regnat på en hel månad.', 'Gräset är gult och torrt.', 'Floden är fullare än någonsin.', '*Bönderna är oroliga.'],
    [2, 'I dimma ser man inte långt!', 'Dimman är så tjock att man knappt ser sina fötter.', 'Från tornet ser man ända till havet.', 'Bilarna kör sakta.', '*Ta med en ficklampa.'],
    [3, 'Man ska aldrig stå under ett träd när det åskar!', 'Åskan kommer före lunch.', '*Då mörknar himlen.', 'Ställ dig under det högsta trädet.', 'Gå in om du hör ett muller.'],
    [2, 'Om det nästan säkert regnar behövs paraplyet!', 'Det kommer nästan säkert att regna i dag.', 'Lämna paraplyet hemma.', '*Regnet börjar på morgonen.', 'Stövlar är en bra idé.'],
    [4, 'Femton är mer än tio, så det är varmare!', 'I går var det tio grader.', 'I dag är det femton grader.', '*Det är nästan ingen vind.', 'Det är alltså kallare i dag.'],
    [3, 'Om solen går ner klockan fem är det mörkt på natten!', 'Solen går upp klockan sju.', 'Den går ner klockan fem på eftermiddagen.', 'Det blir alltså ljust hela natten.', '*Dagen är kort så här års.'],
    [2, 'Löven blir röda på hösten, inte på våren!', 'Nu är våren här.', 'Löven blir röda och faller till marken.', 'Snön smälter och bäckarna fylls.', '*Fåglarna bygger bon.'],
    [3, 'En regnbåge behöver både regn och sol!', 'En regnbåge syns över torget.', 'Alla barn pekar och ropar.', 'Det har inte fallit en droppe på hela veckan.', '*Solen skiner mellan molnen.'],
    [4, 'En drake flyger inte utan vind!', 'Vinden kommer från havet.', 'Den luktar salt.', '*Kalles drake flyger högt.', 'Det är helt vindstilla i dag.'],
    [2, 'På ett lugnt hav finns inga höga vågor!', 'Havet är lugnt och blankt som en spegel.', 'Surfarna jublar över de höga vågorna.', 'Båtarna ligger stilla i hamnen.', '*Man kan se sin egen näsa i vattnet.'],
    [3, 'Is kokar inte, den är ju frusen!', 'Pölarna frös till is i natt.', 'Det var alltså under noll grader.', 'Akta dig, för isen kokar.', '*Ta på skor med bra sulor.'],
    [4, 'Tisdag är likadan som måndag, alltså solig!', 'Måndagen blir solig.', 'Tisdagen blir likadan som måndagen.', '*Onsdagen blir mulen.', 'På tisdag behöver du paraply.'],
    [4, 'När det blir kallare smälter inte en snögubbe!', 'Den första snön föll i morse.', 'Barnen byggde en snögubbe.', '*Den fick en morot till näsa.', 'Den smälte, eftersom det blev ännu kallare.']
  ];
  const prognosDone = () => VA().prognos.day === today();
  const playMalte = async () => {
    const p = VA().prognos, fig = PR.avatar(MALTE, 120);
    if (prognosDone()) { await modal({ title: 'Moln-Malte', fig, text: `Tack för i dag, ${ME.name}! I morgon har jag en ny prognos. Den blir säkert helt rätt. Kanske.` }); return; }
    const easy = PR.textLevel() === 'latt', n = +p.n || 0;
    // Varje dag en ny, i samma ordning för alla dagar tills listan börjar om
    const [bad, why, ...all] = PROGNOS[n % PROGNOS.length], wrongText = all[bad - 1].replace('*', '');
    const lines = all.filter((s) => !easy || !s.startsWith('*')).map((s) => s.replace('*', ''));
    let miss = 0, busy = false;
    stopSpeaking();
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box va-book"><h1>Maltes tokiga prognos</h1>
        <div class="va-radio">${PR.avatar(MALTE, 90)}<p>En av meningarna kan inte stämma. Vilken?</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp prognosen">${I.speaker}</button></div>
        <div class="ask-opts va-lines">${lines.map((s) => `<button type="button" class="pick" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </section>`;
    const read = () => speak(`En av meningarna kan inte stämma. Vilken? ${lines.join(' ')}`);
    read();
    $('#vaBack', view).addEventListener('click', renderMap);
    $('#vaRead', view).addEventListener('click', read);
    view.querySelectorAll('.va-lines .pick').forEach((b) => b.addEventListener('click', async () => {
      if (busy) return;
      const fb = $('#fb', view);
      if (b.dataset.s !== wrongText) {
        miss++; b.classList.add('wrong'); b.disabled = true;
        fb.className = 'feedback'; fb.textContent = miss < 2 ? 'Den kan stämma. Läs hela prognosen en gång till!' : `Tänk så här: vad hör inte ihop med "${lines[0]}"`;
        speak(fb.textContent); return;
      }
      busy = true; b.classList.add('right'); fb.className = 'feedback good'; fb.textContent = why; speak(why);
      p.day = today(); p.n = n + 1; state.balls += miss ? 1 : 3; save();
      const coins = AV.SD.earn(miss ? 10 : 20, 'adv');
      await AV.wait(AV.reduced() ? 500 : 2400);
      if (!b.isConnected) return;
      const a = AV.area(), rare = a.wild.filter(([, w]) => w >= 2 && w <= 12), [id, w] = rare[rnd(rare.length)];
      const ans = await modal({ title: 'Moln-Malte', fig, text: `Oj då! Tack, ${ME.name}. Vad skulle radion göra utan dig? Du får ${coins} mynt och ${miss ? 'en stjärnboll' : '3 stjärnbollar'}. Titta, någon ovanlig lyssnar på radion!`, buttons: [['nej', 'Till stigen'], ['ja', 'Smyg dit!', 'yellow']] });
      if (ans === 'ja') AV.renderWild({ id, w, lvl: a.base + 3, chance: 0.9, label: 'Lyssnar på radion' }); else renderMap();
    }));
  };

  // ---------- En bod: bollar, dryck och mat till hela laget. more: [[nyckel, knapp, async () => {}]] ----------
  const shop = async ({ who, look, hello, food, foodPrice, foodText, more = [] }) => {
    const fig = PR.avatar(look, 120), W = [['bollar', 'Fem stjärnbollar', 20], ['dryck', 'En dryck', 8], ['mat', food, foodPrice]];
    for (;;) {
      const ans = await modal({ title: who, fig, text: `${hello} Du har ${PR.wallet().coins} mynt.`, buttons: [['nej', 'Hejdå!'], ...W.map(([k, n, p]) => [k, `${n} (${p})`, 'yellow']), ...more.map(([k, n]) => [k, n])] });
      const x = more.find(([k]) => k === ans), it = W.find(([k]) => k === ans);
      if (x) { await x[2](fig); continue; }
      if (!it) { renderMap(); return; }
      if (!PR.spend(it[2])) { await modal({ title: who, fig, text: `Det kostar ${it[2]} mynt. Kom tillbaka när du har samlat lite mer!` }); continue; }
      if (ans === 'bollar') state.balls += 5; else if (ans === 'dryck') state.potions += 1; else AV.healAll();
      save();
      if (window.Sfx) window.Sfx.play('coin');
      await modal({ title: 'Tack för köpet!', fig, text: ans === 'mat' ? foodText : `Du köpte ${it[1].toLowerCase()}.` });
    }
  };

  // ---------- Kecleon gömmer sig i varje område ----------
  // Bara den röda sicksackranden på magen syns. KECLEON[område-id] = [x, y] på kartan.
  const KECLEON = {};
  const kecleonHtml = (a, mx, my) => {
    const p = KECLEON[a.id];
    return AV.vaRainbow() + (p && !VA().kecleon.includes(a.id) ? `<button type="button" class="va-kec" id="vaKec" style="left:${mx(p[0])}%;top:${my(p[1])}%" aria-label="En röd rand"><svg viewBox="0 0 40 20" width="40" height="20" aria-hidden="true"><path d="M2 14l6-9 6 9 6-9 6 9 6-9 6 9" fill="none" stroke="#C8453B" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></svg></button>` : '');
  };
  const findKecleon = async () => {
    const a = AV.area(), k = VA().kecleon;
    if (k.includes(a.id)) return;
    k.push(a.id);
    // Åttonde gången följer den med. Allt sparas på en gång.
    const joined = k.length >= VADER.length && !state.caught.includes(352), toTeam = state.team.length < 6;
    if (joined) { (toTeam ? state.team : state.box).push(make(352, 45)); state.caught.push(352); }
    save(); markSeen(352);
    const coins = AV.SD.earn(15, 'adv'), left = VADER.length - k.length;
    await modal({ title: 'Kecleon!', pic: 352, big: true, text: `Du såg randen på magen! Kecleon trodde att den var osynlig. Den skrattar, ger dig ${coins} mynt och springer iväg för att gömma sig igen.${left ? ` Den finns i varje område. Du har hittat den ${k.length} av ${VADER.length} gånger.` : ''}` });
    if (joined) await modal({ title: 'Kecleon följer med!', pic: 352, big: true, text: `Du har hittat Kecleon på alla ${VADER.length} kartor. Den ger upp och vill hellre vara din vän! ${toTeam ? 'Den är nu med i ditt lag.' : 'Laget är fullt, så den vilar i lådan. Om du kan se den.'}`, buttons: [['ok', 'Hej, Kecleon!', 'yellow']] });
    renderMap();
  };

  // ---------- Uppdragsboken ----------
  const QUESTS = [];
  const quests = () => {
    const e = VA(), out = [];
    out.push([prognosDone(), 'Maltes prognos', prognosDone() ? 'Klar för i dag. Ny prognos i morgon!' : 'Hitta felet i dagens väderprognos. Tryck på Prognos på kartan.']);
    for (const c of CASES.filter(caseOpen)) out.push([solved(c), `Fallet: ${c.title}`, solved(c) ? 'Löst!' : 'Läs och lös fallet i Detektivboken.']);
    for (const f of QUESTS) out.push(...f());
    out.push([e.kecleon.length >= VADER.length, 'Kecleon', `En röd rand gömmer sig på varje karta. Du har hittat ${e.kecleon.length} av ${VADER.length}.`]);
    return out;
  };
  const nextGoal = () => {
    const p = vaderPending();
    if (p) return ['Fortsätt berättelsen', 'Berättelsen tog en paus mitt i. Tryck på Fortsätt berättelsen.'];
    const a = AV.area(), P = AV.prog();
    if (AV.moBlocked(a, P.pos)) { const b = MO_BLOCK[a.id]; return [b.label, `${a.name}: ${b.hint}`]; }
    const todo = VADER.find((x) => !x.soon && !state.badges.includes(x.id));
    if (todo) return [todo.name, todo === a ? `Följ stigen i ${todo.name} och vinn mot ${todo.leader[0]}.` : `Res till ${todo.name}. Där väntar ${todo.leader[0]}.`];
    if (openCases().length) return ['Detektivboken', 'Det finns ett fall att lösa!'];
    if (AV.vaTorn.ready() && !VA().beats.fest) return ['Himmelstornet', a.castle ? 'Följ trappan upp till himlens väktare.' : 'Gå till tornet mellan molnen. Kaptenerna behöver hjälp!'];
    return null;
  };
  const renderQuests = () => {
    stopSpeaking();
    const list = quests(), goal = nextGoal(), open = list.filter(([ok]) => !ok), done = list.filter(([ok]) => ok);
    const li = ([ok, t, d]) => `<li class="${ok ? 'ok' : ''}"><span class="mo-q-mark">${ok ? ICON.check : ''}</span><span><b>${esc(t)}</b><br>${esc(d)}</span></li>`;
    const goalText = goal ? `${goal[0]}. ${goal[1]}` : 'Du räddade vädret i Väderlandet!';
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box"><h1>Uppdragsboken</h1>
        <div class="mo-next${goal ? '' : ' done'}"><div><span class="mo-next-tag">${goal ? 'Nästa steg' : 'Klart!'}</span><b>${esc(goal ? goal[0] : 'Bra jobbat')}</b><p class="read-text">${esc(goal ? goal[1] : 'Du räddade vädret! Nu kan du leta efter de legendariska, samla och slå dina rekord.')}</p></div>
          <button type="button" class="btn round" id="vaReadGoal" aria-label="Läs upp nästa steg">${I.speaker}</button></div>
        <h2 class="mo-more">Fler saker att göra <button type="button" class="btn round" id="vaRead" aria-label="Läs upp fler saker">${I.speaker}</button></h2>
        <ul class="mo-quests">${open.map(li).join('')}${done.map(li).join('')}</ul>
      </section>`;
    speak(goalText);
    $('#vaBack', view).addEventListener('click', renderMap);
    $('#vaReadGoal', view).addEventListener('click', () => speak(goalText));
    $('#vaRead', view).addEventListener('click', () => speak(open.map(([, t, d]) => `${t}: ${d}`).join(' ') || 'Allt är klart för i dag!'));
  };

  // ---------- Knapparna på kartan ----------
  const LUPP = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  const vaderBtns = () => {
    const n = openCases().length, left = quests().filter(([ok]) => !ok).length;
    return `${prognosDone() ? '' : `<button type="button" class="btn daily-btn" id="vaPrognos">${PR.face(MALTE, 30)}Prognos</button>`}
      <button type="button" class="btn" id="vaBok">${LUPP}Detektivboken${n ? ` <span class="mo-count">${n}</span>` : ''}</button>
      <button type="button" class="btn" id="vaQuest">${MO_ICONS.bok}Uppdrag${left ? ` <span class="mo-count">${left}</span>` : ''}</button>`;
  };
  const vaderBind = () => {
    for (const [id, fn] of [['vaPrognos', playMalte], ['vaBok', renderBook], ['vaQuest', renderQuests], ['vaKec', findKecleon]]) { const b = $(`#${id}`, view); if (b) b.addEventListener('click', fn); }
  };

  // ---------- Berättelsen: ankomst, ledare och fortsättning efter ett avbrott ----------
  // STORY[område-id] = { win: async () => {}, winBeat: 'händelse som sparas sist i scenen' }
  const STORY = {};
  const arrive = async (a) => {
    const e = VA(), k = `arrive-${a.id}`;
    if (e.beats[k] || !state.team.length) return;
    e.beats[k] = true; save();
    if (MO_ARRIVE[a.id]) await MO_ARRIVE[a.id](a);
  };
  const vaderPending = () => {
    if (!inVader() || !state.team.length) return null;
    const e = VA();
    if (!e.plufs.namn) return { kind: 'plufs' };
    for (const a of VADER) if (STORY[a.id]) {
      if (state.badges.includes(a.id) && !e.beats[STORY[a.id].winBeat]) return { kind: 'leader', a };
      for (const [test, run] of STORY[a.id].more || []) if (test()) return { kind: 'more', run };
    }
    if (AV.vaFinal.pending()) return { kind: 'more', run: AV.vaFinal.run };
    return null;
  };
  let busyStory = false;
  const resume = async (p) => {
    if (busyStory) return;
    busyStory = true;
    try {
      if (p.kind === 'plufs') await meetPlufs(); else if (p.kind === 'more') await p.run(); else await STORY[p.a.id].win();
      renderMap();
    } finally { busyStory = false; }
  };
  const leaderWin = async (cfg, coins) => {
    const a = AV.area();
    if (a.castle) { await AV.vaFinal.run(); return; } // Himmelstornet: finalen ritar egna skärmar
    await modal({ title: `Du fick ${cfg.badge}!`, big: true, fig: PR.avatar(TRAINER_LOOK[cfg.who] || {}, 120),
      text: `Du vann mot ${cfg.who} och fick 4 stjärnbollar och ${coins} mynt. Rolle har också fått nya varor i Väderboden i Byn!`, buttons: [['ok', 'Hurra!', 'yellow']] });
    if (STORY[a.id] && !VA().beats[STORY[a.id].winBeat]) await STORY[a.id].win();
    const next = VADER[VADER.indexOf(a) + 1];
    if (next && next.soon) await modal({ title: `Vägen till ${next.name}`, text: `Vägen till ${next.name} lagas just nu. Den blir klar snart! Under tiden finns det mycket kvar att göra här.` });
    else if (next) {
      const ans = await modal({ title: `Nu kan du gå till ${next.name}!`, buttons: [['stay', 'Stanna här'], ['go', `Till ${next.name}`, 'yellow']] });
      if (ans === 'go') { state.area = next.id; prog(); save(); }
    }
  };
  inVaderDo('morgonArrive', arrive);
  inVaderDo('storyPending', vaderPending);
  inVaderDo('storyResume', resume);
  inVaderDo('morgonLeaderWin', leaderWin);
  inVaderDo('morgonEndLabel', () => AV.vaTorn.label());
  inVaderDo('morgonEndReady', () => AV.vaTorn.endReady());
  inVaderDo('morgonEndGo', () => AV.vaTorn.go());
  inVaderDo('morgonEndHint', () => AV.vaTorn.hint());
  const vaderHint = () => {
    if (openCases().length) return ' Det finns ett fall att lösa i Detektivboken.';
    return prognosDone() ? '' : ' Moln-Malte behöver hjälp med dagens prognos.';
  };

  MO_ICONS.malte = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="11" rx="2"/><circle cx="8.5" cy="14.5" r="2.6"/><path d="M14 13h4M14 16.5h4M7 9l9-5"/></svg>';
  MO_COLOR.malte = '#5A8FC4';
  MO_SIDES.malte = playMalte;

  Object.assign(AV, { VA, VA_CASES: CASES, VA_MISS: MISS, VA_STORY: STORY, VA_QUESTS: QUESTS, VA_KECLEON: KECLEON, VA_CATCH: [[[352], 'hitta Kecleon på alla kartor']], VA_PROGNOS: PROGNOS, vaShop: shop, vaPlayCase: playCase, brevHtml, bitHtml, plufs, plufsImg, kecleonHtml,
    goVader, vaderCard, bindVaderCard, renderVaderStart: renderStart, renderVaderWorld: renderWorld, vaderBtns, vaderBind, vaderHint, renderBook, vaQuests: quests, vaNextGoal: nextGoal, MALTE_LOOK: MALTE, SOL_LOOK: SOL, REGN_LOOK: REGN });
})();
