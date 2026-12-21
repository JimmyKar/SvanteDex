// Äventyret: det hemliga pusslet som öppnar Drakfjället (PLAN.md Plan 21, steg 1–2).
// Nio bitar: en i varje område när ledaren är besegrad, en i Grottan när man har tagit sig ut ur Mörka djupet
// och en hos Lillemor efter första skörden. Man tar en bit genom att lösa en gåta.
// Sparas i state.extra.puzzle: { got: [bit-id], placed: [bit-id], done: true när bilden är klar }. Standard tomt.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { PR, LV, esc, speak, stopSpeaking, I, view, $, shuffle, EX, state, save, modal, AREAS, MAIN, img, wordsHtml } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');

  // ---------- Bitarna ----------
  const SYM = {
    leaf: '<path d="M12 3c6 3 8 9 5 15-3 2-8 2-11-1C3 11 6 5 12 3z"/><path d="M8 17c2-4 4-7 7-10" fill="none" stroke="#fff" stroke-width="1.4"/>',
    wave: '<path d="M2 13c3-4 6 4 10 0s7 4 10 0v8H2z"/><circle cx="17" cy="6" r="3"/>',
    crystal: '<path d="M12 2l6 7-6 13-6-13z"/><path d="M6 9h12M12 2v20" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>',
    flame: '<path d="M12 2c4 5 6 8 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3-1-3 0-6 0-8z"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    cloud: '<path d="M6 19a4 4 0 0 1 0-8 6 6 0 0 1 11.5-1.5A4.5 4.5 0 0 1 18 19z"/>',
    ghost: '<path d="M5 21V10a7 7 0 0 1 14 0v11l-2.3-2-2.4 2-2.3-2-2.4 2-2.3-2z"/><circle cx="9.5" cy="10" r="1.6" fill="#fff"/><circle cx="14.5" cy="10" r="1.6" fill="#fff"/>',
    lamp: '<path d="M12 2a7 7 0 0 1 4 12.7V17H8v-2.3A7 7 0 0 1 12 2z"/><rect x="8.5" y="18" width="7" height="3" rx="1.2"/>',
    flower: '<g><circle cx="12" cy="6" r="3.6"/><circle cx="17.7" cy="10.2" r="3.6"/><circle cx="15.5" cy="17" r="3.6"/><circle cx="8.5" cy="17" r="3.6"/><circle cx="6.3" cy="10.2" r="3.6"/></g><circle cx="12" cy="12" r="3" fill="#FFE27A"/>'
  };
  // [id, område där biten syns (eller null), x, y, platsen, symbol, färg, villkor, gåta per nivå: [fråga, rätt, fel, fel]]
  const PIECES = [
    ['skog', 'skog', 26, 28, 'Trädkojan', 'leaf', '#5FAE48', () => state.badges.includes('skog'), {
      latt: ['Jag är grön och sitter på ett träd. Vad är jag?', 'Ett löv', 'En fisk', 'En sko'],
      mellan: ['Jag växer på ett träd. På hösten blir jag gul och faller ner. Vad är jag?', 'Ett löv', 'En snögubbe', 'En båt'],
      svar: ['På våren är jag ljusgrön och på hösten röd eller gul. Sedan dansar jag ner till marken. Vad är jag?', 'Ett löv', 'En fjäril', 'En stjärna'] }],
    ['strand', 'strand', 14, 82, 'Sandslottet', 'wave', '#3D8BEA', () => state.badges.includes('strand'), {
      latt: ['Jag är blå och blöt. Fiskar bor i mig. Vad är jag?', 'Havet', 'Elden', 'Snön'],
      mellan: ['Jag är byggd av sand, men vågorna kan ta mig. Vad är jag?', 'Ett sandslott', 'Ett träd', 'En bil'],
      svar: ['Barn bygger mig med hink och spade. Jag har torn, men när vågorna kommer försvinner jag. Vad är jag?', 'Ett sandslott', 'En fyr', 'En båt'] }],
    ['grotta', 'grotta', 50, 14, 'Kristallspåret', 'crystal', '#9B7FE6', () => state.badges.includes('grotta'), {
      latt: ['Jag är mörk. Fladdermöss bor i mig. Vad är jag?', 'En grotta', 'En sol', 'En glass'],
      mellan: ['Jag glittrar i mörkret och är hård som sten. Vad är jag?', 'En kristall', 'En kudde', 'En banan'],
      svar: ['Jag är en sten som har vuxit i tusen år i mörka grottor. När ljuset träffar mig glittrar jag i alla färger. Vad är jag?', 'En kristall', 'En mussla', 'En snöflinga'] }],
    ['vulkan', 'vulkan', 86, 82, 'Varma källan', 'flame', '#E8613B', () => state.badges.includes('vulkan'), {
      latt: ['Jag är varm. Man kan bada i mig. Vad är jag?', 'En varm källa', 'En snöboll', 'En istapp'],
      mellan: ['Jag är ett bad mitt i berget. Vattnet är varmt av vulkanen. Vad är jag?', 'En varm källa', 'En frysbox', 'En glaciär'],
      svar: ['Under mig bubblar het lava, men jag är inte farlig. Ånga stiger från mitt vatten, och Moster Signe badar i mig. Vad är jag?', 'En varm källa', 'En sjö med is', 'Ett vattenfall'] }],
    ['djupet', 'grotta', 42, 74, 'Där marken rasade', 'lamp', '#5A6180', () => !!(state.deep && state.deep.done), {
      latt: ['Det är mörkt här nere. Vad behöver du för att se?', 'En lampa', 'En sked', 'En sko'],
      mellan: ['Jag är djup och mörk, långt under Grottan. Vad heter jag?', 'Mörka djupet', 'Molnen', 'Stranden'],
      svar: ['Marken rasade och du föll ner i mig. Här är det becksvart, men du kämpade dig ut. Vad heter jag?', 'Mörka djupet', 'Himlaskogen', 'Safariparken'] }],
    ['sno', 'sno', 26, 28, 'Igloon', 'snow', '#5BA8D9', () => state.badges.includes('sno'), {
      latt: ['Jag är vit och kall. Jag faller från himlen. Vad är jag?', 'Snö', 'Sand', 'Gräs'],
      mellan: ['Jag är ett hus av is och snö. Vad är jag?', 'En igloo', 'Ett tält', 'En koja av pinnar'],
      svar: ['Mina väggar är byggda av snöblock, men inuti mig är det ganska varmt. Kompisen Signe byggde mig. Vad är jag?', 'En igloo', 'En stuga av trä', 'Ett slott av sand'] }],
    ['himmel', 'himmel', 50, 80, 'Fågelholken', 'cloud', '#7FB6D6', () => state.badges.includes('himmel'), {
      latt: ['Jag har vingar och fjädrar. Jag kan flyga. Vad är jag?', 'En fågel', 'En fisk', 'En orm'],
      mellan: ['Jag är ett litet hus i ett träd. Fåglar bor i mig. Vad är jag?', 'En fågelholk', 'En brevlåda', 'En hundkoja'],
      svar: ['Jag hänger högt uppe i ett träd i Himlaskogen. Jag har ett runt hål, och små fåglar lägger sina ägg i mig. Vad är jag?', 'En fågelholk', 'Ett bo av is', 'En ballong'] }],
    ['spok', 'spok', 14, 80, 'Hemsökta huset', 'ghost', '#7B4FD6', () => state.badges.includes('spok'), {
      latt: ['Jag säger buu! Jag är ett spöke. Var bor jag?', 'I ett gammalt hus', 'I havet', 'I en glass'],
      mellan: ['Jag är ett gammalt hus. Det knarrar, och spöken bor i mig. Vad är jag?', 'Ett hemsökt hus', 'En skola', 'En affär'],
      svar: ['Mina fönster är trasiga, mina golv knarrar och i mina rum svävar Gastly och Haunter. Vad är jag?', 'Ett hemsökt hus', 'Ett nytt sjukhus', 'Ett glatt tivoli'] }],
    ['tradgard', null, 0, 0, 'Lillemors trädgård', 'flower', '#E8679E', () => !!(window.Tradgard && window.Tradgard.read().harvests >= 1), {
      latt: ['Jag är ett frö. Vad behöver jag för att växa?', 'Vatten', 'Snö', 'Sand'],
      mellan: ['Lillemor sår mig i jorden. Jag blir en blomma. Vad är jag?', 'Ett frö', 'En sten', 'En pinne'],
      svar: ['Jag är liten och brun och sover i jorden. När jag får vatten och sol vaknar jag och blir en planta. Vad är jag?', 'Ett frö', 'En snöflinga', 'En kotte'] }]
  ];
  const BY = Object.fromEntries(PIECES.map((p) => [p[0], p]));
  const PZ = () => { const p = EX().puzzle = EX().puzzle || {}; p.got = Array.isArray(p.got) ? p.got : []; p.placed = Array.isArray(p.placed) ? p.placed : []; return p; };
  const has = (id) => PZ().got.includes(id);
  const symbol = (id, size = 40, color) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" style="color:${color || BY[id][6]};fill:currentColor">${SYM[BY[id][5]]}</svg>`;
  const SPARK = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#fff"/></svg>';
  const PUZZLE_ICON = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h6v2a2 2 0 1 0 4 0V4h6v6h-2a2 2 0 1 0 0 4h2v6h-6v-2a2 2 0 1 0-4 0v2H4v-6h2a2 2 0 1 0 0-4H4z"/></svg>';
  // Bitar som syns på kartan för det här området just nu
  const spots = (areaId) => PIECES.filter((p) => p[1] === areaId && !has(p[0]) && p[7]());
  const spotHtml = (areaId, mx, my) => spots(areaId).map((p) => `<button type="button" class="stop side-hut piece-stop" data-piece="${p[0]}" style="left:${mx(p[2])}%;top:${my(p[3])}%" aria-label="Något glittrar"><span class="dotbig">${SPARK}</span><span class="stop-label">Något glittrar</span></button>`).join('');
  const riddle = (id) => { const r = BY[id][8][LV()]; return { q: r[0], ans: r[1], opts: shuffle([r[1], r[2], r[3]]) }; };
  const add = (id) => { const p = PZ(); if (!p.got.includes(id)) p.got.push(id); save(); return p.got.length; };

  const visitPiece = async (id) => {
    const P = BY[id], R = riddle(id);
    const go = await modal({ title: 'Något glittrar!', text: `Vid ${P[4].toLowerCase()} glittrar något i gräset. Det är en pusselbit! Men den sitter fast. Lös gåtan, så lossnar den.`, html: `<div class="pz-found">${symbol(id, 64)}</div>`, buttons: [['go', 'Jag löser gåtan!', 'yellow'], ['x', 'Inte nu']] });
    if (go !== 'go') return;
    let first = true;
    for (;;) {
      const a = await modal({ title: 'Gåtan', text: R.q, buttons: R.opts.map((o, i) => [`o${i}`, esc(o), 'carl-opt']) });
      const ok = R.opts[+a.slice(1)] === R.ans;
      if (first) PR.skillResult('read', ok);
      first = false;
      if (ok) break;
      await modal({ title: 'Inte riktigt', text: 'Läs gåtan en gång till. Du klarar det!', buttons: [['ok', 'Jag försöker igen', 'yellow']] });
    }
    const n = add(id);
    await modal({ title: 'En pusselbit!', html: `<div class="pz-found">${symbol(id, 72)}</div>`, text: `Rätt! Biten lossnar. Nu har du ${n} av ${PIECES.length} bitar. Lägg den i pusslet. Knappen Pusslet finns högst upp på kartan.`, buttons: [['pz', 'Till pusslet', 'yellow'], ['ok', 'Sen']] }).then((k) => { if (k === 'pz') renderPuzzle(); else renderMap(); });
  };

  // ---------- Bilden som pusslet visar när det är klart ----------
  const PICTURE = () => `<svg viewBox="0 0 300 300" class="pz-pic" aria-hidden="true">
    <defs><linearGradient id="pzSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FB6E8"/><stop offset=".55" stop-color="#CFE6F7"/><stop offset="1" stop-color="#9FC98A"/></linearGradient></defs>
    <rect width="300" height="300" fill="url(#pzSky)"/>
    <path d="M20 150L70 60l40 90z" fill="#DDEFFB"/><path d="M58 82l12-22 12 22-6 6-6-4-6 4z" fill="#fff"/>
    <path d="M110 150l45-110 45 110z" fill="#B8A9D9"/><path d="M146 62l9-22 9 22-4 5-5-3-5 3z" fill="#FFE27A"/><path d="M156 74l-8 14h8l-6 14" fill="none" stroke="#FFC93C" stroke-width="4"/>
    <path d="M190 150l45-95 45 95z" fill="#E8A07A"/><path d="M225 70c6-8 14-10 18-14-2 8 4 12 2 18-6 2-14 2-20-4z" fill="#E8483B"/>
    <g fill="#fff" opacity=".95"><ellipse cx="60" cy="150" rx="60" ry="16"/><ellipse cx="150" cy="156" rx="70" ry="18"/><ellipse cx="250" cy="150" rx="60" ry="16"/></g>
    <path d="M0 300V200c40-30 80-40 120-20 30 14 60 14 90-4 30-18 60-14 90 6v118z" fill="#5E8C4B"/>
    <path d="M140 300c4-40 6-70 4-100h14c-2 30 0 60 6 100z" fill="#BFE3F5"/><path d="M146 200c2 30 2 60 0 100" stroke="#fff" stroke-width="3" opacity=".7"/>
    <path d="M30 260l20-50 20 50zM230 270l22-56 22 56z" fill="#4E7A3D"/>
  </svg>`;

  // ---------- Pusselramen ----------
  let picked = null;
  const ORDER = PIECES.map((p) => p[0]); // plats i ramen, 3 × 3
  const renderPuzzle = () => {
    stopSpeaking();
    const p = PZ(), done = p.placed.length === PIECES.length;
    if (done) return renderReveal();
    const tray = p.got.filter((id) => !p.placed.includes(id));
    if (picked && !tray.includes(picked)) picked = null;
    const text = !p.got.length ? 'Du har inga bitar än.'
      : picked ? 'Tryck på rutan där biten passar. Titta på bilden i rutan.'
      : tray.length ? 'Tryck på en bit och sedan på rutan där den passar.'
      : `Bra! Du har lagt ${p.placed.length} av ${PIECES.length} bitar. Leta efter fler glittrande bitar. Professor Carl kan ge tips.`;
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="pzBack">${I.back}Kartan</button><span class="adv-pill">${p.got.length} av ${PIECES.length} bitar</span></div>
      <section class="panel pz-box">
        <h1>Det hemliga pusslet</h1>
        <div class="pz-board">${ORDER.map((id) => p.placed.includes(id)
          ? `<span class="pz-slot placed" style="--c:${BY[id][6]}">${symbol(id, 56, '#fff')}</span>`
          : `<button type="button" class="pz-slot" data-slot="${id}" aria-label="Tom ruta: ${esc(BY[id][4])}">${symbol(id, 46)}</button>`).join('')}</div>
        <p class="pz-say read-text">${wordsHtml(text)}</p>
        <div class="pz-tray">${tray.map((id) => `<button type="button" class="pz-piece${picked === id ? ' on' : ''}" data-pick="${id}" style="--c:${BY[id][6]}" aria-label="Pusselbit">${symbol(id, 50, '#fff')}</button>`).join('')}</div>
        <p class="hint">Bitar hittar du vid speciella platser i varje område när du har besegrat ledaren där. En finns i Grottan när du har tagit dig ut ur Mörka djupet, och en hos Lillemor.</p>
      </section>`;
    speak(text);
    $('#pzBack', view).addEventListener('click', renderMap);
    view.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { picked = b.dataset.pick; renderPuzzle(); }));
    view.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', () => {
      if (!picked) { speak('Tryck först på en bit.'); return; }
      if (b.dataset.slot !== picked) { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); speak('Den passar inte där. Titta på bilden i rutan.'); return; }
      const P = PZ(); P.placed.push(picked); picked = null;
      if (P.placed.length === PIECES.length) P.done = true;
      save();
      if (window.Sfx) window.Sfx.play('right');
      renderPuzzle();
    }));
  };

  const renderReveal = () => {
    const ready = MAIN.every((a) => state.badges.includes(a.id));
    const text = ready
      ? 'Pusslet är klart! Bilden visar ett berg med en dal, ett vattenfall och tre toppar ovanför molnen. Det heter Drakfjället! Morbror Olof bor där. Nu är vägen öppen. Tryck på Områden på kartan för att åka dit.'
      : `Pusslet är klart! Bilden visar ett berg med en dal, ett vattenfall och tre toppar ovanför molnen. Det heter Drakfjället! Vägen dit öppnas när du har vunnit alla ${MAIN.length} märken.`;
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="pzBack">${I.back}Kartan</button><span></span></div>
      <section class="panel pz-box">
        <div class="pz-reveal">${PICTURE()}<img class="pz-dragon" src="${img(149)}" alt=""><span class="pz-name">Drakfjället</span></div>
        <div class="pz-sayrow"><p class="read-text">${wordsHtml(text)}</p><button type="button" class="btn round" id="pzRead" aria-label="Läs upp">${I.speaker}</button></div>
      </section>`;
    speak(text);
    $('#pzBack', view).addEventListener('click', renderMap);
    $('#pzRead', view).addEventListener('click', () => speak(text));
  };

  // Knappen på kartan
  const puzzleBtn = () => { const p = PZ(); if (!p.got.length) return ''; return `<button type="button" class="btn" id="puzzleBtn">${PUZZLE_ICON}${p.placed.length === PIECES.length ? 'Drakfjället' : `Pusslet ${p.got.length}/${PIECES.length}`}</button>`; };
  // Carls tips: en bit som går att hitta nu
  // Säger något även om bitarna som inte glittrar än (v106): Lillemors trädgård, Mörka djupet och områden utan märke.
  const puzzleHint = () => {
    const p = PIECES.find((x) => x[1] && !has(x[0]) && x[7]());
    if (p) {
      const a = AREAS.find((x) => x.id === p[1]);
      return ` Psst! Jag har hört att något glittrar i ${a ? a.name : 'Grottan'}, vid ${p[4].toLowerCase()}.`;
    }
    if (!PZ().got.length) return '';
    if (!has('tradgard')) {
      return BY.tradgard[7]() ? ' Psst! Något glittrar bland blommorna hos Lillemor. Gå till hennes trädgård i Skogen!'
        : ' Psst! Lillemor har en pusselbit i sin trädgård i Skogen. Plantera ett frö hos henne, vattna och skörda. Då hittar du biten!';
    }
    if (!has('djupet')) return ' Psst! En pusselbit väntar där marken rasade i Grottan. Gå till Grottan, fall ner i Mörka djupet och ta dig hela vägen ut. Då glittrar biten!';
    const q = PIECES.find((x) => x[1] && !has(x[0]));
    if (q) { const a = AREAS.find((x) => x.id === q[1]); return ` Psst! Besegra ledaren i ${a ? a.name : 'området'}, så glittrar en pusselbit där.`; }
    return '';
  };

  // Lillemors trädgård (tradgard.js) använder det här för sin bit.
  window.Pussel = { has, add, riddle, symbol, available: (id) => !has(id) && BY[id][7](), count: () => PZ().got.length, total: PIECES.length };

  Object.assign(AV, { PIECES, spotHtml, visitPiece, renderPuzzle, puzzleBtn, puzzleHint, PZ });
})();
