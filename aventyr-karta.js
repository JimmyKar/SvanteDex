// Äventyret: välj första Pokémon, områden, kartan och stigen, Safariparken, Mörka djupet och window.Aventyr.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const {
    SD, ME, PR, BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, markSeen, view, toast, $, wait, reduced,
    EVOLVE, maxHp, make, name, healAll, KINDS, AREAS, allBadges, DEEP_AT, EX, HUT, PAWS, CRYSTAL, BALLOON,
    NEST, visitNest, LANTERN, HOUSE, visitHouse, BOAT, ZZZ, visitSleeper, ROD, visitSpot, visitFish, PICK,
    visitDig, STEAM, visitSpring, FLAMEHUT, visitQuiz, ANDERS_LOOK, todayStr, dailyOpen, startDaily, IGLOO,
    SLED, visitCollect, visitRace, STAR, visitTrail, visitLotta, SAFARI, SAFARI_PRICE, AREA, TRAINER_LOOK,
    state, save, resetState, area, prog, unlocked, isNight, ICON, isFight, caughtCount, doorOpen, DOOR,
    startMewtwo, deepInfo, stopStyle, labelOf, pill, stats, modal, renderWild, startBattle, renderTeam,
    CARL_LOOK, Carl, whereIs, PALM, visitPalm, spotHtml, visitPiece, renderPuzzle, puzzleBtn, MAIN, puzzleDone,
    secretOpen, OLOF_LOOK, DRAKBO, visitEgg, eggLabel, DRAK_DECO, SKY, visitSky, skyLabel, MASTER, KEY, inMorgon, landAreas
  } = AV;

  const stopsOf = (a) => {
    let t = 0;
    return (a.kinds || KINDS).map((kind, i) => {
      const [x, y] = a.layout[i];
      const s = { kind, x: a.mirror ? 100 - x : x, y };
      if (kind === 'trainer') { const [who, team] = a.trainers[t++]; s.who = who; s.team = typeof team === 'function' ? team(state.extra || {}) : team; }
      if (kind === 'leader') { s.who = a.leader[0]; s.team = a.leader[1]; s.badge = a.badge; }
      if (kind === 'boss') { s.who = a.boss[0]; s.team = a.boss[1]; }
      return s;
    });
  };
  const rarity = (w) => w >= 20 ? ['Vanlig', 1] : w >= 9 ? ['Lite ovanlig', 0.85] : w >= 3 ? ['Ovanlig', 0.65] : ['Supersällsynt', 0.4];

  // ---------- Utveckling ----------
  const evolveCheck = async () => {
    for (const m of [...state.team, ...state.box]) {
      const opts = (EVOLVE[m.id] || []).filter(([, lvl]) => m.lvl >= lvl).map(([to]) => to);
      if (!opts.length) continue;
      const fromName = name(m);
      await modal({ title: `Oj! ${fromName} lyser!`, text: `${fromName} håller på att utvecklas!`, pic: m.id, buttons: [['ok', 'Titta!', 'yellow']] });
      let to = opts[0];
      if (opts.length > 1) {
        const ans = await modal({ title: `Vad ska ${fromName} bli?`, text: 'Du får välja!', buttons: opts.map((o) => [String(o), esc(BY_ID.get(o).name), 'yellow']) });
        to = +ans;
      }
      const before = maxHp(m);
      m.id = to;
      if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + (maxHp(m) - before)); // en trött Pokémon förblir trött tills den vilar
      if (!state.caught.includes(to)) state.caught.push(to);
      markSeen(to); save();
      await modal({ title: `${fromName} blev ${BY_ID.get(to).name}!`, text: 'Grattis! Den är starkare nu.', pic: to, big: true, buttons: [['ok', 'Hurra!', 'yellow']] });
    }
  };

  // ---------- Välj första Pokémon ----------
  const STARTERS = [[1, 'Lugn och snäll. Ett frö växer på ryggen.'], [4, 'Modig och het. Har en eld på svansen.'], [7, 'Glad och snabb. Gömmer sig i sitt skal.']];
  const renderStart = () => {
    if (AV.locked()) { renderLocked(); return; }
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Tillbaka</a></div>
      <div class="quiz">
        <h1>${esc(PR.genitive(ME.name))} äventyr</h1>
        <p class="lead">Välj din första Pokémon, ${esc(ME.name)}! <button type="button" class="btn round" id="sayStart" aria-label="Läs upp">${I.speaker}</button></p>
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
    $('#sayStart', view).addEventListener('click', () => speak('Välj din första Pokémon! Bulbasaur, Charmander eller Squirtle.'));
    view.querySelectorAll('.starter').forEach((b) => b.addEventListener('click', async () => {
      const id = +b.dataset.id, n = BY_ID.get(id).name;
      speak(n);
      const ans = await modal({ title: `Vill du välja ${n}?`, pic: id, buttons: [['nej', 'Nej, vänta'], ['ja', `Ja, ${n}!`, 'yellow']], say: false });
      if (ans !== 'ja') return;
      resetState();
      state.team.push(make(id, 5));
      state.caught.push(id);
      save(); markSeen(id);
      await modal({ title: `Du valde ${n}!`, text: 'Nu börjar äventyret i Skogen. Lycka till!', pic: id, buttons: [['ok', 'Kör!', 'yellow']] });
      renderMap();
    }));
  };

  // ---------- Områden ----------
  const renderWorld = () => {
    if (inMorgon()) return AV.renderMorgonWorld();
    if (AV.inVader()) return AV.renderVaderWorld();
    stopSpeaking();
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toMap">${I.back}Stigen</button>${stats()}</div>
      <div class="adv-head"><h1>Områden</h1><span>Vinn märket för att öppna nästa</span></div>
      <div class="world">
        ${AREAS.filter((a) => !a.secret || puzzleDone()).map((a, i) => {
          const open = unlocked(a), has = state.badges.includes(a.id), here = a.id === state.area;
          return `<button type="button" class="area${open ? '' : ' locked'}${here ? ' here' : ''}" data-a="${a.id}" style="background:${a.bg}">
            <span class="area-icon" style="background:${open ? a.wildColor : '#8A90A8'}">${open ? ICON[a.wildIcon]('#fff') : ICON.lock}</span>
            <span class="display">${a.name}</span>
            <span class="area-sub">Område ${i + 1} · Nivå ${a.base}–${a.base + 6}</span>
            <span class="area-badge">${has ? `${ICON.crown('#C9A227', 22)} ${a.badge}` : open ? 'Inget märke än' : a.secret ? `Vinn alla ${allBadges()} märken först` : 'Låst'}</span>
            ${here ? '<span class="area-here">Du är här</span>' : ''}
          </button>`;
        }).join('')}
      </div>
      <button type="button" class="area safari-card${state.badges.length >= 2 ? '' : ' locked'}" id="safariBtn" style="background:${SAFARI.bg}">
        <span class="area-icon" style="background:${state.badges.length >= 2 ? SAFARI.wildColor : '#8A90A8'}">${state.badges.length >= 2 ? ICON.leaf('#fff') : ICON.lock}</span>
        <span class="display">Safariparken</span>
        <span class="area-sub">Inga strider · 10 safaribollar för ${SAFARI_PRICE} mynt</span>
        <span class="area-badge">${state.badges.length >= 2 ? 'Kangaskhan, Tauros, Scyther …' : 'Öppnas med två märken'}</span>
      </button>
      ${state.badges.includes('drak') ? `<button type="button" class="area safari-card" id="masterBtn" style="background:${MASTER.bg}">
        <span class="area-icon" style="background:#C9A227">${AV.SHIP}</span>
        <span class="display">Mästarön</span>
        <span class="area-sub">${AV.masterReady && !AV.masterReady() ? `Fånga ${AV.MASTER_NEED} Pokémon först · du har ${caughtCount()}` : 'Turneringen · Nivå 52–62'}</span>
        <span class="area-badge">${AV.isChamp() ? `${ICON.crown('#C9A227', 22)} Du är Mästaren!` : 'Fyra vakter och Mästaren'}</span>
      </button>` : ''}
      ${AV.kantoCard()}${AV.vaderCard()}`;
    AV.bindVaderCard();
    if ($('#morgonBtn', view)) $('#morgonBtn', view).addEventListener('click', () => AV.goMorgon());
    $('#toMap', view).addEventListener('click', renderMap);
    $('#safariBtn', view).addEventListener('click', enterSafari);
    if ($('#masterBtn', view)) $('#masterBtn', view).addEventListener('click', () => AV.goMaster());
    view.querySelectorAll('.area[data-a]').forEach((b) => b.addEventListener('click', () => {
      const a = AREA[b.dataset.a];
      if (!unlocked(a) && a.secret) { toast(`Vinn alla ${allBadges()} märken först!`); speak(`Vägen till ${a.name} öppnas när du har alla ${allBadges()} märken.`); return; }
      if (!unlocked(a)) { const prev = AREAS[AREAS.indexOf(a) - 1]; toast(`Vinn ${prev.badge} i ${prev.name} först!`); speak(`Vinn ${prev.badge} först!`); return; }
      state.area = a.id; prog(); save(); renderMap();
    }));
  };

  // ---------- Stigen ----------
  // Fest när alla 151 är fångade (PLAN.md steg B3)
  const party151 = async () => {
    EX().all151 = true; save();
    PR.checkRewards();
    await modal({ title: 'Du har fångat alla 151!', big: true, pic: 151, text: `Otroligt, ${ME.name}! Du har fångat alla 151 Pokémon. Du är en riktig Pokémon-mästare!`, buttons: [['ok', 'Hurra!', 'yellow']] });
    await modal({ title: 'Professor Carl', fig: PR.avatar(CARL_LOOK, 120), text: 'Det här har ingen gjort förut! Jag skriver ditt namn i min stora bok.', buttons: [['ok', 'Tack, Carl!', 'yellow']] });
    await modal({ title: 'Morfar Anders', fig: PR.avatar(ANDERS_LOOK, 120), text: `Jag är så stolt över dig, ${ME.name}! Här är Mew-kronan. Titta i garderoben i byn. Kram från morfar!`, buttons: [['ok', 'Tack, morfar!', 'yellow']] });
  };
  // Räkna varje nummer en gång, även om samma art finns i båda länderna.
  const party251 = () => {
    const reward = 'r-celebikrans';
    if (PR.owns(reward) || AV.inVader()) return;
    let other;
    if (inMorgon()) {
      try { other = JSON.parse(localStorage.getItem(KEY)); } catch { return; }
    } else other = AV.readMorgon();
    if (!Array.isArray(other?.caught)) return;
    const caught = new Set([...state.caught, ...other.caught]);
    for (let id = 1; id <= 251; id++) if (!caught.has(id)) return;
    if (!PR.buyAt(reward, 0)) return;
    const look = { ...ME.look, ...PR.ITEM[reward].set };
    modal({ title: 'Du har fångat alla 251!', big: true, fig: PR.avatar(look, 120),
      text: `Hurra, ${ME.name}! Alla jublar. Det regnar blommor! Du får Celebi-kransen. Den finns i din garderob i byn.`,
      buttons: [['ok', 'Hurra!', 'yellow']] });
  };
  // Alla 386, i vilket land som helst. Belöningen sparas först, sedan visas festen. Stjärnkappan är beviset.
  const party386 = async () => {
    if (PR.owns('r-stjarnkappa') || !PR.vaderOpen() || !window.Foto) return;
    const all = window.Foto.caughtSet(); state.caught.forEach((id) => all.add(id));
    for (let id = 1; id <= 386; id++) if (!all.has(id)) return;
    const w = PR.wallet();
    w.coins += 386; w.owned.push('r-stjarnkappa', ...(w.owned.includes('m-dexpokal') ? [] : ['m-dexpokal']));
    if (!PR.saveWallet(w)) return;
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: 'ALLA 386!', big: true, pic: 385, text: `${ME.name}! Du har fångat varenda Pokémon. I Kanto, i Morgonlandet och i Väderlandet. Alla tre hundra åttiosex!`, buttons: [['ok', 'Jag klarade det!', 'yellow']] });
    await modal({ title: 'Professor Carl', fig: PR.avatar(CARL_LOOK, 120), text: 'Vänta … jag bläddrar … sista sidan. Boken är full! Jag har drömt om det här sedan jag var liten. Och det var du som gjorde det.' });
    await modal({ title: 'Morfar Anders', fig: PR.avatar(ANDERS_LOOK, 120), text: `Minns du din allra första, ${ME.name}? Då var bollen nästan större än du. Titta på dig nu!` });
    await modal({ title: 'Stjärnkappan', big: true, fig: PR.avatar({ ...ME.look, ...PR.ITEM['r-stjarnkappa'].set }, 150), text: 'Du får Stjärnkappan, Den stora bokpokalen till Mitt hus och 386 mynt. Guldrosetten väntar också på dig, under Rosetter i Byn.', buttons: [['ok', 'Hurra!', 'yellow']] });
  };
  // iPad (v109, även stående sedan v119): gör kartan lägre om den gula knappen annars hamnar under skärmkanten.
  const fitMap = () => {
    const map = $('.adv-map', view), go = $('#go', view);
    if (!map || !go) return;
    map.style.height = ''; map.style.minHeight = '';
    if (innerHeight < 600 || innerWidth < 700) return; // telefoner får rulla
    const over = go.getBoundingClientRect().bottom + scrollY + 10 - innerHeight;
    if (over > 0) { map.style.minHeight = '0'; map.style.height = `${Math.max(innerWidth > innerHeight ? 320 : 440, map.offsetHeight - over)}px`; }
  };
  // Figuren står ovanför stoppet. Högst upp på kartan får den inte plats där och ställs i stället bredvid, in mot mitten (v112).
  const placeMe = () => {
    const map = $('.adv-map', view), me = map && $('.me', map);
    if (!me) return;
    me.classList.remove('me-left', 'me-right');
    if (me.getBoundingClientRect().top < map.getBoundingClientRect().top + 2) me.classList.add(parseFloat(me.style.left) > 50 ? 'me-left' : 'me-right');
  };
  const layoutMap = () => { fitMap(); placeMe(); };
  window.addEventListener('resize', layoutMap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutMap); // höjderna ändras när typsnittet har laddats

  const renderMap = () => {
    if (AV.locked()) { renderLocked(); return; }
    stopSpeaking();
    const a = area(), STOPS = stopsOf(a), P = prog();
    const pos = P.pos, cur = STOPS[pos];
    const blocking = (i) => isFight(STOPS[i].kind) && !P.beaten.includes(i);
    const d = STOPS.map((s, i) => `${i ? 'L' : 'M'}${s.x} ${s.y}`).join(' ');
    const mx = (x) => (4 + x * 0.92).toFixed(1), my = (y) => (7 + y * 0.86).toFixed(1);
    const LA = landAreas(), idx = LA.indexOf(a), nextArea = idx >= 0 ? LA[idx + 1] : null;
    // Trötta Pokémon syns på Laget-knappen, och en egen rad säger till när den första i laget är trött (v103).
    const tiredN = state.team.filter((m) => m.hp <= 0).length, leadTired = !!state.team[0] && state.team[0].hp <= 0 && state.team.some((m) => m.hp > 0);
    let btnLabel = 'Gå vidare!', btnOff = false, hint = '';
    if (blocking(pos)) { btnLabel = `Kämpa mot ${cur.who}!`; hint = `${cur.who} vill kämpa!`; }
    else if (a.safari && pos === STOPS.length - 1) { btnLabel = 'Gå ut'; hint = 'Här tar parken slut. Tryck på savannen du har gått förbi för att leta mer.'; }
    else if (a.deep && pos === STOPS.length - 1) { btnLabel = 'Klättra upp!'; hint = doorOpen() ? 'Där är stegen upp. Men vad är det för dörr som lyser?' : 'Där är stegen upp till Grottan!'; }
    else if (pos === STOPS.length - 1) {
      if (nextArea && unlocked(nextArea)) { btnLabel = `Till ${nextArea.name}`; hint = `Du har klarat ${a.name}!`; }
      else if (a.land && !nextArea && P.beaten.includes(pos)) { btnLabel = AV.morgonEndLabel ? AV.morgonEndLabel() : 'Alla märken klara!'; btnOff = !(AV.morgonEndReady && AV.morgonEndReady()); hint = AV.morgonEndHint ? AV.morgonEndHint() : `Du har alla åtta märken i Morgonlandet!`; }
      else if (a.land && nextArea && nextArea.soon && P.beaten.includes(pos)) { btnLabel = 'Vägen byggs'; btnOff = true; hint = `Du har klarat ${a.name}! Bron till ${nextArea.name} lagas just nu. Den blir klar snart.`; }
      else if (a.master) { btnLabel = AV.isChamp() ? 'Du är Mästaren!' : 'Mästaren väntar'; btnOff = true; hint = AV.isChamp() ? 'Du kan göra turneringen igen. Gå tillbaka till Center och börja om.' : ''; }
      else if (a.secret) { btnLabel = 'Alla områden klara!'; btnOff = true; hint = 'Du har alla åtta märken. Du är en riktig drakmästare!'; }
      else { btnLabel = 'Alla områden klara!'; btnOff = true; hint = puzzleDone() ? `Du har alla ${allBadges()} märken. Du är en riktig Pokémon-mästare!` : `Du har alla ${allBadges()} märken. Men något hemligt väntar … Har du hittat alla pusselbitar?`; }
    } else {
      const nxt = STOPS[pos + 1].kind;
      hint = { grass: `Nästa: ${a.wildLabel.toLowerCase()}. Kanske en vild Pokémon?`, chest: 'Nästa: en skattkista!', trainer: 'Nästa: en tränare vill kämpa!', center: 'Nästa: Pokémon-center. Där blir alla pigga.', leader: a.leader ? `Nästa: ${a.leader[0]}!` : '', boss: 'Nästa: utgången! Men någon står och vaktar den …' }[nxt];
      if (a.deep && pos === 0) hint = 'Det är mörkt här nere! Följ stigen till utgången.';
    }
    // Morgonlandet: ett moment på stigen väntar. Knappen säger vad man ska göra (läses upp), inte vad som kommer efter.
    const blk = a.land && !blocking(pos) && AV.moBlocked(a, pos) ? AV.MO_BLOCK[a.id] : null;
    if (blk) { btnLabel = blk.label || 'Vad är det där?'; hint = blk.hint || ''; }
    // Morgonlandet: en scen avbröts mitt i (aventyr-fortsatt.js). Då fortsätter den gula knappen berättelsen.
    const story = a.land && AV.storyPending ? AV.storyPending() : null;
    if (story) { btnLabel = 'Fortsätt berättelsen'; btnOff = false; hint = AV.storyHint; }
    const canSearch = STOPS.some((s, i) => s.kind === 'grass' && i <= pos);
    const deco = [[3, 6, 9], [22, 20, 6], [56, 62, 7], [70, 8, 8], [44, 72, 5], [94, 70, 9]].map(([x, y, w]) => `<span class="tree" style="left:${a.mirror ? 100 - x - w : x}%;top:${y}%;width:${w}%;background:${a.deco}"></span>`).join('')
      + (a.id === 'drak' ? DRAK_DECO : '')
      + (a.eyes ? [[30, 6], [8, 30], [88, 88], [52, 90]].map(([x, y], k) => `<span class="deep-eyes mo-eyes" style="left:${x}%;top:${y}%;animation-delay:${k * 1.7}s"><i></i><i></i></span>`).join('') : '')
      + (a.deep ? [[36, 12], [70, 80], [86, 40], [18, 86], [55, 8]].map(([x, y], k) => `<span class="deep-eyes" style="left:${x}%;top:${y}%;animation-delay:${k * 1.3}s"><i></i><i></i></span>`).join('') : '');
    // Hålet syns i Grottan när man har varit nere en gång
    const last = STOPS[STOPS.length - 1];
    const day = todayStr(), gl = EX().glitter && EX().glitter.day === day ? EX().glitter : { day, done: [] };
    const grassIdx = STOPS.map((st, i) => st.kind === 'grass' ? i : -1).filter((i) => i >= 0);
    const gi = grassIdx[[...(day + a.id)].reduce((h, ch) => h + ch.charCodeAt(0), 0) % grassIdx.length];
    const glitterBtn = !a.deep && !a.safari && !gl.done.includes(a.id) && gi <= pos
      ? `<button type="button" class="glitter" id="glitterBtn" style="left:${mx(STOPS[gi].x + 5)}%;top:${my(STOPS[gi].y - 10)}%" aria-label="Glittrande gräs"><span></span><span></span><span></span></button>` : '';
    const doorBtn = a.deep && pos === STOPS.length - 1 && P.beaten.includes(pos) && doorOpen()
      ? `<button type="button" class="stop side-hut" id="doorBtn" style="left:${mx(last.x + 1)}%;top:${my(last.y + 30)}%" aria-label="Den hemliga dörren"><span class="dotbig" style="background:#120E1F">${DOOR}</span><span class="stop-label">Hemliga dörren</span></button>` : '';
    const holeBtn = a.id === 'grotta' && deepInfo().done ? `<button type="button" class="deep-spot" id="deepSpot" style="left:${mx(51)}%;top:${my(66)}%" aria-label="Svarta hålet"><span></span><span class="stop-label">Hålet</span></button>` : '';
    const colSd = (a.sides || []).find((sd) => !sd.type || sd.type === 'collect');
    const qk = colSd ? (colSd.quest || 'lotta') : 'lotta', snowy = !!(colSd && colSd.type === 'collect');
    const q = (state.extra && state.extra.quest && state.extra.quest[qk]) || {};
    const sides = (a.sides || []).filter((sd) => pos >= sd.from && (sd.type !== 'mo' || AV.moShow(sd))).map((sd) => {
      const f = STOPS[sd.from];
      return `<svg class="side-road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${f.x} ${f.y}L${sd.x} ${sd.y}" fill="none" stroke="${a.road}" stroke-width="12" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        ${sd.type === 'mo'
          ? AV.moStop(sd, mx, my)
          : sd.type === 'house'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Det hemsökta huset"><span class="dotbig" style="background:#2E2A48">${HOUSE}</span><span class="stop-label">Hemsökta huset</span></button>`
          : sd.type === 'nest'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Fågelholken"><span class="dotbig" style="background:#8E6C4A">${NEST}</span><span class="stop-label">Fågelholken</span></button>`
          : sd.type === 'collect'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Igloon"><span class="dotbig" style="background:#BFE3F5">${IGLOO}</span><span class="stop-label">Igloon${q.started && !q.done ? ` ${(q.got || []).length}/3` : ''}</span></button>`
          : sd.type === 'race'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${sd.race ? sd.race.label : 'Pulkabacken'}"><span class="dotbig" style="background:${sd.race ? '#8E6C4A' : '#E8483B'}">${SLED}</span><span class="stop-label">${sd.race ? sd.race.label : 'Pulkabacken'}</span></button>`
          : sd.type === 'hall'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Mästarhallen"><span class="dotbig" style="background:#C9A227">${AV.HALL}</span><span class="stop-label">Mästarhallen</span></button>`
          : sd.type === 'sky'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Molnen"><span class="dotbig" style="background:#7FB6E8">${SKY}</span><span class="stop-label">${skyLabel()}</span></button>`
          : sd.type === 'egg'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Drakboet"><span class="dotbig" style="background:#5A6FB0">${DRAKBO}</span><span class="stop-label">${eggLabel()}</span></button>`
          : sd.type === 'quiz'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Glödhyddan"><span class="dotbig" style="background:#C0392B">${FLAMEHUT}</span><span class="stop-label">Glödhyddan</span></button>`
          : sd.type === 'spring'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Varma källan"><span class="dotbig" style="background:#2EC4B6">${STEAM}</span><span class="stop-label">Varma källan</span></button>`
          : sd.type === 'dig'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${sd.dig ? sd.dig.label : 'Gruvhyddan'}"><span class="dotbig" style="background:${sd.dig ? '#E9A23B' : '#8E6C4A'}">${PICK}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? (sd.dig ? sd.dig.doneLabel : 'Fossil hittat') : (sd.dig ? sd.dig.label : 'Gruvhyddan')}</span></button>`
          : sd.type === 'spot'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${sd.label}"><span class="dotbig" style="background:#3D8BEA">${ROD}</span><span class="stop-label">${sd.label}</span></button>`
          : sd.type === 'fish'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Fiskarstugan"><span class="dotbig" style="background:#3D8BEA">${ROD}</span><span class="stop-label">${(EX().quest.fabbe || {}).rod ? 'Fiska här' : 'Fiskarstugan'}</span></button>`
          : sd.type === 'sleeper'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Sovande Snorlax"><span class="dotbig" style="background:#3D5A8A">${ZZZ}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Fri stig' : 'Zzz …'}</span></button>`
          : sd.guide
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${sd.label}"><span class="dotbig" style="background:${sd.color}">${STAR}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? sd.doneLabel : sd.label}</span></button>`
          : sd.lantern
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Lyktspåret"><span class="dotbig" style="background:#2E2A48">${LANTERN}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Lyktorna lyser' : 'Lyktspåret'}</span></button>`
          : sd.balloon
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Luftballongen"><span class="dotbig" style="background:#E8483B">${BALLOON}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Ballongturen klar' : 'Luftballongen'}</span></button>`
          : sd.crystal
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Kristaller"><span class="dotbig" style="background:#7B4FD6">${CRYSTAL}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Spåret klart' : 'Kristaller'}</span></button>`
          : sd.boat
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Båten"><span class="dotbig" style="background:#2EC4B6">${BOAT}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Båtturen klar' : 'Båten'}</span></button>`
          : sd.type === 'trail'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Gula spår"><span class="dotbig" style="background:#FFE27A">${PAWS}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Spåret klart' : 'Gula spår'}</span></button>`
          : `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Trädkojan"><span class="dotbig" style="background:#B5651D">${HUT}</span><span class="stop-label">Trädkojan${q.started && !q.done ? ` ${(q.got || []).length}/3` : ''}</span></button>`}`;
    }).join('');
    const FLOWER = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><g fill="#fff"><circle cx="12" cy="6" r="3.6"/><circle cx="17.7" cy="10.2" r="3.6"/><circle cx="15.5" cy="17" r="3.6"/><circle cx="8.5" cy="17" r="3.6"/><circle cx="6.3" cy="10.2" r="3.6"/></g><circle cx="12" cy="12" r="3.4" fill="#F7C72C"/></svg>';
    const gd = a.garden && pos >= a.garden.from ? a.garden : null;
    const gardenBtn = gd ? `<svg class="side-road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${STOPS[gd.from].x} ${STOPS[gd.from].y}L${gd.x} ${gd.y}" fill="none" stroke="${a.road}" stroke-width="12" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
      <a class="stop side-hut" href="#tradgard" id="gardenStop" style="left:${mx(gd.x)}%;top:${my(gd.y)}%" aria-label="Lillemors trädgård"><span class="dotbig" style="background:#E8679E">${FLOWER}</span><span class="stop-label">Lillemors trädgård</span></a>` : '';
    const pm = a.palm && pos >= a.palm.from ? a.palm : null;
    const palmBtn = pm ? `<svg class="side-road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${STOPS[pm.from].x} ${STOPS[pm.from].y}L${pm.x} ${pm.y}" fill="none" stroke="${a.road}" stroke-width="12" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
      <button type="button" class="stop side-hut" id="palmStop" style="left:${mx(pm.x)}%;top:${my(pm.y)}%" aria-label="Palmen med Mankey"><span class="dotbig" style="background:#E8A33D">${PALM}</span><span class="stop-label">${EX().palm && EX().palm.done ? 'Mankey sover' : 'Palmen'}</span></button>` : '';
    const berries = q.started && !q.done ? (a.berries || []).filter(([i]) => !(q.got || []).includes(i)).map(([i, x, y]) =>
      `<button type="button" class="berry${snowy ? ' snowball' : ''}" data-b="${i}" style="left:${mx(x)}%;top:${my(y)}%" aria-label="${snowy ? 'Snöboll' : 'Bär'}"><span></span><span></span><span></span></button>`).join('') : '';
    view.innerHTML = `
      <div class="bar">
        <a class="btn" href="#spel">${I.back}Spel</a>
        <div class="adv-foot-btns">${dailyOpen(a) ? `<button type="button" class="btn daily-btn" id="dailyBtn">${PR.face(ANDERS_LOOK, 30)}Dagens spår</button>` : ''}${inMorgon() ? AV.dagBtn() : ''}<button type="button" class="btn tipbtn" id="tipBtn">${ICON.bulb}Tips</button>${stats()}</div>
      </div>
      <div class="adv-head"><h1>${a.name}${isNight() && !a.deep ? ' <span class="night-chip">Kväll</span>' : ''}</h1>${a.safari ? `<div class="adv-foot-btns">${pill(`${ICON.ball(24)}<span>${(state.safari || {}).balls || 0} safaribollar</span>`)}<button type="button" class="btn" id="safariOut">Gå ut</button></div>` : a.deep ? '<span>Kämpa dig ut!</span>' : `<div class="adv-foot-btns">${AV.inVader() ? AV.vaderBtns() : inMorgon() ? AV.kartaBtn() + AV.questBtn() + (AV.brevBtn ? AV.brevBtn() : '') : puzzleBtn()}<a class="btn" href="#byn">${SD.coinIcon(24)}Byn</a><button type="button" class="btn" id="worldBtn">${ICON.world}Områden</button></div>`}</div>
      <div class="adv-map${a.deep ? ' deep-map' : ''}${isNight() && !a.deep ? ' night-map' : ''}" style="background:${a.bg}">
        ${deco}${holeBtn}
        <svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="${d}" fill="none" stroke="${a.road}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        </svg>
        ${STOPS.map((s, i) => {
          const [bg, fg, ic] = stopStyle(s.kind);
          const done = i < pos || (i === pos && !blocking(i));
          const next = i === pos + 1 && !blocking(pos);
          const search = s.kind === 'grass' && i <= pos;
          const revisit = s.kind === 'center' && i <= pos;
          const label = search ? 'Leta här' : revisit ? 'Vila här' : labelOf(s.kind);
          return `<button type="button" class="stop ${s.kind}${next ? ' next' : ''}${done && !search && !revisit ? ' done' : ''}${search ? ' search' : ''}" data-i="${i}" style="left:${mx(s.x)}%;top:${my(s.y)}%"
              aria-label="${labelOf(s.kind)}${search ? ', leta efter Pokémon' : ''}">
              <span class="dotbig" style="background:${bg}">${ic(fg)}${i < pos && s.kind !== 'grass' ? `<span class="tick">${ICON.check}</span>` : ''}</span>
              <span class="stop-label">${label}</span>
            </button>`;
        }).join('')}
        ${a.land ? AV.moExtra(a, STOPS, mx, my) : ''}${sides}${gardenBtn}${palmBtn}${spotHtml(a.id, mx, my)}${berries}${doorBtn}${glitterBtn}
        <span class="me" style="left:${mx(cur.x)}%;top:${my(cur.y)}%"><span class="me-name">${esc(ME.name)}</span><span class="me-row">${PR.avatar(ME.look, 44)}${ME.look.companion ? `<span class="me-med"><img class="me-pet" src="${img(ME.look.companion)}" alt="">${window.Foto ? window.Foto.med(ME.look.companion) : ''}</span>` : ''}${inMorgon() ? AV.helperImgs() : AV.inVader() ? AV.plufsImg() : ''}</span></span>
      </div>
      <div class="adv-foot">
        ${leadTired ? `<p class="tired-note">${esc(name(state.team[0]))} är trött och står först i laget. ${STOPS.some((s, i) => s.kind === 'center' && i <= pos) ? 'Tryck på Center för att vila, eller' : 'Ge en dryck under Laget, eller'} sätt en pigg Pokémon först under Laget.</p>` : ''}
        <p>${esc(hint)}${canSearch ? `<br><span class="small">Tryck på ${a.wildLabel.toLowerCase()} du har gått förbi för att leta efter fler Pokémon.</span>` : ''}${!leadTired && state.team.some((m) => m.hp < maxHp(m)) ? (STOPS.some((s, i) => s.kind === 'center' && i <= pos) ? '<br><span class="small">Trötta Pokémon? Tryck på Center för att vila.</span>' : state.potions > 0 ? '<br><span class="small">Trötta Pokémon? Tryck på Laget och ge dem en dryck.</span>' : '<br><span class="small">Trötta Pokémon? Det finns ett Center längre fram.</span>') : ''}</p>
        <div class="adv-foot-btns">
          ${a.id === 'farje' ? '<button type="button" class="btn" id="stugaBtn">Stugan</button>' : ''}
          <button type="button" class="btn" id="teamBtn">${ICON.person('#1D2342', 24)}Laget${tiredN ? `<span class="team-zzz" aria-label="${tiredN} trötta">zzz ${tiredN}</span>` : ''}</button>
          <button type="button" class="btn yellow big" id="go" ${btnOff ? 'disabled' : ''}>${esc(btnLabel)}${btnOff ? '' : I.next}</button>
        </div>
      </div>`;

    layoutMap();
    if (a.id === 'farje') view.querySelector('#stugaBtn').onclick = AV.openStuga;
    $('#teamBtn', view).addEventListener('click', renderTeam);
    $('#tipBtn', view).addEventListener('click', () => Carl.open({ where: 'map' }));
    if ($('#dailyBtn', view)) $('#dailyBtn', view).addEventListener('click', startDaily);
    if ($('#dagBtn', view)) $('#dagBtn', view).addEventListener('click', () => AV.visitGast());
    if ($('#doorBtn', view)) $('#doorBtn', view).addEventListener('click', startMewtwo);
    if ($('#palmStop', view)) $('#palmStop', view).addEventListener('click', visitPalm);
    if ($('#puzzleBtn', view)) $('#puzzleBtn', view).addEventListener('click', renderPuzzle);
    if ($('#kartaBtn', view)) $('#kartaBtn', view).addEventListener('click', () => AV.renderKarta());
    if ($('#questBtn', view)) $('#questBtn', view).addEventListener('click', () => AV.renderQuests());
    if ($('#brevBtn', view)) $('#brevBtn', view).addEventListener('click', () => AV.openBrev());
    view.querySelectorAll('[data-piece]').forEach((b) => b.addEventListener('click', () => visitPiece(b.dataset.piece)));
    if (AV.inVader()) AV.vaderBind();
    if (a.land) AV.morgonArrive(a);
    if (a.id === 'drak' && !(EX().drak && EX().drak.met)) {
      EX().drak = Object.assign(EX().drak || {}, { met: true }); save();
      modal({ title: 'Morbror Olof', fig: PR.avatar(OLOF_LOOK, 120), big: true,
        text: `Hej ${ME.name}! Vad roligt att du hittade hit. Jag är Morbror Olof, och här på Drakfjället bor jag. Här lever drakar som inte finns någon annanstans. Längst upp väntar Drakledaren Embla. Hon är den starkaste tränaren jag vet. Lycka till!`,
        buttons: [['ok', 'Hej, Morbror Olof!', 'yellow']] });
    }
    if ($('#glitterBtn', view)) $('#glitterBtn', view).addEventListener('click', async () => {
      EX().glitter = { day, done: [...gl.done, a.id] }; save();
      const rare = a.wild.filter(([, w]) => w >= 2 && w <= 12), [id, w] = rare[Math.floor(Math.random() * rare.length)];
      await modal({ title: 'Det glittrar i gräset!', text: 'Något ovanligt gömmer sig här. Den här gången är det lättare att fånga!', buttons: [['ok', 'Titta!', 'yellow']] });
      renderWild({ id, w, lvl: a.base + 3, chance: 0.9, label: 'Glittrande!' });
    });
    if ($('#worldBtn', view)) $('#worldBtn', view).addEventListener('click', renderWorld);
    if ($('#safariOut', view)) $('#safariOut', view).addEventListener('click', () => leaveSafari());
    view.querySelectorAll('[data-side]').forEach((b) => b.addEventListener('click', () => {
      const sd = (a.sides || []).find((x) => x.id === b.dataset.side);
      if (sd.type === 'mo') AV.visitMo(sd); else if (sd.type === 'trail') visitTrail(sd); else if (sd.type === 'sleeper') visitSleeper(sd); else if (sd.type === 'fish') visitFish(); else if (sd.type === 'spot') visitSpot(sd); else if (sd.type === 'dig') visitDig(sd); else if (sd.type === 'egg') visitEgg(sd); else if (sd.type === 'sky') visitSky(sd); else if (sd.type === 'hall') AV.visitHall(); else if (sd.type === 'spring') visitSpring(); else if (sd.type === 'quiz') visitQuiz(sd); else if (sd.type === 'collect') visitCollect(); else if (sd.type === 'race') visitRace(sd); else if (sd.type === 'nest') visitNest(sd); else if (sd.type === 'house') visitHouse(sd); else visitLotta();
    }));
    view.querySelectorAll('[data-b]').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.b;
      if (P.pos < i) { toast('Gå närmare först!'); speak('Gå närmare först!'); return; }
      const ql = EX().quest[qk]; ql.got.push(i); save();
      if (snowy) {
        speak(ql.got.length < 3 ? `En snöboll! Du har ${ql.got.length}.` : 'Tre snöbollar! Gå till Signe i Igloon.');
        toast(ql.got.length < 3 ? `Snöboll ${ql.got.length} av 3` : 'Alla tre snöbollar! Gå till Igloon.');
      } else {
        speak(ql.got.length < 3 ? `Ett bär! Du har ${ql.got.length}.` : 'Tre bär! Gå till Farmor Lotta.');
        toast(ql.got.length < 3 ? `Bär ${ql.got.length} av 3` : 'Alla tre bär! Gå till Trädkojan.');
      }
      renderMap();
    }));
    if (holeBtn) $('#deepSpot', view).addEventListener('click', async () => {
      const ans = await modal({ title: 'Det svarta hålet', text: 'Vill du hoppa ner i Mörka djupet igen? Där finns ovanliga Pokémon. Men du måste kämpa dig ut igen!', buttons: [['nej', 'Nej tack'], ['ja', 'Ja, hoppa!', 'yellow']] });
      if (ans === 'ja') enterDeep(false);
    });
    $('#go', view).addEventListener('click', () => {
      if (story) { AV.storyResume(story); return; }
      if (blocking(P.pos)) { fightAt(P.pos); return; }
      if (a.deep && P.pos >= STOPS.length - 1) { leaveDeep(); return; }
      if (a.safari && P.pos >= STOPS.length - 1) { leaveSafari(); return; }
      if (P.pos >= STOPS.length - 1) {
        if (nextArea && unlocked(nextArea)) { state.area = nextArea.id; prog(); save(); renderMap(); }
        else if (a.land && !nextArea && AV.morgonEndGo) AV.morgonEndGo();
        return;
      }
      if (a.land && AV.moBlocked(a, P.pos)) { AV.moBlock(a); return; }
      P.pos++; save();
      if (a.id === 'grotta' && !deepInfo().seen && P.pos >= DEEP_AT) { fallDown(); return; }
      arrive(P.pos);
    });
    const map = view.firstElementChild;
    const celebrate = async () => {
      if (!map.isConnected) return;
      if (view.querySelector('.adv-modal')) { setTimeout(celebrate, 300); return; }
      if (!AV.away() && caughtCount() >= 151 && !EX().all151) await party151();
      if (map.isConnected) await party386();
      if (map.isConnected) party251();
    };
    setTimeout(celebrate, 300);
    view.querySelectorAll('.stop[data-i]').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i, s = STOPS[i];
      if (s.kind === 'grass' && i <= P.pos) { renderWild(); return; }
      if (s.kind === 'leader' && P.beaten.includes(i) && AV.canRematch && AV.canRematch(a)) { AV.rematch(a); return; }
      if (s.kind === 'center' && i <= P.pos) { healAll(); state.balls = Math.max(state.balls, 3); save(); renderMap(); modal({ title: 'Pokémon-center', text: 'Alla i laget är pigga igen!' }); return; }
      if (i === P.pos + 1 && !blocking(P.pos)) { $('#go', view).click(); return; }
      speak(labelOf(s.kind));
    }));
  };

  // ---------- Safariparken ----------
  const PARK_LOOK = { skin: '#B97C55', hairStyle: 'kort', hair: '#2B2B2B', head: 'solhatt', headColor: '#C89B3C', shirt: '#8E6C4A', pants: '#6B5A30', back: '#6B5A30', backType: 'pack' };
  const enterSafari = async () => {
    if (state.badges.length < 2) { toast('Safariparken öppnas med två märken!'); speak('Safariparken öppnas när du har två märken.'); return; }
    const fig = PR.avatar(PARK_LOOK, 120), w = PR.wallet();
    if (w.coins < SAFARI_PRICE) { await modal({ title: 'Parkvakten', fig, text: `Det kostar ${SAFARI_PRICE} mynt att gå in. Du har ${w.coins}. Samla lite mer och kom tillbaka!` }); return; }
    const ans = await modal({ title: 'Parkvakten', fig, text: `Välkommen till Safariparken! Här kämpar man inte. Du får 10 safaribollar, och varje rätt svar gör Pokémon lugnare. Det kostar ${SAFARI_PRICE} mynt.`, buttons: [['nej', 'Inte nu'], ['ja', `Gå in för ${SAFARI_PRICE}`, 'yellow']] });
    if (ans !== 'ja' || !PR.spend(SAFARI_PRICE)) return;
    state.safari = { from: state.area === 'safari' ? 'skog' : state.area, balls: 10 };
    state.areas.safari = { pos: 0, beaten: [], opened: [] };
    state.area = 'safari'; save(); renderMap();
  };
  const leaveSafari = async (why) => {
    const from = (state.safari && state.safari.from) || 'skog';
    state.area = AREA[from] ? from : 'skog';
    if (state.safari) state.safari.balls = 0;
    prog(); save(); renderMap();
    await modal({ title: 'Parkvakten', fig: PR.avatar(PARK_LOOK, 120), text: why || 'Tack för besöket! Välkommen tillbaka.' });
  };

  // ---------- Mörka djupet ----------
  const fallAnim = () => new Promise((res) => {
    const o = document.createElement('div');
    o.className = 'deep-fall';
    o.innerHTML = `<span class="deep-hole"></span><span class="deep-fig">${PR.avatar(ME.look, 120)}</span><span class="deep-shout display">Aaaaa!</span>`;
    document.body.appendChild(o);
    setTimeout(() => res(o), reduced() ? 200 : 1900);
  });
  const enterDeep = async (first) => {
    stopSpeaking();
    state.deep = Object.assign({}, state.deep, { seen: true });
    state.areas.djupet = { pos: 0, beaten: [], opened: [] };
    state.area = 'djupet';
    save();
    speak('Aaaaa!');
    const o = await fallAnim();
    renderMap();
    o.classList.add('out');
    setTimeout(() => o.remove(), 700);
    await modal({ title: first ? 'Du ramlade ner i ett svart hål!' : 'Du hoppade ner i hålet!',
      text: 'Här nere är det mörkt. Det här är Mörka djupet. Följ stigen och kämpa dig fram till utgången!', buttons: [['ok', 'Jag klarar det!', 'yellow']] });
  };
  const fallDown = async () => {
    renderMap();
    view.querySelector('.adv-map').classList.add('deep-shake');
    await wait(reduced() ? 0 : 700);
    await modal({ title: 'Oj! Marken skakar!', text: 'Det knakar under dina fötter …', buttons: [['ok', 'Vad händer?', 'yellow']] });
    await enterDeep(true);
  };
  const leaveDeep = async () => {
    state.area = 'grotta';
    prog(); save();
    renderMap();
    await modal({ title: 'Du är ute!', text: 'Du klättrade upp till Grottan igen. Bra kämpat!', fig: PR.avatar(ME.look, 120), big: true, buttons: [['ok', 'Hurra!', 'yellow']] });
  };

  const stopBattle = (i) => {
    const s = stopsOf(area())[i];
    const m = AV.matched(area(), i, s, true), pair = (area().double || {})[i]; // två mot två med Sam (akt 3)
    return { kind: s.kind, who: s.who, team: m.team, double: pair && { sam: pair.sam(state.extra).map(([id, l]) => [id, l + m.lift]) }, weather: (area().weather || {})[i], stopIndex: i, badge: s.badge, look: TRAINER_LOOK[s.who] };
  };

  // Mästarön: taktikrutan före varje vakt (aventyr-mastar.js). Annars startar striden direkt.
  const fightAt = async (i) => {
    const s = stopBattle(i);
    if (area().master && AV.masterPlan && (s.kind === 'trainer' || s.kind === 'leader')) await AV.masterPlan(s);
    startBattle(s);
  };

  const arrive = async (i) => {
    const s = stopsOf(area())[i], P = prog();
    if (s.kind === 'grass') { renderMap(); await wait(reduced() ? 0 : 350); renderWild(); return; }
    renderMap();
    if (s.kind === 'chest') {
      if (P.opened.includes(i)) return;
      P.opened.push(i);
      const balls = Math.random() < 0.6;
      if (balls) state.balls += 3; else state.potions += 1;
      save(); renderMap();
      await modal({ title: 'Du hittade en skattkista!', text: balls ? 'Det låg 3 stjärnbollar i den.' : 'Det låg en dryck i den. Den gör en Pokémon pigg.' });
    } else if (s.kind === 'center') {
      healAll();
      state.balls = Math.max(state.balls, 3);
      save(); renderMap();
      await modal({ title: 'Pokémon-center', text: 'Alla i laget är pigga igen!' });
    } else if (s.kind === 'boss') {
      await modal({ title: 'Någon står vid utgången!', fig: PR.avatar(TRAINER_LOOK[s.who], 130), text: `Det är ${s.who}. Vinn för att komma ut!`, buttons: [['ok', 'Kör!', 'yellow']] });
      startBattle(stopBattle(i));
    } else if (s.kind === 'trainer' || s.kind === 'leader') {
      const lk = TRAINER_LOOK[s.who];
      if (area().master && AV.masterPlan) { await fightAt(i); return; }
      await modal({ title: `${s.who} vill kämpa!`, fig: lk ? (lk.svg ? lk.svg(130) : PR.avatar(lk, 130)) : '', cls: lk && lk.svg ? 'mo-dark-card' : '', text: s.kind === 'leader' ? `${s.badge ? `Vinn för att få ${s.badge}!` : 'Det här är den sista striden!'}${AV.matched(area(), i, s, false).lift ? ' Ditt lag är starkt, så det här blir en tuff strid.' : ''}` : '', buttons: [['ok', 'Kör!', 'yellow']] });
      startBattle(stopBattle(i));
    }
  };

  Object.assign(AV, {
    stopsOf, rarity, evolveCheck, renderStart, renderMap, leaveSafari, leaveDeep
  });
  // Sparningen för landet finns men går inte att läsa. Inget skrivs över. En vuxen kan kopiera texten.
  const renderLocked = () => {
    AV.stopSpeaking();
    const key = AV.landKey(), raw = AV.rawOf(key);
    const text = 'Äventyret går inte att öppna just nu. Inget har tagits bort. Be en vuxen om hjälp.';
    view.innerHTML = `<div class="bar"><a class="btn" href="#spel">${I.back}Spel</a><span></span></div>
      <section class="panel adv-locked"><h1>Äventyret vilar</h1>
        <p class="read-text">${esc(text)}</p>
        ${AV.away() && !AV.LOCKED.kanto ? '<button type="button" class="btn yellow big" id="lockHome">Åk hem till Kanto</button>' : ''}
        <details><summary>För vuxna</summary>
          <p class="small">Sparningen <code>${esc(key)}</code> finns men kunde inte läsas (trasig text, okänd version eller lagringen svarar inte). Appen har inte ändrat den. Kopiera texten nedan och spara den någonstans innan något annat görs. Töm inte Safari.</p>
          <textarea readonly rows="6" class="adv-locked-raw">${esc(raw == null ? '' : String(raw))}</textarea>
          <button type="button" class="btn" id="lockCopy">Kopiera texten</button>
        </details>
      </section>`;
    AV.speak(text);
    if ($('#lockHome', view)) $('#lockHome', view).addEventListener('click', () => { AV.goLand('kanto'); window.Aventyr.render(); });
    $('#lockCopy', view).addEventListener('click', async () => {
      const ta = $('.adv-locked-raw', view);
      try { await navigator.clipboard.writeText(ta.value); AV.toast('Kopierat!'); } catch (e) { ta.select(); try { document.execCommand('copy'); AV.toast('Kopierat!'); } catch (e2) { AV.toast('Markera texten och kopiera den.'); } }
    });
  };
  window.Aventyr = {
    render: () => { if (AV.locked()) renderLocked(); else if (!state.team.length) { if (inMorgon()) AV.renderMorgonStart(); else if (AV.inVader()) AV.renderVaderStart(); else renderStart(); } else renderMap(); },
    whereIs,
    // Används av syskon.js för byten: ändra sparat läge för tränaren som spelar nu.
    // I Morgonlandet ändras Kanto-sparningen direkt, så att julklappar, byten och trädgården hamnar i Kanto som förut.
    edit: AV.editKanto,
    maxHp, finishRest: AV.finishRest
  };
  // Om appen öppnades direkt på äventyret hann app.js visa sidan innan den här filen laddades.
  if (location.hash === '#aventyr') window.Aventyr.render();
})();
