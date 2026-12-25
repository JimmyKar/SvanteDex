// Äventyret: akt 3, Svampskogen (PLAN.md Plan 24 steg 4). Det snöar svampar. Karl-Johans bod, Svamptrappan på stigen
// (läs regeln och kliv på rätt svamp) upp till en gammal koja i eken, Kojan som barnet inreder själv, med ett hemligt lösenord
// som syskonet får lista ut, Slakoths göra-ingenting-tävling, Leta Shroomish (läs en karta), fallet "S + R",
// Svampledaren Frans och Kapten Solbritt ensam under eken.
// Sparas i Väderlandets state.extra: koja: { ord, vagg, saker: { <plats>: <sak> }, hej: { <syskonets id>: { t, day } }, inne: [id] },
// slak: { day, n, best }, leta: { day, n }, beats.ek, beats.frans. Syskonets koja läses bara, inget skrivs i syskonets sparning.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js och aventyr-vader.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, img, esc, speak, stopSpeaking, I, view, $, state, save, modal, ICON, TRAINER_LOOK, SAM_LOOK, stats, shuffle, rnd,
    MO_ARRIVE, MO_BLOCK, MO_SIDES, MO_ICONS, MO_COLOR, MO_EXTRA, VA, VA_CASES, VA_MISS, VA_STORY, VA_QUESTS, VA_KECLEON, plufs, MALTE_LOOK, SOL_LOOK, REGN_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);

  const KJ = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#D5D8E0', mustache: '#D5D8E0', head: 'solhatt', headColor: '#8E5A35', shirt: '#5FAE48', pants: '#6B4423' };
  const FRANS = { skin: '#C98F62', hairStyle: 'kort', hair: '#2B2B2B', head: 'solhatt', headColor: '#C8453B', face: 'glasogon', shirt: '#F4F4F4', pants: '#8E5EA8', tall: true };
  Object.assign(TRAINER_LOOK, {
    'Svampledaren Frans': FRANS,
    'Scouten Tuva': { skin: '#F6D2B8', hairStyle: 'tvatofsar', hair: '#C8553D', head: 'keps', headColor: '#5FAE48', shirt: '#C8A35A', pants: '#5A4632', neck: '#E8483B' },
    'Solgängaren Strimma': { skin: '#E3B08B', hairStyle: 'kort', hair: '#2B2B2B', head: 'keps', headColor: '#FFC93C', face: 'solglas', shirt: '#F28C28', pants: '#C0392B' }
  });
  AV.LEADER_TIPS.svamp = 'Mina Pokémon gillar varken eld eller flygande. Men tänk på regnet: då blir eld svagare. En flygande Pokémon, som Taillow från Pölbyn, är ett smart val!';
  VA_KECLEON.svamp = [52, 66];

  // ---------- Kartan: det snöar svampar ----------
  const CAP = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 13a9 8 0 0 1 18 0z" fill="#C8453B"/><path d="M9 13h6l1 7H8z" fill="#FFF3DC"/><circle cx="9" cy="9" r="1.6" fill="#fff"/><circle cx="14.5" cy="8" r="1.8" fill="#fff"/></svg>';
  MO_EXTRA.svamp = (a, STOPS, mx, my) => `<span class="va-svampsno" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="left:${(i * 41 + 6) % 96}%;--t:${(i * 31) % 84}%;animation-delay:${-i * 1.3}s">${CAP}</i>`).join('')}</span>${AV.kecleonHtml(a, mx, my)}`;

  MO_ARRIVE.svamp = async () => {
    await modal({ title: 'Svampskogen', text: `PLOFF! En röd svamp landar på din mössa. PLOFF! En till. Det snöar svampar! ${plufs()} kikar fram och äter upp en.` });
    await modal({ title: 'Svampgubben Karl-Johan', fig: PR.avatar(KJ, 120), text: `Fånga dem inte med munnen, ${ME.name}! Jag heter Karl-Johan. Förr plockade jag svamp på marken. Nu får jag gå med paraply. Och längre in i skogen står två gäng och drar i ett träd!` });
  };

  // ---------- Svamptrappan: läs regeln och kliv på rätt svamp ----------
  // Svampar har färg, storlek och prickar. Regeln blir längre på högre läsnivå. Tre rätt i rad behövs inte, bara fem steg upp.
  const COL = { rod: ['röd', 'röda', '#C8453B'], bla: ['blå', 'blåa', '#3D8BEA'], gul: ['gul', 'gula', '#F2C318'] };
  const shroom = (s) => { const k = s.big ? 118 : 74; return `<svg viewBox="0 0 100 90" width="${k}" height="${k * 0.9}" aria-hidden="true"><path d="M38 44h24l5 40H33z" fill="#FFF3DC" stroke="#CDB99A" stroke-width="2"/><path d="M4 50a46 42 0 0 1 92 0z" fill="${COL[s.c][2]}" stroke="#1D2342" stroke-width="2.5"/>${s.dots ? '<g fill="#fff"><circle cx="30" cy="34" r="7"/><circle cx="54" cy="22" r="8"/><circle cx="74" cy="38" r="6"/></g>' : ''}</svg>`; };
  const shroomName = (s) => `${s.big ? 'Stor' : 'Liten'} ${COL[s.c][0]} svamp ${s.dots ? 'med' : 'utan'} prickar`;
  const makeStep = (lv) => {
    const cs = Object.keys(COL), all = cs.flatMap((c) => [true, false].flatMap((big) => [true, false].map((dots) => ({ c, big, dots }))));
    const c = cs[rnd(3)], d = cs.filter((x) => x !== c)[rnd(2)], dots = !!rnd(2), big = !!rnd(2);
    const pr = (x) => (x ? 'med prickar' : 'utan prickar'), st = (x) => (x ? 'stora' : 'lilla');
    const rules = lv === 'latt' ? [
      [`Kliv på den ${COL[c][1]} svampen!`, (s) => s.c === c],
      [`Kliv på den ${st(big)} svampen!`, (s) => s.big === big],
      [`Kliv på svampen ${pr(dots)}!`, (s) => s.dots === dots]
    ] : lv === 'mellan' ? [
      [`Kliv på den ${st(big)} ${COL[c][1]} svampen!`, (s) => s.c === c && s.big === big],
      [`Kliv på en ${COL[c][0]} svamp ${pr(dots)}!`, (s) => s.c === c && s.dots === dots],
      [`Kliv på en svamp som inte är ${COL[c][0]}!`, (s) => s.c !== c]
    ] : [
      [`Kliv på en svamp ${pr(dots)} som inte är ${COL[c][0]}!`, (s) => s.dots === dots && s.c !== c],
      [`Den ${COL[c][1]} går sönder och den ${COL[d][1]} är hal. Kliv på den som är kvar!`, (s) => s.c !== c && s.c !== d],
      [`Kliv varken på en ${COL[c][0]} svamp eller på en ${pr(dots)}!`, (s) => s.c !== c && s.dots !== dots]
    ];
    const [text, test] = rules[rnd(rules.length)];
    const yes = shuffle(all.filter(test)), no = shuffle(all.filter((s) => !test(s)));
    return { text, opts: shuffle([yes[0], no[0], no[1]]), right: yes[0] };
  };
  const playTrappa = () => new Promise((resolve) => {
    stopSpeaking();
    const NEED = 5, lv = PR.textLevel();
    let up = 0, miss = 0, help = false, busy = false, cur = makeStep(lv);
    const draw = () => {
      window.Aventyr.trappa = cur.opts.indexOf(cur.right); // används av testerna
      const easy = help || miss >= 2;
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Svamptrappan</h1>
          <div class="mo-say"><p class="ask-q">${esc(cur.text)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-trappa">${cur.opts.map((s, i) => `<button type="button" class="va-svamp${easy && s !== cur.right && i === cur.opts.findIndex((x) => x !== cur.right) ? ' gone' : ''}" data-i="${i}" aria-label="${shroomName(s)}">${shroom(s)}</button>`).join('')}</div>
          <p class="hint" id="trMsg" aria-live="polite">Steg ${up} av ${NEED}</p>
          <button type="button" class="btn" id="trHelp">Ta bort en</button>
        </section>`;
      $('#vaBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
      $('#vaRead', view).addEventListener('click', () => speak(cur.text));
      $('#trHelp', view).addEventListener('click', () => { if (busy) return; help = true; draw(); });
      view.querySelectorAll('.va-svamp:not(.gone)').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const ok = cur.opts[+b.dataset.i] === cur.right, msg = $('#trMsg', view);
        busy = true; b.classList.add(ok ? 'right' : 'wrong');
        if (ok) up++; else miss++;
        msg.textContent = ok ? (up === NEED ? 'Du är uppe!' : 'Boing! Ett steg upp.') : 'Sviktande svamp! Du studsar tillbaka. Läs regeln en gång till.';
        if (!ok) speak(msg.textContent);
        await AV.wait(AV.reduced() ? 150 : ok ? 700 : 1900);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        busy = false;
        if (up >= NEED) { resolve(true); return; }
        if (ok) { cur = makeStep(lv); help = false; miss = 0; }
        draw(); if (ok) speak(cur.text);
      }));
    };
    draw(); speak(cur.text);
  });
  const findKoja = async () => {
    await modal({ title: 'En gammal koja!', big: true, html: '<div class="va-ristat">S + R</div>', text: 'Högst upp i eken sitter en gammal koja. Taket är trasigt och golvet är fullt av löv. På dörren har någon ristat: S + R. Bästa kojan i världen.' });
    await modal({ title: 'Sam', fig: PR.avatar(SAM_LOOK, 120), text: `Sam klättrar upp efter dig. "Wow! Ingen har varit här på jättelänge. Vi lagar den, ${ME.name}! Den blir din. Men berätta inte för gängen."` });
    const e = VA(); e.beats.ek = true; save();
    await modal({ title: 'Din egen koja!', text: 'Ni spikar och sopar hela eftermiddagen. Nu har du en hemlig koja! Tryck på Kojan på kartan för att inreda den och välja ett lösenord.', buttons: [['ok', 'Min koja!', 'yellow']] });
  };
  MO_BLOCK.svamp = {
    at: 5, label: 'Gå fram till eken', hint: 'Två gäng står och drar i en stor ek!',
    done: () => !!VA().beats.ek,
    run: async () => {
      const ans = await modal({ title: 'Eken', html: `<div class="mo-pair">${PR.avatar(SOL_LOOK, 100)}${PR.avatar(REGN_LOOK, 100)}</div>`,
        text: '"Trädet skuggar! Bort med det!" ropar Solbritt. "Trädet droppar så fint! Det ska stå kvar!" ropar Regnar. De tittar upp mot grenarna. Båda blir tysta. Sedan går de åt varsitt håll. Vad såg de där uppe?', buttons: [['nej', 'Inte nu'], ['ja', 'Jag klättrar upp!', 'yellow']] });
      if (ans !== 'ja') return;
      if (!(await playTrappa())) return;
      await findKoja();
      renderMap();
    }
  };

  // ---------- Kojan ----------
  // Saker: [namn, bild, pris eller null, hur man får den, () => fått den]. Gratis saker har pris 0.
  const S = (inner) => `<svg viewBox="0 0 60 60" width="72" height="72" aria-hidden="true" stroke="#1D2342" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;
  const THINGS = {
    pall: ['Svamppall', S('<path d="M8 32a22 16 0 0 1 44 0z" fill="#C8453B"/><path d="M22 32h16l3 20H19z" fill="#FFF3DC"/><circle cx="22" cy="25" r="3" fill="#fff" stroke="none"/><circle cx="36" cy="22" r="4" fill="#fff" stroke="none"/>'), 0],
    lykta: ['Lykta', S('<path d="M24 12a6 6 0 0 1 12 0" fill="none"/><rect x="18" y="14" width="24" height="34" rx="5" fill="#FFE27A"/><path d="M30 24c5 6 5 14 0 16-5-2-5-10 0-16z" fill="#F28C28"/><path d="M16 50h28"/>'), 0],
    lada: ['Låda med hemligheter', S('<rect x="10" y="26" width="40" height="24" rx="3" fill="#B5793F"/><path d="M10 34h40M10 26l5-10h30l5 10z" fill="#CF9558"/><rect x="26" y="30" width="8" height="9" rx="2" fill="#FFC93C"/>'), 0],
    matta: ['Mossmatta', S('<ellipse cx="30" cy="40" rx="25" ry="12" fill="#7DBB5E"/><ellipse cx="30" cy="40" rx="16" ry="7" fill="#A5D487"/>'), 15],
    hang: ['Hängmatta', S('<path d="M8 10v42M52 10v42"/><path d="M8 18c8 26 36 26 44 0-4 30-40 30-44 0z" fill="#E8679E"/>'), 40],
    kikare: ['Kikare', S('<path d="M12 44V24l6-8h8v28zM34 44V16h8l6 8v20z" fill="#5A6180"/><path d="M26 24h8v8h-8z" fill="#8A90A8"/>'), 30],
    radio: ['Maltes radio', S('<rect x="8" y="22" width="44" height="28" rx="5" fill="#7FB6E8"/><circle cx="21" cy="36" r="8" fill="#fff"/><path d="M36 32h10M36 40h10M18 22L40 8"/>'), 35],
    tunna: ['Regntunna', S('<path d="M14 16h32l-3 36H17z" fill="#8E6C4A"/><ellipse cx="30" cy="16" rx="16" ry="5" fill="#5E9FDB"/><path d="M15 28h30M16 40h28"/>'), 25],
    medalj: ['Slöaste medaljen', S('<path d="M20 6l10 20L40 6z" fill="#3D8BEA"/><circle cx="30" cy="38" r="14" fill="#FFC93C"/><path d="M24 38h12"/>'), null, 'Vinn Slakoths tävling', () => SL().n > 0],
    lupp: ['Detektivlupp', S('<circle cx="26" cy="26" r="15" fill="#CFE9F7"/><path d="M37 37l14 14" stroke-width="6"/>'), null, 'Lös två fall', () => VA().bok.solved.length >= 2],
    rand: ['Kecleons flagga', S('<path d="M12 6v48"/><path d="M12 10h38l-8 11 8 11H12z" fill="#7DBB5E"/><path d="M16 23l5-6 5 6 5-6 5 6 5-6" fill="none" stroke="#C8453B" stroke-width="3"/>'), null, 'Hitta Kecleon två gånger', () => VA().kecleon.length >= 2],
    stovel: ['Pölhoppspokal', S('<path d="M20 8h14v26c10 2 16 6 16 14H20z" fill="#FFC93C"/><path d="M20 48h30v5H20z" fill="#B8861B"/>'), null, 'Hoppa hela Pölhoppet helt torr', () => ((VA().hopp || {}).best || 0) >= 8],
    snacka: ['Havssnäcka', S('<path d="M30 50C10 46 6 26 18 14c12-10 34-4 36 14 0 12-10 18-18 14s-6-16 4-14" fill="#F7C9A9"/><path d="M14 22l12 8M12 34l12-2"/>'), null, 'Hjälp Wailmer hem', () => !!VA().beats.wailmer],
    skidor: ['Guldskidor', S('<path d="M18 6v44c0 5 8 5 8 0M36 6v44c0 5 8 5 8 0" fill="none" stroke="#D9A514" stroke-width="6"/><path d="M10 20h40"/>'), null, 'Åk Lavaskidor utan ett enda fel', () => (+(VA().skidor || {}).best || 0) >= 8],
    parla: ['Clamperls pärla', S('<path d="M10 40c0-12 40-12 40 0-4 12-36 12-40 0z" fill="#F6B8C8"/><circle cx="30" cy="30" r="11" fill="#fff"/><circle cx="26" cy="26" r="3" fill="#CFEAF0" stroke="none"/>'), null, 'Hitta pärlan sju gånger i rad', () => (+(VA().parla || {}).best || 0) >= 7],
    molnlampa: ['Molnlampa', S('<path d="M16 36c-12 0-12-16-1-17 0-12 18-14 21-4 12-3 16 8 10 13 4 4 0 8-5 8z" fill="#FFF6CF"/><path d="M22 42v6M32 42v10M42 42v5"/>'), null, 'Hoppa tio moln högt i Molnhoppet', () => (+(VA().moln || {}).best || 0) >= 10],
    rosett: ['Showens rosett', S('<path d="M30 26L10 14v24zM30 26l20-12v24z" fill="#E8679E"/><circle cx="30" cy="26" r="6" fill="#FFC93C"/><path d="M27 32l-6 20M33 32l6 20" fill="none"/>'), null, 'Samla alla fem band i Pokémon-showen', () => ((VA().show || {}).band || []).length >= 5]
  };
  const SPOTS = ['Vid fönstret', 'På väggen', 'I hörnet', 'Vid dörren', 'Mitt på golvet', 'Under taket'];
  const WALLS = [['Trä', '#D8B083'], ['Mossa', '#A8C98F'], ['Himmel', '#B5D6EC'], ['Natt', '#5C5A8C'], ['Rosa', '#EBC0D2']];
  // Lösenord med gåtor. Syskonet får gåtan och fyra ord att välja på. Ordningen får inte ändras (sparas som nummer).
  const ORD = [['SVAMP', 'Den har hatt men inget huvud.'], ['MOLN', 'Den flyger utan vingar och gråter utan ögon.'], ['STÖVEL', 'Den har tunga men kan inte prata, och den går bara med sin tvilling.'], ['TRAPPA', 'Den går både upp och ner men står alltid stilla.'],
    ['SKUGGA', 'Den följer dig i solen men försvinner i mörkret.'], ['EKO', 'Den svarar alltid, men säger aldrig något nytt.'], ['NYCKEL', 'Den har tänder men äter aldrig.'], ['VIND', 'Alla kan känna den, men ingen kan se den.']];
  const HEJ = ['Fin koja!', 'Hej hej!', 'Kom och lek!', 'Du är bäst!', 'Jag var här!'];
  const cleanKoja = (k) => {
    const o = isObj(k) ? k : {};
    if (!Number.isInteger(o.ord) || !ORD[o.ord]) o.ord = null;
    if (!Number.isInteger(o.vagg) || !WALLS[o.vagg]) o.vagg = 0;
    if (!isObj(o.saker)) o.saker = {};
    if (!isObj(o.hej)) o.hej = {};
    if (!Array.isArray(o.inne)) o.inne = [];
    if (!Array.isArray(o.kopt)) o.kopt = [];
    return o;
  };
  const KO = () => (VA().koja = cleanKoja(VA().koja));
  const has = (id) => { const t = THINGS[id]; return t[2] === 0 || KO().kopt.includes(id) || (t[2] === null && t[4]()); };
  // Syskonens kojor: läses direkt från deras sparning. En trasig eller saknad sparning ger bara ingen koja.
  const others = () => {
    let list = [];
    try { list = (JSON.parse(localStorage.getItem('svantedex-profiles') || '{}').list || []).filter((p) => p && String(p.id) !== String(PR.activeId())); } catch (e) {}
    return list.map((p) => {
      let e = null;
      try { e = (JSON.parse(localStorage.getItem(`svantedex-p${p.id}-vader`) || 'null') || {}).extra; } catch (x) {}
      return { p, open: !!(isObj(e) && isObj(e.beats) && e.beats.ek), koja: cleanKoja(isObj(e) && isObj(e.koja) ? { ...e.koja } : {}) };
    });
  };
  const roomHtml = (k, edit) => `<div class="va-koja" style="--w:${WALLS[k.vagg][1]}"><span class="va-tak" aria-hidden="true"></span>
      ${SPOTS.map((s, i) => { const t = THINGS[k.saker[i]]; return edit
        ? `<button type="button" class="va-plats p${i}" data-p="${i}" aria-label="${s}: ${t ? t[0] : 'tomt'}">${t ? t[1] : '<b>+</b>'}</button>`
        : `<span class="va-plats p${i}">${t ? t[1] : ''}</span>`; }).join('')}
      <span class="va-koj-me" aria-hidden="true">${edit ? PR.avatar(ME.look, 88) : ''}</span></div>`;
  const visitKoja = async () => {
    if (!VA().beats.ek) { await modal({ title: 'Eken', text: 'En jättestor ek. Något sitter högt uppe bland grenarna.' }); return; }
    if (KO().ord === null) await pickWord();
    if (view.querySelector('.adv-map')) renderKoja();
  };
  const pickWord = async () => {
    const ans = await modal({ title: 'Välj ett hemligt lösenord', text: 'Den som vill in måste kunna lösenordet. Syskonet får bara en gåta att gissa på. Berätta det inte för någon!',
      html: `<div class="mo-shop">${ORD.map(([w, g]) => `<p><b>${w}</b><br><span>${esc(g)}</span></p>`).join('')}</div>`, buttons: ORD.map(([w], i) => [String(i), w, 'yellow']), say: false });
    KO().ord = +ans; save();
    await modal({ title: 'Lösenordet är valt!', text: `Nu är det bara du som vet. ${plufs()} lovar att hålla tyst.` });
  };
  const renderKoja = () => {
    stopSpeaking();
    const k = KO(), sib = others(), hej = sib.map(({ p, koja }) => [p.name, koja.hej[String(PR.activeId())]]).filter(([, h]) => isObj(h) && Number.isInteger(h.t) && HEJ[h.t]);
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel mo-box va-book"><h1>Min hemliga koja</h1>
        ${roomHtml(k, true)}
        <p class="hint">Tryck på ett plus för att ställa dit något.</p>
        ${hej.length ? `<div class="va-hej">${hej.map(([n, h]) => `<p><b>${esc(n)}</b> har skrivit på dörren: ${esc(HEJ[h.t])}</p>`).join('')}</div>` : ''}
        <div class="va-dirs"><button type="button" class="btn" id="koVagg">Ny färg</button><button type="button" class="btn" id="koOrd">Nytt lösenord</button>
          ${sib.map(({ p, open }) => `<button type="button" class="btn yellow" data-sib="${esc(p.id)}" ${open ? '' : 'disabled'}>${open ? `Besök ${esc(p.name)}` : `${esc(p.name)} har ingen koja än`}</button>`).join('')}</div>
      </section>`;
    $('#vaBack', view).addEventListener('click', renderMap);
    $('#koVagg', view).addEventListener('click', () => { k.vagg = (k.vagg + 1) % WALLS.length; save(); renderKoja(); });
    $('#koOrd', view).addEventListener('click', async () => { await pickWord(); renderKoja(); });
    view.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => pickThing(+b.dataset.p)));
    view.querySelectorAll('[data-sib]').forEach((b) => b.addEventListener('click', () => { const o = sib.find((x) => String(x.p.id) === b.dataset.sib); if (o && o.open) visitSib(o); }));
  };
  const pickThing = (spot) => {
    stopSpeaking();
    const k = KO(), used = Object.values(k.saker);
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Kojan</button>${stats()}</div>
      <section class="panel mo-box va-book"><h1>${SPOTS[spot]}</h1>
        <div class="va-saker">${Object.entries(THINGS).map(([id, [n, pic, price, how]]) => { const own = has(id); return `<button type="button" class="va-sak${own ? '' : ' locked'}" data-t="${id}">${pic}<b>${esc(n)}</b><small>${own ? (used.includes(id) ? 'Står redan i kojan' : 'Ställ hit') : price === null ? esc(how) : `${price} mynt`}</small></button>`; }).join('')}</div>
        ${k.saker[spot] ? '<button type="button" class="btn" id="koTom">Ta bort saken här</button>' : ''}
      </section>`;
    $('#vaBack', view).addEventListener('click', renderKoja);
    if ($('#koTom', view)) $('#koTom', view).addEventListener('click', () => { delete k.saker[spot]; save(); renderKoja(); });
    view.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.t, [n, , price, how] = THINGS[id];
      if (!has(id)) {
        if (price === null) { AV.toast(`${how}!`); speak(`${how}, så får du den.`); return; }
        const ans = await modal({ title: n, text: `Den kostar ${price} mynt. Du har ${PR.wallet().coins}. Vill du köpa den?`, buttons: [['nej', 'Nej tack'], ['ja', 'Köp', 'yellow']] });
        if (ans !== 'ja') return;
        if (!PR.spend(price)) { await modal({ title: n, text: 'Du har inte så många mynt än. Maltes prognos och Pölhoppet ger mynt varje dag!' }); return; }
        k.kopt.push(id);
      }
      for (const p of Object.keys(k.saker)) if (k.saker[p] === id) delete k.saker[p]; // flytta den hit
      k.saker[spot] = id; save(); renderKoja();
    }));
  };
  const visitSib = async ({ p, koja }) => {
    const me = KO(), pid = String(p.id);
    if (koja.ord !== null && !me.inne.includes(`${pid}:${koja.ord}`)) {
      const [w, g] = ORD[koja.ord], opts = shuffle([w, ...shuffle(ORD.map(([x]) => x).filter((x) => x !== w)).slice(0, 3)]);
      const ans = await modal({ title: `Stopp! ${p.name}s koja`, text: `Säg lösenordet! Ledtråd: ${g}`, buttons: [...opts.map((o) => [o, o, 'yellow']), ['nej', 'Gå hem']] });
      if (ans === 'nej') { renderKoja(); return; }
      if (ans !== w) { await modal({ title: 'Fel lösenord!', text: 'Dörren är stängd. Tänk på ledtråden och försök igen!', buttons: [['ok', 'Okej', 'yellow']] }); renderKoja(); return; }
      me.inne.push(`${pid}:${koja.ord}`); save();
      const coins = AV.SD.earn(10, 'adv');
      await modal({ title: 'Rätt! Kom in!', text: `Lösenordet var ${w}. Smart! Du får ${coins} mynt.` });
    }
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Min koja</button><span></span></div>
      <section class="panel mo-box va-book"><h1>${esc(p.name)}s koja</h1>${roomHtml(koja, false)}
        <h2>Skriv på dörren</h2><div class="va-dirs">${HEJ.map((t, i) => `<button type="button" class="btn${isObj(me.hej[pid]) && me.hej[pid].t === i ? ' yellow' : ''}" data-h="${i}">${t}</button>`).join('')}</div></section>`;
    $('#vaBack', view).addEventListener('click', renderKoja);
    view.querySelectorAll('[data-h]').forEach((b) => b.addEventListener('click', () => {
      me.hej[pid] = { t: +b.dataset.h, day: today() }; save(); // sparas hos barnet självt, syskonet läser det i sin egen koja
      view.querySelectorAll('[data-h]').forEach((x) => x.classList.toggle('yellow', x === b));
      AV.toast(`${p.name} ser det i sin koja!`); speak(HEJ[+b.dataset.h]);
    }));
  };

  // ---------- Karl-Johans bod ----------
  const visitBod = async () => {
    const fig = PR.avatar(KJ, 120), W = [['bollar', 'Fem stjärnbollar', 20], ['dryck', 'En dryck', 8], ['soppa', 'Varm soppa till hela laget', 15]];
    for (;;) {
      const ans = await modal({ title: 'Svampgubben Karl-Johan', fig, text: `Hej ${ME.name}! Kom in under paraplyet. Du har ${PR.wallet().coins} mynt.`, buttons: [['nej', 'Hejdå!'], ...W.map(([k, n, p]) => [k, `${n} (${p})`, 'yellow']), ...(VA().beats.zigzag ? [['prat', 'Fråga om lappen']] : [])] });
      if (ans === 'prat') { await modal({ title: 'Karl-Johan', fig, text: '"En lapp? Nej, men förr satt två barn i eken varje dag och spelade flöjt. Då var vädret alltid så lagom. Det var länge sedan nu."' }); continue; }
      const it = W.find(([k]) => k === ans);
      if (!it) { renderMap(); return; }
      if (!PR.spend(it[2])) { await modal({ title: 'Karl-Johan', fig, text: `Det kostar ${it[2]} mynt. Kom tillbaka när du har samlat lite mer!` }); continue; }
      if (ans === 'bollar') state.balls += 5; else if (ans === 'dryck') state.potions += 1; else AV.healAll();
      save();
      if (window.Sfx) window.Sfx.play('coin');
      await modal({ title: 'Tack för köpet!', fig, text: ans === 'soppa' ? 'Hela laget sörplar och blir piggt igen.' : `Du köpte ${it[1].toLowerCase()}.` });
    }
  };

  // ---------- Slakoths göra-ingenting-tävling ----------
  const SL = () => { const s = VA().slak = isObj(VA().slak) ? VA().slak : {}; s.n = +s.n || 0; s.best = +s.best || 0; return s; };
  const TRICKS = ['Tryck här, så vinner du!', 'Gratis mynt! Tryck!', 'Oj, en fluga! Vifta bort den!', 'Är du kvar?', 'Slakoth blinkade! Tryck snabbt!', 'Bara ett litet tryck?', 'Tryck INTE här!', 'Nu är det klart! Eller?'];
  const visitSlak = async () => {
    const s = SL(), secs = Math.min(40, 20 + 5 * s.n), again = s.day === today();
    const ans = await modal({ title: 'Göra-ingenting-tävlingen', pic: 287, text: `Slakoth är världsmästare i att göra ingenting. Kan du låta bli att röra skärmen i ${secs} sekunder? Akta dig, spelet kommer att försöka lura dig!${again ? ' Dagens pris är redan ditt.' : ''}`, buttons: [['nej', 'Jag vill röra mig'], ['ja', 'Jag gör ingenting!', 'yellow']] });
    if (ans === 'ja') playSlak(secs);
  };
  const playSlak = (secs) => {
    stopSpeaking();
    view.innerHTML = `<section class="panel mo-box va-book va-slak" id="slak"><h1>Gör ingenting</h1>
        <div class="va-slakpic"><img src="${img(287)}" alt="Slakoth"></div>
        <p class="va-slakt"><b id="slT">${secs}</b> sekunder kvar</p>
        <div class="va-lur" id="slLur" aria-live="off"></div></section>`;
    const box = $('#slak', view);
    let left = secs, over = false, timer = null;
    const end = async (won) => {
      if (over) return;
      over = true; clearInterval(timer); document.removeEventListener('pointerdown', touch, true);
      if (!box.isConnected) return;
      const s = SL();
      if (!won) {
        const n = secs - left;
        await modal({ title: 'Du rörde dig!', pic: 287, text: `Du gjorde ingenting i ${n} ${n === 1 ? 'sekund' : 'sekunder'}. Slakoth gäspar och vinner. Det är svårare än man tror!`, buttons: [['nej', 'Till stigen'], ['ja', 'En gång till', 'yellow']] }).then((a) => (a === 'ja' ? playSlak(secs) : renderMap()));
        return;
      }
      const first = s.day !== today();
      s.n += 1; s.best = Math.max(s.best, secs); if (first) { s.day = today(); state.balls += 3; }
      save();
      const coins = first ? AV.SD.earn(20, 'adv') : 0;
      await modal({ title: 'Du gjorde ingenting!', pic: 287, big: true, text: `Otroligt! ${secs} sekunder utan att röra ett finger. Slakoth klappar händerna. Mycket långsamt.${first ? ` Du får ${coins} mynt och 3 stjärnbollar.` : ''}${s.n === 1 ? ' Och Slöaste medaljen till din koja!' : ''}` });
      renderMap();
    };
    const touch = (ev) => { if (!box.isConnected) { end(false); return; } ev.preventDefault(); ev.stopPropagation(); end(false); };
    // Vänta en kort stund, så att trycket på startknappen inte räknas
    setTimeout(() => { if (!over) document.addEventListener('pointerdown', touch, true); }, 400);
    const order = shuffle(TRICKS);
    timer = setInterval(() => {
      if (!box.isConnected) { end(false); return; }
      left--;
      $('#slT', view).textContent = left;
      const gone = secs - left;
      if (gone % 4 === 2 && left > 1) {
        const el = document.createElement('span');
        el.className = 'btn yellow'; el.textContent = order[Math.floor(gone / 4) % order.length];
        el.style.left = `${8 + rnd(48)}%`; el.style.top = `${rnd(60)}%`;
        const lur = $('#slLur', view); lur.innerHTML = ''; lur.appendChild(el);
      }
      if (left <= 0) end(true);
    }, 1000);
  };

  // ---------- Leta Shroomish: läs en karta ----------
  const PLACES = [['Bäcken', '#7FB6E8'], ['Stubben', '#B5793F'], ['Stenen', '#A9ABB8'], ['Bron', '#D8B083'], ['Eken', '#7DBB5E'], ['Gungan', '#E8679E'], ['Grottan', '#6E6A8F'], ['Tältet', '#F2A541'], ['Brunnen', '#4FB3BF']];
  const makeClue = (grid, lv) => {
    // grid[r * 3 + c] = namn. Gör en ledtråd som bara stämmer på en ruta.
    const at = rnd(9), r = Math.floor(at / 3), c = at % 3, N = (rr, cc) => grid[rr * 3 + cc][0], low = (s) => s.toLowerCase(), out = [];
    if (c > 0) out.push([`Jag sitter precis till höger om ${low(N(r, c - 1))}.`]);
    if (c < 2) out.push([`Jag sitter precis till vänster om ${low(N(r, c + 1))}.`]);
    if (r > 0) out.push([`Jag sitter precis under ${low(N(r - 1, c))}.`]);
    if (r < 2) out.push([`Jag sitter precis ovanför ${low(N(r + 1, c))}.`]);
    if (lv === 'latt') return { at, text: out[rnd(out.length)][0] };
    const two = [];
    if (c === 1) two.push(`Jag sitter mellan ${low(N(r, 0))} och ${low(N(r, 2))}.`);
    if (r === 1) two.push(`Jag sitter mellan ${low(N(0, c))} och ${low(N(2, c))}.`);
    for (const [dr, dc, t] of [[0, 2, 'två steg till vänster om'], [0, -2, 'två steg till höger om'], [2, 0, 'två steg ovanför'], [-2, 0, 'två steg under']]) if (r + dr >= 0 && r + dr < 3 && c + dc >= 0 && c + dc < 3) two.push(`Jag sitter ${t} ${low(N(r + dr, c + dc))}.`);
    if (lv === 'mellan') return { at, text: two[rnd(two.length)] };
    const hard = [];
    for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 3 && cc >= 0 && cc < 3) hard.push(`Börja vid ${low(N(rr, cc))}. Gå ett steg ${dr > 0 ? 'uppåt' : 'neråt'} och ett steg åt ${dc > 0 ? 'vänster' : 'höger'}.`); }
    const row = ['översta', 'mittersta', 'nedersta'][r], notc = [0, 1, 2].filter((x) => x !== c);
    hard.push(`Jag sitter i den ${row} raden, men varken vid ${low(N(r, notc[0]))} eller vid ${low(N(r, notc[1]))}.`);
    return { at, text: hard[rnd(hard.length)] };
  };
  const LE = () => { const l = VA().leta = isObj(VA().leta) ? VA().leta : {}; l.n = +l.n || 0; return l; };
  const visitLeta = async () => {
    const l = LE();
    if (l.day === today()) { await modal({ title: 'Mamma Breloom', pic: 286, text: 'Alla mina små är hemma. Tack för i dag! I morgon har de säkert rymt igen.' }); return; }
    const ans = await modal({ title: 'Mamma Breloom', pic: 286, text: 'Mina fem små Shroomish leker kurragömma, och nu hittar jag dem inte! De ropar ledtrådar. Kan du läsa kartan och hitta dem?', buttons: [['nej', 'Inte nu'], ['ja', 'Jag letar!', 'yellow']] });
    if (ans === 'ja') playLeta();
  };
  const playLeta = () => {
    stopSpeaking();
    const lv = PR.textLevel(), grid = shuffle(PLACES), NEED = 5;
    let n = 0, miss = 0, busy = false, cur = makeClue(grid, lv);
    const draw = () => {
      window.Aventyr.leta = cur.at; // används av testerna
      view.innerHTML = `<div class="bar"><button type="button" class="btn" id="vaBack">${I.back}Stigen</button>${stats()}</div>
        <section class="panel mo-box va-book"><h1>Leta Shroomish</h1>
          <div class="mo-say"><p class="ask-q">${esc(cur.text)}</p><button type="button" class="btn round" id="vaRead" aria-label="Läs upp">${I.speaker}</button></div>
          <div class="va-grid">${grid.map(([name, col], i) => `<button type="button" class="va-ruta" data-i="${i}" style="--c:${col}"><b>${name}</b></button>`).join('')}</div>
          <p class="hint" id="leMsg" aria-live="polite">Hittade: ${n} av ${NEED}</p>
        </section>`;
      $('#vaBack', view).addEventListener('click', renderMap);
      $('#vaRead', view).addEventListener('click', () => speak(cur.text));
      view.querySelectorAll('.va-ruta').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const ok = +b.dataset.i === cur.at, msg = $('#leMsg', view);
        if (!ok) {
          miss++; b.classList.add('wrong'); b.disabled = true;
          msg.textContent = miss >= 2 ? 'Titta på raden som lyser!' : 'Ingen här. Läs ledtråden en gång till och peka på kartan.';
          if (miss >= 2) view.querySelectorAll('.va-ruta').forEach((x) => { if (Math.floor(+x.dataset.i / 3) === Math.floor(cur.at / 3)) x.classList.add('lys'); });
          speak(msg.textContent); return;
        }
        busy = true; n++; b.classList.add('right'); b.insertAdjacentHTML('beforeend', `<img src="${img(285)}" alt="Shroomish">`);
        msg.textContent = 'Där var du!'; speak('Där var du!');
        await AV.wait(AV.reduced() ? 150 : 1200);
        if (!b.isConnected) return; // barnet har lämnat skärmen
        busy = false; miss = 0;
        if (n >= NEED) { done(); return; }
        const old = cur.text; do { cur = makeClue(grid, lv); } while (cur.text === old);
        draw(); speak(cur.text);
      }));
    };
    const done = async () => {
      const l = LE(), first = l.day !== today();
      l.day = today(); l.n += 1; if (first) state.balls += 2; save();
      const coins = first ? AV.SD.earn(20, 'adv') : 0;
      await modal({ title: 'Alla fem är hemma!', pic: 286, big: true, text: `Mamma Breloom kramar sina små. Du läser kartor som en riktig scout! Du får ${coins} mynt och 2 stjärnbollar.` });
      renderMap();
    };
    draw(); speak(cur.text);
  };

  // ---------- Fallet: S + R ----------
  VA_CASES.push({
    id: 'svamp', after: 'ek', title: 'S + R', intro: 'Vem byggde kojan? Läs, jämför och tänk efter.',
    texts: [
      ['Texten på dörren', 'S + R. Bästa kojan i världen. Bara vi får komma in.', 'S + R. Bästa kojan i världen. Bara vi två får komma in. PS: Den som regnar bort får sova hos den som solar.'],
      ['Karl-Johan', 'Förr satt två barn i eken och spelade flöjt. Då var vädret lagom.', 'För trettio år sedan satt två barn i eken varje dag. Den ena spelade och den andra höll takten. Då var det alltid lagom väder här. En dag slutade de att komma.'],
      ['Scouten Tuva', 'Jag såg Solbritt titta upp i eken. Regnar gjorde likadant.', 'När gängen drog i trädet tittade Kapten Solbritt upp och blev alldeles tyst. Kapten Regnar gjorde precis likadant. Sedan ville ingen av dem dra mer.']
    ],
    qs: [
      { q: 'Hur kände S och R varandra?', right: 'De var bästa vänner', wrong: ['De var ovänner', 'De hade aldrig träffats', 'De tävlade om eken'], hint: 'Skulle två ovänner bygga en koja ihop? Läs texten på dörren.', why: 'Ja! De byggde kojan ihop och ingen annan fick komma in.' },
      { q: 'Hur gamla är S och R nog nu?', right: 'De är vuxna', wrong: ['De är bebisar', 'De är lika gamla som Tuva', 'De är hundra år'], hint: 'De var barn förr i tiden, för länge sedan. Och nu?', why: 'Rätt! De var barn förr, så nu har de växt upp.' },
      { q: 'Vilka kan S och R vara?', right: 'Solbritt och Regnar', wrong: ['Sam och Rolle', 'Tuva och Karl-Johan', 'Strimma och Ulla'], hint: 'Vilka blev tysta när de tittade upp i eken? Titta på första bokstaven i namnen.', why: 'Precis! S som i Solbritt och R som i Regnar. Men varför bråkar de nu?' }
    ],
    clue: 'Solbritt och Regnar byggde kojan ihop när de var barn. Då var de bästa vänner. Något hände sedan.'
  });
  VA_MISS.push(['Kapten Regnar', REGN_LOOK, 'Var bästa vän med Solbritt som liten.', () => VA().bok.solved.includes('svamp'), () => false]);

  // ---------- Efter ledaren: Solbritt ensam under eken ----------
  const solbritt = async () => {
    const e = VA(), fig = PR.avatar(SOL_LOOK, 120);
    await modal({ title: 'Under eken', fig, big: true, text: 'Kapten Solbritt sitter alldeles ensam under eken. Hon har tagit av sig solglasögonen och torkar ögonen. "Det är bara solen", säger hon snabbt. Men det är ju molnigt.' });
    await modal({ title: 'Kapten Solbritt', fig, text: '"Är det du som har lagat kojan?" frågar hon tyst. "Riv den inte. Snälla." Sedan sätter hon på sig solglasögonen och ropar högt: "SOL ÅT ALLA!" och springer.' });
    await modal({ title: `${plufs()} viskar något`, pic: 351, text: `${plufs()} drar dig i örat och pekar efter Solbritt. Den ser ut som om den vill berätta något. Men när du frågar gömmer den sig.` });
    e.beats.frans = true; save();
    await modal({ title: 'Moln-Malte i radion', fig: PR.avatar(MALTE_LOOK, 120), text: '"Här är dagens badväder: perfekt! Vågorna är … vänta nu. Var är vågorna? Var är HAVET? Hallå? Någon har stulit hela havet!"', buttons: [['ok', 'Stulit havet?!', 'yellow']] });
  };
  VA_STORY.svamp = { win: solbritt, winBeat: 'frans' };

  VA_QUESTS.push(() => {
    const e = VA(), out = [], k = KO(), s = SL(), l = LE();
    if (!e.beats['arrive-svamp']) return out;
    if (e.beats.ek) out.push([Object.keys(k.saker).length >= 3, 'Kojan', Object.keys(k.saker).length >= 3 ? 'Så fint du har det! Det finns fler saker att samla.' : 'Ställ tre saker i din hemliga koja.']);
    out.push([s.day === today(), 'Slakoths tävling', s.day === today() ? `Klart för i dag! Ditt bästa är ${s.best} sekunder.` : 'Gör ingenting. Det är svårare än det låter.']);
    if ((AV.AREA.svamp && state.areas.svamp ? state.areas.svamp.pos : 0) >= 6) out.push([l.day === today(), 'Leta Shroomish', l.day === today() ? 'Alla är hemma för i dag!' : 'Hjälp Mamma Breloom att hitta sina fem små.']);
    return out;
  });

  Object.assign(MO_ICONS, {
    svampbod: CAP.replace('width="22" height="22"', 'width="34" height="34"'),
    slakoth: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h6l-6 7h6M13 5h5l-5 6h5M15 15h4l-4 5h4"/></svg>',
    koja: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l7-6 7 6"/><path d="M7 10v7h10v-7M12 17v5M3 17h18"/></svg>',
    letasvamp: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2z"/><path d="M9 3v16M15 5v16"/></svg>'
  });
  Object.assign(MO_COLOR, { svampbod: '#5B8C46', slakoth: '#9C7A5B', koja: '#B5651D', letasvamp: '#4F9A8A' });
  Object.assign(MO_SIDES, { svampbod: visitBod, slakoth: visitSlak, koja: visitKoja, letasvamp: visitLeta });
  AV.vaSvamp = { makeStep, makeClue, PLACES, THINGS, ORD }; // används av testerna
})();
